"""
Researcher Microorganism Explorer Router.

Provides global cross-source search, full 8-tab organism detail records,
facets, and license-respecting CSV / Excel / JSON exports.
"""

import io
import json
from typing import Any, Dict, List, Optional

import pandas as pd
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse

from backend.db import DB_PATH, get_db_connection

router = APIRouter(prefix="/api/v1/explorer", tags=["Global Microorganism Explorer"])


def _build_explorer_query(
    q: Optional[str] = None,
    organism_group: Optional[str] = None,
    domain: Optional[str] = None,
    source_id: Optional[str] = None,
    quality_state: Optional[str] = None,
    antibiotic: Optional[str] = None,
    resistance_gene: Optional[str] = None,
    strain: Optional[str] = None,
    genome_accession: Optional[str] = None,
):
    clauses: List[str] = []
    params: List[Any] = []

    if q and q.strip():
        like = f"%{q.strip()}%"
        clauses.append(
            """(
                m.scientific_name LIKE ? OR
                COALESCE(m.common_name, '') LIKE ? OR
                COALESCE(m.canonical_taxonomy_id, '') LIKE ? OR
                EXISTS (SELECT 1 FROM microorganism_synonyms s WHERE s.microorganism_id = m.id AND s.synonym LIKE ?) OR
                EXISTS (SELECT 1 FROM microorganism_external_ids e WHERE e.microorganism_id = m.id AND e.external_id LIKE ?) OR
                EXISTS (SELECT 1 FROM microorganism_strains st WHERE st.microorganism_id = m.id AND st.strain_name LIKE ?) OR
                EXISTS (SELECT 1 FROM microorganism_genomes g WHERE g.microorganism_id = m.id AND (COALESCE(g.accession,'') LIKE ? OR COALESCE(g.assembly_accession,'') LIKE ?)) OR
                EXISTS (SELECT 1 FROM antimicrobial_resistance a WHERE a.microorganism_id = m.id AND (COALESCE(a.resistance_gene,'') LIKE ? OR COALESCE(a.antibiotic,'') LIKE ?))
            )"""
        )
        params.extend([like] * 10)

    if organism_group and organism_group != "all":
        clauses.append("m.organism_group = ?")
        params.append(organism_group)
    if domain and domain != "all":
        clauses.append("m.domain = ?")
        params.append(domain)
    if quality_state and quality_state != "all":
        clauses.append("m.quality_state = ?")
        params.append(quality_state)
    if source_id and source_id != "all":
        clauses.append(
            "EXISTS (SELECT 1 FROM data_references r WHERE r.microorganism_id = m.id AND r.source_id = ?)"
        )
        params.append(source_id)
    if antibiotic and antibiotic.strip():
        clauses.append(
            "EXISTS (SELECT 1 FROM antimicrobial_resistance a WHERE a.microorganism_id = m.id AND a.antibiotic LIKE ?)"
        )
        params.append(f"%{antibiotic.strip()}%")
    if resistance_gene and resistance_gene.strip():
        clauses.append(
            "EXISTS (SELECT 1 FROM antimicrobial_resistance a WHERE a.microorganism_id = m.id AND a.resistance_gene LIKE ?)"
        )
        params.append(f"%{resistance_gene.strip()}%")
    if strain and strain.strip():
        clauses.append(
            "EXISTS (SELECT 1 FROM microorganism_strains st WHERE st.microorganism_id = m.id AND st.strain_name LIKE ?)"
        )
        params.append(f"%{strain.strip()}%")
    if genome_accession and genome_accession.strip():
        like_acc = f"%{genome_accession.strip()}%"
        clauses.append(
            "EXISTS (SELECT 1 FROM microorganism_genomes g WHERE g.microorganism_id = m.id AND (COALESCE(g.accession,'') LIKE ? OR COALESCE(g.assembly_accession,'') LIKE ?))"
        )
        params.extend([like_acc, like_acc])

    where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    return where, params


@router.get("/facets")
def explorer_facets():
    conn = get_db_connection(DB_PATH)
    try:
        groups = [r[0] for r in conn.execute("SELECT DISTINCT organism_group FROM microorganisms WHERE organism_group IS NOT NULL ORDER BY 1")]
        domains = [r[0] for r in conn.execute("SELECT DISTINCT domain FROM microorganisms WHERE domain IS NOT NULL AND domain != '' ORDER BY 1")]
        qualities = [r[0] for r in conn.execute("SELECT DISTINCT quality_state FROM microorganisms WHERE quality_state IS NOT NULL ORDER BY 1")]
        sources = [
            {"id": r[0], "name": r[1], "redistribution_allowed": bool(r[2])}
            for r in conn.execute("SELECT id, provider_name, redistribution_allowed FROM data_sources ORDER BY id")
        ]
        return {"organism_groups": groups, "domains": domains, "quality_states": qualities, "sources": sources}
    finally:
        conn.close()


@router.get("/microorganisms")
def search_microorganisms(
    q: Optional[str] = None,
    organism_group: Optional[str] = None,
    domain: Optional[str] = None,
    source_id: Optional[str] = None,
    quality_state: Optional[str] = None,
    antibiotic: Optional[str] = None,
    resistance_gene: Optional[str] = None,
    strain: Optional[str] = None,
    genome_accession: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
):
    where, params = _build_explorer_query(
        q, organism_group, domain, source_id, quality_state, antibiotic, resistance_gene, strain, genome_accession
    )
    conn = get_db_connection(DB_PATH)
    try:
        total = conn.execute(f"SELECT COUNT(*) FROM microorganisms m {where}", params).fetchone()[0]
        offset = (page - 1) * page_size
        rows = conn.execute(
            f"""
            SELECT m.*,
                   (SELECT COUNT(*) FROM microorganism_strains st WHERE st.microorganism_id = m.id) AS strain_count,
                   (SELECT COUNT(*) FROM microorganism_genomes g WHERE g.microorganism_id = m.id) AS genome_count,
                   (SELECT COUNT(*) FROM antimicrobial_resistance a WHERE a.microorganism_id = m.id) AS amr_count,
                   (SELECT GROUP_CONCAT(DISTINCT r.source_id) FROM data_references r WHERE r.microorganism_id = m.id) AS sources
            FROM microorganisms m
            {where}
            ORDER BY m.scientific_name ASC
            LIMIT ? OFFSET ?
            """,
            params + [page_size, offset],
        ).fetchall()
        items = []
        for r in rows:
            d = dict(r)
            d["sources"] = d["sources"].split(",") if d.get("sources") else []
            items.append(d)
        return {"total": total, "page": page, "page_size": page_size, "microorganisms": items}
    finally:
        conn.close()


@router.get("/microorganisms/{microorganism_id}")
def organism_detail(microorganism_id: int):
    conn = get_db_connection(DB_PATH)
    try:
        org = conn.execute("SELECT * FROM microorganisms WHERE id = ?", (microorganism_id,)).fetchone()
        if not org:
            raise HTTPException(status_code=404, detail="Microorganism not found.")
        synonyms = [dict(r) for r in conn.execute("SELECT * FROM microorganism_synonyms WHERE microorganism_id = ? ORDER BY synonym_type, synonym", (microorganism_id,))]
        external_ids = [dict(r) for r in conn.execute("SELECT * FROM microorganism_external_ids WHERE microorganism_id = ? ORDER BY id_type", (microorganism_id,))]
        strains = [dict(r) for r in conn.execute("SELECT * FROM microorganism_strains WHERE microorganism_id = ? ORDER BY strain_name", (microorganism_id,))]
        chars_raw = conn.execute("SELECT * FROM microorganism_characteristics WHERE microorganism_id = ?", (microorganism_id,)).fetchall()
        characteristics = []
        for c in chars_raw:
            cd = dict(c)
            if cd.get("additional_attributes"):
                try:
                    cd["additional_attributes"] = json.loads(cd["additional_attributes"])
                except Exception:
                    pass
            characteristics.append(cd)
        genomes = [dict(r) for r in conn.execute("SELECT * FROM microorganism_genomes WHERE microorganism_id = ? ORDER BY id DESC LIMIT 200", (microorganism_id,))]
        amr = [dict(r) for r in conn.execute("SELECT * FROM antimicrobial_resistance WHERE microorganism_id = ? ORDER BY evidence_type, antibiotic, resistance_gene LIMIT 500", (microorganism_id,))]
        references = [
            dict(r)
            for r in conn.execute(
                """
                SELECT r.*, ds.provider_name, ds.redistribution_allowed
                FROM data_references r
                LEFT JOIN data_sources ds ON ds.id = r.source_id
                WHERE r.microorganism_id = ?
                ORDER BY r.retrieved_at DESC
                """,
                (microorganism_id,),
            )
        ]
        provenance = [
            dict(r)
            for r in conn.execute(
                """
                SELECT id, job_id, source_id, dataset_name, external_record_id, external_taxonomy_id,
                       import_status, quality_state, validation_errors, imported_at, updated_at
                FROM imported_records
                WHERE microorganism_id = ?
                ORDER BY updated_at DESC LIMIT 100
                """,
                (microorganism_id,),
            )
        ]
        return {
            "organism": dict(org),
            "synonyms": synonyms,
            "external_ids": external_ids,
            "strains": strains,
            "characteristics": characteristics,
            "genomes": genomes,
            "antimicrobial_resistance": amr,
            "references": references,
            "provenance": provenance,
        }
    finally:
        conn.close()


@router.get("/amr-ontology")
def search_amr_ontology(q: Optional[str] = None, limit: int = Query(50, ge=1, le=200)):
    """Searches ontology-level AMR records (CARD / AMRFinderPlus) not tied to one organism."""
    conn = get_db_connection(DB_PATH)
    try:
        if q and q.strip():
            like = f"%{q.strip()}%"
            rows = conn.execute(
                """
                SELECT * FROM antimicrobial_resistance
                WHERE evidence_type = 'reference_ontology'
                  AND (COALESCE(resistance_gene,'') LIKE ? OR COALESCE(antibiotic_class,'') LIKE ? OR COALESCE(resistance_mechanism,'') LIKE ?)
                LIMIT ?
                """,
                (like, like, like, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM antimicrobial_resistance WHERE evidence_type = 'reference_ontology' LIMIT ?",
                (limit,),
            ).fetchall()
        total = conn.execute("SELECT COUNT(*) FROM antimicrobial_resistance WHERE evidence_type = 'reference_ontology'").fetchone()[0]
        return {"total": total, "records": [dict(r) for r in rows]}
    finally:
        conn.close()


@router.get("/export")
def export_microorganisms(
    format: str = Query("csv", pattern="^(csv|xlsx|json)$"),
    q: Optional[str] = None,
    organism_group: Optional[str] = None,
    domain: Optional[str] = None,
    source_id: Optional[str] = None,
    quality_state: Optional[str] = None,
    limit: int = Query(10000, ge=1, le=50000),
):
    """Exports permitted records only (excludes sources where redistribution_allowed = 0)."""
    where, params = _build_explorer_query(q, organism_group, domain, source_id, quality_state)
    perm_clause = "src_agg.sources IS NOT NULL"
    full_where = f"{where} AND {perm_clause}" if where else f"WHERE {perm_clause}"

    conn = get_db_connection(DB_PATH)
    try:
        rows = conn.execute(
            f"""
            WITH src_agg AS (
                SELECT r.microorganism_id, GROUP_CONCAT(DISTINCT r.source_id) AS sources
                FROM data_references r
                JOIN data_sources ds ON ds.id = r.source_id
                WHERE ds.redistribution_allowed = 1 AND r.microorganism_id IS NOT NULL
                GROUP BY r.microorganism_id
            )
            SELECT m.id, m.canonical_taxonomy_id, m.taxonomy_authority, m.scientific_name,
                   m.common_name, m.rank, m.organism_group, m.domain, m.kingdom, m.phylum,
                   m.class_name, m.order_name, m.family, m.genus, m.species, m.subspecies,
                   m.quality_state, m.conflict_notes, m.updated_at,
                   src_agg.sources AS sources
            FROM microorganisms m
            LEFT JOIN src_agg ON src_agg.microorganism_id = m.id
            {full_where}
            ORDER BY m.scientific_name
            LIMIT ?
            """,
            (*params, limit),
        ).fetchall()
    finally:
        conn.close()

    data = [dict(r) for r in rows]
    if format == "json":
        payload = json.dumps({"license_note": "Export excludes records from redistribution-restricted sources.", "count": len(data), "microorganisms": data}, indent=2)
        return StreamingResponse(
            io.BytesIO(payload.encode("utf-8")),
            media_type="application/json",
            headers={"Content-Disposition": "attachment; filename=microorganisms_export.json"},
        )

    df = pd.DataFrame(data)
    if format == "xlsx":
        buf = io.BytesIO()
        df.to_excel(buf, index=False, engine="openpyxl")
        buf.seek(0)
        return StreamingResponse(
            buf,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": "attachment; filename=microorganisms_export.xlsx"},
        )

    buf_csv = io.StringIO()
    df.to_csv(buf_csv, index=False)
    return StreamingResponse(
        io.BytesIO(buf_csv.getvalue().encode("utf-8")),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=microorganisms_export.csv"},
    )
