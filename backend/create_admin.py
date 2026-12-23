"""
CLI helper to create or promote an administrator account without hardcoded secrets.
Usage:
  python -m backend.create_admin --username admin --email admin@example.org
"""

import argparse
import getpass

from backend.auth import hash_password
from backend.db import DB_PATH, get_db_connection, run_migrations, utc_now


def main():
    parser = argparse.ArgumentParser(description="Create or promote an admin user.")
    parser.add_argument("--username", required=True)
    parser.add_argument("--email", required=True)
    parser.add_argument("--full-name", default="Platform Administrator")
    parser.add_argument("--password", default=None, help="Optional password (prompts interactively if omitted)")
    args = parser.parse_args()

    password = args.password or getpass.getpass("Admin password (min 8 chars): ")
    if len(password) < 8:
        raise SystemExit("Password must be at least 8 characters.")

    run_migrations(DB_PATH)
    pw_hash, salt = hash_password(password)
    conn = get_db_connection(DB_PATH)
    try:
        conn.execute(
            """
            INSERT INTO users (username, email, full_name, password_hash, password_salt, role, is_active, created_at)
            VALUES (?, ?, ?, ?, ?, 'admin', 1, ?)
            ON CONFLICT(username) DO UPDATE SET
                email=excluded.email,
                password_hash=excluded.password_hash,
                password_salt=excluded.password_salt,
                role='admin',
                is_active=1
            """,
            (args.username.strip(), args.email.strip().lower(), args.full_name, pw_hash, salt, utc_now()),
        )
        conn.commit()
        print(f"Admin account '{args.username}' ready.")
    finally:
        conn.close()


if __name__ == "__main__":
    main()
