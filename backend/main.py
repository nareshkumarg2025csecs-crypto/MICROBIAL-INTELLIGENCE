"""
MICROBIAL INTELLIGENCE — FastAPI Backend serving authentic public AST datasets,
separate genomic/surveillance reference catalogs, and leak-free ML predictions.

Strictly preserves data-category separation:
- Actual laboratory AST phenotypes -> /api/v1/ast/*
- CARD v4.0.2 genomic resistance genes -> /api/v1/genomic/card
- CDC Reference MIC distributions -> /api/v1/surveillance/cdc-mic
- WHO GLASS aggregate country % -> /api/v1/surveillance/who-glass
- ML exploratory predictions -> /api/v1/ml/predict (ALWAYS labelled as predictions!)
"""

import json
import sqlite3
from pathlib import Path
from typing import Optional
import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel

ROOT = Path(__file__).resolve().parents[1]
PROCESSED = ROOT / "datasets" / "processed"
MODELS_DIR = ROOT / "ml" / "models"
DB_PATH = Path(__file__).resolve().parent / "microbial_intelligence.db"

app = FastAPI(
    title="MICROBIAL INTELLIGENCE API",
    description="Authentic public AST data, source transparency, separate CARD/WHO/CDC catalogs, and leak-free ML predictions.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ML_ARTIFACT = None
VALIDATION_SUMMARY = {}
MODEL_EVALUATION = {}

DOWNLOADABLE_FILES = {
    "master_ast_dataset.csv",
    "indian_ast_dataset.csv",
    "e_coli_ast.csv",
    "klebsiella_ast.csv",
    "staphylococcus_ast.csv",
    "genomic_resistance_data.csv",
    "cdc_reference_mic_distributions.csv",
    "who_glass_country_summary.csv",
    "dataset_source_registry.csv",
    "data_quality_report.csv",
    "ml_prepared_dataset.csv",
    "data_dictionary.md",
    "README.md",
}


def build_sqlite_db():
    master_csv = PROCESSED / "master_ast_dataset.csv"
    if not master_csv.exists():
        print("[warn] master_ast_dataset.csv not found yet.")
        return

    df = pd.read_csv(master_csv, dtype=str).fillna("")
    # Extract 4-digit collection_year helper for clean date filtering/trends
    df["collection_year"] = df["collection_date"].str.extract(r"^(\d{4})")[0].fillna("")

    conn = sqlite3.connect(DB_PATH)
    df.to_sql("ast_records", conn, if_exists="replace", index=False)
    for col in ["microorganism", "antibiotic_name", "country", "susceptibility_result", "collection_year", "interpretation_standard"]:
        conn.execute(f"CREATE INDEX IF NOT EXISTS idx_ast_{col} ON ast_records({col})")

    card_csv = PROCESSED / "genomic_resistance_data.csv"
    if card_csv.exists():
        pd.read_csv(card_csv, dtype=str).fillna("").to_sql("card_genes", conn, if_exists="replace", index=False)

    who_csv = PROCESSED / "who_glass_country_summary.csv"
    if who_csv.exists():
        pd.read_csv(who_csv, dtype=str).fillna("").to_sql("who_glass", conn, if_exists="replace", index=False)

    cdc_csv = PROCESSED / "cdc_reference_mic_distributions.csv"
    if cdc_csv.exists():
        pd.read_csv(cdc_csv, dtype=str).fillna("").to_sql("cdc_mic", conn, if_exists="replace", index=False)

    conn.commit()
    conn.close()
    print(f"[DB] Indexed {len(df)} AST records into {DB_PATH.name}")


@app.on_event("startup")
def on_startup():
    global ML_ARTIFACT, VALIDATION_SUMMARY, MODEL_EVALUATION
    build_sqlite_db()

    val_path = PROCESSED / "validation_summary.json"
    if val_path.exists():
        VALIDATION_SUMMARY = json.loads(val_path.read_text(encoding="utf-8"))

    eval_path = MODELS_DIR / "model_evaluation.json"
    if eval_path.exists():
        MODEL_EVALUATION = json.loads(eval_path.read_text(encoding="utf-8"))

    model_path = MODELS_DIR / "amr_metadata_model.joblib"
    if model_path.exists():
        ML_ARTIFACT = joblib.load(model_path)


def get_conn():
    if not DB_PATH.exists():
        raise HTTPException(status_code=503, detail="Database not initialized yet.")
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def build_ast_where(
    organism: Optional[str] = None,
    antibiotic: Optional[str] = None,
    country: Optional[str] = None,
    source: Optional[str] = None,
    susceptibility: Optional[str] = None,
    standard: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    has_mic: Optional[bool] = None,
):
    clauses = []
    params = []

    if organism and organism != "all":
        clauses.append("microorganism = ?")
        params.append(organism)
    if antibiotic and antibiotic != "all":
        clauses.append("antibiotic_name = ?")
        params.append(antibiotic)
    if country and country != "all":
        clauses.append("country = ?")
        params.append(country)
    if source and source != "all":
        clauses.append("data_source = ?")
        params.append(source)
    if susceptibility and susceptibility != "all":
        clauses.append("susceptibility_result = ?")
        params.append(susceptibility)
    if standard and standard != "all":
        clauses.append("interpretation_standard = ?")
        params.append(standard)
    if date_from:
        clauses.append("collection_year != '' AND collection_year >= ?")
        params.append(str(date_from)[:4])
    if date_to:
        clauses.append("collection_year != '' AND collection_year <= ?")
        params.append(str(date_to)[:4])
    if has_mic:
        clauses.append("MIC_value != ''")

    where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    return where, params


@app.get("/api/v1/health")
def health():
    return {
        "status": "ok",
        "database_ready": DB_PATH.exists(),
        "ml_model_loaded": ML_ARTIFACT is not None,
        "total_real_ast_records": VALIDATION_SUMMARY.get("total_real_ast_observations", 0),
    }


@app.get("/api/v1/datasets/summary")
def datasets_summary():
    sources = []
    quality = []
    src_path = PROCESSED / "dataset_source_registry.csv"
    qual_path = PROCESSED / "data_quality_report.csv"
    if src_path.exists():
        sources = pd.read_csv(src_path).fillna("").to_dict(orient="records")
    if qual_path.exists():
        quality = pd.read_csv(qual_path).fillna("").to_dict(orient="records")

    conn = get_conn()
    try:
        filter_options = {
            "microorganisms": [r[0] for r in conn.execute("SELECT DISTINCT microorganism FROM ast_records WHERE microorganism != '' ORDER BY 1")],
            "antibiotics": [r[0] for r in conn.execute("SELECT DISTINCT antibiotic_name FROM ast_records WHERE antibiotic_name != '' ORDER BY 1")],
            "countries": [r[0] for r in conn.execute("SELECT DISTINCT country FROM ast_records WHERE country != '' ORDER BY 1")],
            "sources": [r[0] for r in conn.execute("SELECT DISTINCT data_source FROM ast_records WHERE data_source != '' ORDER BY 1")],
            "standards": [r[0] for r in conn.execute("SELECT DISTINCT interpretation_standard FROM ast_records WHERE interpretation_standard != '' ORDER BY 1")],
            "years": [r[0] for r in conn.execute("SELECT DISTINCT collection_year FROM ast_records WHERE collection_year != '' ORDER BY 1")],
        }
    finally:
        conn.close()

    return {
        "validation": VALIDATION_SUMMARY,
        "source_registry": sources,
        "data_quality": quality,
        "filter_options": filter_options,
        "downloadable_files": sorted(DOWNLOADABLE_FILES),
    }


@app.get("/api/v1/ast/records")
def ast_records(
    organism: Optional[str] = None,
    antibiotic: Optional[str] = None,
    country: Optional[str] = None,
    source: Optional[str] = None,
    susceptibility: Optional[str] = None,
    standard: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    has_mic: Optional[bool] = False,
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=200),
):
    where, params = build_ast_where(
        organism, antibiotic, country, source, susceptibility, standard, date_from, date_to, has_mic
    )
    conn = get_conn()
    try:
        total = conn.execute(f"SELECT COUNT(*) FROM ast_records {where}", params).fetchone()[0]
        offset = (page - 1) * page_size
        rows = conn.execute(
            f"SELECT * FROM ast_records {where} ORDER BY record_id LIMIT ? OFFSET ?",
            params + [page_size, offset],
        ).fetchall()
        records = [dict(r) for r in rows]

        dist_rows = conn.execute(
            f"SELECT susceptibility_result, COUNT(*) as cnt FROM ast_records {where} GROUP BY susceptibility_result",
            params,
        ).fetchall()
        distribution = {r["susceptibility_result"]: r["cnt"] for r in dist_rows}

        mic_count = conn.execute(
            f"SELECT COUNT(*) FROM ast_records {where}" + (" AND MIC_value != ''" if where else " WHERE MIC_value != ''"),
            params,
        ).fetchone()[0]

        trend_rows = conn.execute(
            f"""
            SELECT collection_year,
                   COUNT(*) as total,
                   SUM(CASE WHEN susceptibility_result='Susceptible' THEN 1 ELSE 0 END) as susceptible,
                   SUM(CASE WHEN susceptibility_result='Intermediate' THEN 1 ELSE 0 END) as intermediate,
                   SUM(CASE WHEN susceptibility_result='Resistant' THEN 1 ELSE 0 END) as resistant
            FROM ast_records
            {where} {'AND' if where else 'WHERE'} collection_year != ''
            GROUP BY collection_year
            ORDER BY collection_year
            """,
            params,
        ).fetchall()
        trends = [
            {
                "year": r["collection_year"],
                "total": r["total"],
                "susceptible": r["susceptible"],
                "intermediate": r["intermediate"],
                "resistant": r["resistant"],
                "resistant_pct": round((r["resistant"] / r["total"]) * 100, 1) if r["total"] else 0,
                "susceptible_pct": round((r["susceptible"] / r["total"]) * 100, 1) if r["total"] else 0,
            }
            for r in trend_rows
        ]
    finally:
        conn.close()

    return {
        "is_actual_lab_result": True,
        "data_category": "Actual laboratory AST phenotype",
        "total": total,
        "page": page,
        "page_size": page_size,
        "records_with_mic": mic_count,
        "distribution": distribution,
        "trends": trends,
        "records": records,
    }


@app.get("/api/v1/genomic/card")
def card_genes(search: Optional[str] = None, limit: int = Query(50, ge=1, le=200)):
    conn = get_conn()
    try:
        if search:
            q = f"%{search.strip()}%"
            rows = conn.execute(
                """
                SELECT * FROM card_genes
                WHERE resistance_gene LIKE ? OR gene_family LIKE ? OR drug_class LIKE ? OR resistance_mechanism LIKE ?
                LIMIT ?
                """,
                [q, q, q, q, limit],
            ).fetchall()
            total = conn.execute(
                """
                SELECT COUNT(*) FROM card_genes
                WHERE resistance_gene LIKE ? OR gene_family LIKE ? OR drug_class LIKE ? OR resistance_mechanism LIKE ?
                """,
                [q, q, q, q],
            ).fetchone()[0]
        else:
            rows = conn.execute("SELECT * FROM card_genes LIMIT ?", [limit]).fetchall()
            total = conn.execute("SELECT COUNT(*) FROM card_genes").fetchone()[0]
        return {
            "is_actual_lab_result": False,
            "data_category": "CARD v4.0.2 genomic resistance reference (NOT AST phenotype)",
            "total": total,
            "records": [dict(r) for r in rows],
        }
    finally:
        conn.close()


@app.get("/api/v1/surveillance/who-glass")
def who_glass(country: Optional[str] = None, microorganism: Optional[str] = None):
    clauses = []
    params = []
    if country and country != "all":
        clauses.append("(country = ? OR country_iso3 = ?)")
        params.extend([country, country])
    if microorganism and microorganism != "all":
        clauses.append("microorganism = ?")
        params.append(microorganism)
    where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    conn = get_conn()
    try:
        rows = conn.execute(f"SELECT * FROM who_glass {where} ORDER BY year DESC, country LIMIT 500", params).fetchall()
        countries = [r[0] for r in conn.execute("SELECT DISTINCT country FROM who_glass WHERE country != '' ORDER BY 1")]
        return {
            "is_actual_lab_result": False,
            "data_category": "WHO GLASS aggregate country surveillance (NOT isolate-level AST)",
            "countries": countries,
            "records": [dict(r) for r in rows],
        }
    finally:
        conn.close()


@app.get("/api/v1/surveillance/cdc-mic")
def cdc_mic(organism_group: Optional[str] = None, limit: int = Query(50, ge=1, le=200)):
    conn = get_conn()
    try:
        if organism_group and organism_group != "all":
            rows = conn.execute(
                "SELECT * FROM cdc_mic WHERE organism_group = ? LIMIT ?",
                [organism_group, limit],
            ).fetchall()
        else:
            rows = conn.execute("SELECT * FROM cdc_mic LIMIT ?", [limit]).fetchall()
        return {
            "is_actual_lab_result": False,
            "data_category": "CDC Reference MIC distribution (aggregate, NOT isolate-level)",
            "records": [dict(r) for r in rows],
        }
    finally:
        conn.close()


@app.get("/api/v1/downloads/{filename}")
def download_dataset(filename: str):
    if filename not in DOWNLOADABLE_FILES:
        raise HTTPException(status_code=404, detail="Dataset file not found.")
    path = PROCESSED / filename
    if not path.exists():
        raise HTTPException(status_code=404, detail="File has not been generated yet.")
    return FileResponse(path, filename=filename)


@app.get("/api/v1/ml/evaluation")
def ml_evaluation():
    if not MODEL_EVALUATION:
        raise HTTPException(status_code=404, detail="ML evaluation report not generated yet.")
    return MODEL_EVALUATION


class PredictionRequest(BaseModel):
    microorganism: str
    antibiotic_name: str
    antibiotic_class: Optional[str] = "Unknown"
    specimen_type: Optional[str] = "Unknown"
    country: Optional[str] = "Unknown"
    region: Optional[str] = "Unknown"
    AST_testing_method: Optional[str] = "Unknown"
    interpretation_standard: Optional[str] = "Unknown"
    collection_year: Optional[int] = None


@app.post("/api/v1/ml/predict")
def predict_susceptibility(req: PredictionRequest):
    if ML_ARTIFACT is None:
        raise HTTPException(status_code=503, detail="ML model is not trained/loaded yet.")

    row = {
        "microorganism": req.microorganism or "Unknown",
        "antibiotic_name": req.antibiotic_name or "Unknown",
        "antibiotic_class": req.antibiotic_class or "Unknown",
        "specimen_type": req.specimen_type or "Unknown",
        "country": req.country or "Unknown",
        "region": req.region or "Unknown",
        "AST_testing_method": req.AST_testing_method or "Unknown",
        "interpretation_standard": req.interpretation_standard or "Unknown",
        "collection_year": req.collection_year if req.collection_year else np.nan,
    }

    input_df = pd.DataFrame([row], columns=ML_ARTIFACT["feature_cols"])
    pipe = ML_ARTIFACT["pipeline"]
    classes = ML_ARTIFACT["classes"]

    pred_idx = int(pipe.predict(input_df)[0])
    pred_label = classes[pred_idx]
    probs = {}
    if hasattr(pipe, "predict_proba"):
        proba_arr = pipe.predict_proba(input_df)[0]
        probs = {cls: round(float(p), 4) for cls, p in zip(classes, proba_arr)}

    return {
        "is_prediction": True,
        "is_actual_lab_result": False,
        "data_category": "Exploratory ML Model Prediction (NOT a laboratory AST result)",
        "model_used": ML_ARTIFACT["model_name"],
        "predicted_susceptibility": pred_label,
        "class_probabilities": probs,
        "inputs_used": row,
        "disclaimer": (
            "Exploratory research prediction based solely on retrospective public metadata "
            "(MIC and breakpoints excluded to prevent leakage). NOT clinically validated."
        ),
    }
