"""
Authentication & Role-Based Access Control (RBAC).

Uses Python stdlib hashlib.scrypt for password hashing (per-user salt) and
HMAC-SHA256 signed bearer tokens (no extra crypto dependencies required).
Never hardcodes passwords or exposes secrets to the frontend.
"""

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from pathlib import Path
from typing import Any, Dict, Optional

from fastapi import Depends, HTTPException, Request, status

from backend.db import DB_PATH, get_db_connection, utc_now

SECRET_FILE = Path(__file__).resolve().parent / ".auth_secret"
TOKEN_TTL_SECONDS = 60 * 60 * 24  # 24 hours


def _get_secret_key() -> bytes:
    env_key = os.environ.get("AUTH_SECRET_KEY", "").strip()
    if env_key:
        return env_key.encode("utf-8")
    if SECRET_FILE.exists():
        return SECRET_FILE.read_bytes().strip()
    generated = secrets.token_urlsafe(48).encode("utf-8")
    try:
        SECRET_FILE.write_bytes(generated)
    except OSError:
        pass
    return generated


def hash_password(password: str, salt: Optional[str] = None) -> tuple[str, str]:
    if not salt:
        salt = secrets.token_hex(16)
    digest = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt.encode("utf-8"),
        n=2**14,
        r=8,
        p=1,
        dklen=64,
    )
    return base64.b64encode(digest).decode("ascii"), salt


def verify_password(password: str, expected_hash: str, salt: str) -> bool:
    computed, _ = hash_password(password, salt)
    return hmac.compare_digest(computed, expected_hash)


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(text: str) -> bytes:
    padding = "=" * (-len(text) % 4)
    return base64.urlsafe_b64decode((text + padding).encode("ascii"))


def create_access_token(user: Dict[str, Any], ttl_seconds: int = TOKEN_TTL_SECONDS) -> str:
    header = _b64url_encode(json.dumps({"alg": "HS256", "typ": "JWT"}).encode("utf-8"))
    payload = _b64url_encode(
        json.dumps(
            {
                "sub": str(user["id"]),
                "username": user["username"],
                "role": user["role"],
                "exp": int(time.time()) + ttl_seconds,
            }
        ).encode("utf-8")
    )
    signing_input = f"{header}.{payload}".encode("ascii")
    sig = hmac.new(_get_secret_key(), signing_input, hashlib.sha256).digest()
    return f"{header}.{payload}.{_b64url_encode(sig)}"


def decode_access_token(token: str) -> Dict[str, Any]:
    parts = token.split(".")
    if len(parts) != 3:
        raise ValueError("Malformed token")
    header_b64, payload_b64, sig_b64 = parts
    signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
    expected_sig = hmac.new(_get_secret_key(), signing_input, hashlib.sha256).digest()
    if not hmac.compare_digest(_b64url_decode(sig_b64), expected_sig):
        raise ValueError("Invalid token signature")
    payload = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
    if int(payload.get("exp", 0)) < int(time.time()):
        raise ValueError("Token expired")
    return payload


def _extract_bearer(request: Request) -> Optional[str]:
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        return auth_header[7:].strip()
    return None


def get_current_user_optional(request: Request) -> Optional[Dict[str, Any]]:
    token = _extract_bearer(request)
    if not token:
        return None
    try:
        payload = decode_access_token(token)
    except Exception:
        return None
    conn = get_db_connection(DB_PATH)
    try:
        row = conn.execute(
            "SELECT id, username, email, full_name, role, is_active, created_at, last_login_at FROM users WHERE id = ?",
            (int(payload["sub"]),),
        ).fetchone()
        if not row or not row["is_active"]:
            return None
        return dict(row)
    finally:
        conn.close()


def require_authenticated(request: Request) -> Dict[str, Any]:
    user = get_current_user_optional(request)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please sign in.",
        )
    return user


def require_admin(user: Dict[str, Any] = Depends(require_authenticated)) -> Dict[str, Any]:
    if user.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator permission required for this operation.",
        )
    return user


def ensure_env_admin_seed() -> None:
    """Optional bootstrap from environment variables ONLY (never hardcoded passwords)."""
    email = os.environ.get("ADMIN_EMAIL", "").strip().lower()
    password = os.environ.get("ADMIN_PASSWORD", "").strip()
    username = os.environ.get("ADMIN_USERNAME", "admin").strip()
    if not email or not password:
        return
    conn = get_db_connection(DB_PATH)
    try:
        exists = conn.execute(
            "SELECT id FROM users WHERE LOWER(email) = ? OR LOWER(username) = ?",
            (email, username.lower()),
        ).fetchone()
        if exists:
            return
        pw_hash, salt = hash_password(password)
        conn.execute(
            """
            INSERT INTO users (username, email, full_name, password_hash, password_salt, role, is_active, created_at)
            VALUES (?, ?, 'Platform Administrator', ?, ?, 'admin', 1, ?)
            """,
            (username, email, pw_hash, salt, utc_now()),
        )
        conn.commit()
    finally:
        conn.close()
