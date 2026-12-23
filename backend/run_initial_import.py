"""
Real Initial Multi-Phase Data Acquisition Runner (Phases A–D).
Connects to legitimate live scientific providers, stages raw records immutably,
validates, standardizes, deduplicates, and imports into the canonical SQLite DB.
Never fabricates data; reports every real connection outcome and exact DB count.
"""

import json
import sys

from backend.connectors.registry import get_connector, list_connector_ids
from backend.db import DB_PATH, get_db_connection, run_migrations, utc_now
from backend.import_engine import backfill_existing_local_data, start_connector_import


def record_connection_tests():
    print("=== TESTING ALL 11 PROVIDER CONNECTORS ===")
    results = []
    for sid in list_connector_ids():
        c = get_connector(sid)
        if not c:
            continue
        res = c.test_connection()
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
                    sid,
                ),
            )
            conn.commit()
        finally:
            conn.close()
        results.append((sid, res.get("status"), res.get("auth_status"), res.get("message")))
        print(f"  [{sid:12s}] {res.get('status'):15s} | {res.get('message')}")
    return results


def print_job_result(job_id: str, label: str):
    conn = get_db_connection(DB_PATH)
    try:
        j = dict(conn.execute("SELECT * FROM import_jobs WHERE id = ?", (job_id,)).fetchone())
        print(
            f"  [{label}] status={j['status']} total={j['total_records']} "
            f"ok={j['successful_records']} dup={j['duplicate_records']} fail={j['failed_records']}"
        )
        if j.get("error_summary"):
            print(f"    errors: {j['error_summary'][:240]}")
    finally:
        conn.close()


def run_all():
    run_migrations(DB_PATH)
    record_connection_tests()

    print("\n=== PHASE A: FOUNDATIONAL TAXONOMY (ALL ORGANISM GROUPS) ===")
    jobs = [
        ("ncbi", "taxonomy", {"query": "", "limit": 25}, "NCBI Taxonomy (Multi-group seeds)"),
        ("uniprot", "taxonomy", {"query": "Candida", "limit": 15}, "UniProt Taxonomy (Candida)"),
        ("uniprot", "taxonomy", {"query": "Plasmodium falciparum", "limit": 5}, "UniProt Taxonomy (Plasmodium)"),
        ("gbif", "species_backbone", {"query": "Aspergillus fumigatus", "limit": 5}, "GBIF (Aspergillus)"),
        ("gbif", "species_backbone", {"query": "Methanobrevibacter smithii", "limit": 5}, "GBIF (Archaea)"),
        ("embl_ebi", "ena_taxon", {"query": "Pseudomonas aeruginosa", "limit": 5}, "ENA Taxonomy (P. aeruginosa)"),
    ]
    for sid, ds, kw, lbl in jobs:
        try:
            jid = start_connector_import(sid, ds, initiated_by="initial_import", run_async=False, **kw)
            print_job_result(jid, lbl)
        except Exception as exc:
            print(f"  [{lbl}] FAILED: {exc}")

    print("\n=== PHASE B: GENOME METADATA (SELECTIVE, NO ARCHIVE BLOAT) ===")
    genome_jobs = [
        ("ncbi", "genomes", {"query": "562", "limit": 10}, "NCBI Genomes (E. coli)"),
        ("ncbi", "genomes", {"query": "573", "limit": 10}, "NCBI Genomes (K. pneumoniae)"),
        ("ncbi", "genomes", {"query": "498019", "limit": 5}, "NCBI Genomes (Candida auris)"),
        ("embl_ebi", "ena_assemblies", {"query": "1280", "limit": 8}, "ENA Assemblies (S. aureus)"),
        ("bvbrc", "genomes", {"query": "Escherichia coli", "limit": 8}, "BV-BRC Genomes (E. coli)"),
    ]
    for sid, ds, kw, lbl in genome_jobs:
        try:
            jid = start_connector_import(sid, ds, initiated_by="initial_import", run_async=False, **kw)
            print_job_result(jid, lbl)
        except Exception as exc:
            print(f"  [{lbl}] FAILED: {exc}")

    print("\n=== PHASE C: AMR INFORMATION (LOCAL BACKFILL + AMRFinderPlus) ===")
    bf = backfill_existing_local_data(initiated_by="initial_import", run_async=False)
    print_job_result(bf["bvbrc_job_id"], "BV-BRC local ast_records backfill")
    print_job_result(bf["card_job_id"], "CARD v4.0.2 local card_genes backfill")
    try:
        jid = start_connector_import("ncbi", "amrfinderplus", query="", limit=40, initiated_by="initial_import", run_async=False)
        print_job_result(jid, "NCBI AMRFinderPlus Reference Catalog (sample 40)")
    except Exception as exc:
        print(f"  [NCBI AMRFinderPlus] FAILED: {exc}")

    print("\n=== PHASE D: BIOLOGICAL CHARACTERISTICS (EMBL-EBI BIOSAMPLES) ===")
    try:
        jid = start_connector_import("embl_ebi", "biosamples", query="Klebsiella pneumoniae", limit=10, initiated_by="initial_import", run_async=False)
        print_job_result(jid, "EMBL-EBI BioSamples (K. pneumoniae)")
    except Exception as exc:
        print(f"  [EMBL-EBI BioSamples] FAILED: {exc}")

    print("\n=== FINAL VERIFIED DATABASE COUNTS ===")
    conn = get_db_connection(DB_PATH)
    try:
        for tbl in [
            "microorganisms",
            "microorganism_synonyms",
            "microorganism_external_ids",
            "microorganism_strains",
            "microorganism_characteristics",
            "microorganism_genomes",
            "antimicrobial_resistance",
            "data_references",
            "imported_records",
            "import_jobs",
            "import_audit_log",
            "ast_records",
            "card_genes",
            "who_glass",
            "cdc_mic",
        ]:
            c = conn.execute(f'SELECT COUNT(*) FROM "{tbl}"').fetchone()[0]
            print(f"  {tbl:32s}: {c:,}")
        groups = conn.execute("SELECT organism_group, COUNT(*) FROM microorganisms GROUP BY organism_group ORDER BY 2 DESC").fetchall()
        print("  By organism_group:", {r[0]: r[1] for r in groups})
        ev = conn.execute("SELECT evidence_type, COUNT(*) FROM antimicrobial_resistance GROUP BY evidence_type").fetchall()
        print("  AMR by evidence_type:", {r[0]: r[1] for r in ev})
        st = conn.execute("SELECT import_status, COUNT(*) FROM imported_records GROUP BY import_status").fetchall()
        print("  Staged by status:", {r[0]: r[1] for r in st})
    finally:
        conn.close()


if __name__ == "__main__":
    run_all()
