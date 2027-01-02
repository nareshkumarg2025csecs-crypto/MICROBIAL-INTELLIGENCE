"""
Background Data Acquisition, Staging, Validation, Deduplication & Import Engine.

Implements:
  Provider -> Retrieve -> Parse -> Validate -> Standardize -> Deduplicate
           -> Stage (imported_records) -> Import (canonical DB) -> Audit Log

- Uses real background threads (ThreadPoolExecutor) so large imports never freeze the API.
- Tracks real job progress, cancel flags, failures, duplicates, and checkpoints in SQLite.
- Preserves raw source records immutably inside imported_records.original_data.
- Supports retrying failed/needs_review records and non-destructive backfill of existing
  ast_records (BV-BRC) and card_genes (CARD v4.0.2).
"""

import json
import threading
import uuid
from concurrent.futures import ThreadPoolExecutor
from typing import Any, Dict, List, Optional

from backend.connectors.base import parse_tabular_file
from backend.connectors.registry import get_connector
from backend.db import DB_PATH, get_db_connection, log_audit, utc_now
from backend.standardization import (
    clean_str,
    upsert_canonical_record,
    validate_record,
)

EXECUTOR = ThreadPoolExecutor(max_workers=3, thread_name_prefix="import-worker")
_ACTIVE_LOCKS: Dict[str, threading.Event] = {}


def _update_job(job_id: str, **fields: Any) -> None:
    if not fields:
        return
    conn = get_db_connection(DB_PATH)
    try:
        set_clause = ", ".join(f"{k} = ?" for k in fields)
        conn.execute(
            f"UPDATE import_jobs SET {set_clause} WHERE id = ?",
            list(fields.values()) + [job_id],
        )
        conn.commit()
    finally:
        conn.close()


def _create_job_row(
    source_id: str,
    dataset_name: str,
    entity_type: str,
    initiated_by: str,
    parameters: Dict[str, Any],
    total_records: int = 0,
) -> str:
    job_id = str(uuid.uuid4())
    conn = get_db_connection(DB_PATH)
    try:
        conn.execute(
            """
            INSERT INTO import_jobs (
                id, source_id, dataset_name, entity_type, initiated_by,
                total_records, processed_records, successful_records,
                failed_records, duplicate_records, skipped_records,
                status, current_operation, progress_pct, cancel_requested,
                parameters, started_at
            ) VALUES (?, ?, ?, ?, ?, ?, 0, 0, 0, 0, 0, 'queued', 'Queued for background import', 0.0, 0, ?, ?)
            """,
            (
                job_id,
                source_id,
                dataset_name,
                entity_type,
                initiated_by,
                total_records,
                json.dumps(parameters, default=str),
                utc_now(),
            ),
        )
        log_audit(
            conn,
            actor=initiated_by,
            action="import_job_created",
            job_id=job_id,
            source_id=source_id,
            entity_type=entity_type,
            entity_id=job_id,
            details={"dataset_name": dataset_name, "parameters": parameters},
        )
        conn.commit()
    finally:
        conn.close()
    return job_id


def request_cancel(job_id: str, actor: str) -> bool:
    conn = get_db_connection(DB_PATH)
    try:
        row = conn.execute("SELECT status, source_id FROM import_jobs WHERE id = ?", (job_id,)).fetchone()
        if not row:
            return False
        if row["status"] not in {"queued", "running"}:
            return False
        conn.execute(
            "UPDATE import_jobs SET cancel_requested = 1, current_operation = 'Cancellation requested…' WHERE id = ?",
            (job_id,),
        )
        log_audit(conn, actor=actor, action="import_job_cancel_requested", job_id=job_id, source_id=row["source_id"])
        conn.commit()
        evt = _ACTIVE_LOCKS.get(job_id)
        if evt:
            evt.set()
        return True
    finally:
        conn.close()


def _process_single_record(
    conn,
    job_id: str,
    source_id: str,
    dataset_name: str,
    record: Dict[str, Any],
) -> str:
    """
    Validates, stages immutably, deduplicates, and upserts one record.
    Returns one of: 'imported', 'duplicate', 'rejected', 'failed', 'needs_review'.
    """
    now = utc_now()
    raw_payload = record.get("raw_source") if record.get("raw_source") is not None else record
    ext_id = clean_str(record.get("external_record_id")) or f"missing:{uuid.uuid4().hex[:8]}"
    ext_taxid = clean_str(record.get("taxonomy_id"))

    quality_state, issues = validate_record(record)
    if quality_state == "Rejected":
        conn.execute(
            """
            INSERT INTO imported_records (
                job_id, source_id, dataset_name, external_record_id, external_taxonomy_id,
                original_data, normalized_data, import_status, quality_state,
                validation_errors, microorganism_id, imported_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 'rejected', 'Rejected', ?, NULL, ?, ?)
            ON CONFLICT(source_id, external_record_id) DO UPDATE SET
                job_id=excluded.job_id,
                import_status='rejected',
                quality_state='Rejected',
                validation_errors=excluded.validation_errors,
                updated_at=excluded.updated_at
            """,
            (
                job_id,
                source_id,
                dataset_name,
                ext_id,
                ext_taxid,
                json.dumps(raw_payload, default=str),
                json.dumps({k: v for k, v in record.items() if k != "raw_source"}, default=str),
                json.dumps(issues),
                now,
                now,
            ),
        )
        return "rejected"

    # Check if this exact external record was already imported before
    prev_stage = conn.execute(
        "SELECT id, import_status, microorganism_id FROM imported_records WHERE source_id = ? AND external_record_id = ?",
        (source_id, ext_id),
    ).fetchone()
    if prev_stage and prev_stage["import_status"] in {"imported", "duplicate"}:
        conn.execute(
            "UPDATE imported_records SET job_id = ?, updated_at = ? WHERE id = ?",
            (job_id, now, prev_stage["id"]),
        )
        return "duplicate"

    # Upsert into canonical DB inside caller transaction
    microorg_id, is_dup_entity, conflict_summary = upsert_canonical_record(
        conn, source_id, record, quality_state
    )
    final_quality = "Conflicting" if conflict_summary else quality_state
    if conflict_summary:
        issues.append(conflict_summary)
    final_status = "needs_review" if final_quality in {"Needs review", "Conflicting"} else ("duplicate" if is_dup_entity and not record.get("genomes") and not record.get("amr_records") else "imported")

    norm_clean = {k: v for k, v in record.items() if k != "raw_source"}
    conn.execute(
        """
        INSERT INTO imported_records (
            job_id, source_id, dataset_name, external_record_id, external_taxonomy_id,
            original_data, normalized_data, import_status, quality_state,
            validation_errors, microorganism_id, imported_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(source_id, external_record_id) DO UPDATE SET
            job_id=excluded.job_id,
            normalized_data=excluded.normalized_data,
            import_status=excluded.import_status,
            quality_state=excluded.quality_state,
            validation_errors=excluded.validation_errors,
            microorganism_id=excluded.microorganism_id,
            updated_at=excluded.updated_at
        """,
        (
            job_id,
            source_id,
            dataset_name,
            ext_id,
            ext_taxid,
            json.dumps(raw_payload, default=str),
            json.dumps(norm_clean, default=str),
            final_status,
            final_quality,
            json.dumps(issues) if issues else None,
            microorg_id,
            now,
            now,
        ),
    )
    return final_status


def _run_batch(
    job_id: str,
    source_id: str,
    dataset_name: str,
    records: List[Dict[str, Any]],
    actor: str,
    cancel_evt: threading.Event,
) -> None:
    total = len(records)
    processed = successful = failed = duplicates = skipped = 0
    errors: List[str] = []

    _update_job(
        job_id,
        status="running",
        total_records=total,
        current_operation=f"Processing {total} records from {source_id}/{dataset_name}",
        progress_pct=0.0,
    )

    conn = get_db_connection(DB_PATH)
    try:
        for idx, rec in enumerate(records, start=1):
            if cancel_evt.is_set():
                conn.commit()
                _update_job(
                    job_id,
                    status="cancelled",
                    processed_records=processed,
                    successful_records=successful,
                    failed_records=failed,
                    duplicate_records=duplicates,
                    skipped_records=total - processed,
                    current_operation="Cancelled by administrator",
                    completed_at=utc_now(),
                )
                return

            try:
                outcome = _process_single_record(conn, job_id, source_id, dataset_name, rec)
                if outcome in {"imported", "needs_review"}:
                    successful += 1
                elif outcome == "duplicate":
                    duplicates += 1
                elif outcome == "rejected":
                    failed += 1
                    errors.append(f"Row {idx} rejected ({rec.get('external_record_id', 'unknown')})")
                else:
                    skipped += 1
            except Exception as exc:
                failed += 1
                msg = f"Row {idx} error ({rec.get('external_record_id', 'unknown')}): {exc}"
                errors.append(msg)
                now = utc_now()
                ext_id = clean_str(rec.get("external_record_id")) or f"failed:{job_id}:{idx}"
                conn.execute(
                    """
                    INSERT INTO imported_records (
                        job_id, source_id, dataset_name, external_record_id, external_taxonomy_id,
                        original_data, normalized_data, import_status, quality_state,
                        validation_errors, microorganism_id, imported_at, updated_at
                    ) VALUES (?, ?, ?, ?, NULL, ?, NULL, 'failed', 'Needs review', ?, NULL, ?, ?)
                    ON CONFLICT(source_id, external_record_id) DO UPDATE SET
                        job_id=excluded.job_id,
                        import_status='failed',
                        validation_errors=excluded.validation_errors,
                        updated_at=excluded.updated_at
                    """,
                    (
                        job_id,
                        source_id,
                        dataset_name,
                        ext_id,
                        json.dumps(rec.get("raw_source", rec), default=str),
                        json.dumps([str(exc)]),
                        now,
                        now,
                    ),
                )

            processed += 1
            if idx % 25 == 0 or idx == total:
                conn.commit()
                pct = round((processed / max(total, 1)) * 100.0, 1)
                _update_job(
                    job_id,
                    processed_records=processed,
                    successful_records=successful,
                    failed_records=failed,
                    duplicate_records=duplicates,
                    skipped_records=skipped,
                    progress_pct=pct,
                    current_operation=f"Processed {processed}/{total} records",
                )

        final_status = "completed" if failed == 0 else ("completed_with_errors" if successful + duplicates > 0 else "failed")
        err_summary = "; ".join(errors[:10]) if errors else None
        now = utc_now()
        conn.execute(
            """
            UPDATE data_sources
            SET last_successful_sync = CASE WHEN ? > 0 OR ? > 0 THEN ? ELSE last_successful_sync END,
                last_checked = ?,
                last_error = ?,
                connection_status = CASE WHEN ? = 'failed' THEN 'degraded' ELSE 'connected' END
            WHERE id = ?
            """,
            (successful, duplicates, now, now, err_summary, final_status, source_id),
        )
        log_audit(
            conn,
            actor=actor,
            action="import_job_finished",
            job_id=job_id,
            source_id=source_id,
            entity_type=dataset_name,
            entity_id=job_id,
            details={
                "status": final_status,
                "total": total,
                "successful": successful,
                "duplicates": duplicates,
                "failed": failed,
            },
        )
        conn.commit()
        _update_job(
            job_id,
            status=final_status,
            processed_records=processed,
            successful_records=successful,
            failed_records=failed,
            duplicate_records=duplicates,
            skipped_records=skipped,
            progress_pct=100.0,
            current_operation=f"Finished: {successful} imported, {duplicates} duplicate, {failed} failed/rejected",
            completed_at=now,
            error_summary=err_summary,
        )
    except Exception as exc:
        conn.rollback()
        _update_job(
            job_id,
            status="failed",
            current_operation=f"Fatal error: {exc}",
            error_summary=str(exc),
            completed_at=utc_now(),
        )
    finally:
        conn.close()
        _ACTIVE_LOCKS.pop(job_id, None)


def start_connector_import(
    source_id: str,
    dataset_id: str,
    *,
    query: str = "",
    organism_group: Optional[str] = None,
    limit: int = 25,
    selected_records: Optional[List[Dict[str, Any]]] = None,
    initiated_by: str = "admin",
    run_async: bool = True,
) -> str:
    connector = get_connector(source_id)
    if not connector:
        raise ValueError(f"Unknown connector: {source_id}")

    ds_meta = next((d for d in connector.list_datasets() if d["id"] == dataset_id), None)
    entity_type = ds_meta["entity_type"] if ds_meta else "mixed"
    job_id = _create_job_row(
        source_id=source_id,
        dataset_name=dataset_id,
        entity_type=entity_type,
        initiated_by=initiated_by,
        parameters={"query": query, "organism_group": organism_group, "limit": limit, "selected_count": len(selected_records) if selected_records else None},
        total_records=len(selected_records) if selected_records else 0,
    )
    cancel_evt = threading.Event()
    _ACTIVE_LOCKS[job_id] = cancel_evt

    def worker():
        try:
            _update_job(job_id, status="running", current_operation=f"Retrieving records from {source_id}/{dataset_id}…")
            if selected_records is not None:
                records = selected_records
            else:
                records = list(
                    connector.fetch_records(
                        dataset_id,
                        query=query,
                        organism_group=organism_group,
                        limit=limit,
                    )
                )
            _run_batch(job_id, source_id, dataset_id, records, initiated_by, cancel_evt)
        except Exception as exc:
            _update_job(
                job_id,
                status="failed",
                current_operation=f"Retrieval failed: {exc}",
                error_summary=str(exc),
                completed_at=utc_now(),
            )
            conn = get_db_connection(DB_PATH)
            try:
                conn.execute("UPDATE data_sources SET last_error = ?, last_checked = ? WHERE id = ?", (str(exc), utc_now(), source_id))
                log_audit(conn, actor=initiated_by, action="import_job_failed", job_id=job_id, source_id=source_id, details={"error": str(exc)})
                conn.commit()
            finally:
                conn.close()
            _ACTIVE_LOCKS.pop(job_id, None)

    if run_async:
        EXECUTOR.submit(worker)
    else:
        worker()
    return job_id


def start_file_upload_import(
    source_id: str,
    filename: str,
    content: bytes,
    *,
    dataset_name: Optional[str] = None,
    initiated_by: str = "admin",
    run_async: bool = True,
) -> str:
    connector = get_connector(source_id)
    if not connector:
        raise ValueError(f"Unknown connector: {source_id}")

    rows = parse_tabular_file(content, filename)
    ds_name = dataset_name or filename
    job_id = _create_job_row(
        source_id=source_id,
        dataset_name=ds_name,
        entity_type="file_import",
        initiated_by=initiated_by,
        parameters={"filename": filename, "row_count": len(rows)},
        total_records=len(rows),
    )
    cancel_evt = threading.Event()
    _ACTIVE_LOCKS[job_id] = cancel_evt

    def worker():
        try:
            mapped = [connector.map_uploaded_row(r, ds_name, idx) for idx, r in enumerate(rows, start=1)]
            _run_batch(job_id, source_id, ds_name, mapped, initiated_by, cancel_evt)
        except Exception as exc:
            _update_job(
                job_id,
                status="failed",
                current_operation=f"File import error: {exc}",
                error_summary=str(exc),
                completed_at=utc_now(),
            )
            _ACTIVE_LOCKS.pop(job_id, None)

    if run_async:
        EXECUTOR.submit(worker)
    else:
        worker()
    return job_id


def start_retry_failed(job_id: str, initiated_by: str = "admin", run_async: bool = True) -> str:
    conn = get_db_connection(DB_PATH)
    try:
        job = conn.execute("SELECT * FROM import_jobs WHERE id = ?", (job_id,)).fetchone()
        if not job:
            raise ValueError(f"Job not found: {job_id}")
        failed_rows = conn.execute(
            """
            SELECT external_record_id, normalized_data, original_data
            FROM imported_records
            WHERE job_id = ? AND import_status IN ('failed', 'rejected')
            """,
            (job_id,),
        ).fetchall()
    finally:
        conn.close()

    if not failed_rows:
        raise ValueError("No failed or rejected records to retry in this job.")

    records: List[Dict[str, Any]] = []
    for r in failed_rows:
        norm = json.loads(r["normalized_data"]) if r["normalized_data"] else json.loads(r["original_data"])
        norm["raw_source"] = json.loads(r["original_data"])
        records.append(norm)

    new_job_id = _create_job_row(
        source_id=job["source_id"],
        dataset_name=f"retry:{job['dataset_name']}",
        entity_type=job["entity_type"],
        initiated_by=initiated_by,
        parameters={"retry_of_job_id": job_id, "record_count": len(records)},
        total_records=len(records),
    )
    cancel_evt = threading.Event()
    _ACTIVE_LOCKS[new_job_id] = cancel_evt

    def worker():
        _run_batch(new_job_id, job["source_id"], f"retry:{job['dataset_name']}", records, initiated_by, cancel_evt)

    if run_async:
        EXECUTOR.submit(worker)
    else:
        worker()
    return new_job_id


def backfill_existing_local_data(initiated_by: str = "system", run_async: bool = True, max_ast: int = 15000, max_card: int = 7000) -> Dict[str, str]:
    """
    Non-destructively indexes existing authentic local tables (`ast_records` from BV-BRC
    and `card_genes` from CARD v4.0.2) into the new canonical schema without altering or
    deleting any existing table.
    """
    bvbrc_job = _create_job_row(
        source_id="bvbrc",
        dataset_name="local_ast_records_backfill",
        entity_type="amr_phenotypes",
        initiated_by=initiated_by,
        parameters={"table": "ast_records", "max_rows": max_ast},
    )
    card_job = _create_job_row(
        source_id="card",
        dataset_name="local_card_genes_backfill",
        entity_type="amr_reference",
        initiated_by=initiated_by,
        parameters={"table": "card_genes", "max_rows": max_card},
    )

    known_taxids = {
        "Escherichia coli": ("562", "Bacteria", "Pseudomonadota", "Gammaproteobacteria", "Enterobacterales", "Enterobacteriaceae", "Escherichia", "Gram-negative"),
        "Klebsiella pneumoniae": ("573", "Bacteria", "Pseudomonadota", "Gammaproteobacteria", "Enterobacterales", "Enterobacteriaceae", "Klebsiella", "Gram-negative"),
        "Staphylococcus aureus": ("1280", "Bacteria", "Bacillota", "Bacilli", "Bacillales", "Staphylococcaceae", "Staphylococcus", "Gram-positive"),
    }

    def run_bvbrc():
        cancel_evt = threading.Event()
        _ACTIVE_LOCKS[bvbrc_job] = cancel_evt
        conn = get_db_connection(DB_PATH)
        try:
            has = conn.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='ast_records'").fetchone()
            rows = conn.execute("SELECT * FROM ast_records LIMIT ?", (max_ast,)).fetchall() if has else []
        finally:
            conn.close()

        records: List[Dict[str, Any]] = []
        for r in rows:
            d = dict(r)
            sp = d.get("microorganism")
            meta = known_taxids.get(sp)
            rec_id = d.get("record_id") or d.get("source_record_id")
            records.append(
                {
                    "external_record_id": f"bvbrc:local:{rec_id}",
                    "taxonomy_id": meta[0] if meta else None,
                    "ncbi_taxid": meta[0] if meta else None,
                    "taxonomy_authority": "ncbi" if meta else "bvbrc",
                    "scientific_name": sp,
                    "rank": "species",
                    "domain": meta[1] if meta else "Bacteria",
                    "phylum": meta[2] if meta else None,
                    "class_name": meta[3] if meta else None,
                    "order_name": meta[4] if meta else None,
                    "family": meta[5] if meta else None,
                    "genus": meta[6] if meta else None,
                    "species": sp,
                    "gram_stain": meta[7] if meta else None,
                    "strain_name": clean_str(d.get("microorganism_strain")),
                    "isolation_source": clean_str(d.get("specimen_type")),
                    "geographic_origin": clean_str(d.get("country")),
                    "external_ids": (
                        [{"id_type": "ncbi_taxid", "external_id": meta[0]}, {"id_type": "bvbrc_taxon_id", "external_id": meta[0]}]
                        if meta
                        else []
                    ),
                    "genomes": (
                        [
                            {
                                "accession": clean_str(d.get("genome_id")),
                                "biosample_accession": clean_str(d.get("biosample_accession")),
                                "isolation_source": clean_str(d.get("specimen_type")),
                                "geographic_origin": clean_str(d.get("country")),
                                "collection_date": clean_str(d.get("collection_date")),
                            }
                        ]
                        if clean_str(d.get("genome_id"))
                        else []
                    ),
                    "amr_records": [
                        {
                            "external_record_id": f"bvbrc:local:{rec_id}",
                            "antibiotic": clean_str(d.get("antibiotic_name")),
                            "antibiotic_class": clean_str(d.get("antibiotic_class")),
                            "resistance_gene": clean_str(d.get("resistance_gene")),
                            "phenotype": clean_str(d.get("susceptibility_result")),
                            "interpretation": clean_str(d.get("susceptibility_result")),
                            "mic_value": clean_str(d.get("MIC_value")),
                            "mic_unit": clean_str(d.get("MIC_unit")),
                            "measurement_sign": clean_str(d.get("measurement_sign")),
                            "testing_method": clean_str(d.get("AST_testing_method")),
                            "interpretation_standard": clean_str(d.get("interpretation_standard")),
                            "evidence_type": "phenotypic",
                        }
                    ],
                    "references": [
                        {
                            "external_accession": str(d.get("source_record_id") or rec_id),
                            "title": f"BV-BRC Lab AST Record {rec_id}",
                            "publication_url": f"https://www.bv-brc.org/view/Genome/{d.get('genome_id')}" if d.get("genome_id") else "https://www.bv-brc.org/",
                            "license": "Open access (BV-BRC / PATRIC citation)",
                            "provenance": "Backfilled from existing local ast_records table",
                        }
                    ],
                    "raw_source": d,
                }
            )
        _run_batch(bvbrc_job, "bvbrc", "local_ast_records_backfill", records, initiated_by, cancel_evt)

    def run_card():
        cancel_evt = threading.Event()
        _ACTIVE_LOCKS[card_job] = cancel_evt
        conn = get_db_connection(DB_PATH)
        try:
            has = conn.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='card_genes'").fetchone()
            rows = conn.execute("SELECT * FROM card_genes LIMIT ?", (max_card,)).fetchall() if has else []
        finally:
            conn.close()

        records: List[Dict[str, Any]] = []
        for r in rows:
            d = dict(r)
            aro = d.get("aro_accession") or d.get("record_id")
            records.append(
                {
                    "external_record_id": f"card:{aro}",
                    "scientific_name": None,
                    "resistance_gene": d.get("resistance_gene"),
                    "amr_records": [
                        {
                            "external_record_id": f"card:{aro}",
                            "antibiotic_class": clean_str(d.get("drug_class")),
                            "resistance_gene": clean_str(d.get("resistance_gene")),
                            "resistance_mechanism": clean_str(d.get("resistance_mechanism")),
                            "evidence_type": "reference_ontology",
                        }
                    ],
                    "raw_source": d,
                }
            )
        _run_batch(card_job, "card", "local_card_genes_backfill", records, initiated_by, cancel_evt)

    if run_async:
        EXECUTOR.submit(run_bvbrc)
        EXECUTOR.submit(run_card)
    else:
        run_bvbrc()
        run_card()
    return {"bvbrc_job_id": bvbrc_job, "card_job_id": card_job}
