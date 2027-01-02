"""
Automated test suite for the Global Microorganism Data Aggregation & Import Platform.
Tests use an isolated temporary SQLite database so production data is never touched.
"""

import io
import json
import zipfile
from pathlib import Path

import pandas as pd
import pytest
from fastapi.testclient import TestClient

import backend.auth as auth_mod
import backend.db as db_mod
import backend.import_engine as engine_mod
import backend.routers.auth_router as auth_router_mod
import backend.routers.datacenter_router as dc_router_mod
import backend.routers.explorer_router as exp_router_mod
from backend.connectors.base import parse_tabular_file
from backend.main import app
from backend.standardization import (
    infer_organism_group,
    normalize_name,
    normalize_strain,
    upsert_canonical_record,
    validate_record,
)


@pytest.fixture()
def temp_db(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    db_file = tmp_path / "test_mi.db"
    monkeypatch.setattr(db_mod, "DB_PATH", db_file)
    monkeypatch.setattr(auth_mod, "DB_PATH", db_file)
    monkeypatch.setattr(engine_mod, "DB_PATH", db_file)
    monkeypatch.setattr(auth_router_mod, "DB_PATH", db_file)
    monkeypatch.setattr(dc_router_mod, "DB_PATH", db_file)
    monkeypatch.setattr(exp_router_mod, "DB_PATH", db_file)
    # Use ephemeral secret file inside tmp_path
    monkeypatch.setattr(auth_mod, "SECRET_FILE", tmp_path / ".auth_secret")
    db_mod.run_migrations(db_file)
    return db_file


def test_migrations_idempotent_and_preserves_legacy(temp_db: Path):
    conn = db_mod.get_db_connection(temp_db)
    conn.execute("CREATE TABLE legacy_keep (id INTEGER PRIMARY KEY, note TEXT)")
    conn.execute("INSERT INTO legacy_keep (note) VALUES ('do_not_delete')")
    conn.commit()
    conn.close()

    applied = db_mod.run_migrations(temp_db)
    assert applied == []  # already applied
    conn = db_mod.get_db_connection(temp_db)
    assert conn.execute("SELECT note FROM legacy_keep").fetchone()[0] == "do_not_delete"
    assert conn.execute("SELECT COUNT(*) FROM data_sources").fetchone()[0] >= 11
    conn.close()


def test_normalization_and_organism_group_inference():
    assert normalize_name("  Escherichia   COLI ") == "escherichia coli"
    assert normalize_strain("ATCC-25922 / K-12") == "atcc25922k12"
    assert infer_organism_group({"domain": "Bacteria", "phylum": "Pseudomonadota"}) == "Bacteria"
    assert infer_organism_group({"domain": "Viruses", "family": "Coronaviridae"}) == "Virus"
    assert infer_organism_group({"domain": "Archaea", "phylum": "Euryarchaeota"}) == "Archaea"
    assert infer_organism_group({"kingdom": "Fungi", "scientific_name": "Candida auris"}) == "Yeast"
    assert infer_organism_group({"kingdom": "Fungi", "scientific_name": "Aspergillus fumigatus"}) == "Fungus"
    assert infer_organism_group({"phylum": "Apicomplexa", "scientific_name": "Plasmodium falciparum"}) == "Parasite"
    assert infer_organism_group({"scientific_name": "Unknown sp."}) == "Other"


def test_validation_never_auto_verifies_and_rejects_bad_rows():
    ok_state, issues = validate_record(
        {"external_record_id": "ncbi:tax:562", "scientific_name": "Escherichia coli", "taxonomy_id": "562"}
    )
    assert ok_state == "Source-reported"  # Never auto-marked Verified
    assert issues == []

    bad_state, bad_issues = validate_record({"external_record_id": "", "scientific_name": ""})
    assert bad_state == "Rejected"
    assert len(bad_issues) >= 2

    warn_state, warn_issues = validate_record(
        {
            "external_record_id": "x:1",
            "scientific_name": "Escherichia coli",
            "genus": "Klebsiella",
            "species": "Escherichia coli",
        }
    )
    assert warn_state == "Needs review"
    assert any("genus" in i.lower() for i in warn_issues)


def test_dedup_strain_isolation_and_conflict_detection(temp_db: Path):
    conn = db_mod.get_db_connection(temp_db)
    # 1. Insert E. coli strain K-12 from NCBI
    id1, dup1, conf1 = upsert_canonical_record(
        conn,
        "ncbi",
        {
            "external_record_id": "ncbi:tax:562:k12",
            "taxonomy_id": "562",
            "taxonomy_authority": "ncbi",
            "scientific_name": "Escherichia coli",
            "domain": "Bacteria",
            "phylum": "Pseudomonadota",
            "strain_name": "K-12",
        },
        "Source-reported",
    )
    assert id1 is not None and not dup1 and conf1 is None

    # 2. Import E. coli strain O157:H7 from ENA — MUST link same species but keep DISTINCT strain!
    id2, dup2, conf2 = upsert_canonical_record(
        conn,
        "embl_ebi",
        {
            "external_record_id": "ena:tax:562:o157",
            "taxonomy_id": "562",
            "taxonomy_authority": "ncbi",
            "scientific_name": "Escherichia coli",
            "domain": "Bacteria",
            "phylum": "Proteobacteria",  # conflicting older phylum name
            "strain_name": "O157:H7",
        },
        "Source-reported",
    )
    conn.commit()
    assert id2 == id1
    assert dup2 is True
    assert conf2 is not None and "phylum" in conf2

    # Verify DB: 1 canonical microorganism, 2 distinct strains, conflict flagged, original phylum preserved
    assert conn.execute("SELECT COUNT(*) FROM microorganisms").fetchone()[0] == 1
    assert conn.execute("SELECT COUNT(*) FROM microorganism_strains").fetchone()[0] == 2
    org = dict(conn.execute("SELECT * FROM microorganisms WHERE id = ?", (id1,)).fetchone())
    assert org["phylum"] == "Pseudomonadota"
    assert org["quality_state"] == "Conflicting"
    conn.close()


def test_file_parsers_csv_tsv_json_xlsx_parquet_zip():
    df = pd.DataFrame([{"scientific_name": "Candida auris", "taxonomy_id": "498019"}])

    # CSV
    rows_csv = parse_tabular_file(df.to_csv(index=False).encode("utf-8"), "data.csv")
    assert rows_csv[0]["scientific_name"] == "Candida auris"

    # TSV
    rows_tsv = parse_tabular_file(df.to_csv(index=False, sep="\t").encode("utf-8"), "data.tsv")
    assert rows_tsv[0]["taxonomy_id"] == "498019"

    # JSON
    rows_json = parse_tabular_file(json.dumps({"results": [{"scientific_name": "SARS-CoV-2"}]}).encode("utf-8"), "data.json")
    assert rows_json[0]["scientific_name"] == "SARS-CoV-2"

    # Excel
    xbuf = io.BytesIO()
    df.to_excel(xbuf, index=False)
    rows_xlsx = parse_tabular_file(xbuf.getvalue(), "data.xlsx")
    assert rows_xlsx[0]["scientific_name"] == "Candida auris"

    # Parquet
    pbuf = io.BytesIO()
    df.to_parquet(pbuf, index=False)
    rows_pq = parse_tabular_file(pbuf.getvalue(), "data.parquet")
    assert rows_pq[0]["scientific_name"] == "Candida auris"

    # ZIP (with zip-slip entry skipped!)
    zbuf = io.BytesIO()
    with zipfile.ZipFile(zbuf, "w") as zf:
        zf.writestr("../evil.csv", "scientific_name\nEvil")
        zf.writestr("ok.csv", df.to_csv(index=False))
    rows_zip = parse_tabular_file(zbuf.getvalue(), "bundle.zip")
    assert len(rows_zip) == 1
    assert rows_zip[0]["scientific_name"] == "Candida auris"


def test_auth_rbac_explorer_and_license_export(temp_db: Path):
    client = TestClient(app)

    # First user becomes admin
    r1 = client.post(
        "/api/v1/auth/register",
        json={"username": "admin1", "email": "admin1@example.org", "password": "StrongPassword123!"},
    )
    assert r1.status_code == 201
    assert r1.json()["user"]["role"] == "admin"
    admin_hdr = {"Authorization": f"Bearer {r1.json()['access_token']}"}

    # Second user becomes researcher
    r2 = client.post(
        "/api/v1/auth/register",
        json={"username": "res1", "email": "res1@example.org", "password": "StrongPassword123!"},
    )
    assert r2.status_code == 201
    assert r2.json()["user"]["role"] == "researcher"
    res_hdr = {"Authorization": f"Bearer {r2.json()['access_token']}"}

    # Unauthenticated & researcher MUST be blocked from admin import endpoints
    assert client.post("/api/v1/datacenter/imports/start", json={"source_id": "ncbi", "dataset_id": "taxonomy"}).status_code == 401
    assert client.post("/api/v1/datacenter/imports/start", json={"source_id": "ncbi", "dataset_id": "taxonomy"}, headers=res_hdr).status_code == 403
    assert client.get("/api/v1/datacenter/audit-logs", headers=res_hdr).status_code == 403

    # Upload an open-licensed CSV (gbif) and a redistribution-restricted CSV (mycobank)
    open_csv = b"scientific_name,taxonomy_id,domain\nAspergillus fumigatus,5085,Eukaryota\n"
    u1 = client.post(
        "/api/v1/datacenter/imports/upload",
        data={"source_id": "gbif", "dataset_name": "test_open"},
        files={"file": ("open.csv", open_csv, "text/csv")},
        headers=admin_hdr,
    )
    assert u1.status_code == 200

    restricted_csv = b"scientific_name,mycobank_id\nSecret Fungus sp.,999999\n"
    u2 = client.post(
        "/api/v1/datacenter/imports/upload",
        data={"source_id": "mycobank", "dataset_name": "test_restricted"},
        files={"file": ("mb.csv", restricted_csv, "text/csv")},
        headers=admin_hdr,
    )
    assert u2.status_code == 200

    # Wait briefly for background threads
    import time
    for _ in range(30):
        jobs = client.get("/api/v1/datacenter/imports/jobs", headers=admin_hdr).json()["jobs"]
        if len(jobs) >= 2 and all(j["status"] not in {"queued", "running"} for j in jobs):
            break
        time.sleep(0.1)

    # Researcher can search explorer
    srch = client.get("/api/v1/explorer/microorganisms", params={"q": "Aspergillus"}, headers=res_hdr)
    assert srch.status_code == 200
    assert srch.json()["total"] == 1
    org_id = srch.json()["microorganisms"][0]["id"]

    # Detail page returns all 8-tab datasets
    detail = client.get(f"/api/v1/explorer/microorganisms/{org_id}")
    assert detail.status_code == 200
    for k in ("organism", "synonyms", "external_ids", "strains", "characteristics", "genomes", "antimicrobial_resistance", "references", "provenance"):
        assert k in detail.json()

    # Export JSON excludes restricted-only source (MycoBank)
    exp = client.get("/api/v1/explorer/export?format=json")
    assert exp.status_code == 200
    names = [m["scientific_name"] for m in exp.json()["microorganisms"]]
    assert "Aspergillus fumigatus" in names
    assert "Secret Fungus sp." not in names

    # Invalid CSV row triggers rejection & retry works cleanly
    bad_csv = b"scientific_name,taxonomy_id\n,123\n"
    u3 = client.post(
        "/api/v1/datacenter/imports/upload",
        data={"source_id": "gbif", "dataset_name": "test_bad"},
        files={"file": ("bad.csv", bad_csv, "text/csv")},
        headers=admin_hdr,
    )
    assert u3.status_code == 200
    bad_job_id = u3.json()["job_id"]
    for _ in range(30):
        j = client.get(f"/api/v1/datacenter/imports/jobs/{bad_job_id}", headers=admin_hdr).json()["job"]
        if j["status"] not in {"queued", "running"}:
            break
        time.sleep(0.1)
    assert j["failed_records"] == 1
    retry_resp = client.post(f"/api/v1/datacenter/imports/jobs/{bad_job_id}/retry-failed", headers=admin_hdr)
    assert retry_resp.status_code == 200
