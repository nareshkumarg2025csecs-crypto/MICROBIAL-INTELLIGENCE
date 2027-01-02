"""
Configurable Automatic Synchronization Scheduler.

Checks data_sources where enabled=1 and sync_schedule != 'manual'.
Never triggers expensive bulk downloads without admin approval — only performs
lightweight connection/status checks and incremental metadata syncs when due.
"""

import threading
import time
from datetime import datetime, timedelta, timezone
from typing import Dict, List

from backend.connectors.registry import get_connector
from backend.db import DB_PATH, get_db_connection, utc_now

SCHEDULE_INTERVALS = {
    "daily": timedelta(days=1),
    "weekly": timedelta(days=7),
    "monthly": timedelta(days=30),
}

_STOP_EVENT = threading.Event()
_THREAD: threading.Thread | None = None


def _is_due(sync_schedule: str, last_checked: str | None) -> bool:
    interval = SCHEDULE_INTERVALS.get(sync_schedule)
    if not interval:
        return False
    if not last_checked:
        return True
    try:
        last_dt = datetime.fromisoformat(last_checked.replace("Z", "+00:00"))
        if last_dt.tzinfo is None:
            last_dt = last_dt.replace(tzinfo=timezone.utc)
        return datetime.now(timezone.utc) - last_dt >= interval
    except Exception:
        return True


def run_due_syncs(force: bool = False) -> List[Dict]:
    conn = get_db_connection(DB_PATH)
    try:
        sources = conn.execute(
            "SELECT * FROM data_sources WHERE enabled = 1 AND sync_schedule != 'manual'"
        ).fetchall()
    finally:
        conn.close()

    results = []
    for s in sources:
        if not force and not _is_due(s["sync_schedule"], s["last_checked"]):
            continue
        connector = get_connector(s["id"])
        if not connector:
            continue
        started = utc_now()
        try:
            check = connector.test_connection()
            status = check.get("status", "unknown")
            msg = check.get("message", "")
            conn = get_db_connection(DB_PATH)
            try:
                conn.execute(
                    """
                    UPDATE data_sources
                    SET connection_status = ?, last_checked = ?,
                        last_error = CASE WHEN ? IN ('connected', 'configured') THEN NULL ELSE ? END,
                        available_records_reported = COALESCE(?, available_records_reported)
                    WHERE id = ?
                    """,
                    (status, check.get("checked_at", utc_now()), status, msg, check.get("available_records"), s["id"]),
                )
                conn.execute(
                    """
                    INSERT INTO sync_logs (source_id, schedule_type, started_at, completed_at, status, records_checked, records_new_or_updated, message)
                    VALUES (?, ?, ?, ?, ?, 0, 0, ?)
                    """,
                    (s["id"], s["sync_schedule"], started, utc_now(), status, msg),
                )
                conn.commit()
            finally:
                conn.close()
            results.append({"source_id": s["id"], "status": status, "message": msg})
        except Exception as exc:
            conn = get_db_connection(DB_PATH)
            try:
                conn.execute("UPDATE data_sources SET last_error = ?, last_checked = ? WHERE id = ?", (str(exc), utc_now(), s["id"]))
                conn.execute(
                    """
                    INSERT INTO sync_logs (source_id, schedule_type, started_at, completed_at, status, records_checked, records_new_or_updated, message)
                    VALUES (?, ?, ?, ?, 'failed', 0, 0, ?)
                    """,
                    (s["id"], s["sync_schedule"], started, utc_now(), str(exc)),
                )
                conn.commit()
            finally:
                conn.close()
            results.append({"source_id": s["id"], "status": "failed", "message": str(exc)})
    return results


def _scheduler_loop():
    while not _STOP_EVENT.wait(3600):  # check hourly
        try:
            run_due_syncs(force=False)
        except Exception:
            pass


def start_scheduler():
    global _THREAD
    if _THREAD and _THREAD.is_alive():
        return
    _STOP_EVENT.clear()
    _THREAD = threading.Thread(target=_scheduler_loop, daemon=True, name="sync-scheduler")
    _THREAD.start()


def stop_scheduler():
    _STOP_EVENT.set()
