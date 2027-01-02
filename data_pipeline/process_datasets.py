"""
Phase 3, 4, 5 & 6 Pipeline: Clean, standardise, separate data categories, export all
downloadable datasets, and produce comprehensive validation & data-quality reports.

STRICT SCIENTIFIC RULES:
- Category A: Actual laboratory-confirmed AST phenotypes -> master_ast_dataset.csv (+ splits)
- Category B: CARD v4.0.2 resistance genes/ontology -> genomic_resistance_data.csv (SEPARATE)
- Category C: CDC reference MIC distributions -> cdc_reference_mic_distributions.csv (SEPARATE)
- Aggregate Surveillance: WHO GLASS country-level % -> who_glass_country_summary.csv (SEPARATE)
- Never invent missing laboratory, date, specimen, MIC, or breakpoint values.
- Never force unknown susceptibility labels into Susceptible/Intermediate/Resistant.
"""

import csv
import json
import re
from datetime import datetime, timezone
from pathlib import Path
import pandas as pd
import openpyxl

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "datasets" / "raw"
OUT = ROOT / "datasets" / "processed"
OUT.mkdir(parents=True, exist_ok=True)

TODAY_ISO = datetime.now(timezone.utc).strftime("%Y-%m-%d")

REQUIRED_COLUMNS = [
    "record_id",
    "microorganism",
    "microorganism_strain",
    "antibiotic_name",
    "antibiotic_class",
    "susceptibility_result",
    "MIC_value",
    "MIC_unit",
    "laboratory_name",
    "data_source",
    "country",
    "region",
    "collection_date",
    "specimen_type",
    "AST_testing_method",
    "interpretation_standard",
    "interpretation_standard_version",
    "breakpoint_used",
    "resistance_gene",
    "genomic_prediction",
    "data_type",
]

TRACE_COLUMNS = [
    "original_susceptibility_label",
    "original_MIC_text",
    "measurement_sign",
    "source_record_id",
    "genome_id",
    "pmid",
    "biosample_accession",
    "incompatible_flag",
]

# Standardised antibiotic nomenclature -> class mapping (common AST panels)
ANTIBIOTIC_CLASS_MAP = {
    "ampicillin": "Penicillin",
    "amoxicillin": "Penicillin",
    "oxacillin": "Penicillin",
    "penicillin": "Penicillin",
    "penicillin g": "Penicillin",
    "piperacillin": "Penicillin",
    "methicillin": "Penicillin",
    "amoxicillin-clavulanic acid": "BL/BLI Combination",
    "amoxicillin/clavulanic acid": "BL/BLI Combination",
    "ampicillin-sulbactam": "BL/BLI Combination",
    "ampicillin/sulbactam": "BL/BLI Combination",
    "piperacillin-tazobactam": "BL/BLI Combination",
    "piperacillin/tazobactam": "BL/BLI Combination",
    "ticarcillin-clavulanic acid": "BL/BLI Combination",
    "ceftazidime-avibactam": "BL/BLI Combination",
    "ceftolozane-tazobactam": "BL/BLI Combination",
    "cefazolin": "Cephalosporin (1st Gen)",
    "cephalothin": "Cephalosporin (1st Gen)",
    "cefuroxime": "Cephalosporin (2nd Gen)",
    "cefoxitin": "Cephamycin (2nd Gen)",
    "cefotetan": "Cephamycin (2nd Gen)",
    "ceftriaxone": "Cephalosporin (3rd Gen)",
    "cefotaxime": "Cephalosporin (3rd Gen)",
    "ceftazidime": "Cephalosporin (3rd Gen)",
    "cefixime": "Cephalosporin (3rd Gen)",
    "cefpodoxime": "Cephalosporin (3rd Gen)",
    "cefepime": "Cephalosporin (4th Gen)",
    "ceftaroline": "Cephalosporin (5th Gen)",
    "aztreonam": "Monobactam",
    "meropenem": "Carbapenem",
    "imipenem": "Carbapenem",
    "ertapenem": "Carbapenem",
    "doripenem": "Carbapenem",
    "ciprofloxacin": "Fluoroquinolone",
    "levofloxacin": "Fluoroquinolone",
    "moxifloxacin": "Fluoroquinolone",
    "ofloxacin": "Fluoroquinolone",
    "norfloxacin": "Fluoroquinolone",
    "nalidixic acid": "Quinolone",
    "gentamicin": "Aminoglycoside",
    "amikacin": "Aminoglycoside",
    "tobramycin": "Aminoglycoside",
    "kanamycin": "Aminoglycoside",
    "streptomycin": "Aminoglycoside",
    "netilmicin": "Aminoglycoside",
    "vancomycin": "Glycopeptide",
    "teicoplanin": "Glycopeptide",
    "linezolid": "Oxazolidinone",
    "daptomycin": "Lipopeptide",
    "tigecycline": "Glycylcycline",
    "tetracycline": "Tetracycline",
    "doxycycline": "Tetracycline",
    "minocycline": "Tetracycline",
    "colistin": "Polymyxin",
    "polymyxin b": "Polymyxin",
    "erythromycin": "Macrolide",
    "azithromycin": "Macrolide",
    "clarithromycin": "Macrolide",
    "clindamycin": "Lincosamide",
    "chloramphenicol": "Phenicol",
    "nitrofurantoin": "Nitrofuran",
    "fosfomycin": "Phosphonic Acid",
    "rifampin": "Rifamycin",
    "rifampicin": "Rifamycin",
    "trimethoprim": "Diaminopyrimidine",
    "sulfamethoxazole": "Sulfonamide",
    "trimethoprim-sulfamethoxazole": "Folate Pathway Inhibitor",
    "trimethoprim/sulfamethoxazole": "Folate Pathway Inhibitor",
    "co-trimoxazole": "Folate Pathway Inhibitor",
    "fusidic acid": "Fusidane",
    "mupirocin": "Pseudomonic Acid",
    "quinupristin-dalfopristin": "Streptogramin",
}

ANTIBIOTIC_CANONICAL_NAMES = {
    "amoxicillin/clavulanic acid": "Amoxicillin-Clavulanic acid",
    "amoxicillin-clavulanate": "Amoxicillin-Clavulanic acid",
    "amoxicillin/clavulanate": "Amoxicillin-Clavulanic acid",
    "ampicillin/sulbactam": "Ampicillin-Sulbactam",
    "piperacillin/tazobactam": "Piperacillin-Tazobactam",
    "trimethoprim/sulfamethoxazole": "Trimethoprim-Sulfamethoxazole",
    "co-trimoxazole": "Trimethoprim-Sulfamethoxazole",
    "tmp-smx": "Trimethoprim-Sulfamethoxazole",
    "rifampicin": "Rifampin",
    "penicillin g": "Penicillin",
    "benzylpenicillin": "Penicillin",
    "ticarcillin/clavulanic acid": "Ticarcillin-Clavulanic acid",
    "ceftazidime/avibactam": "Ceftazidime-Avibactam",
}

COUNTRY_REGION_MAP = {
    "India": "South Asia",
    "Pakistan": "South Asia",
    "Bangladesh": "South Asia",
    "Nepal": "South Asia",
    "Sri Lanka": "South Asia",
    "United States": "North America",
    "USA": "North America",
    "Canada": "North America",
    "Mexico": "North America",
    "United Kingdom": "Europe",
    "Germany": "Europe",
    "France": "Europe",
    "Italy": "Europe",
    "Spain": "Europe",
    "Netherlands": "Europe",
    "Sweden": "Europe",
    "Norway": "Europe",
    "Denmark": "Europe",
    "Finland": "Europe",
    "Poland": "Europe",
    "Switzerland": "Europe",
    "Belgium": "Europe",
    "Austria": "Europe",
    "Portugal": "Europe",
    "Greece": "Europe",
    "Ireland": "Europe",
    "Czech Republic": "Europe",
    "Russia": "Europe",
    "China": "East Asia",
    "Japan": "East Asia",
    "South Korea": "East Asia",
    "Taiwan": "East Asia",
    "Thailand": "Southeast Asia",
    "Vietnam": "Southeast Asia",
    "Viet Nam": "Southeast Asia",
    "Singapore": "Southeast Asia",
    "Malaysia": "Southeast Asia",
    "Indonesia": "Southeast Asia",
    "Philippines": "Southeast Asia",
    "Australia": "Oceania",
    "New Zealand": "Oceania",
    "Brazil": "South America",
    "Argentina": "South America",
    "Colombia": "South America",
    "Chile": "South America",
    "Peru": "South America",
    "South Africa": "Africa",
    "Kenya": "Africa",
    "Nigeria": "Africa",
    "Egypt": "Africa",
    "Ethiopia": "Africa",
    "Ghana": "Africa",
    "Tanzania": "Africa",
    "Uganda": "Africa",
    "Israel": "Middle East",
    "Saudi Arabia": "Middle East",
    "Turkey": "Middle East",
    "Iran": "Middle East",
    "Jordan": "Middle East",
}

WHO_ISO3_TO_COUNTRY = {
    "IND": "India", "USA": "United States", "GBR": "United Kingdom", "DEU": "Germany",
    "FRA": "France", "ITA": "Italy", "ESP": "Spain", "NLD": "Netherlands", "SWE": "Sweden",
    "NOR": "Norway", "DNK": "Denmark", "FIN": "Finland", "POL": "Poland", "CHE": "Switzerland",
    "CHN": "China", "JPN": "Japan", "KOR": "South Korea", "AUS": "Australia", "BRA": "Brazil",
    "ZAF": "South Africa", "KEN": "Kenya", "NGA": "Nigeria", "EGY": "Egypt", "PAK": "Pakistan",
    "BGD": "Bangladesh", "LKA": "Sri Lanka", "NPL": "Nepal", "THA": "Thailand", "VNM": "Vietnam",
    "MYS": "Malaysia", "SGP": "Singapore", "IDN": "Indonesia", "PHL": "Philippines",
    "SAU": "Saudi Arabia", "IRN": "Iran", "TUR": "Turkey", "CAN": "Canada", "MEX": "Mexico",
    "ARG": "Argentina", "COL": "Colombia", "RUS": "Russia", "UKR": "Ukraine",
}

def clean_str(val) -> str:
    if val is None or (isinstance(val, float) and pd.isna(val)):
        return ""
    s = str(val).strip()
    if s.lower() in {"nan", "none", "null", "n/a", "na", "unknown", "missing", "not applicable", "not collected"}:
        return ""
    return s


def standardize_antibiotic(raw: str):
    cleaned = clean_str(raw)
    if not cleaned:
        return "", ""
    lower = cleaned.lower().replace("_", " ").strip()
    canonical = ANTIBIOTIC_CANONICAL_NAMES.get(lower, cleaned.title() if cleaned.islower() else cleaned)
    key = canonical.lower()
    drug_class = ANTIBIOTIC_CLASS_MAP.get(key, ANTIBIOTIC_CLASS_MAP.get(lower, "Other / Unclassified"))
    return canonical, drug_class


def standardize_susceptibility(raw: str) -> str:
    cleaned = clean_str(raw)
    if not cleaned:
        return "Not available"
    low = cleaned.lower()
    if low in {"s", "susceptible", "sensitive"}:
        return "Susceptible"
    if low in {"i", "intermediate", "susceptible-dose dependent", "sdd"}:
        return "Intermediate"
    if low in {"r", "resistant"}:
        return "Resistant"
    if "increased exposure" in low or low == "sie":
        return "Susceptible, increased exposure"
    if low in {"ns", "non-susceptible", "nonsusceptible", "not defined", "nd", "unclassified"}:
        return "Not available"
    return "Not available"


def standardize_mic_unit(raw_unit: str) -> str:
    u = clean_str(raw_unit)
    if not u:
        return ""
    low = u.lower().replace("μ", "µ").replace(" ", "")
    if low in {"mg/l", "ug/ml", "µg/ml", "mcg/ml"}:
        return "mg/L"
    if low == "mm":
        return "mm"  # disk diffusion zone diameter (incompatible with MIC!)
    return u


def standardize_method(raw_method: str) -> str:
    m = clean_str(raw_method)
    if not m:
        return ""
    low = m.lower()
    if "disk" in low or "kirby" in low:
        return "Disk diffusion"
    if "broth" in low or "microdilution" in low or "bmd" in low:
        return "Broth microdilution"
    if "agar dilution" in low:
        return "Agar dilution"
    if "etest" in low or "gradient" in low or "e-test" in low:
        return "Gradient strip (Etest)"
    if "vitek" in low or "phoenix" in low or "microscan" in low or "sensititre" in low or "automated" in low:
        return f"Automated ({m})" if m.lower() not in {"automated", "automated panel"} else "Automated AST"
    return m


def extract_species(genome_name: str, fallback: str) -> str:
    low = (genome_name or "").lower()
    if "escherichia coli" in low or "e. coli" in low:
        return "Escherichia coli"
    if "klebsiella pneumoniae" in low or "k. pneumoniae" in low:
        return "Klebsiella pneumoniae"
    if "staphylococcus aureus" in low or "s. aureus" in low:
        return "Staphylococcus aureus"
    return fallback


def process_bvbrc() -> pd.DataFrame:
    bvbrc_dir = RAW / "bvbrc"
    species_files = [
        ("e_coli", "Escherichia coli"),
        ("k_pneumoniae", "Klebsiella pneumoniae"),
        ("s_aureus", "Staphylococcus aureus"),
    ]

    all_rows = []
    seen_counter = 1
    raw_count = 0
    excluded_non_lab = 0

    for slug, species_name in species_files:
        amr_path = bvbrc_dir / f"{slug}_amr.json"
        meta_path = bvbrc_dir / f"{slug}_genomes.json"
        if not amr_path.exists():
            print(f"[warn] Missing {amr_path}, skipping.")
            continue

        amr_data = json.loads(amr_path.read_text(encoding="utf-8"))
        meta_map = json.loads(meta_path.read_text(encoding="utf-8")) if meta_path.exists() else {}
        raw_count += len(amr_data)

        for rec in amr_data:
            evidence = clean_str(rec.get("evidence"))
            if evidence.lower() != "laboratory method":
                excluded_non_lab += 1
                continue

            gid = clean_str(rec.get("genome_id"))
            gmeta = meta_map.get(gid, {})

            ab_name, ab_class = standardize_antibiotic(rec.get("antibiotic", ""))
            if not ab_name:
                continue

            orig_pheno = clean_str(rec.get("resistant_phenotype"))
            std_pheno = standardize_susceptibility(orig_pheno)

            mic_val = clean_str(rec.get("measurement_value"))
            mic_sign = clean_str(rec.get("measurement_sign"))
            raw_unit = clean_str(rec.get("measurement_unit"))
            std_unit = standardize_mic_unit(raw_unit)
            orig_mic = clean_str(rec.get("measurement")) or (f"{mic_sign}{mic_val} {raw_unit}".strip() if mic_val else "")

            method = standardize_method(rec.get("laboratory_typing_method", ""))
            std_name = clean_str(rec.get("testing_standard"))
            std_ver = clean_str(rec.get("testing_standard_year"))

            # Flag incompatible unit vs method or non-MIC disk zone
            incompat_reasons = []
            if std_unit == "mm" and mic_val:
                incompat_reasons.append("Zone diameter (mm), not MIC")
            if std_name.upper() not in {"", "CLSI", "EUCAST"}:
                incompat_reasons.append(f"Non-CLSI/EUCAST standard: {std_name}")
            if "disk" in method.lower() and std_unit == "mg/L":
                incompat_reasons.append("Disk method paired with mg/L unit")

            # Clean country & region (never invent!)
            country = clean_str(gmeta.get("isolation_country"))
            region = COUNTRY_REGION_MAP.get(country, clean_str(gmeta.get("geographic_location")).split(":")[0] if ":" in clean_str(gmeta.get("geographic_location")) else "")
            if country == "USA":
                country = "United States"
            if country in COUNTRY_REGION_MAP:
                region = COUNTRY_REGION_MAP[country]

            collection_date = clean_str(gmeta.get("collection_date"))
            if not collection_date and gmeta.get("collection_year"):
                collection_date = str(gmeta.get("collection_year"))

            specimen = clean_str(gmeta.get("isolation_source"))
            strain = clean_str(gmeta.get("strain")) or clean_str(rec.get("genome_name"))
            pmid_raw = rec.get("pmid")
            pmid_str = ";".join(str(p) for p in pmid_raw) if isinstance(pmid_raw, list) else clean_str(pmid_raw)

            # Laboratory / vendor info preserved strictly without inventing
            lab_parts = []
            if clean_str(rec.get("laboratory_typing_platform")):
                lab_parts.append(clean_str(rec.get("laboratory_typing_platform")))
            if clean_str(rec.get("vendor")):
                lab_parts.append(clean_str(rec.get("vendor")))
            lab_name = " / ".join(lab_parts)

            row = {
                "record_id": f"AST-{seen_counter:06d}",
                "microorganism": extract_species(rec.get("genome_name", ""), species_name),
                "microorganism_strain": strain,
                "antibiotic_name": ab_name,
                "antibiotic_class": ab_class,
                "susceptibility_result": std_pheno,
                "MIC_value": mic_val if std_unit != "mm" else "",
                "MIC_unit": std_unit if std_unit != "mm" else "",
                "laboratory_name": lab_name,
                "data_source": "BV-BRC (Laboratory Method)",
                "country": country,
                "region": region,
                "collection_date": collection_date,
                "specimen_type": specimen,
                "AST_testing_method": method,
                "interpretation_standard": std_name.upper() if std_name else "",
                "interpretation_standard_version": std_ver,
                "breakpoint_used": "",
                "resistance_gene": "",
                "genomic_prediction": "",
                "data_type": "Actual laboratory AST phenotype",
                "original_susceptibility_label": orig_pheno,
                "original_MIC_text": orig_mic,
                "measurement_sign": mic_sign,
                "source_record_id": clean_str(rec.get("id")),
                "genome_id": gid,
                "pmid": pmid_str,
                "biosample_accession": clean_str(gmeta.get("biosample_accession")),
                "incompatible_flag": "; ".join(incompat_reasons),
            }
            all_rows.append(row)
            seen_counter += 1

    df = pd.DataFrame(all_rows, columns=REQUIRED_COLUMNS + TRACE_COLUMNS)
    before_dedup = len(df)
    dedup_subset = [
        "microorganism",
        "genome_id",
        "antibiotic_name",
        "susceptibility_result",
        "original_MIC_text",
        "AST_testing_method",
        "interpretation_standard",
    ]
    df = df.drop_duplicates(subset=dedup_subset, keep="first").reset_index(drop=True)
    duplicates_removed = before_dedup - len(df)

    # Reassign clean sequential record_ids after deduplication
    df["record_id"] = [f"AST-{i:06d}" for i in range(1, len(df) + 1)]

    print(
        f"[BV-BRC] Raw={raw_count}, Excluded non-lab={excluded_non_lab}, "
        f"Duplicates removed={duplicates_removed}, Clean={len(df)}"
    )
    return df, raw_count, excluded_non_lab, duplicates_removed


def process_card() -> pd.DataFrame:
    aro_path = RAW / "card_extracted" / "aro_index.tsv"
    if not aro_path.exists():
        print("[warn] CARD aro_index.tsv not found.")
        return pd.DataFrame()

    df = pd.read_csv(aro_path, sep="\t", dtype=str).fillna("")
    # Prioritize entries mentioning target pathogens or keep full compact catalog (~6k rows!)
    out_rows = []
    for idx, row in df.iterrows():
        out_rows.append(
            {
                "record_id": f"CARD-{idx + 1:05d}",
                "aro_accession": row.get("ARO Accession", ""),
                "gene_family": row.get("AMR Gene Family", ""),
                "resistance_gene": row.get("ARO Name", ""),
                "model_type": row.get("Model Type", ""),
                "drug_class": row.get("Drug Class", ""),
                "resistance_mechanism": row.get("Resistance Mechanism", ""),
                "protein_accession": row.get("Protein Accession", ""),
                "dna_accession": row.get("DNA Accession", ""),
                "card_short_name": row.get("CARD Short Name", ""),
                "data_source": "CARD v4.0.2",
                "data_type": "Genomic resistance reference (NOT AST phenotype)",
            }
        )
    out_df = pd.DataFrame(out_rows)
    out_df.to_csv(OUT / "genomic_resistance_data.csv", index=False)
    print(f"[CARD] Saved {len(out_df)} curated gene/ontology entries -> genomic_resistance_data.csv")
    return out_df


def process_cdc_excel() -> pd.DataFrame:
    cdc_dir = RAW / "cdc"
    files = [
        ("Lab-Enterobacteriaceae-MIC.xlsx", "Enterobacteriaceae"),
        ("Lab-Staphylococcus-aureus-MIC.xlsx", "Staphylococcus aureus"),
    ]
    rows = []
    for fname, group_label in files:
        fpath = cdc_dir / fname
        if not fpath.exists():
            continue
        wb = openpyxl.load_workbook(fpath, data_only=True, read_only=True)
        for sheet_name in wb.sheetnames:
            # Skip index/metadata/query sheets
            if any(skip in sheet_name.lower() for skip in ["main_page", "count_of_species", "_wq", "append", "cre", "cse"]):
                continue
            ws = wb[sheet_name]
            sheet_rows = list(ws.iter_rows(values_only=True))
            if not sheet_rows:
                continue
            header_idx = None
            for idx, r in enumerate(sheet_rows[:10]):
                c0 = str(r[0]).strip().lower() if r and r[0] is not None else ""
                c1 = str(r[1]).strip().lower() if r and len(r) > 1 and r[1] is not None else ""
                if "mic" in c0 and "count" in c1:
                    header_idx = idx
                    break
            if header_idx is None:
                continue

            drug_label = (
                sheet_name.replace("_MRSA", "")
                .replace("_E", "")
                .replace("_e", "")
                .replace("_", " ")
                .strip()
            )
            for r in sheet_rows[header_idx + 1 :]:
                if not r or len(r) < 2 or r[0] is None:
                    continue
                mic_val = str(r[0]).strip()
                count_raw = r[1]
                if not mic_val or mic_val.lower().startswith(("grand total", "total", "blank", "(blank)", "note")):
                    continue
                if count_raw is None or str(count_raw).strip() == "":
                    continue
                try:
                    count_int = int(float(count_raw))
                except (ValueError, TypeError):
                    continue
                rows.append(
                    {
                        "source_file": fname,
                        "sheet_name": sheet_name,
                        "organism_group": group_label,
                        "antimicrobial_or_label": drug_label,
                        "mic_value_mcg_ml": mic_val,
                        "isolate_count": count_int,
                        "AST_testing_method": "Broth microdilution (CLSI M7 reference)",
                        "interpretation_standard": "CLSI",
                        "data_source": "CDC Reference AST Data",
                        "data_type": "Reference MIC distribution (aggregate, NOT isolate-level)",
                    }
                )
        wb.close()

    cdc_df = pd.DataFrame(rows)
    cdc_df.to_csv(OUT / "cdc_reference_mic_distributions.csv", index=False)
    print(f"[CDC] Saved {len(cdc_df)} aggregate MIC distribution rows -> cdc_reference_mic_distributions.csv")
    return cdc_df


def process_who_glass() -> pd.DataFrame:
    who_dir = RAW / "who"
    indicators = [
        ("AMR_INFECT_ECOLI.json", "Escherichia coli", "Third-generation cephalosporin-resistant bloodstream infection (%)"),
        ("AMR_INFECT_MRSA.json", "Staphylococcus aureus", "Methicillin-resistant bloodstream infection / MRSA (%)"),
    ]
    rows = []
    for fname, organism, metric in indicators:
        fpath = who_dir / fname
        if not fpath.exists():
            continue
        payload = json.loads(fpath.read_text(encoding="utf-8"))
        for item in payload.get("value", []):
            iso3 = clean_str(item.get("SpatialDim"))
            country = WHO_ISO3_TO_COUNTRY.get(iso3, iso3)
            rows.append(
                {
                    "indicator_code": item.get("IndicatorCode", ""),
                    "microorganism": organism,
                    "metric_description": metric,
                    "country_iso3": iso3,
                    "country": country,
                    "who_region": clean_str(item.get("ParentLocation")),
                    "year": item.get("TimeDim"),
                    "resistance_percentage": item.get("NumericValue"),
                    "data_source": "WHO GLASS / GHO API",
                    "data_type": "Aggregate country surveillance indicator (NOT isolate-level AST)",
                }
            )
    who_df = pd.DataFrame(rows)
    who_df.to_csv(OUT / "who_glass_country_summary.csv", index=False)
    india_rows = len(who_df[who_df["country_iso3"] == "IND"]) if not who_df.empty else 0
    print(f"[WHO GLASS] Saved {len(who_df)} country-year indicators (India rows: {india_rows})")
    return who_df


def write_source_registry(master_df, card_df, cdc_df, who_df):
    registry = [
        {
            "source_name": "NCBI AST Browser / Pathogen Detection FTP",
            "url": "https://www.ncbi.nlm.nih.gov/pathogens/ast/",
            "download_date": TODAY_ISO,
            "access_status": "Open (bulk FTP files 200-537 MB each; helper script provided)",
            "access_method": "FTP / Web AST Browser (data_pipeline/download_ncbi_metadata.py)",
            "data_coverage": "E. coli/Shigella, Klebsiella, S. aureus (BioSample AST also cross-indexed in BV-BRC)",
            "licence": "Public domain (US Government / NCBI)",
            "records_loaded_locally": 0,
            "data_category": "Actual laboratory AST phenotype (when downloaded)",
        },
        {
            "source_name": "BV-BRC AMR Phenotype Database & REST API",
            "url": "https://www.bv-brc.org/api/genome_amr/",
            "download_date": TODAY_ISO,
            "access_status": "Open & downloaded",
            "access_method": "Official BV-BRC REST API (evidence='Laboratory Method' only)",
            "data_coverage": "E. coli, K. pneumoniae, S. aureus — All Indian genomes + global sample",
            "licence": "Open access (BV-BRC / PATRIC citation required)",
            "records_loaded_locally": len(master_df),
            "data_category": "Actual laboratory AST phenotype",
        },
        {
            "source_name": "BV-BRC Data Downloads (FTP)",
            "url": "https://www.bv-brc.org/docs/quick_references/ftp.html",
            "download_date": TODAY_ISO,
            "access_status": "Open (API used instead of full multi-GB PATRIC_genomes_AMR.txt)",
            "access_method": "FTP documented; targeted API pull used to keep repo compact",
            "data_coverage": "Global bacterial genomes & AMR phenotype tables",
            "licence": "Open access (BV-BRC)",
            "records_loaded_locally": 0,
            "data_category": "Actual laboratory AST phenotype / metadata",
        },
        {
            "source_name": "CDC Reference AST Data",
            "url": "https://www.cdc.gov/healthcare-associated-infections/php/lab-resources/reference-ast-data.html",
            "download_date": TODAY_ISO,
            "access_status": "Open & downloaded (.xlsx)",
            "access_method": "Direct HTTPS download (Enterobacteriaceae, S. aureus, Specifics)",
            "data_coverage": "Aggregate broth microdilution (CLSI M7) MIC distributions",
            "licence": "Public domain (US CDC)",
            "records_loaded_locally": len(cdc_df),
            "data_category": "Reference MIC distribution (aggregate, separate)",
        },
        {
            "source_name": "ICMR Indian AMR Surveillance Network Dataset (NHRDR)",
            "url": "https://nhrdr.icmr.org.in/datasets/icmr-antimicrobial-resistance-surveillance-network-dataset",
            "download_date": TODAY_ISO,
            "access_status": "RESTRICTED — Login required; raw dataset not shared publicly",
            "access_method": "Authenticated portal query only ('Ask the Data Manager'); no bypass attempted",
            "data_coverage": "Indian AMR surveillance network (query outcomes & sample STATA .dta behind login)",
            "licence": "ICMR NHRDR restricted data-sharing policy",
            "records_loaded_locally": 0,
            "data_category": "Restricted external source (not retrieved)",
        },
        {
            "source_name": "WHO GLASS / GHO API (SDG 3.d.2 AMR)",
            "url": "https://www.who.int/initiatives/glass",
            "download_date": TODAY_ISO,
            "access_status": "Open & downloaded (GHO OData JSON API)",
            "access_method": "Official WHO GHO API (AMR_INFECT_ECOLI, AMR_INFECT_MRSA)",
            "data_coverage": "Country-level annual bloodstream AMR % (2016-2024)",
            "licence": "WHO Open Access / CC BY-NC-SA 3.0 IGO",
            "records_loaded_locally": len(who_df),
            "data_category": "Aggregate country surveillance (separate)",
        },
        {
            "source_name": "CARD — Comprehensive Antibiotic Resistance Database v4.0.2",
            "url": "https://card.mcmaster.ca/download/",
            "download_date": TODAY_ISO,
            "access_status": "Open & downloaded (card-data-v4.0.2.tar.bz2)",
            "access_method": "Direct HTTPS download (aro_index.tsv parsed)",
            "data_coverage": "Curated AMR gene families, ontology accessions, drug classes & mechanisms",
            "licence": "Creative Commons Attribution 4.0 (CC BY 4.0)",
            "records_loaded_locally": len(card_df),
            "data_category": "Genomic resistance reference (separate from AST)",
        },
    ]
    pd.DataFrame(registry).to_csv(OUT / "dataset_source_registry.csv", index=False)


def write_quality_and_validation(master_df: pd.DataFrame, raw_count: int, excluded_non_lab: int, duplicates_removed: int, card_df, cdc_df, who_df):
    quality_rows = []
    total = len(master_df)
    for col in REQUIRED_COLUMNS:
        missing = int((master_df[col].fillna("").astype(str).str.strip() == "").sum())
        not_avail = int((master_df[col].fillna("").astype(str).str.strip() == "Not available").sum())
        quality_rows.append(
            {
                "column_name": col,
                "total_rows": total,
                "missing_blank_count": missing,
                "not_available_count": not_avail,
                "completeness_pct": round(((total - missing - not_avail) / total) * 100, 2) if total else 0.0,
            }
        )

    # Extra summary rows
    incompat_count = int((master_df["incompatible_flag"].fillna("") != "").sum())
    summary_checks = [
        {"column_name": "[CHECK] raw_bvbrc_records_inspected", "total_rows": raw_count, "missing_blank_count": 0, "not_available_count": 0, "completeness_pct": 100.0},
        {"column_name": "[CHECK] excluded_non_lab_predictions", "total_rows": excluded_non_lab, "missing_blank_count": 0, "not_available_count": 0, "completeness_pct": 100.0},
        {"column_name": "[CHECK] exact_duplicates_removed", "total_rows": duplicates_removed, "missing_blank_count": 0, "not_available_count": 0, "completeness_pct": 100.0},
        {"column_name": "[CHECK] incompatible_unit_or_standard_flags", "total_rows": incompat_count, "missing_blank_count": 0, "not_available_count": 0, "completeness_pct": 100.0},
    ]
    pd.DataFrame(quality_rows + summary_checks).to_csv(OUT / "data_quality_report.csv", index=False)

    # Machine-readable validation summary for ML & Frontend
    india_mask = master_df["country"].str.lower() == "india"
    has_mic = master_df["MIC_value"].fillna("").astype(str).str.strip() != ""
    missing_susc = master_df["susceptibility_result"] == "Not available"

    pair_counts = (
        master_df[master_df["susceptibility_result"].isin(["Susceptible", "Intermediate", "Resistant"])]
        .groupby(["microorganism", "antibiotic_name"])
        .size()
        .reset_index(name="count")
        .sort_values("count", ascending=False)
    )
    ml_ready_pairs = pair_counts[pair_counts["count"] >= 50].to_dict(orient="records")

    validation = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "total_real_ast_observations": int(total),
        "raw_bvbrc_records_inspected": int(raw_count),
        "excluded_non_lab_predictions": int(excluded_non_lab),
        "exact_duplicates_removed": int(duplicates_removed),
        "incompatible_flags": int(incompat_count),
        "indian_observations": int(india_mask.sum()),
        "international_observations": int((~india_mask & (master_df["country"] != "")).sum()),
        "unknown_country_observations": int((master_df["country"] == "").sum()),
        "records_with_mic_values": int(has_mic.sum()),
        "records_missing_susceptibility": int(missing_susc.sum()),
        "by_microorganism": master_df["microorganism"].value_counts().to_dict(),
        "by_antibiotic_top20": master_df["antibiotic_name"].value_counts().head(20).to_dict(),
        "by_susceptibility": master_df["susceptibility_result"].value_counts().to_dict(),
        "by_source": master_df["data_source"].value_counts().to_dict(),
        "by_method": master_df["AST_testing_method"].replace("", "Not reported").value_counts().to_dict(),
        "by_standard": master_df["interpretation_standard"].replace("", "Not reported").value_counts().to_dict(),
        "by_country_top15": master_df["country"].replace("", "Not reported").value_counts().head(15).to_dict(),
        "card_gene_entries": int(len(card_df)),
        "cdc_reference_mic_rows": int(len(cdc_df)),
        "who_glass_country_year_rows": int(len(who_df)),
        "ml_sufficient_pairs_min50": ml_ready_pairs[:30],
        "ml_sufficient_pairs_count": int(len(ml_ready_pairs)),
    }
    (OUT / "validation_summary.json").write_text(json.dumps(validation, indent=2), encoding="utf-8")
    return validation


def write_docs(validation: dict):
    dictionary = """# Data Dictionary — MICROBIAL INTELLIGENCE AST Dataset

All isolate-level rows in `master_ast_dataset.csv` represent **Category A: Actual laboratory-confirmed AST phenotypes** sourced from BV-BRC (`evidence = "Laboratory Method"`). Genomic ontology data (CARD), CDC reference MIC distributions, and WHO GLASS aggregate country rates are kept in **separate files**.

| Column | Description |
|--------|-------------|
| `record_id` | Sequential unique project identifier (`AST-000001`, ...). |
| `microorganism` | Standardised scientific species name (`Escherichia coli`, `Klebsiella pneumoniae`, `Staphylococcus aureus`). |
| `microorganism_strain` | Original strain or genome name reported by source (not invented). |
| `antibiotic_name` | Standardised antimicrobial agent name. |
| `antibiotic_class` | Recognised pharmacological class (e.g., Carbapenem, Fluoroquinolone, Glycopeptide). |
| `susceptibility_result` | Standardised phenotype: `Susceptible`, `Intermediate`, `Resistant`, `Susceptible, increased exposure`, or `Not available`. Unknown values are never forced into S/I/R. |
| `MIC_value` | Quantitative MIC value when reported (disk zone diameters in `mm` are excluded from MIC_value and preserved in `original_MIC_text`). |
| `MIC_unit` | Standardised MIC unit (`mg/L`, equivalent to `µg/mL`). |
| `laboratory_name` | Testing platform/vendor metadata reported by source (blank if unreported). |
| `data_source` | Primary data source (`BV-BRC (Laboratory Method)`). |
| `country` | Isolation country from genome metadata (blank if unreported). |
| `region` | Macro-region derived deterministically from country name when known. |
| `collection_date` | Isolation collection date or year from genome metadata (blank if unreported). |
| `specimen_type` | Isolation source / specimen type (e.g., blood, urine, sputum; blank if unreported). |
| `AST_testing_method` | Standardised method (`Broth microdilution`, `Disk diffusion`, `Agar dilution`, `Gradient strip (Etest)`, or automated instrument). |
| `interpretation_standard` | Guideline organisation (`CLSI`, `EUCAST`, or blank if unreported). |
| `interpretation_standard_version` | Guideline year/version when reported. |
| `breakpoint_used` | Specific breakpoint threshold (blank where BV-BRC does not report exact numeric cutoff). |
| `resistance_gene` | Kept blank in phenotypic AST file (see `genomic_resistance_data.csv` for CARD gene catalog). |
| `genomic_prediction` | Kept blank in phenotypic AST file (genomic predictions are strictly separated). |
| `data_type` | Always `Actual laboratory AST phenotype` in `master_ast_dataset.csv`. |
| `original_susceptibility_label` | Unmodified source phenotype string for traceability. |
| `original_MIC_text` | Unmodified source measurement string (including signs and units). |
| `measurement_sign` | Inequality sign (`=`, `<`, `<=`, `>`, `>=`) when present. |
| `source_record_id` | Original BV-BRC `genome_amr.id`. |
| `genome_id` | BV-BRC `genome_id` used for strain/isolate grouping during ML splits. |
| `pmid` | Linked PubMed publication ID(s) when present. |
| `biosample_accession` | Linked NCBI BioSample accession when available. |
| `incompatible_flag` | Explicit QC warning for unit/method/standard incompatibilities (e.g., disk zone in `mm` or non-CLSI/EUCAST standard). |
"""
    (OUT / "data_dictionary.md").write_text(dictionary, encoding="utf-8")

    readme = f"""# MICROBIAL INTELLIGENCE — Processed Authentic Datasets

Generated on **{TODAY_ISO}** by `data_pipeline/process_datasets.py`.

## Output Files

1. **`master_ast_dataset.csv`** — {validation['total_real_ast_observations']:,} cleaned, deduplicated **actual laboratory AST phenotype** observations (BV-BRC `Laboratory Method`).
2. **`indian_ast_dataset.csv`** — {validation['indian_observations']:,} Indian AST observations (`country == "India"`).
3. **`e_coli_ast.csv`** — {validation['by_microorganism'].get('Escherichia coli', 0):,} *Escherichia coli* records.
4. **`klebsiella_ast.csv`** — {validation['by_microorganism'].get('Klebsiella pneumoniae', 0):,} *Klebsiella pneumoniae* records.
5. **`staphylococcus_ast.csv`** — {validation['by_microorganism'].get('Staphylococcus aureus', 0):,} *Staphylococcus aureus* records.
6. **`genomic_resistance_data.csv`** — {validation['card_gene_entries']:,} curated **CARD v4.0.2** resistance gene & ontology entries (strictly separate from AST phenotypes).
7. **`cdc_reference_mic_distributions.csv`** — {validation['cdc_reference_mic_rows']:,} **CDC Reference AST** aggregate broth microdilution MIC distribution rows.
8. **`who_glass_country_summary.csv`** — {validation['who_glass_country_year_rows']:,} **WHO GLASS / GHO** country-level annual bloodstream AMR proportions.
9. **`dataset_source_registry.csv`** — Complete registry of all 7 official sources, URLs, licences, access status (including ICMR NHRDR restriction note).
10. **`data_quality_report.csv`** — Missingness, completeness, duplicate removal, and incompatibility flags.
11. **`validation_summary.json`** — Machine-readable summary for the FastAPI backend and React frontend.
12. **`data_dictionary.md`** — Column definitions.

## Access Notes

- **ICMR NHRDR** requires authenticated login and states: *"The raw dataset will not be shared, only the query outcome will be shared."* No bypass was attempted.
- **NCBI Pathogen Detection FTP** hosts daily metadata files (>500 MB per species); a reproducible script is provided at `data_pipeline/download_ncbi_metadata.py`.
- **CLSI vs EUCAST** standards are preserved explicitly and **never silently converted or mixed** without flagging.
"""
    (OUT / "README.md").write_text(readme, encoding="utf-8")


def main():
    master_df, raw_count, excluded_non_lab, duplicates_removed = process_bvbrc()
    master_df.to_csv(OUT / "master_ast_dataset.csv", index=False)

    india_df = master_df[master_df["country"].str.lower() == "india"].copy()
    india_df.to_csv(OUT / "indian_ast_dataset.csv", index=False)

    master_df[master_df["microorganism"] == "Escherichia coli"].to_csv(OUT / "e_coli_ast.csv", index=False)
    master_df[master_df["microorganism"] == "Klebsiella pneumoniae"].to_csv(OUT / "klebsiella_ast.csv", index=False)
    master_df[master_df["microorganism"] == "Staphylococcus aureus"].to_csv(OUT / "staphylococcus_ast.csv", index=False)

    card_df = process_card()
    cdc_df = process_cdc_excel()
    who_df = process_who_glass()

    write_source_registry(master_df, card_df, cdc_df, who_df)
    validation = write_quality_and_validation(master_df, raw_count, excluded_non_lab, duplicates_removed, card_df, cdc_df, who_df)
    write_docs(validation)

    print("\n=== VALIDATION SUMMARY ===")
    print(json.dumps({k: v for k, v in validation.items() if k != "ml_sufficient_pairs_min50"}, indent=2))


if __name__ == "__main__":
    main()
