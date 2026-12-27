# 🧬 Microbial Intelligence

### Global Microbiology, Antimicrobial Resistance & Scientific Research Intelligence Platform

\<p align="center">
&#x20; \<strong>Connecting Microbiology, Bioinformatics, Data Science and Antimicrobial Resistance Research.\</strong>
\</p>

\<p align="center">
&#x20; ![React]\([https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white](https://img.shields.io/badge/React-18-61DAFB?logo=react\&logoColor=white))
&#x20; ![Python]\([https://img.shields.io/badge/Python-FastAPI-3776AB?logo=python&logoColor=white](https://img.shields.io/badge/Python-FastAPI-3776AB?logo=python\&logoColor=white))
&#x20; ![SQLite]\([https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite&logoColor=white](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite\&logoColor=white))
&#x20; ![Machine Learning]\([https://img.shields.io/badge/ML-XGBoost-orange](https://img.shields.io/badge/ML-XGBoost-orange))
&#x20; ![Vite]\([https://img.shields.io/badge/Build-Vite-646CFF?logo=vite&logoColor=white](https://img.shields.io/badge/Build-Vite-646CFF?logo=vite\&logoColor=white))
\</p>

\<p align="center">
&#x20; ![Research]\([https://img.shields.io/badge/Domain-Scientific%20Research-0D9488](https://img.shields.io/badge/Domain-Scientific%20Research-0D9488))
&#x20; ![AMR]\([https://img.shields.io/badge/Focus-Antimicrobial%20Resistance-2563EB](https://img.shields.io/badge/Focus-Antimicrobial%20Resistance-2563EB))
&#x20; ![Status]\([https://img.shields.io/badge/Status-Research%20Prototype-blue](https://img.shields.io/badge/Status-Research%20Prototype-blue))
\</p>

---

## 1. Introduction

**Microbial Intelligence** is an integrated microbiology and antimicrobial resistance (AMR) research platform developed to collect, organize, standardize, explore, and analyse scientific microbial data.

Microbiological information is distributed across research databases, genomic repositories, laboratory datasets, and international surveillance systems. This fragmentation makes it difficult to investigate microbial characteristics, compare antimicrobial susceptibility results, identify resistance patterns, and understand geographical trends.

Microbial Intelligence brings these capabilities together through a unified research environment combining:

- Microbial taxonomy and organism exploration.
- Antimicrobial susceptibility testing (AST).
- Antimicrobial resistance analytics.
- Antibiotic and resistance-gene intelligence.
- Genomic and biological information.
- Global surveillance datasets.
- Scientific data management.
- Machine-learning-based retrospective susceptibility prediction.
- Research reporting and data exports.

The platform integrates modern web technologies, scientific data processing, database engineering, and machine learning to support microbiological research and data-driven investigation.

### Vision

To create a unified scientific intelligence platform that makes microbiological information more accessible, structured, searchable, and useful for researchers.

---

## 2. Problem Statement

Microbiology and antimicrobial resistance research face several data-related challenges.

**Fragmented scientific information**

Microbial taxonomy, genomic information, AST observations, and resistance surveillance data are maintained across separate repositories.

**Inconsistent scientific standards**

Different laboratories use different testing methods, units, and antimicrobial susceptibility interpretation standards.

**Limited data interoperability**

Combining information from multiple providers requires extensive cleaning, normalization, and validation.

**Difficult resistance analysis**

Understanding resistance patterns across organisms, antibiotics, laboratories, and geographical regions requires structured analytical tools.

**Data-quality limitations**

Missing metadata, duplicate records, inconsistent organism names, and incompatible measurements can affect research conclusions.

**Limited unified research environments**

Researchers often need multiple tools to explore organisms, compare AST observations, investigate resistance mechanisms, and generate reports.

### Our Approach

Microbial Intelligence addresses these challenges through a modular platform that combines scientific data integration, quality-controlled processing, structured storage, interactive exploration, analytical visualization, and experimental machine learning.

---

## 3. Platform Capabilities

| Module                        | Primary Function                                              |
| ----------------------------- | ------------------------------------------------------------- |
| Dashboard                     | Overview of microbial datasets and analytical indicators      |
| Global Microorganism Explorer | Search and explore microbial organisms                        |
| Organism Profiles             | Structured organism, strain, genome, and taxonomy information |
| Antibiotics                   | Antibiotic classes and resistance-related information         |
| AST Comparison                | Comparative laboratory susceptibility analysis                |
| AMR Analytics                 | Resistance trends and geographical analysis                   |
| Data Center                   | Scientific dataset management and imports                     |
| Reports                       | Research summaries and data exports                           |
| Authentication                | Researcher and administrator access                           |
| ML Pipeline                   | Retrospective antimicrobial susceptibility prediction         |

---

## 4. System Architecture

The platform follows a modular full-stack architecture with separate frontend, backend, scientific processing, database, and machine-learning components.

### High-Level Architecture

```mermaid
flowchart TB
    subgraph SOURCES["Scientific Data Sources"]
        A["BV-BRC"]
        B["WHO GLASS"]
        C["CDC"]
        D["CARD"]
        E["NCBI"]
        F["AMRnet"]
        G["ICMR NHRDR"]
    end

    subgraph PROCESSING["Data Engineering Layer"]
        H["Data Acquisition"]
        I["Cleaning and Validation"]
        J["Taxonomy and Unit Standardization"]
        K["Deduplication and Quality Assessment"]
    end

    subgraph STORAGE["Research Data Warehouse"]
        L[("SQLite Database")]
        M["AST Observations"]
        N["Genomic Resistance"]
        O["Surveillance Data"]
        P["MIC Reference Data"]
        Q["Organism and Genome Records"]
    end

    subgraph BACKEND["Backend Services"]
        R["FastAPI REST API"]
        S["Authentication and RBAC"]
        T["Data Center Services"]
        U["Analytics and ML Services"]
    end

    subgraph FRONTEND["Frontend Application"]
        V["React Interface"]
        W["Researcher Workspace"]
        X["Administrator Workspace"]
        Y["Scientific Dashboards"]
    end

    SOURCES --> H
    H --> I --> J --> K
    K --> L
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

### Architectural Components

| Layer        | Responsibility                               |
| ------------ | -------------------------------------------- |
| Data Sources | Scientific and surveillance information      |
| Acquisition  | Data retrieval and source integration        |
| Processing   | Cleaning, standardization, and validation    |
| Database     | Structured scientific data persistence       |
| Backend      | APIs, authentication, imports, and analytics |
| Frontend     | Research dashboards and exploration          |
| ML Services  | Model training and evaluation                |
| Reporting    | Research exports and analytical summaries    |

---

## 5. Scientific Data Integration

The platform references multiple scientific and public-health resources to support microbial research.

| Data Source | Purpose                                                           |
| ----------- | ----------------------------------------------------------------- |
| BV-BRC      | Bacterial and viral bioinformatics information                    |
| WHO GLASS   | Global antimicrobial resistance surveillance                      |
| CDC         | Antimicrobial resistance and MIC reference information            |
| CARD        | Antibiotic resistance ontology and genomic resistance information |
| NCBI        | Biological sequences, taxonomy, and genomic references            |
| AMRnet      | Antimicrobial resistance data exploration                         |
| ICMR NHRDR  | Indian health research data resources                             |

The platform distinguishes between imported records, processed datasets, source-reported information, and manually reviewed records.

Access restrictions, source provenance, attribution, and redistribution requirements are considered during integration.

### Scientific Evidence Separation

A fundamental design principle is that different scientific evidence types must not be treated as interchangeable.

```mermaid
flowchart TD
    A["Scientific Evidence"] --> B["Phenotypic AST"]
    A --> C["Genomic Resistance"]
    A --> D["Population Surveillance"]
    A --> E["MIC Reference Data"]

    B --> F["Laboratory Susceptibility Evidence"]
    C --> G["Genetic Resistance Evidence"]
    D --> H["Population-Level Trends"]
    E --> I["Reference Distributions"]
```

This separation helps prevent inappropriate comparisons between laboratory susceptibility results, genomic resistance markers, and population-level surveillance statistics.

---

## 6. Processed Dataset Overview

The current processed AST dataset is based on BV-BRC laboratory observations.

### Dataset Statistics

| Metric                              | Records |
| ----------------------------------- | ------: |
| Original rows inspected             |  12,473 |
| Cleaned AST observations            |  12,236 |
| Exact duplicates removed            |     237 |
| Incompatible unit or standard flags |   1,974 |
| Missing susceptibility values       |     401 |

### Organism Distribution

| Organism                | Observations |
| ----------------------- | -----------: |
| *Escherichia coli*      |        5,159 |
| *Klebsiella pneumoniae* |        4,288 |
| *Staphylococcus aureus* |        2,789 |
| **Total**               |   **12,236** |

### Susceptibility Distribution

| Classification | Observations |
| -------------- | -----------: |
| Susceptible    |        6,321 |
| Resistant      |        5,105 |
| Intermediate   |          409 |
| Not Available  |          401 |

### Geographical Coverage

| Category              | Observations |
| --------------------- | -----------: |
| India                 |        3,967 |
| International         |        7,212 |
| Unknown or Unreported |        1,057 |

Other geographical representations include:

- United States: 1,803 observations.
- United Kingdom: 1,367 observations.
- Norway: 1,179 observations.

### Testing Methods

| Method              | Observations |
| ------------------- | -----------: |
| Broth Microdilution |        5,286 |
| Disk Diffusion      |        4,773 |
| Agar Dilution       |          362 |
| MIC                 |          212 |
| Unreported          |        1,564 |

The dataset preserves CLSI, EUCAST, and other reported interpretation-standard information instead of silently merging incompatible breakpoints.

---

## 7. Application Modules

### 7.1 Dashboard

The central analytical interface provides:

- Summary statistics.
- Microorganism distributions.
- Resistance overview.
- Laboratory metrics.
- Yearly trends.
- Recent updates.
- Navigation to research modules.

### 7.2 Global Microorganism Explorer

A searchable research environment for discovering microbial organisms.

Capabilities include:

- Organism name search.
- Organism group filtering.
- Domain filtering.
- Data-source filtering.
- Quality-state filtering.
- Antibiotic associations.
- Resistance-gene associations.
- Strain lookup.
- Genome accession lookup.
- Paginated search.
- CSV, Excel, and JSON exports.

### 7.3 Organism Intelligence Profiles

Organism profiles provide structured information covering:

- Taxonomy.
- Scientific descriptions.
- Synonyms.
- Morphological characteristics.
- Growth characteristics.
- Strains.
- Genomic accessions.
- Resistance associations.
- External scientific identifiers.
- Research references.

### 7.4 Antibiotic Intelligence

The antibiotic module organizes antimicrobial information through:

- Antibiotic names.
- Drug classifications.
- Resistance mechanisms.
- Associated resistance genes.
- Related AST observations.

### 7.5 AST Comparison

The AST module provides comparative laboratory analysis.

Analysis dimensions include:

- Microorganism.
- Antibiotic.
- Laboratory.
- Specimen type.
- Testing method.
- Interpretation standard.

Analytical outputs include:

- Susceptible proportions.
- Intermediate proportions.
- Resistant proportions.
- Laboratory comparisons.
- Statistical summaries.
- Source context.

### 7.6 AMR Analytics

The analytics module supports exploration of resistance patterns across different dimensions.

Capabilities include:

- Monthly resistance trends.
- Annual resistance trends.
- Regional summaries.
- Organism-level patterns.
- Antibiotic-level analysis.
- Laboratory comparisons.

### 7.7 Data Center

The Data Center manages scientific data acquisition and import operations.

Features include:

- Scientific source registry.
- Connector status.
- Source configuration.
- Connection testing.
- Dataset previews.
- File uploads.
- Import jobs.
- Import progress.
- Cancellation and retry.
- Staged record review.
- Synchronization history.
- Audit logs.
- Scheduled synchronization.

### 7.8 Reports

The reporting module supports scientific data exports and analytical summaries.

Supported formats include:

- CSV.
- PDF.
- JSON.
- Excel.

Export operations remain subject to source licensing and access permissions.

---

## 8. Data Processing and Quality Assurance

The scientific processing pipeline focuses on maintaining consistency, traceability, and transparency.

### Data Processing Workflow

```mermaid
flowchart TD
    A["Raw Scientific Datasets"] --> B["File and Format Validation"]
    B --> C["Schema Validation"]
    C --> D["Taxonomy Normalization"]
    D --> E["Unit and Standard Checks"]
    E --> F["Duplicate Detection"]
    F --> G["Missing Data Assessment"]
    G --> H["Source Provenance"]
    H --> I["Quality Classification"]
    I --> J["Processed Dataset"]
    J --> K["Research Database"]
```

### Quality Controls

- Duplicate removal.
- Missing-value detection.
- Organism-name normalization.
- Taxonomy standardization.
- Unit compatibility checks.
- CLSI/EUCAST incompatibility flagging.
- Source provenance preservation.
- Laboratory versus genomic evidence separation.
- Cross-provider conflict detection.
- Human-reviewed staging.
- License-aware exports.
- Data completeness reporting.

### Data Completeness

| Field                   | Completeness |
| ----------------------- | -----------: |
| MIC value and unit      |        26.7% |
| Laboratory name         |       49.89% |
| Specimen type           |       42.98% |
| Interpretation standard |       68.16% |
| Country                 |       91.36% |

Incomplete fields are explicitly reported rather than assumed to be complete.

---

## 9. Machine Learning and Predictive Analytics

Microbial Intelligence includes a retrospective machine-learning pipeline for antimicrobial susceptibility prediction.

### Objective

Evaluate whether structured historical AST metadata can support experimental susceptibility classification.

### ML Architecture

```mermaid
flowchart TD
    A["Processed AST Dataset"] --> B["Data Validation"]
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

    I --> J["Performance Comparison"]
    J --> K["Best Retained Model"]
    K --> L["Model Artifacts and Reports"]
```

### Features Used

- Microorganism.
- Antibiotic name.
- Antibiotic class.
- Specimen type.
- Country.
- Region.
- AST testing method.
- Interpretation standard.
- Collection year.

### Models Evaluated

1. XGBoost.
2. Random Forest.
3. Logistic Regression.
4. Decision Tree.

### Model Performance

| Model               | Accuracy | Weighted F1 | Macro F1 | ROC-AUC |
| ------------------- | -------: | ----------: | -------: | ------: |
| XGBoost             |   81.36% |      80.72% |   58.68% |  91.30% |
| Random Forest       |   74.80% |      77.64% |   61.44% |  89.91% |
| Logistic Regression |   73.14% |      76.17% |   59.69% |  88.06% |
| Decision Tree       |   73.93% |      76.01% |   59.51% |  83.27% |

**Retained model:** XGBoost.

### ML Validation Safeguards

- Uses valid laboratory S/I/R observations.
- Excludes MIC values and breakpoints.
- Excludes resistance genes and genomic predictions.
- Excludes source-record identifiers.
- Uses grouped train/test splitting.
- Prevents isolate or strain overlap.
- Checks group leakage.
- Reports class imbalance.
- Handles missing and categorical data explicitly.

### ML Limitations

The model is trained using retrospective and heterogeneous observations. Its evaluation does not establish external clinical validity.

The limited intermediate class, missing laboratory metadata, geographical imbalance, and varying interpretation standards may influence performance.

Predictions are experimental research outputs and must not independently guide clinical treatment decisions.

---

## 10. Database Architecture

The backend uses SQLite with structured migrations, indexes, foreign-key constraints, WAL mode, and connection-level row mapping.

### Main Database Entities

| Table                         | Description                              |
| ----------------------------- | ---------------------------------------- |
| microorganisms                | Canonical microorganism records          |
| microorganism_synonyms        | Alternative organism names               |
| microorganism_external_ids    | External taxonomy identifiers            |
| microorganism_strains         | Strain and culture information           |
| microorganism_characteristics | Morphological and growth characteristics |
| microorganism_genomes         | Genome and accession information         |
| antimicrobial_resistance      | Antibiotic and resistance-gene evidence  |
| data_references               | Scientific source references             |
| data_sources                  | Provider registry                        |
| imported_records              | Staged scientific records                |
| import_jobs                   | Import execution history                 |
| users                         | Authentication and user roles            |
| audit_logs                    | Administrative activity                  |
| ast_records                   | Laboratory susceptibility observations   |
| card_genes                    | Genomic resistance ontology              |
| cdc_mic                       | MIC reference distributions              |
| who_glass                     | Surveillance summaries                   |

### Database Relationship Overview

```mermaid
erDiagram
    MICROORGANISMS ||--o{ MICROORGANISM_SYNONYMS : has
    MICROORGANISMS ||--o{ MICROORGANISM_STRAINS : contains
    MICROORGANISMS ||--o{ MICROORGANISM_GENOMES : associated
    MICROORGANISMS ||--o{ ANTIMICROBIAL_RESISTANCE : has
    MICROORGANISMS ||--o{ AST_RECORDS : observed_in

    DATA_SOURCES ||--o{ IMPORTED_RECORDS : provides
    DATA_SOURCES ||--o{ DATA_REFERENCES : references
    USERS ||--o{ AUDIT_LOGS : generates
    USERS ||--o{ IMPORT_JOBS : initiates
```

---

## 11. Authentication and Access Control

The platform implements separate administrator and researcher roles.

### Administrator

- Configure data sources.
- Test external connections.
- Upload scientific datasets.
- Initiate and manage imports.
- Review staged records.
- Trigger synchronization.
- Access administrative audit records.

### Researcher

- Explore microorganisms.
- Search scientific information.
- Compare AST observations.
- Analyse AMR trends.
- Access permitted datasets.
- Generate research reports.

Administrative data modifications are restricted through backend role enforcement.

---

## 12. Technology Stack

| Layer                | Technology                            |
| -------------------- | ------------------------------------- |
| Frontend Framework   | React 18                              |
| Build Tool           | Vite                                  |
| Routing              | React Router                          |
| Styling              | Tailwind CSS 4                        |
| Charts               | Recharts                              |
| API Communication    | Axios                                 |
| Animation            | GSAP, Lenis                           |
| Icons                | Lucide React                          |
| Backend              | Python, FastAPI                       |
| Validation           | Pydantic                              |
| Database             | SQLite                                |
| Data Processing      | Pandas, NumPy                         |
| Spreadsheet Handling | OpenPyXL                              |
| Machine Learning     | Scikit-learn, XGBoost                 |
| Model Persistence    | Joblib                                |
| PDF Reporting        | jsPDF, jsPDF-AutoTable                |
| Authentication       | Server-side password hashing and RBAC |

---

## 13. Real-World Applications and Research Areas

Microbial Intelligence provides an analytical foundation for several scientific and institutional research areas.

| Research Area                  | Application                                          |
| ------------------------------ | ---------------------------------------------------- |
| Clinical Microbiology Research | Investigating organism-level susceptibility patterns |
| AMR Research                   | Studying antimicrobial resistance distributions      |
| Pharmaceutical Research        | Exploring antibiotic and resistance relationships    |
| Epidemiology                   | Analysing geographical and temporal trends           |
| Bioinformatics                 | Exploring genomic resistance information             |
| Public Health Research         | Supporting population-level AMR investigations       |
| Academic Research              | Organizing microbiological datasets                  |
| Laboratory Informatics         | Comparing laboratory AST observations                |
| Machine Learning Research      | Evaluating retrospective susceptibility models       |
| Microbial Taxonomy             | Exploring microbial classifications and identifiers  |

These represent potential research applications, not claims of validated clinical deployment.

---

## 14. Security and Data Governance

Security and scientific provenance are important aspects of the platform.

### Implemented Security Foundations

- Password hashing and salted storage.
- Role-based access restrictions.
- Administrator-only mutation operations.
- Audit logging.
- Database foreign-key enforcement.
- File-format validation.
- ZIP-slip protection.
- License-aware export restrictions.
- Source provenance tracking.

### Production Hardening Priorities

- HTTPS enforcement.
- Strong environment-managed secrets.
- Authentication rate limiting.
- Account-lockout controls.
- Dependency vulnerability scanning.
- Automated secret scanning.
- Production CORS restrictions.
- Database backups.
- Secure file-upload scanning.

Third-party scientific data must retain applicable attribution, licensing, and redistribution restrictions.

---

## 15. Testing and Quality Assurance

The automated backend test suite covers:

- Idempotent database migrations.
- Legacy table preservation.
- Organism-name normalization.
- Taxonomy classification.
- Record validation.
- Duplicate detection.
- Strain isolation.
- Cross-source conflict detection.
- CSV, TSV, JSON, Excel, Parquet, and ZIP parsing.
- ZIP-slip protection.
- Authentication.
- Role-based permissions.
- License-aware exports.
- Import and staged-record workflows.

Tests use temporary SQLite databases to avoid modifying production research data.

---

## 16. Repository Structure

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

## 17. Future Development Roadmap

The future direction of Microbial Intelligence focuses on expanding scientific coverage, improving analytical reliability, and strengthening deployment capabilities.

### A. Scientific Data Expansion

- [ ] Expand microbial organism coverage.
- [ ] Improve scientific source integrations.
- [ ] Expand laboratory AST datasets.
- [ ] Improve geographical and temporal coverage.
- [ ] Introduce versioned scientific datasets.
- [ ] Improve metadata completeness.
- [ ] Expand source-level provenance reporting.

### B. Advanced AMR Intelligence

- [ ] Advanced resistance mechanism exploration.
- [ ] Improved antibiotic-organism relationship analysis.
- [ ] Advanced MIC distribution analytics.
- [ ] Confidence intervals for analytical results.
- [ ] Statistical sample-size warnings.
- [ ] Enhanced geographical comparisons.
- [ ] Temporal resistance forecasting research.

### C. Machine Learning Advancement

- [ ] Organism-specific models.
- [ ] Antibiotic-specific models.
- [ ] Spatial and temporal holdout validation.
- [ ] External laboratory validation.
- [ ] Prediction uncertainty estimation.
- [ ] Model calibration.
- [ ] Model cards and reproducibility reports.
- [ ] Model drift monitoring.

### D. Platform Modernization

- [ ] PostgreSQL migration for larger deployments.
- [ ] Docker-based deployment.
- [ ] Automated CI/CD.
- [ ] Advanced monitoring and logging.
- [ ] API performance optimization.
- [ ] Improved backup and recovery.
- [ ] Scalable synchronization architecture.
- [ ] Institutional deployment support.

### E. Research Ecosystem

- [ ] Researcher collaboration workspace.
- [ ] Advanced scientific report generation.
- [ ] Citation management.
- [ ] Research dataset comparison.
- [ ] Laboratory system integration.
- [ ] Reproducible research workflows.
- [ ] Permission-aware research APIs.

---

## 18. Known Limitations

Current platform limitations include:

1. Heterogeneous data across different providers and laboratories.
2. Incomplete MIC, laboratory, and specimen metadata.
3. Uneven geographical and organism representation.
4. Limited intermediate susceptibility observations.
5. Differences between CLSI and EUCAST standards.
6. Restricted access to certain scientific repositories.
7. Third-party licensing and redistribution requirements.
8. Retrospective rather than prospective ML evaluation.
9. SQLite concurrency limitations for large institutional deployments.

These limitations are documented to maintain transparency and prevent overinterpretation of research findings.

---

## 19. Installation and Execution

### Prerequisites

- Python.
- Node.js and npm.
- Git.

### Backend

```bash
cd backend

python -m venv venv

venv\Scripts\activate

pip install -r requirements.txt

uvicorn main:app --reload
```

Backend API:

`http://localhost:8000`

API documentation:

`http://localhost:8000/docs`

### Frontend

Open another terminal:

```bash
npm install

npm run dev
```

Frontend:

`http://localhost:5173`

Refer to the existing environment configuration and project scripts for deployment-specific settings.

---

## 20. Research References and Acknowledgements

The project references scientific resources and infrastructure maintained by:

- BV-BRC — Bacterial and Viral Bioinformatics Resource Center.
- WHO — Global Antimicrobial Resistance and Use Surveillance System (GLASS).
- CDC — Centers for Disease Control and Prevention.
- CARD — Comprehensive Antibiotic Resistance Database.
- NCBI — National Center for Biotechnology Information.
- AMRnet — Antimicrobial resistance research resources.
- ICMR NHRDR — Indian Council of Medical Research National Health Research Database.

We acknowledge the researchers, institutions, and scientific communities responsible for maintaining these valuable resources.

---

## 21. Scientific Disclaimer

Microbial Intelligence is designed for educational, analytical, and scientific research purposes.

It is not a clinical diagnostic system and does not replace laboratory testing, clinical microbiology expertise, antimicrobial stewardship, or professional medical judgment.

Machine-learning predictions are experimental outputs based on retrospective data and must not independently guide patient treatment decisions.

All third-party datasets remain subject to their respective terms, licenses, and attribution requirements.

---

## 22. Project Summary

Microbial Intelligence combines:

- Microbial data exploration.
- Antimicrobial susceptibility analysis.
- Global AMR research.
- Genomic resistance information.
- Scientific data engineering.
- Data-quality assessment.
- Machine-learning experimentation.
- Research reporting.
- Secure researcher and administrator workflows.

The platform establishes a foundation for bringing fragmented microbiological information into a unified, structured, and research-oriented environment.

\<p align="center">   \<strong>MICROBIAL INTELLIGENCE\</strong>   \<br>   \<em>From Microbial Data to Scientific Intelligence.\</em> \</p>

\<p align="center">   Built for Research. Driven by Data. Focused on Scientific Understanding. \</p>
