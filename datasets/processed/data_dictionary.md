# Data Dictionary — MICROBIAL INTELLIGENCE AST Dataset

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
