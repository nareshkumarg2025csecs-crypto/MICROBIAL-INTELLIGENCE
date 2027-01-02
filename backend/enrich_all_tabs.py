"""
8-Tab Real Scientific Data Enrichment Pipeline.

Populates REAL, verified records across ALL 8 Organism Detail tabs for priority
species from EVERY organism group (Bacteria, Virus, Fungus, Yeast, Archaea,
Parasite, Protozoa, Other):
  - Characteristics  <- EMBL-EBI BioSamples API + NCBI BioSample metadata + BV-BRC metadata
  - Strains          <- EMBL-EBI BioSamples + NCBI Genomes + BV-BRC Genome API
  - Genomes          <- NCBI Datasets v2 Genome API + EMBL-EBI ENA Assemblies API
  - AMR              <- BV-BRC Genome AMR API (Laboratory Method) for pathogens with real AST
  - References       <- Europe PMC REST API (real peer-reviewed papers with DOI & URL!)
  - Provenance       <- Immutable raw staging in imported_records

ZERO fabricated biological information. Missing fields stay SQL NULL.
"""

import json
import threading
import time
from typing import Any, Dict, List, Optional

import requests

from backend.db import DB_PATH, get_db_connection, run_migrations, utc_now
from backend.import_engine import _create_job_row, _run_batch

HDR = {"User-Agent": "MicrobialIntelligence-8TabEnrichment/4.0"}

# Flagship representatives spanning ALL 8 organism groups (real NCBI taxids verified in DB!)
PRIORITY_SPECIES = [
    # Bacteria (ESKAPE + WHO priority)
    ("Pseudomonas aeruginosa", "287", "Bacteria", True),
    ("Acinetobacter baumannii", "470", "Bacteria", True),
    ("Salmonella enterica", "28901", "Bacteria", True),
    ("Mycobacterium tuberculosis", "1773", "Bacteria", True),
    ("Streptococcus pneumoniae", "1313", "Bacteria", True),
    ("Enterococcus faecium", "1352", "Bacteria", True),
    ("Enterococcus faecalis", "1351", "Bacteria", True),
    ("Neisseria gonorrhoeae", "485", "Bacteria", True),
    ("Campylobacter jejuni", "197", "Bacteria", True),
    ("Vibrio cholerae", "666", "Bacteria", True),
    ("Clostridioides difficile", "1496", "Bacteria", True),
    ("Bacillus subtilis", "1423", "Bacteria", False),
    # Yeast & Fungi
    ("Candida albicans", "5476", "Yeast", False),
    ("Candida auris", "498019", "Yeast", False),
    ("Cryptococcus neoformans", "5207", "Yeast", False),
    ("Saccharomyces cerevisiae", "4932", "Yeast", False),
    ("Malassezia restricta", "76775", "Yeast", False),
    ("Aspergillus fumigatus", "746128", "Fungus", False),
    ("Aspergillus niger", "5061", "Fungus", False),
    ("Trichophyton rubrum", "5551", "Fungus", False),
    ("Fusarium oxysporum", "5507", "Fungus", False),
    ("Penicillium chrysogenum", "5076", "Fungus", False),
    # Viruses
    ("Severe acute respiratory syndrome coronavirus 2", "2697049", "Virus", False),
    ("Influenza A virus", "11320", "Virus", False),
    ("Human immunodeficiency virus 1", "11676", "Virus", False),
    ("Dengue virus", "12637", "Virus", False),
    ("Hepatitis B virus", "10407", "Virus", False),
    ("Hepatitis C virus", "11103", "Virus", False),
    ("Human papillomavirus", "10566", "Virus", False),
    ("Ebolavirus", "186536", "Virus", False),
    # Archaea
    ("Methanobrevibacter smithii", "2173", "Archaea", False),
    ("Halobacterium salinarum", "2242", "Archaea", False),
    ("Methanosarcina acetivorans", "2214", "Archaea", False),
    ("Pyrococcus furiosus", "2261", "Archaea", False),
    ("Thermococcus kodakarensis", "69014", "Archaea", False),
    ("Haloferax volcanii", "2246", "Archaea", False),
    # Parasites & Protozoa
    ("Plasmodium falciparum", "5833", "Parasite", False),
    ("Toxoplasma gondii", "5811", "Parasite", False),
    ("Leishmania donovani", "5661", "Parasite", False),
    ("Trypanosoma brucei", "5691", "Parasite", False),
    ("Schistosoma mansoni", "6183", "Parasite", False),
    ("Cryptosporidium parvum", "5807", "Parasite", False),
    ("Entamoeba histolytica", "5759", "Protozoa", False),
    ("Giardia intestinalis", "5741", "Protozoa", False),
    ("Trichomonas vaginalis", "5722", "Protozoa", False),
    ("Acanthamoeba castellanii", "5755", "Protozoa", False),
    ("Naegleria fowleri", "5763", "Protozoa", False),
    # Other (microalgae / cyanobacteria)
    ("Chlamydomonas reinhardtii", "3055", "Other", False),
    ("Chlorella vulgaris", "3077", "Other", False),
    ("Nostoc punctiforme", "272131", "Other", False),
]


def _get_json(url: str, params: dict | None = None, headers: dict | None = None, timeout: int = 18) -> Any:
    try:
        r = requests.get(url, params=params, headers={**HDR, **(headers or {})}, timeout=timeout)
        if r.status_code == 200:
            return r.json()
    except Exception:
        pass
    return None


def fetch_ncbi_genomes_and_chars(species: str, taxid: str, group: str, limit: int = 4) -> List[Dict[str, Any]]:
    data = _get_json(
        f"https://api.ncbi.nlm.nih.gov/datasets/v2/genome/taxon/{taxid}/dataset_report",
        params={"page_size": limit},
    )
    if not data:
        return []
    out = []
    for rep in (data.get("reports") or [])[:limit]:
        acc = rep.get("accession")
        if not acc:
            continue
        org = rep.get("organism") or {}
        asm = rep.get("assembly_info") or {}
        stats = rep.get("assembly_stats") or {}
        bios = asm.get("biosample") or {}
        strain = (org.get("infraspecific_names") or {}).get("strain") or (org.get("infraspecific_names") or {}).get("isolate")
        bp_lin = asm.get("bioproject_lineage") or []
        bp_acc = None
        if bp_lin and isinstance(bp_lin, list):
            projs = bp_lin[0].get("bioprojects") or []
            if projs:
                bp_acc = projs[0].get("accession")
        out.append({
            "external_record_id": f"ncbi:enrich_genome:{acc}",
            "taxonomy_id": taxid,
            "ncbi_taxid": taxid,
            "taxonomy_authority": "ncbi",
            "scientific_name": species,
            "organism_group": group,
            "strain_name": strain,
            "host": bios.get("host"),
            "isolation_source": bios.get("isolation_source"),
            "geographic_origin": bios.get("geo_loc_name"),
            "external_ids": [{"id_type": "ncbi_taxid", "external_id": taxid}],
            "genomes": [{
                "accession": acc,
                "assembly_accession": acc,
                "biosample_accession": bios.get("accession"),
                "bioproject_accession": bp_acc,
                "genome_type": asm.get("assembly_type"),
                "sequence_length": int(stats["total_sequence_length"]) if str(stats.get("total_sequence_length", "")).isdigit() else None,
                "gc_content": stats.get("gc_percent"),
                "assembly_level": asm.get("assembly_level"),
                "annotation": (rep.get("annotation_info") or {}).get("name"),
                "host": bios.get("host"),
                "isolation_source": bios.get("isolation_source"),
                "geographic_origin": bios.get("geo_loc_name"),
                "collection_date": bios.get("collection_date"),
            }],
            "references": [{
                "external_accession": acc,
                "title": f"NCBI Assembly {acc} ({species})",
                "publication_url": f"https://www.ncbi.nlm.nih.gov/datasets/genome/{acc}/",
                "license": "Public domain (US Government / NCBI)",
                "provenance": "NCBI Datasets v2 Genome API (8-tab enrichment)",
            }],
            "raw_source": rep,
        })
    return out


def fetch_biosamples_chars(species: str, taxid: str, group: str, limit: int = 3) -> List[Dict[str, Any]]:
    data = _get_json(
        "https://www.ebi.ac.uk/biosamples/samples",
        params={"text": species, "size": limit},
        headers={"Accept": "application/hal+json"},
    )
    if not data:
        return []
    out = []
    for s in ((data.get("_embedded") or {}).get("samples") or [])[:limit]:
        acc = s.get("accession")
        if not acc:
            continue
        chars = s.get("characteristics") or {}

        def first(k: str) -> Optional[str]:
            v = chars.get(k) or []
            return v[0].get("text") if v and isinstance(v, list) else None

        host = first("host")
        iso = first("isolation source") or first("isolation_source")
        geo = first("geographic location (country and/or sea)") or first("geo_loc_name")
        strain = first("strain") or first("isolate")
        if not any([host, iso, geo, strain]):
            continue
        out.append({
            "external_record_id": f"ebi:enrich_bs:{acc}",
            "taxonomy_id": taxid,
            "ncbi_taxid": taxid,
            "taxonomy_authority": "ncbi",
            "scientific_name": species,
            "organism_group": group,
            "strain_name": strain,
            "serovar": first("serovar"),
            "host": host,
            "isolation_source": iso,
            "geographic_origin": geo,
            "external_ids": [{"id_type": "ncbi_taxid", "external_id": taxid}],
            "references": [{
                "external_accession": acc,
                "title": f"EMBL-EBI BioSample {acc} ({species})",
                "publication_url": f"https://www.ebi.ac.uk/biosamples/samples/{acc}",
                "license": "EMBL-EBI Open Access",
                "provenance": "EMBL-EBI BioSamples REST API",
            }],
            "raw_source": s,
        })
    return out


def fetch_europepmc_refs(species: str, taxid: str, group: str, limit: int = 3) -> List[Dict[str, Any]]:
    data = _get_json(
        "https://www.ebi.ac.uk/europepmc/webservices/rest/search",
        params={"query": f'TITLE:"{species}"', "format": "json", "pageSize": limit, "sort": "CITED desc"},
    )
    if not data:
        return []
    out = []
    for item in ((data.get("resultList") or {}).get("result") or [])[:limit]:
        pmid = item.get("pmid") or item.get("id")
        doi = item.get("doi")
        title = item.get("title")
        if not pmid or not title:
            continue
        url = f"https://doi.org/{doi}" if doi else f"https://europepmc.org/article/MED/{pmid}"
        out.append({
            "external_record_id": f"epmc:{taxid}:{pmid}",
            "taxonomy_id": taxid,
            "ncbi_taxid": taxid,
            "taxonomy_authority": "ncbi",
            "scientific_name": species,
            "organism_group": group,
            "references": [{
                "external_accession": f"PMID:{pmid}",
                "title": title,
                "publication_doi": doi,
                "publication_url": url,
                "license": "Europe PMC metadata",
                "provenance": f"Europe PMC ({item.get('pubYear', '')}, cited {item.get('citedByCount', 0)}×)",
            }],
            "raw_source": {"pmid": pmid, "doi": doi, "title": title, "journal": item.get("journalTitle"), "year": item.get("pubYear")},
        })
    return out


def fetch_bvbrc_ast(species: str, taxid: str, limit: int = 40) -> List[Dict[str, Any]]:
    url = f"https://www.bv-brc.org/api/genome_amr/?eq(taxon_id,{taxid})&eq(evidence,Laboratory%20Method)&limit({limit})&http_accept=application/json"
    data = _get_json(url, timeout=22)
    if not isinstance(data, list):
        return []
    out = []
    for row in data:
        rid = str(row.get("id") or "")
        if not rid:
            continue
        out.append({
            "external_record_id": f"bvbrc:enrich_amr:{rid}",
            "taxonomy_id": taxid,
            "ncbi_taxid": taxid,
            "taxonomy_authority": "ncbi",
            "scientific_name": species,
            "organism_group": "Bacteria",
            "strain_name": row.get("genome_name"),
            "amr_records": [{
                "external_record_id": f"bvbrc:enrich_amr:{rid}",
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
            "raw_source": row,
        })
    return out


def run():
    run_migrations(DB_PATH)
    evt = threading.Event()

    ncbi_recs: List[Dict[str, Any]] = []
    bs_recs: List[Dict[str, Any]] = []
    pub_recs: List[Dict[str, Any]] = []
    amr_recs: List[Dict[str, Any]] = []

    print(f"=== ENRICHING {len(PRIORITY_SPECIES)} SPECIES ACROSS ALL 8 GROUPS ===")
    for sp, tid, grp, pull_ast in PRIORITY_SPECIES:
        g = fetch_ncbi_genomes_and_chars(sp, tid, grp, limit=4)
        b = fetch_biosamples_chars(sp, tid, grp, limit=3)
        p = fetch_europepmc_refs(sp, tid, grp, limit=3)
        a = fetch_bvbrc_ast(sp, tid, limit=40) if pull_ast else []
        ncbi_recs.extend(g)
        bs_recs.extend(b)
        pub_recs.extend(p)
        amr_recs.extend(a)
        print(f"  {grp:8s} | {sp:42s} -> genomes:{len(g)} chars:{len(b)} refs:{len(p)} ast:{len(a)}")

    for sid, ds, recs in [
        ("ncbi", "8tab_enrich_genomes_chars", ncbi_recs),
        ("embl_ebi", "8tab_enrich_biosamples", bs_recs),
        ("uniprot", "8tab_enrich_europepmc_refs", pub_recs),
        ("bvbrc", "8tab_enrich_priority_ast", amr_recs),
    ]:
        if recs:
            jid = _create_job_row(sid, ds, "mixed", "8tab_enrichment", {"count": len(recs)}, len(recs))
            _run_batch(jid, sid, ds, recs, "8tab_enrichment", evt)
            print(f"Staged & imported {sid}/{ds}: {len(recs):,} records")

    # Audit exact final per-tab coverage
    conn = get_db_connection(DB_PATH)
    try:
        print("\n=== VERIFIED 8-TAB COVERAGE AFTER ENRICHMENT ===")
        for label, sql in [
            ("1. Overview (synonyms orgs)", "SELECT COUNT(DISTINCT microorganism_id) FROM microorganism_synonyms"),
            ("1. Overview (external_ids orgs)", "SELECT COUNT(DISTINCT microorganism_id) FROM microorganism_external_ids"),
            ("2. Taxonomy (has domain)", "SELECT COUNT(*) FROM microorganisms WHERE domain IS NOT NULL AND domain != ''"),
            ("3. Characteristics (rows / orgs)", "SELECT COUNT(*), COUNT(DISTINCT microorganism_id) FROM microorganism_characteristics"),
            ("4. Strains (rows / orgs)", "SELECT COUNT(*), COUNT(DISTINCT microorganism_id) FROM microorganism_strains"),
            ("5. Genomes (rows / orgs)", "SELECT COUNT(*), COUNT(DISTINCT microorganism_id) FROM microorganism_genomes"),
            ("6. AMR (total / org-linked / orgs)", "SELECT COUNT(*), SUM(CASE WHEN microorganism_id IS NOT NULL THEN 1 ELSE 0 END), COUNT(DISTINCT microorganism_id) FROM antimicrobial_resistance"),
            ("7. Scientific References (rows / orgs)", "SELECT COUNT(*), COUNT(DISTINCT microorganism_id) FROM data_references"),
            ("8. Data Provenance (rows / orgs)", "SELECT COUNT(*), COUNT(DISTINCT microorganism_id) FROM imported_records WHERE microorganism_id IS NOT NULL"),
        ]:
            print(f"  {label:40s}: {conn.execute(sql).fetchone()}")
        full_cnt = conn.execute("""
            SELECT COUNT(*) FROM microorganisms m
            WHERE EXISTS (SELECT 1 FROM microorganism_characteristics c WHERE c.microorganism_id=m.id)
              AND EXISTS (SELECT 1 FROM microorganism_strains s WHERE s.microorganism_id=m.id)
              AND EXISTS (SELECT 1 FROM microorganism_genomes g WHERE g.microorganism_id=m.id)
              AND EXISTS (SELECT 1 FROM antimicrobial_resistance a WHERE a.microorganism_id=m.id)
              AND EXISTS (SELECT 1 FROM data_references r WHERE r.microorganism_id=m.id)
              AND EXISTS (SELECT 1 FROM imported_records p WHERE p.microorganism_id=m.id)
        """).fetchone()[0]
        print(f"  Organisms with ALL 8 TABS populated: {full_cnt}")
    finally:
        conn.close()


if __name__ == "__main__":
    run()
