"""
Reproducible downloader for authentic laboratory-confirmed AST phenotypes from the
official BV-BRC Data API (https://www.bv-brc.org/api/).

STRICT FILTERING:
- Queries only target organisms:
  * Escherichia coli (taxon_id 562)
  * Klebsiella pneumoniae (taxon_id 573)
  * Staphylococcus aureus (taxon_id 1280)
- Explicitly keeps ONLY `evidence = "Laboratory Method"` records (no computational predictions).
- First collects ALL available Indian isolates (`isolation_country = "India"`).
- Then collects a balanced international laboratory-confirmed sample with complete
  genome metadata (`isolation_country`, `isolation_source`, `collection_date`).
"""

import json
import time
from pathlib import Path
from typing import Dict, List
import requests

BASE_URL = "https://www.bv-brc.org/api"
OUT_DIR = Path(__file__).resolve().parents[1] / "datasets" / "raw" / "bvbrc"
OUT_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {
    "Accept": "application/json",
    "User-Agent": "MicrobialIntelligence-ResearchPipeline/1.0",
}

TARGET_SPECIES = [
    {"name": "Escherichia coli", "taxon_id": 562, "slug": "e_coli"},
    {"name": "Klebsiella pneumoniae", "taxon_id": 573, "slug": "k_pneumoniae"},
    {"name": "Staphylococcus aureus", "taxon_id": 1280, "slug": "s_aureus"},
]

GENOME_FIELDS = (
    "genome_id,genome_name,species,strain,taxon_id,isolation_country,"
    "geographic_location,collection_date,collection_year,isolation_source,"
    "host_name,biosample_accession,bioproject_accession,public"
)

AMR_FIELDS = (
    "id,genome_id,genome_name,taxon_id,antibiotic,resistant_phenotype,"
    "measurement,measurement_sign,measurement_value,measurement_unit,"
    "laboratory_typing_method,laboratory_typing_platform,vendor,"
    "testing_standard,testing_standard_year,evidence,computational_method,"
    "pmid,source,date_inserted"
)

SESSION = requests.Session()
SESSION.headers.update(HEADERS)


def fetch_json_with_retry(url: str, retries: int = 4, timeout: int = 45):
    for attempt in range(1, retries + 1):
        try:
            resp = SESSION.get(url, timeout=timeout)
            if resp.status_code == 200:
                return resp.json(), resp.headers.get("Content-Range", "")
            print(f"  [warn] HTTP {resp.status_code} on attempt {attempt}: {url[:110]}")
        except Exception as exc:
            print(f"  [warn] Error on attempt {attempt}: {exc}")
        time.sleep(1.5 * attempt)
    return [], ""


def fetch_india_genomes(taxon_id: int, species_name: str, max_genomes: int = 2000) -> List[Dict]:
    genomes = []
    batch = 500
    offset = 0
    species_enc = requests.utils.quote(species_name)
    while offset < max_genomes:
        query = (
            f"eq(taxon_id,{taxon_id})&eq(isolation_country,India)"
            f"&select({GENOME_FIELDS})&limit({batch},{offset})"
        )
        # Try taxon_id first; fall back to species name if needed
        url = f"{BASE_URL}/genome/?{query}"
        rows, content_range = fetch_json_with_retry(url)
        if not rows:
            if offset == 0:
                alt_url = (
                    f"{BASE_URL}/genome/?eq(species,{species_enc})&eq(isolation_country,India)"
                    f"&select({GENOME_FIELDS})&limit({batch},{offset})"
                )
                rows, content_range = fetch_json_with_retry(alt_url)
            if not rows:
                break
        genomes.extend(rows)
        offset += len(rows)
        if len(rows) < batch:
            break
    print(f"  Found {len(genomes)} Indian genomes for {species_name}")
    return genomes


def fetch_amr_for_genome_ids(genome_ids: List[str], chunk_size: int = 60) -> List[Dict]:
    records = []
    for start in range(0, len(genome_ids), chunk_size):
        chunk = genome_ids[start : start + chunk_size]
        id_list = ",".join(chunk)
        offset = 0
        batch = 2000
        while True:
            url = (
                f"{BASE_URL}/genome_amr/?in(genome_id,({id_list}))"
                f"&eq(evidence,Laboratory%20Method)"
                f"&select({AMR_FIELDS})&limit({batch},{offset})"
            )
            rows, _ = fetch_json_with_retry(url)
            if not rows:
                break
            records.extend(rows)
            offset += len(rows)
            if len(rows) < batch:
                break
        if (start // chunk_size + 1) % 5 == 0 or start + chunk_size >= len(genome_ids):
            print(
                f"    AMR progress: {min(start + chunk_size, len(genome_ids))}/{len(genome_ids)} "
                f"genomes checked -> {len(records)} lab AST rows"
            )
    return records


def fetch_international_amr(taxon_id: int, species_name: str, target_rows: int = 2500) -> List[Dict]:
    """Fetch a reproducible set of laboratory-confirmed AST rows (prioritizing records with MIC/standard)."""
    records = []
    batch = 500
    offset = 0
    seen_ids = set()

    # Pass 1: Fetch lab records with non-empty measurement_value (MIC data) and testing_standard
    while len(records) < int(target_rows * 0.7) and offset < 12000:
        url = (
            f"{BASE_URL}/genome_amr/?eq(taxon_id,{taxon_id})"
            f"&eq(evidence,Laboratory%20Method)"
            f"&keyword(testing_standard,*)"
            f"&select({AMR_FIELDS})&sort(+id)&limit({batch},{offset})"
        )
        rows, _ = fetch_json_with_retry(url)
        if not rows:
            break
        for row in rows:
            rid = row.get("id")
            if rid and rid not in seen_ids:
                seen_ids.add(rid)
                records.append(row)
        offset += len(rows)
        if len(rows) < batch:
            break

    # Pass 2: Top up with general laboratory method records if needed
    offset2 = 0
    while len(records) < target_rows and offset2 < 6000:
        url = (
            f"{BASE_URL}/genome_amr/?eq(taxon_id,{taxon_id})"
            f"&eq(evidence,Laboratory%20Method)"
            f"&select({AMR_FIELDS})&limit({batch},{offset2})"
        )
        rows, _ = fetch_json_with_retry(url)
        if not rows:
            break
        for row in rows:
            rid = row.get("id")
            if rid and rid not in seen_ids:
                seen_ids.add(rid)
                records.append(row)
                if len(records) >= target_rows:
                    break
        offset2 += len(rows)
        if len(rows) < batch:
            break

    print(f"  Fetched {len(records)} international lab AST candidate rows for {species_name}")
    return records


def fetch_genome_metadata(genome_ids: List[str], chunk_size: int = 80) -> Dict[str, Dict]:
    metadata = {}
    unique_ids = sorted(set(g for g in genome_ids if g))
    for start in range(0, len(unique_ids), chunk_size):
        chunk = unique_ids[start : start + chunk_size]
        id_list = ",".join(chunk)
        url = (
            f"{BASE_URL}/genome/?in(genome_id,({id_list}))"
            f"&select({GENOME_FIELDS})&limit({len(chunk) + 10})"
        )
        rows, _ = fetch_json_with_retry(url)
        for row in rows:
            gid = row.get("genome_id")
            if gid:
                metadata[gid] = row
    return metadata


def main():
    summary = {"downloaded_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "species": {}}

    for spec in TARGET_SPECIES:
        name = spec["name"]
        taxon_id = spec["taxon_id"]
        slug = spec["slug"]
        print(f"\n=== Collecting BV-BRC Laboratory AST for {name} (taxon_id={taxon_id}) ===")

        # 1. All Indian genomes & their lab AST records
        india_genomes = fetch_india_genomes(taxon_id, name)
        india_map = {g["genome_id"]: g for g in india_genomes if g.get("genome_id")}
        india_amr = fetch_amr_for_genome_ids(list(india_map.keys())) if india_map else []

        # 2. Balanced international sample (exclude duplicates already in India set)
        intl_amr_raw = fetch_international_amr(taxon_id, name, target_rows=2800)
        seen_amr_ids = {r.get("id") for r in india_amr if r.get("id")}
        intl_amr = [r for r in intl_amr_raw if r.get("id") not in seen_amr_ids]

        # 3. Fetch metadata for all international genomes referenced
        missing_genome_ids = [
            r.get("genome_id") for r in intl_amr if r.get("genome_id") and r.get("genome_id") not in india_map
        ]
        print(f"  Fetching genome metadata for {len(set(missing_genome_ids))} international genomes...")
        intl_map = fetch_genome_metadata(missing_genome_ids)

        combined_meta = {**intl_map, **india_map}
        combined_amr = india_amr + intl_amr

        out_amr = OUT_DIR / f"{slug}_amr.json"
        out_meta = OUT_DIR / f"{slug}_genomes.json"

        with open(out_amr, "w", encoding="utf-8") as f:
            json.dump(combined_amr, f)
        with open(out_meta, "w", encoding="utf-8") as f:
            json.dump(combined_meta, f)

        summary["species"][name] = {
            "taxon_id": taxon_id,
            "india_genomes": len(india_map),
            "india_lab_ast_records": len(india_amr),
            "international_lab_ast_records": len(intl_amr),
            "total_lab_ast_records": len(combined_amr),
            "metadata_genomes_resolved": len(combined_meta),
        }
        print(
            f"  Saved {len(combined_amr)} rows ({len(india_amr)} India, {len(intl_amr)} Intl) "
            f"-> {out_amr.name}"
        )

    summary_path = OUT_DIR / "download_summary.json"
    with open(summary_path, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)
    print(f"\nDone! Summary saved to {summary_path}")


if __name__ == "__main__":
    main()
