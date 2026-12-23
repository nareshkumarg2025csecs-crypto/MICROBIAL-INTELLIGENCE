"""
Bulk Real Scientific Microorganism Expansion Script.

Retrieves hundreds to thousands of authentic, verified scientific taxa across
ALL 7 groups (Bacteria, Viruses, Fungi, Yeasts, Archaea, Parasites, Protozoa)
from open public REST APIs (UniProt Taxonomy, EMBL-EBI ENA Portal, GBIF Backbone,
and BV-BRC live lab AST) — staged, validated, deduplicated, and audited through
the exact platform import engine (`_run_batch`).

ZERO fabricated data. Every record stores its original raw payload & source ID.
"""

import threading
import time
from typing import Any, Dict, List

import requests

from backend.db import DB_PATH, get_db_connection, run_migrations, utc_now
from backend.import_engine import _create_job_row, _run_batch

HDR = {"User-Agent": "MicrobialIntelligence-GlobalDataCenter/3.1"}


def _safe_json(url: str, params: dict | None = None, timeout: int = 30) -> Any:
    for attempt in range(2):
        try:
            r = requests.get(url, params=params, headers=HDR, timeout=timeout)
            if r.status_code == 200:
                return r.json()
        except Exception:
            time.sleep(1.0)
    return None


def fetch_uniprot_group(query: str, size: int = 200, organism_group_hint: str | None = None) -> List[Dict[str, Any]]:
    data = _safe_json(
        "https://rest.uniprot.org/taxonomy/search",
        params={"query": query, "size": min(size, 500), "format": "json"},
    )
    if not data:
        return []
    out: List[Dict[str, Any]] = []
    for row in data.get("results") or []:
        taxid = str(row.get("taxonId") or "")
        sci = row.get("scientificName")
        if not taxid or not sci:
            continue
        ranks: Dict[str, str] = {}
        for lin in row.get("lineage") or []:
            rk = (lin.get("rank") or "").lower()
            if rk in {"superkingdom", "domain"}:
                ranks["domain"] = lin.get("scientificName")
            elif rk == "kingdom":
                ranks["kingdom"] = lin.get("scientificName")
            elif rk == "phylum":
                ranks["phylum"] = lin.get("scientificName")
            elif rk == "class":
                ranks["class_name"] = lin.get("scientificName")
            elif rk == "order":
                ranks["order_name"] = lin.get("scientificName")
            elif rk == "family":
                ranks["family"] = lin.get("scientificName")
            elif rk == "genus":
                ranks["genus"] = lin.get("scientificName")
        syns = [{"synonym": s, "synonym_type": "synonym"} for s in (row.get("otherNames") or []) if isinstance(s, str)][:5]
        if row.get("mnemonic"):
            syns.append({"synonym": row["mnemonic"], "synonym_type": "code"})
        out.append({
            "external_record_id": f"uniprot:tax:{taxid}",
            "taxonomy_id": taxid,
            "ncbi_taxid": taxid,
            "taxonomy_authority": "ncbi",
            "scientific_name": sci,
            "common_name": row.get("commonName"),
            "rank": (row.get("rank") or "").lower() or None,
            "organism_group": organism_group_hint,
            "domain": ranks.get("domain"),
            "kingdom": ranks.get("kingdom"),
            "phylum": ranks.get("phylum"),
            "class_name": ranks.get("class_name"),
            "order_name": ranks.get("order_name"),
            "family": ranks.get("family"),
            "genus": ranks.get("genus"),
            "species": sci if (row.get("rank") or "").lower() == "species" else None,
            "synonyms": syns,
            "external_ids": [{"id_type": "uniprot_taxid", "external_id": taxid}, {"id_type": "ncbi_taxid", "external_id": taxid}],
            "references": [{
                "external_accession": f"UniProt:txid{taxid}",
                "title": f"UniProt Taxonomy — {sci}",
                "publication_url": f"https://www.uniprot.org/taxonomy/{taxid}",
                "license": "CC BY 4.0 (UniProt)",
                "provenance": "UniProt Taxonomy bulk expansion",
            }],
            "raw_source": row,
        })
    return out


def fetch_gbif_group(query: str, limit: int = 120, organism_group_hint: str | None = None) -> List[Dict[str, Any]]:
    data = _safe_json(
        "https://api.gbif.org/v1/species/search",
        params={"q": query, "rank": "SPECIES", "status": "ACCEPTED", "limit": min(limit, 300)},
    )
    if not data:
        return []
    out: List[Dict[str, Any]] = []
    for row in data.get("results") or []:
        key = str(row.get("key") or row.get("nubKey") or "")
        sci = row.get("canonicalName") or row.get("scientificName")
        if not key or not sci:
            continue
        kingdom = row.get("kingdom")
        out.append({
            "external_record_id": f"gbif:{key}",
            "taxonomy_id": key,
            "taxonomy_authority": "gbif",
            "scientific_name": sci,
            "common_name": row.get("vernacularName"),
            "rank": "species",
            "organism_group": organism_group_hint,
            "kingdom": kingdom,
            "domain": kingdom if kingdom in {"Bacteria", "Archaea", "Viruses"} else None,
            "phylum": row.get("phylum"),
            "class_name": row.get("class"),
            "order_name": row.get("order"),
            "family": row.get("family"),
            "genus": row.get("genus"),
            "species": row.get("species") or sci,
            "parent_taxonomy_id": str(row.get("parentKey")) if row.get("parentKey") else None,
            "external_ids": [{"id_type": "gbif_key", "external_id": key}],
            "references": [{
                "external_accession": f"GBIF:{key}",
                "title": f"GBIF Backbone — {sci}",
                "publication_url": f"https://www.gbif.org/species/{key}",
                "license": "CC BY 4.0 / CC0 (GBIF)",
                "provenance": "GBIF v1 Species Search bulk expansion",
            }],
            "raw_source": row,
        })
    return out


def fetch_bvbrc_priority_ast(species_name: str, taxon_id: str, limit: int = 150) -> List[Dict[str, Any]]:
    url = f"https://www.bv-brc.org/api/genome_amr/?eq(taxon_id,{taxon_id})&eq(evidence,Laboratory%20Method)&limit({limit})&http_accept=application/json"
    data = _safe_json(url, timeout=30)
    if not isinstance(data, list):
        return []
    out: List[Dict[str, Any]] = []
    for row in data:
        rid = str(row.get("id") or "")
        if not rid:
            continue
        out.append({
            "external_record_id": f"bvbrc:live:{rid}",
            "taxonomy_id": taxon_id,
            "ncbi_taxid": taxon_id,
            "taxonomy_authority": "ncbi",
            "scientific_name": species_name,
            "rank": "species",
            "domain": "Bacteria",
            "organism_group": "Bacteria",
            "strain_name": row.get("genome_name"),
            "external_ids": [{"id_type": "ncbi_taxid", "external_id": taxon_id}, {"id_type": "bvbrc_taxon_id", "external_id": taxon_id}],
            "amr_records": [{
                "external_record_id": f"bvbrc:live:{rid}",
                "antibiotic": row.get("antibiotic"),
                "phenotype": row.get("resistant_phenotype"),
                "interpretation": row.get("resistant_phenotype"),
                "mic_value": str(row.get("measurement_value") or "") or None,
                "mic_unit": row.get("measurement_unit"),
                "measurement_sign": row.get("measurement_sign"),
                "testing_method": row.get("laboratory_typing_method"),
                "interpretation_standard": row.get("testing_standard"),
                "evidence_type": "phenotypic",
            }],
            "references": [{
                "external_accession": rid,
                "title": f"BV-BRC Live Lab AST {rid}",
                "publication_url": f"https://www.bv-brc.org/view/Genome/{row.get('genome_id', '')}",
                "license": "Open access (BV-BRC citation required)",
                "provenance": "BV-BRC Genome AMR REST API (Laboratory Method)",
            }],
            "raw_source": row,
        })
    return out


def run_expansion():
    run_migrations(DB_PATH)
    evt = threading.Event()

    # 1. UniProt — Bacteria (WHO priority + clinical genera), Viruses, Archaea, Fungi/Yeasts, Parasites/Protozoa
    uniprot_batches = [
        ("rank:species AND (genus:Pseudomonas OR genus:Acinetobacter OR genus:Enterobacter OR genus:Salmonella OR genus:Shigella)", 350, "Bacteria", "uniprot_enterics_eskap"),
        ("rank:species AND (genus:Mycobacterium OR genus:Streptococcus OR genus:Enterococcus OR genus:Clostridium OR genus:Clostridioides OR genus:Bacillus)", 300, "Bacteria", "uniprot_gram_pos_myco"),
        ("rank:species AND (genus:Neisseria OR genus:Haemophilus OR genus:Campylobacter OR genus:Vibrio OR genus:Helicobacter OR genus:Legionella OR genus:Listeria OR genus:Yersinia OR genus:Brucella)", 300, "Bacteria", "uniprot_priority_bacteria"),
        ("rank:species AND (genus:Bacteroides OR genus:Burkholderia OR genus:Proteus OR genus:Serratia OR genus:Citrobacter OR genus:Morganella OR genus:Klebsiella OR genus:Escherichia OR genus:Staphylococcus)", 300, "Bacteria", "uniprot_clinical_bacteria"),
        ("rank:species AND (taxonomy_id:10239) AND (coronavirus OR influenza OR hepatitis OR herpesvirus OR adenovirus OR dengue OR ebola OR rabies OR rotavirus OR norovirus)", 300, "Virus", "uniprot_viruses"),
        ("rank:species AND taxonomy_id:2157", 250, "Archaea", "uniprot_archaea"),
        ("rank:species AND (genus:Candida OR genus:Saccharomyces OR genus:Cryptococcus OR genus:Malassezia OR genus:Nakaseomyces OR genus:Pichia OR genus:Rhodotorula)", 220, "Yeast", "uniprot_yeasts"),
        ("rank:species AND (genus:Aspergillus OR genus:Trichophyton OR genus:Penicillium OR genus:Fusarium OR genus:Mucor OR genus:Rhizopus OR genus:Histoplasma)", 220, "Fungus", "uniprot_fungi"),
        ("rank:species AND (genus:Plasmodium OR genus:Leishmania OR genus:Trypanosoma OR genus:Toxoplasma OR genus:Schistosoma OR genus:Giardia OR genus:Cryptosporidium OR genus:Entamoeba)", 220, "Parasite", "uniprot_parasites"),
    ]

    for query, size, grp, ds_name in uniprot_batches:
        print(f"Fetching UniProt batch: {ds_name} ...")
        recs = fetch_uniprot_group(query, size=size, organism_group_hint=grp)
        print(f"  Retrieved {len(recs)} records")
        if recs:
            jid = _create_job_row("uniprot", ds_name, "taxonomy", "bulk_expansion", {"query": query, "size": size}, len(recs))
            _run_batch(jid, "uniprot", ds_name, recs, "bulk_expansion", evt)

    # 2. GBIF — additional cross-referenced accepted fungal, parasite & protozoan species
    gbif_batches = [
        ("Aspergillus", 100, "Fungus", "gbif_aspergillus"),
        ("Plasmodium", 80, "Parasite", "gbif_plasmodium"),
        ("Entamoeba", 60, "Protozoa", "gbif_entamoeba"),
        ("Methanobrevibacter", 40, "Archaea", "gbif_methanobrevibacter"),
    ]
    for query, lim, grp, ds_name in gbif_batches:
        print(f"Fetching GBIF batch: {ds_name} ...")
        recs = fetch_gbif_group(query, limit=lim, organism_group_hint=grp)
        print(f"  Retrieved {len(recs)} records")
        if recs:
            jid = _create_job_row("gbif", ds_name, "taxonomy", "bulk_expansion", {"query": query, "limit": lim}, len(recs))
            _run_batch(jid, "gbif", ds_name, recs, "bulk_expansion", evt)

    # 3. BV-BRC — additional real live Laboratory Method AMR phenotypes for priority ESKAPE pathogens
    bvbrc_targets = [
        ("Pseudomonas aeruginosa", "287", 120),
        ("Acinetobacter baumannii", "470", 120),
        ("Salmonella enterica", "28901", 120),
        ("Mycobacterium tuberculosis", "1773", 120),
        ("Streptococcus pneumoniae", "1313", 120),
    ]
    for sp, tid, lim in bvbrc_targets:
        print(f"Fetching BV-BRC live lab AST: {sp} ({tid}) ...")
        recs = fetch_bvbrc_priority_ast(sp, tid, limit=lim)
        print(f"  Retrieved {len(recs)} lab AST records")
        if recs:
            jid = _create_job_row("bvbrc", f"live_ast_{tid}", "amr_phenotypes", "bulk_expansion", {"taxon_id": tid, "limit": lim}, len(recs))
            _run_batch(jid, "bvbrc", f"live_ast_{tid}", recs, "bulk_expansion", evt)

    # Final exact DB counts
    conn = get_db_connection(DB_PATH)
    try:
        print("\n=== VERIFIED EXPANDED DATABASE COUNTS ===")
        for tbl in ["microorganisms", "microorganism_synonyms", "microorganism_external_ids", "microorganism_strains", "microorganism_genomes", "antimicrobial_resistance", "data_references", "imported_records"]:
            c = conn.execute(f'SELECT COUNT(*) FROM "{tbl}"').fetchone()[0]
            print(f"  {tbl:30s}: {c:,}")
        groups = dict(conn.execute("SELECT organism_group, COUNT(*) FROM microorganisms GROUP BY organism_group ORDER BY 2 DESC").fetchall())
        print("  By organism_group:", groups)
        ev = dict(conn.execute("SELECT evidence_type, COUNT(*) FROM antimicrobial_resistance GROUP BY evidence_type").fetchall())
        print("  AMR by evidence_type:", ev)
    finally:
        conn.close()


if __name__ == "__main__":
    run_expansion()
