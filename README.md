# 🧬 MICROBIAL INTELLIGENCE

<h3 align="center">GLOBAL MICROBIOLOGY • ANTIMICROBIAL RESISTANCE • SCIENTIFIC INTELLIGENCE</h3>

<p align="center">
  <img src="https://images.unsplash.com/photo-1579154204601-01588f351e67?w=1400&h=420&fit=crop" width="100%" alt="Scientific laboratory research">
</p>

<p align="center">
  <strong>Transforming Microbial Data into Scientific Intelligence.</strong>
  <br>
  A unified research platform for microbial exploration, antimicrobial susceptibility testing, resistance surveillance and machine learning.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/RESEARCH-MICROBIOLOGY-087E8B?style=flat-square">
  <img src="https://img.shields.io/badge/DOMAIN-AMR%20INTELLIGENCE-164E63?style=flat-square">
  <img src="https://img.shields.io/badge/STATUS-RESEARCH%20PROTOTYPE-2563EB?style=flat-square">
</p>

<p align="center">
  <img src="https://skillicons.dev/icons?i=react,python,fastapi,sqlite,sklearn,vite,tailwind,git&theme=light" alt="Technology stack">
</p>

---

## 🧫 01 — ABOUT THE PROJECT

**Microbial Intelligence** is a full-stack scientific research and analytics platform designed to integrate microbiological information, antimicrobial resistance datasets, laboratory susceptibility observations, genomic resistance information and machine-learning capabilities.

The platform addresses the fragmentation of microbiological information across scientific repositories, laboratory datasets, genomic databases and international surveillance systems.

It provides researchers with a centralized environment to:

- Explore microorganisms and their taxonomy.
- Investigate antibiotics and resistance mechanisms.
- Compare antimicrobial susceptibility testing results.
- Analyse antimicrobial resistance trends.
- Explore scientific and genomic datasets.
- Manage scientific data imports and validation.
- Generate analytical research reports.
- Evaluate machine-learning models for retrospective susceptibility prediction.

### 🎯 Project Vision

To develop a unified scientific intelligence ecosystem that transforms fragmented microbiological data into structured, accessible and research-oriented knowledge.

---

## 🔬 02 — THE PROBLEM WE ADDRESS

<p align="center">
  <img src="https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=1100&h=350&fit=crop" width="100%" alt="Scientific laboratory research">
</p>

Microbiology and antimicrobial resistance research face several challenges:

| Challenge | Research Gap |
|---|---|
| Fragmented Data | Scientific information is distributed across multiple repositories. |
| Inconsistent Standards | Laboratories use different testing methods and interpretation standards. |
| Data Interoperability | Scientific datasets require extensive cleaning and standardization. |
| Resistance Analysis | Comparing organisms, antibiotics and regions is complex. |
| Data Quality | Missing metadata, duplicates and conflicting records affect research. |
| Limited Integration | Researchers frequently switch between independent tools. |

**Our solution:** A unified platform combining scientific data integration, quality assessment, structured storage, interactive analytics and machine-learning experimentation.

---

## 🧬 03 — PLATFORM OVERVIEW

<p align="center">
  <img src="https://img.shields.io/badge/01-DASHBOARD-0F766E?style=for-the-badge">
  <img src="https://img.shields.io/badge/02-EXPLORER-0F766E?style=for-the-badge">
  <img src="https://img.shields.io/badge/03-AST%20ANALYSIS-0F766E?style=for-the-badge">
</p>

| Module | Description |
|---|---|
| 📊 Dashboard | Research statistics, distributions and analytical overview |
| 🦠 Global Explorer | Microorganism search, taxonomy and scientific records |
| 🧬 Organism Profiles | Organism characteristics, strains and genome information |
| 💊 Antibiotics | Antibiotic classifications and resistance information |
| 🧪 AST Comparison | Laboratory susceptibility comparisons |
| 🌍 AMR Analytics | Resistance trends and geographical analysis |
| 🗄️ Data Center | Dataset imports, source configuration and validation |
| 📑 Reports | Scientific reporting and data exports |
| 🔐 Authentication | Administrator and researcher access |
| 🤖 ML Pipeline | Retrospective susceptibility prediction |

---

## 🏗️ 04 — SYSTEM ARCHITECTURE

<p align="center">
  <img src="https://img.shields.io/badge/ARCHITECTURE-FULL%20STACK%20SCIENTIFIC%20PLATFORM-164E63?style=for-the-badge">
</p>

```mermaid
flowchart TB
    subgraph DS["SCIENTIFIC DATA SOURCES"]
        A["BV-BRC"]
        B["WHO GLASS"]
        C["CDC"]
        D["CARD"]
        E["NCBI"]
        F["AMRnet"]
        G["ICMR NHRDR"]
    end

    subgraph DP["DATA ENGINEERING"]
        H["Data Acquisition"]
        I["Cleaning & Validation"]
        J["Standardization"]
        K["Quality Assessment"]
    end

    subgraph DB["SCIENTIFIC DATA WAREHOUSE"]
        L[("SQLite")]
        M["AST Records"]
        N["Resistance Records"]
        O["Surveillance Data"]
        P["MIC Reference Data"]
        Q["Microorganisms & Genomes"]
    end

    subgraph BE["BACKEND SERVICES"]
        R["FastAPI"]
        S["Authentication & RBAC"]
        T["Data Center"]
        U["Analytics & ML"]
    end

    subgraph FE["FRONTEND"]
        V["React Application"]
        W["Researcher Workspace"]
        X["Admin Workspace"]
        Y["Analytics Dashboard"]
    end

    DS --> H
    H --> I --> J --> K --> L
    L --> M
    L --> N
    L --> O
    L --> P
    L --> Q
    L --> R
    R --> S
    R --> T
    R --> U
    R --> V
    V --> W
    V --> X
    V --> Y
```

### Architecture Layers

| Layer | Technologies / Responsibilities |
|---|---|
| Data Acquisition | Scientific data sources and connectors |
| Data Processing | Pandas, NumPy, standardization and validation |
| Database | SQLite, structured research records |
| Backend | Python, FastAPI, Pydantic |
| Frontend | React, Vite, Tailwind CSS |
| Visualization | Recharts |
| Machine Learning | Scikit-learn, XGBoost |
| Reporting | jsPDF, Excel, CSV and JSON |

---

## 🌐 05 — SCIENTIFIC DATA INTEGRATION

<p align="center">
  <img src="https://images.unsplash.com/photo-1530210124550-912dc1381cb8?w=1100&h=330&fit=crop" width="100%" alt="Scientific data research">
</p>

The platform references multiple scientific and public-health resources.

<p align="center">
  <img src="https://img.shields.io/badge/BV--BRC-BIOINFORMATICS-2563EB?style=flat-square">
  <img src="https://img.shields.io/badge/WHO-GLASS-009688?style=flat-square">
  <img src="https://img.shields.io/badge/CDC-PUBLIC%20HEALTH-2563EB?style=flat-square">
  <img src="https://img.shields.io/badge/CARD-RESISTANCE%20DATABASE-7C3AED?style=flat-square">
  <img src="https://img.shields.io/badge/NCBI-BIOLOGICAL%20DATA-0F766E?style=flat-square">
  <img src="https://img.shields.io/badge/AMRNET-AMR%20RESEARCH-0891B2?style=flat-square">
  <img src="https://img.shields.io/badge/ICMR-INDIA-DC6B19?style=flat-square">
</p>

| Source | Research Application |
|---|---|
| BV-BRC | Bacterial and viral bioinformatics |
| WHO GLASS | Global antimicrobial resistance surveillance |
| CDC | AMR and MIC reference information |
| CARD | Antibiotic resistance ontology |
| NCBI | Taxonomy and genomic references |
| AMRnet | AMR data exploration |
| ICMR NHRDR | Indian health research data resources |

### Scientific Evidence Separation

The platform maintains separate categories for:

- **Phenotypic evidence:** Laboratory AST observations.
- **Genotypic evidence:** Genomic resistance records.
- **Surveillance evidence:** Population-level resistance aggregates.
- **Reference evidence:** MIC reference distributions.

This distinction is important because these evidence types cannot automatically be treated as equivalent.

---

## 📈 06 — DATASET OVERVIEW

<p align="center">
  <img src="https://img.shields.io/badge/PROCESSED%20AST%20DATA-12%2C236%20OBSERVATIONS-0F766E?style=for-the-badge">
</p>

### Current Dataset Statistics

| Metric | Value |
|---|---:|
| Original BV-BRC rows inspected | 12,473 |
| Cleaned AST observations | **12,236** |
| Exact duplicates removed | 237 |
| Incompatible unit or standard flags | 1,974 |
| Missing susceptibility values | 401 |

### Organism Distribution

| Microorganism | Observations |
|---|---:|
| *Escherichia coli* | 5,159 |
| *Klebsiella pneumoniae* | 4,288 |
| *Staphylococcus aureus* | 2,789 |

### Susceptibility Distribution

| Classification | Observations |
|---|---:|
| Susceptible | 6,321 |
| Resistant | 5,105 |
| Intermediate | 409 |
| Unavailable | 401 |

### Geographical Coverage

| Category | Observations |
|---|---:|
| India | 3,967 |
| International | 7,212 |
| Unknown / Unreported | 1,057 |

Additional country records include the United States, United Kingdom and Norway.

### Testing Methods

| Method | Observations |
|---|---:|
| Broth Microdilution | 5,286 |
| Disk Diffusion | 4,773 |
| Agar Dilution | 362 |
| MIC | 212 |
| Unreported | 1,564 |

---

## 🧪 07 — CORE APPLICATION MODULES

### 📊 Dashboard

Central research overview featuring:

- Statistical summaries.
- Microorganism distributions.
- Resistance overview.
- Laboratory metrics.
- Yearly trends.
- Recent updates.

### 🦠 Global Microorganism Explorer

A centralized microbial discovery environment.

- Organism search and filtering.
- Taxonomic classification.
- Organism groups and domains.
- Data-source filtering.
- Antibiotic and resistance-gene associations.
- Strain and genome accession lookup.
- Paginated search.
- CSV, Excel and JSON exports.

### 🧬 Organism Intelligence Profiles

Structured organism information:

- Taxonomy and synonyms.
- Scientific descriptions.
- Morphological characteristics.
- Growth characteristics.
- Strains and genomes.
- Resistance associations.
- External identifiers.
- Scientific references.

### 💊 Antibiotic Intelligence

- Antibiotic search.
- Drug-class filtering.
- Resistance mechanisms.
- Associated resistance genes.
- Related AST observations.

### 🧫 AST Comparison

Comparative laboratory susceptibility analysis across:

- Organisms.
- Antibiotics.
- Laboratories.
- Specimen types.
- Testing methods.
- Interpretation standards.

### 🌍 AMR Analytics

- Monthly and annual resistance trends.
- Geographical summaries.
- Organism-level patterns.
- Antibiotic-level analysis.
- Laboratory comparisons.

### 🗄️ Data Center

- Scientific source configuration.
- Connector testing.
- Dataset previews.
- File uploads.
- Import progress.
- Import cancellation and retry.
- Staged record review.
- Synchronization history.
- Audit logs.
- Scheduled synchronization.

### 📑 Research Reports

- CSV exports.
- PDF reports.
- JSON data.
- Excel exports.

---

## 🤖 08 — MACHINE LEARNING PIPELINE

<p align="center">
  <img src="https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=1100&h=320&fit=crop" width="100%" alt="Machine learning and computational research">
</p>

The platform includes a retrospective machine-learning pipeline for experimental antimicrobial susceptibility classification.

### ML Workflow

```mermaid
flowchart TD
    A["Processed AST Dataset"] --> B["Validation"]
    B --> C["Feature Engineering"]
    C --> D["Grouped Train/Test Split"]

    D --> E["XGBoost"]
    D --> F["Random Forest"]
    D --> G["Logistic Regression"]
    D --> H["Decision Tree"]

    E --> I["Evaluation"]
    F --> I
    G --> I
    H --> I

    I --> J["Model Comparison"]
    J --> K["Best Retained Model"]
    K --> L["Evaluation Reports"]
```

### Models Evaluated

| Model | Accuracy | Weighted F1 | Macro F1 | ROC-AUC |
|---|---:|---:|---:|---:|
| XGBoost | **81.36%** | 80.72% | 58.68% | 91.30% |
| Random Forest | 74.80% | 77.64% | **61.44%** | 89.91% |
| Logistic Regression | 73.14% | 76.17% | 59.69% | 88.06% |
| Decision Tree | 73.93% | 76.01% | 59.51% | 83.27% |

**Retained model: XGBoost**

### ML Safeguards

- Grouped train/test splitting.
- Isolate and strain leakage prevention.
- Exclusion of MIC values and breakpoints.
- Exclusion of resistance genes and genomic predictions.
- Explicit handling of missing data.
- Class-imbalance reporting.
- Retrospective evaluation.

**Important:** Model results are experimental and do not constitute clinical validation. Predictions must not independently guide treatment decisions.

---

## 🗃️ 09 — DATABASE ARCHITECTURE

<p align="center">
  <img src="https://img.shields.io/badge/DATABASE-SQLITE-003B57?style=for-the-badge&logo=sqlite&logoColor=white">
  <img src="https://img.shields.io/badge/ENGINE-WAL%20MODE-0F766E?style=for-the-badge">
</p>

The backend uses SQLite with structured migrations, indexes, foreign-key constraints, WAL mode and connection-level row mapping.

### Main Database Tables

| Table | Responsibility |
|---|---|
| microorganisms | Canonical organism records |
| microorganism_synonyms | Alternative names |
| microorganism_external_ids | External taxonomy identifiers |
| microorganism_strains | Strain information |
| microorganism_characteristics | Morphology and growth |
| microorganism_genomes | Genome accessions |
| antimicrobial_resistance | Resistance evidence |
| ast_records | Laboratory AST observations |
| card_genes | Resistance ontology records |
| cdc_mic | MIC reference distributions |
| who_glass | Surveillance summaries |
| data_sources | Provider registry |
| imported_records | Staged records |
| import_jobs | Import history |
| users | Authentication and roles |
| audit_logs | Administrative history |

---

## 🛠️ 10 — TECHNOLOGY STACK

<p align="center">
  <img src="https://skillicons.dev/icons?i=react,vite,tailwind,python,fastapi,sqlite,sklearn,git&perline=8" alt="Technology icons">
</p>

| Category | Technologies |
|---|---|
| Frontend | React 18, React Router |
| Styling | Tailwind CSS 4 |
| Build | Vite |
| Visualization | Recharts |
| API Client | Axios |
| Animation | GSAP, Lenis |
| Icons | Lucide React |
| Backend | Python, FastAPI |
| Validation | Pydantic |
| Database | SQLite |
| Data Engineering | Pandas, NumPy, OpenPyXL |
| Machine Learning | Scikit-learn, XGBoost |
| Model Storage | Joblib |
| Reporting | jsPDF, jsPDF-AutoTable |

---

## 🔐 11 — AUTHENTICATION & SECURITY

### Administrator Access

- Source configuration.
- Dataset imports.
- Record review.
- Synchronization management.
- Administrative audit access.

### Researcher Access

- Microorganism exploration.
- Scientific information search.
- AST comparisons.
- AMR analytics.
- Permitted dataset exports.
- Research reporting.

### Security Foundations

- Password hashing and salted storage.
- Role-based access control.
- Administrator-only mutations.
- Audit logging.
- Database constraints.
- File-format validation.
- ZIP-slip protection.
- License-aware exports.

---

## 🌍 12 — REAL-WORLD APPLICATIONS

<p align="center">
  <img src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1100&h=330&fit=crop" width="100%" alt="Medical and scientific research">
</p>

| Research Domain | Application |
|---|---|
| Clinical Microbiology Research | Investigating susceptibility patterns |
| AMR Research | Studying antimicrobial resistance |
| Pharmaceutical Research | Exploring antibiotic relationships |
| Epidemiology | Regional and temporal analysis |
| Bioinformatics | Genomic resistance exploration |
| Public Health | Population-level AMR investigation |
| Academic Research | Scientific dataset organization |
| Laboratory Informatics | Laboratory AST comparisons |
| AI/ML Research | Retrospective prediction experiments |
| Microbial Taxonomy | Organism classification and exploration |

These are potential research applications, not claims of validated clinical deployment.

---

## 🧹 13 — DATA QUALITY & SCIENTIFIC INTEGRITY

The platform incorporates:

- Duplicate detection.
- Missing-value analysis.
- Taxonomy normalization.
- Unit compatibility checks.
- CLSI/EUCAST separation.
- Source provenance.
- Cross-provider conflict detection.
- Human-reviewed import staging.
- License-aware exports.
- Data completeness reporting.

### Current Data Completeness

| Field | Completeness |
|---|---:|
| MIC value and unit | 26.7% |
| Laboratory name | 49.89% |
| Specimen type | 42.98% |
| Interpretation standard | 68.16% |
| Country | 91.36% |

---

## 🧪 14 — TESTING & QUALITY ASSURANCE

The backend test suite covers:

- Database migration safety.
- Legacy table preservation.
- Organism normalization.
- Taxonomy classification.
- Record validation.
- Duplicate detection.
- Strain isolation.
- Cross-source conflicts.
- CSV, TSV, JSON, Excel, Parquet and ZIP parsing.
- ZIP-slip protection.
- Authentication and permissions.
- License-aware exports.
- Import workflows.

Tests use temporary SQLite databases to protect production research data.

---

## 📁 15 — PROJECT STRUCTURE

```text
MICROBIAL-INTELLIGENCE/
│
├── backend/
│   ├── routers/
│   │   ├── explorer_router.py
│   │   └── datacenter_router.py
│   ├── main.py
│   ├── db.py
│   └── requirements.txt
│
├── src/
│   ├── pages/
│   │   ├── GlobalExplorer.jsx
│   │   └── DataCenter.jsx
│   ├── components/
│   └── App.jsx
│
├── datasets/
│   ├── raw/
│   └── processed/
│       ├── README.md
│       ├── validation_summary.json
│       └── data_quality_report.csv
│
├── ml/
│   ├── models/
│   │   └── model_evaluation.json
│   └── train_amr_models.py
│
├── tests/
│   └── test_datacenter.py
│
├── package.json
├── vite.config.js
└── README.md
```

---

## 🚀 16 — INSTALLATION & EXECUTION

### Prerequisites

<p>
  <img src="https://skillicons.dev/icons?i=python,nodejs,npm,git" alt="Prerequisites">
</p>

- Python.
- Node.js and npm.
- Git.

### Backend Setup

```bash
cd backend

python -m venv venv

venv\Scripts\activate

pip install -r requirements.txt

uvicorn main:app --reload
```

Backend API:

`http://localhost:8000`

API Documentation:

`http://localhost:8000/docs`

### Frontend Setup

Open a separate terminal:

```bash
npm install

npm run dev
```

Frontend:

`http://localhost:5173`

Use the repository's existing environment configuration for database paths, secrets and deployment settings.

---

## 🔭 17 — FUTURE DEVELOPMENT ROADMAP

### 01. Scientific Data Expansion

- [ ] Expand microbial organism coverage.
- [ ] Integrate additional scientific repositories.
- [ ] Expand laboratory AST datasets.
- [ ] Improve geographical coverage.
- [ ] Introduce dataset versioning.
- [ ] Improve metadata completeness.

### 02. Advanced AMR Intelligence

- [ ] Advanced resistance mechanism exploration.
- [ ] Improved antibiotic-organism relationship analysis.
- [ ] MIC distribution analytics.
- [ ] Confidence intervals.
- [ ] Statistical sample-size warnings.
- [ ] Temporal resistance forecasting research.

### 03. Advanced Machine Learning

- [ ] Organism-specific models.
- [ ] Antibiotic-specific models.
- [ ] Spatial and temporal validation.
- [ ] External laboratory validation.
- [ ] Prediction uncertainty estimation.
- [ ] Model calibration.
- [ ] Model drift monitoring.

### 04. Platform Modernization

- [ ] PostgreSQL migration.
- [ ] Docker deployment.
- [ ] CI/CD automation.
- [ ] Advanced monitoring.
- [ ] API performance optimization.
- [ ] Backup and recovery.
- [ ] Institutional deployment.

### 05. Research Ecosystem

- [ ] Researcher collaboration workspace.
- [ ] Advanced scientific reporting.
- [ ] Citation management.
- [ ] Dataset comparison.
- [ ] Laboratory system integration.
- [ ] Reproducible research workflows.

---

## ⚠️ 18 — LIMITATIONS

- Heterogeneous scientific datasets.
- Incomplete laboratory and specimen metadata.
- Uneven geographical representation.
- Intermediate-class imbalance.
- Differences between susceptibility interpretation standards.
- Restricted access to certain scientific repositories.
- Third-party licensing requirements.
- Retrospective ML validation.
- SQLite concurrency limitations at larger deployment scales.

The platform is a research-oriented system and is not a validated clinical diagnostic product.

---

## 📚 19 — SCIENTIFIC REFERENCES

| Resource | Organization |
|---|---|
| BV-BRC | Bacterial and Viral Bioinformatics Resource Center |
| WHO GLASS | World Health Organization |
| CDC | Centers for Disease Control and Prevention |
| CARD | Comprehensive Antibiotic Resistance Database |
| NCBI | National Center for Biotechnology Information |
| AMRnet | Antimicrobial resistance research resources |
| ICMR NHRDR | Indian Council of Medical Research |

We acknowledge the scientific researchers, institutions and open-data communities whose work supports microbiological research.

---

## 📜 20 — DISCLAIMER

Microbial Intelligence is intended for educational, analytical and scientific research purposes.

It does not replace laboratory testing, clinical microbiology expertise, antimicrobial stewardship or professional medical judgment.

Machine-learning predictions are experimental outputs based on retrospective datasets and must not independently guide patient treatment decisions.

Third-party datasets remain subject to their respective licensing, access and attribution requirements.

---

<p align="center">
  <img src="https://img.shields.io/badge/SCIENTIFIC%20RESEARCH-MICROBIAL%20INTELLIGENCE-0F766E?style=for-the-badge">
</p>

<h2 align="center">🧬 MICROBIAl INTELLIGENCE</h2>

<p align="center">
  <strong>From Microbial Data to Scientific Intelligence.</strong>
  <br>
  <em>Connecting Microbiology • Bioinformatics • Artificial Intelligence</em>
</p>

<p align="center">
  Built for Research. Driven by Data. Focused on Scientific Understanding.
</p>
