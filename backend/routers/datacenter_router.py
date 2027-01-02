"""
Admin Microorganism Data Center Router.

All mutating/import/configuration/audit endpoints require Admin role (`require_admin`).
Read-only stats are accessible to authenticated researchers/public summary so the UI
can display truthful database counts everywhere.
"""

import json
import os
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from pydantic import BaseModel

from backend.auth import require_admin
from backend.connectors.registry import get_connector
from backend.db import DB_PATH, get_db_connection, log_audit, utc_now
from backend.import_engine import (
    backfill_existing_local_data,
    request_cancel,
    start_connector_import,
    start_file_upload_import,
    start_retry_failed,
)
from backend.scheduler import run_due_syncs

router = APIRouter(prefix="/api/v1/datacenter", tags=["Microorganism Data Center"])

MAX_UPLOAD_BYTES = 50 * 1024 * 1024  # 50 MB safety cap


class SourceConfigRequest(BaseModel):
    enabled: Optional[bool] = None
    sync_schedule: Optional[str] = None


class StartImportRequest(BaseModel):
    source_id: str
    dataset_id: str
    query: str = ""
    organism_group: Optional[str] = None
    limit: int = 25
    selected_records: Optional[List[Dict[str, Any]]] = None


class ReviewRecordRequest(BaseModel):
    quality_state: str
    notes: str = ""


def _auth_state_for_source(source_row: Dict[str, Any]) -> str:
    if not source_row.get("auth_required"):
        return "open_public_access"
    env_spec = source_row.get("auth_env_vars") or ""
    # Parse env variable names listed like "BACDIVE_USERNAME, BACDIVE_PASSWORD"
    env_names = [p.strip().split()[0] for p in env_spec.split(",") if p.strip() and p.strip()[0].isupper()]
    if not env_names:
        return "manual_portal_required"
    if all(bool(os.environ.get(n, "").strip()) for n in env_names):
        return "credentials_configured"
    return "credentials_missing"


@router.get("/stats")
def datacenter_stats():
    conn = get_db_connection(DB_PATH)
    try:
        def cnt(table: str) -> int:
            try:
                return int(conn.execute(f'SELECT COUNT(*) FROM "{table}"').fetchone()[0])
            except Exception:
                return 0

        by_group = {
            r[0]: r[1]
            for r in conn.execute("SELECT organism_group, COUNT(*) FROM microorganisms GROUP BY organism_group ORDER BY 2 DESC").fetchall()
        }
        by_quality = {
            r[0]: r[1]
            for r in conn.execute("SELECT quality_state, COUNT(*) FROM microorganisms GROUP BY quality_state ORDER BY 2 DESC").fetchall()
        }
        amr_by_type = {
            r[0]: r[1]
            for r in conn.execute("SELECT evidence_type, COUNT(*) FROM antimicrobial_resistance GROUP BY evidence_type ORDER BY 2 DESC").fetchall()
        }
        staged_by_status = {
            r[0]: r[1]
            for r in conn.execute("SELECT import_status, COUNT(*) FROM imported_records GROUP BY import_status").fetchall()
        }
        return {
            "unique_microorganisms": cnt("microorganisms"),
            "synonyms": cnt("microorganism_synonyms"),
            "strains": cnt("microorganism_strains"),
            "characteristics": cnt("microorganism_characteristics"),
            "genomes": cnt("microorganism_genomes"),
            "amr_records": cnt("antimicrobial_resistance"),
            "references": cnt("data_references"),
            "imported_records": cnt("imported_records"),
            "import_jobs": cnt("import_jobs"),
            "legacy_ast_records": cnt("ast_records"),
            "legacy_card_genes": cnt("card_genes"),
            "legacy_who_glass": cnt("who_glass"),
            "legacy_cdc_mic": cnt("cdc_mic"),
            "by_organism_group": by_group,
            "by_quality_state": by_quality,
            "amr_by_evidence_type": amr_by_type,
            "staged_by_status": staged_by_status,
            "generated_at": utc_now(),
        }
    finally:
        conn.close()


@router.get("/sources")
def list_sources():
    conn = get_db_connection(DB_PATH)
    try:
        rows = conn.execute("SELECT * FROM data_sources ORDER BY id").fetchall()
        out = []
        for r in rows:
            d = dict(r)
            imp_cnt = conn.execute(
                "SELECT COUNT(*) FROM imported_records WHERE source_id = ? AND import_status IN ('imported', 'duplicate', 'needs_review')",
                (d["id"],),
            ).fetchone()[0]
            # Include real cached legacy table rows for sources not staged into imported_records
            if imp_cnt == 0 and d["id"] == "who_glass":
                imp_cnt = conn.execute("SELECT COUNT(*) FROM who_glass").fetchone()[0]
            elif imp_cnt == 0 and d["id"] == "cdc":
                imp_cnt = conn.execute("SELECT COUNT(*) FROM cdc_mic").fetchone()[0]
            fail_cnt = conn.execute(
                "SELECT COUNT(*) FROM imported_records WHERE source_id = ? AND import_status IN ('failed', 'rejected')",
                (d["id"],),
            ).fetchone()[0]
            connector = get_connector(d["id"])
            d["imported_records_count"] = int(imp_cnt)
            d["failed_records_count"] = int(fail_cnt)
            d["auth_status"] = _auth_state_for_source(d)
            d["has_connector"] = connector is not None
            d["datasets"] = connector.list_datasets() if connector else []
            out.append(d)
        return {"sources": out}
    finally:
        conn.close()


@router.post("/sources/{source_id}/test")
def test_source_connection(source_id: str, admin: Dict[str, Any] = Depends(require_admin)):
    connector = get_connector(source_id)
    if not connector:
        raise HTTPException(status_code=404, detail=f"No automated connector available for '{source_id}'.")
    res = connector.test_connection()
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
            (
                res.get("status", "unknown"),
                res.get("checked_at", utc_now()),
                res.get("status", "unknown"),
                res.get("message", ""),
                res.get("available_records"),
                source_id,
            ),
        )
        log_audit(conn, actor=admin["username"], action="source_connection_tested", source_id=source_id, details=res)
        conn.commit()
    finally:
        conn.close()
    return {"source_id": source_id, **res}


@router.patch("/sources/{source_id}/config")
def update_source_config(source_id: str, req: SourceConfigRequest, admin: Dict[str, Any] = Depends(require_admin)):
    conn = get_db_connection(DB_PATH)
    try:
        row = conn.execute("SELECT id FROM data_sources WHERE id = ?", (source_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Data source not found.")
        if req.sync_schedule is not None:
            if req.sync_schedule not in {"manual", "daily", "weekly", "monthly"}:
                raise HTTPException(status_code=400, detail="Invalid sync_schedule.")
            conn.execute("UPDATE data_sources SET sync_schedule = ? WHERE id = ?", (req.sync_schedule, source_id))
        if req.enabled is not None:
            conn.execute("UPDATE data_sources SET enabled = ? WHERE id = ?", (1 if req.enabled else 0, source_id))
        log_audit(conn, actor=admin["username"], action="source_config_updated", source_id=source_id, details=req.model_dump(exclude_none=True))
        conn.commit()
        updated = conn.execute("SELECT * FROM data_sources WHERE id = ?", (source_id,)).fetchone()
        return {"source": dict(updated)}
    finally:
        conn.close()


@router.get("/sources/{source_id}/datasets")
def source_datasets(source_id: str):
    connector = get_connector(source_id)
    if not connector:
        raise HTTPException(status_code=404, detail=f"No automated connector available for '{source_id}'.")
    return {"source_id": source_id, "datasets": connector.list_datasets()}


@router.get("/sources/{source_id}/preview")
def preview_dataset(
    source_id: str,
    dataset_id: str = Query(...),
    query: str = Query(""),
    organism_group: Optional[str] = Query(None),
    limit: int = Query(10, ge=1, le=50),
    admin: Dict[str, Any] = Depends(require_admin),
):
    connector = get_connector(source_id)
    if not connector:
        raise HTTPException(status_code=404, detail=f"No connector for '{source_id}'.")
    try:
        records = connector.preview(dataset_id, query=query, organism_group=organism_group, limit=limit)
        # Strip bulky raw_source for compact preview, keep key fields
        slim = []
        for r in records:
            c = {k: v for k, v in r.items() if k != "raw_source"}
            slim.append(c)
        return {"source_id": source_id, "dataset_id": dataset_id, "count": len(slim), "records": slim}
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Preview failed from '{source_id}': {exc}")


@router.post("/imports/start")
def start_import(req: StartImportRequest, admin: Dict[str, Any] = Depends(require_admin)):
    if req.limit < 1 or req.limit > 250:
        raise HTTPException(status_code=400, detail="limit must be between 1 and 250.")
    try:
        job_id = start_connector_import(
            source_id=req.source_id,
            dataset_id=req.dataset_id,
            query=req.query,
            organism_group=req.organism_group,
            limit=req.limit,
            selected_records=req.selected_records,
            initiated_by=admin["username"],
            run_async=True,
        )
        return {"status": "queued", "job_id": job_id}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.post("/imports/upload")
async def upload_dataset(
    source_id: str = Form(...),
    dataset_name: str = Form(""),
    file: UploadFile = File(...),
    admin: Dict[str, Any] = Depends(require_admin),
):
    filename = file.filename or "upload.csv"
    allowed_exts = (".csv", ".tsv", ".tab", ".json", ".ndjson", ".xlsx", ".xls", ".parquet", ".zip")
    if not filename.lower().endswith(allowed_exts):
        raise HTTPException(status_code=400, detail=f"Unsupported file format. Allowed: {', '.join(allowed_exts)}")
    content = await file.read()
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Uploaded file exceeds 50 MB limit.")
    try:
        job_id = start_file_upload_import(
            source_id=source_id,
            filename=filename,
            content=content,
            dataset_name=dataset_name.strip() or filename,
            initiated_by=admin["username"],
            run_async=True,
        )
        return {"status": "queued", "job_id": job_id, "filename": filename}
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Upload import failed: {exc}")


@router.post("/imports/backfill-local")
def trigger_local_backfill(admin: Dict[str, Any] = Depends(require_admin)):
    ids = backfill_existing_local_data(initiated_by=admin["username"], run_async=True)
    return {"status": "queued", **ids}


@router.get("/imports/jobs")
def list_import_jobs(limit: int = Query(50, ge=1, le=200), admin: Dict[str, Any] = Depends(require_admin)):
    conn = get_db_connection(DB_PATH)
    try:
        rows = conn.execute(
            "SELECT * FROM import_jobs ORDER BY started_at DESC LIMIT ?",
            (limit,),
        ).fetchall()
        jobs = []
        for r in rows:
            d = dict(r)
            if d.get("parameters"):
                try:
                    d["parameters"] = json.loads(d["parameters"])
                except Exception:
                    pass
            jobs.append(d)
        return {"jobs": jobs}
    finally:
        conn.close()


@router.get("/imports/jobs/{job_id}")
def get_import_job(job_id: str, admin: Dict[str, Any] = Depends(require_admin)):
    conn = get_db_connection(DB_PATH)
    try:
        row = conn.execute("SELECT * FROM import_jobs WHERE id = ?", (job_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Import job not found.")
        d = dict(row)
        if d.get("parameters"):
            try:
                d["parameters"] = json.loads(d["parameters"])
            except Exception:
                pass
        return {"job": d}
    finally:
        conn.close()


@router.post("/imports/jobs/{job_id}/cancel")
def cancel_import_job(job_id: str, admin: Dict[str, Any] = Depends(require_admin)):
    ok = request_cancel(job_id, actor=admin["username"])
    if not ok:
        raise HTTPException(status_code=400, detail="Job cannot be cancelled (not found or already finished).")
    return {"status": "cancel_requested", "job_id": job_id}


@router.post("/imports/jobs/{job_id}/retry-failed")
def retry_failed_job(job_id: str, admin: Dict[str, Any] = Depends(require_admin)):
    try:
        new_id = start_retry_failed(job_id, initiated_by=admin["username"], run_async=True)
        return {"status": "queued", "retry_job_id": new_id, "original_job_id": job_id}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.get("/imports/jobs/{job_id}/records")
def job_records(
    job_id: str,
    status: Optional[str] = None,
    limit: int = Query(50, ge=1, le=200),
    admin: Dict[str, Any] = Depends(require_admin),
):
    conn = get_db_connection(DB_PATH)
    try:
        if status and status != "all":
            rows = conn.execute(
                "SELECT id, source_id, dataset_name, external_record_id, external_taxonomy_id, import_status, quality_state, validation_errors, microorganism_id, imported_at FROM imported_records WHERE job_id = ? AND import_status = ? ORDER BY id DESC LIMIT ?",
                (job_id, status, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT id, source_id, dataset_name, external_record_id, external_taxonomy_id, import_status, quality_state, validation_errors, microorganism_id, imported_at FROM imported_records WHERE job_id = ? ORDER BY id DESC LIMIT ?",
                (job_id, limit),
            ).fetchall()
        out = []
        for r in rows:
            d = dict(r)
            if d.get("validation_errors"):
                try:
                    d["validation_errors"] = json.loads(d["validation_errors"])
                except Exception:
                    pass
            out.append(d)
        return {"records": out}
    finally:
        conn.close()


@router.post("/imports/records/{record_id}/review")
def review_record(record_id: int, req: ReviewRecordRequest, admin: Dict[str, Any] = Depends(require_admin)):
    allowed = {"Verified", "Source-reported", "Needs review", "Conflicting", "Rejected"}
    if req.quality_state not in allowed:
        raise HTTPException(status_code=400, detail=f"quality_state must be one of {sorted(allowed)}")
    conn = get_db_connection(DB_PATH)
    try:
        row = conn.execute("SELECT id, microorganism_id, source_id FROM imported_records WHERE id = ?", (record_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Imported record not found.")
        conn.execute(
            "UPDATE imported_records SET quality_state = ?, updated_at = ? WHERE id = ?",
            (req.quality_state, utc_now(), record_id),
        )
        if row["microorganism_id"]:
            conn.execute(
                "UPDATE microorganisms SET quality_state = ?, status = CASE WHEN ? = 'Verified' THEN 'active' ELSE status END, updated_at = ? WHERE id = ?",
                (req.quality_state, req.quality_state, utc_now(), row["microorganism_id"]),
            )
        log_audit(conn, actor=admin["username"], action="record_quality_reviewed", source_id=row["source_id"], entity_type="imported_record", entity_id=str(record_id), details={"quality_state": req.quality_state, "notes": req.notes})
        conn.commit()
        return {"status": "updated", "record_id": record_id, "quality_state": req.quality_state}
    finally:
        conn.close()


@router.get("/audit-logs")
def audit_logs(limit: int = Query(100, ge=1, le=500), admin: Dict[str, Any] = Depends(require_admin)):
    conn = get_db_connection(DB_PATH)
    try:
        rows = conn.execute("SELECT * FROM import_audit_log ORDER BY id DESC LIMIT ?", (limit,)).fetchall()
        out = []
        for r in rows:
            d = dict(r)
            if d.get("details"):
                try:
                    d["details"] = json.loads(d["details"])
                except Exception:
                    pass
            out.append(d)
        return {"logs": out}
    finally:
        conn.close()


@router.get("/sync-logs")
def sync_logs(limit: int = Query(50, ge=1, le=200), admin: Dict[str, Any] = Depends(require_admin)):
    conn = get_db_connection(DB_PATH)
    try:
        rows = conn.execute("SELECT * FROM sync_logs ORDER BY id DESC LIMIT ?", (limit,)).fetchall()
        return {"logs": [dict(r) for r in rows]}
    finally:
        conn.close()


@router.post("/sync/run-due")
def trigger_due_syncs(admin: Dict[str, Any] = Depends(require_admin)):
    results = run_due_syncs(force=True)
    return {"status": "completed", "results": results}
