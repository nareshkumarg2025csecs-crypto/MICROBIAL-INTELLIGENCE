# MICROBIAL INTELLIGENCE — Processed Authentic Datasets

Generated on **2026-12-22** by `data_pipeline/process_datasets.py`.

## Output Files

1. **`master_ast_dataset.csv`** — 12,236 cleaned, deduplicated **actual laboratory AST phenotype** observations (BV-BRC `Laboratory Method`).
2. **`indian_ast_dataset.csv`** — 3,967 Indian AST observations (`country == "India"`).
3. **`e_coli_ast.csv`** — 5,159 *Escherichia coli* records.
4. **`klebsiella_ast.csv`** — 4,288 *Klebsiella pneumoniae* records.
5. **`staphylococcus_ast.csv`** — 2,789 *Staphylococcus aureus* records.
6. **`genomic_resistance_data.csv`** — 6,463 curated **CARD v4.0.2** resistance gene & ontology entries (strictly separate from AST phenotypes).
7. **`cdc_reference_mic_distributions.csv`** — 248 **CDC Reference AST** aggregate broth microdilution MIC distribution rows.
8. **`who_glass_country_summary.csv`** — 1,231 **WHO GLASS / GHO** country-level annual bloodstream AMR proportions.
9. **`dataset_source_registry.csv`** — Complete registry of all 7 official sources, URLs, licences, access status (including ICMR NHRDR restriction note).
10. **`data_quality_report.csv`** — Missingness, completeness, duplicate removal, and incompatibility flags.
11. **`validation_summary.json`** — Machine-readable summary for the FastAPI backend and React frontend.
12. **`data_dictionary.md`** — Column definitions.

## Access Notes

- **ICMR NHRDR** requires authenticated login and states: *"The raw dataset will not be shared, only the query outcome will be shared."* No bypass was attempted.
- **NCBI Pathogen Detection FTP** hosts daily metadata files (>500 MB per species); a reproducible script is provided at `data_pipeline/download_ncbi_metadata.py`.
- **CLSI vs EUCAST** standards are preserved explicitly and **never silently converted or mixed** without flagging.
