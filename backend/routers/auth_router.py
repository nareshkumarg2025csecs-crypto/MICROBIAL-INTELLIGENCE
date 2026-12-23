"""
Authentication & RBAC endpoints:
- POST /api/v1/auth/register (first user becomes admin automatically; subsequent users are researcher)
- POST /api/v1/auth/login
- GET  /api/v1/auth/me
- GET  /api/v1/auth/users (admin only)
- PATCH /api/v1/auth/users/{user_id}/role (admin only)
"""

import re
from typing import Any, Dict

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from backend.auth import (
    create_access_token,
    hash_password,
    require_admin,
    require_authenticated,
    verify_password,
)
from backend.db import DB_PATH, get_db_connection, log_audit, utc_now

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication"])

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class RegisterRequest(BaseModel):
    username: str
    email: str
    password: str
    full_name: str = ""


class LoginRequest(BaseModel):
    identifier: str  # username or email
    password: str


class RoleUpdateRequest(BaseModel):
    role: str


@router.get("/bootstrap-status")
def bootstrap_status():
    conn = get_db_connection(DB_PATH)
    try:
        count = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
        return {"has_users": count > 0, "first_user_becomes_admin": count == 0}
    finally:
        conn.close()


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(req: RegisterRequest):
    username = req.username.strip()
    email = req.email.strip().lower()
    if len(username) < 3 or len(username) > 50:
        raise HTTPException(status_code=400, detail="Username must be between 3 and 50 characters.")
    if not EMAIL_RE.match(email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    if len(req.password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters long.")

    conn = get_db_connection(DB_PATH)
    try:
        existing = conn.execute(
            "SELECT id FROM users WHERE LOWER(username) = ? OR LOWER(email) = ?",
            (username.lower(), email),
        ).fetchone()
        if existing:
            raise HTTPException(status_code=409, detail="Username or email is already registered.")

        user_count = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
        role = "admin" if user_count == 0 else "researcher"
        pw_hash, salt = hash_password(req.password)
        now = utc_now()
        cur = conn.execute(
            """
            INSERT INTO users (username, email, full_name, password_hash, password_salt, role, is_active, created_at, last_login_at)
            VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)
            """,
            (username, email, req.full_name.strip(), pw_hash, salt, role, now, now),
        )
        user_id = int(cur.lastrowid)
        log_audit(conn, actor=username, action="user_registered", entity_type="user", entity_id=str(user_id), details={"role": role})
        conn.commit()
        user = {
            "id": user_id,
            "username": username,
            "email": email,
            "full_name": req.full_name.strip(),
            "role": role,
        }
        return {"access_token": create_access_token(user), "token_type": "bearer", "user": user}
    finally:
        conn.close()


@router.post("/login")
def login(req: LoginRequest):
    ident = req.identifier.strip().lower()
    conn = get_db_connection(DB_PATH)
    try:
        row = conn.execute(
            "SELECT * FROM users WHERE LOWER(username) = ? OR LOWER(email) = ?",
            (ident, ident),
        ).fetchone()
        if not row or not row["is_active"] or not verify_password(req.password, row["password_hash"], row["password_salt"]):
            raise HTTPException(status_code=401, detail="Invalid credentials.")
        conn.execute("UPDATE users SET last_login_at = ? WHERE id = ?", (utc_now(), row["id"]))
        log_audit(conn, actor=row["username"], action="user_login", entity_type="user", entity_id=str(row["id"]))
        conn.commit()
        user = {
            "id": row["id"],
            "username": row["username"],
            "email": row["email"],
            "full_name": row["full_name"],
            "role": row["role"],
        }
        return {"access_token": create_access_token(user), "token_type": "bearer", "user": user}
    finally:
        conn.close()


@router.get("/me")
def me(user: Dict[str, Any] = Depends(require_authenticated)):
    return {"user": user}


@router.get("/users")
def list_users(admin: Dict[str, Any] = Depends(require_admin)):
    conn = get_db_connection(DB_PATH)
    try:
        rows = conn.execute(
            "SELECT id, username, email, full_name, role, is_active, created_at, last_login_at FROM users ORDER BY id"
        ).fetchall()
        return {"users": [dict(r) for r in rows]}
    finally:
        conn.close()


@router.patch("/users/{user_id}/role")
def update_role(user_id: int, req: RoleUpdateRequest, admin: Dict[str, Any] = Depends(require_admin)):
    if req.role not in {"admin", "researcher"}:
        raise HTTPException(status_code=400, detail="Role must be 'admin' or 'researcher'.")
    conn = get_db_connection(DB_PATH)
    try:
        row = conn.execute("SELECT id, username FROM users WHERE id = ?", (user_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="User not found.")
        conn.execute("UPDATE users SET role = ? WHERE id = ?", (req.role, user_id))
        log_audit(conn, actor=admin["username"], action="user_role_updated", entity_type="user", entity_id=str(user_id), details={"new_role": req.role})
        conn.commit()
        return {"status": "updated", "user_id": user_id, "role": req.role}
    finally:
        conn.close()
