"""
Central SQLite database manager & idempotent schema migrations.

Preserves all existing tables (ast_records, card_genes, cdc_mic, who_glass,
source_sync_status, amrnet_surveillance) and adds the normalized Global
Microorganism Data Aggregation, Staging, Audit, and Auth schema.
"""

import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

DB_PATH = Path(__file__).resolve().parent / "microbial_intelligence.db"


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def get_db_connection(db_path: Path = DB_PATH) -> sqlite3.Connection:
    conn = sqlite3.connect(str(db_path), timeout=30.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    conn.execute("PRAGMA busy_timeout=15000")
    return conn


MIGRATIONS: List[tuple[str, str]] = [
    (
        "001_initial_global_microorganism_schema",
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            email TEXT NOT NULL UNIQUE,
            full_name TEXT NOT NULL DEFAULT '',
            password_hash TEXT NOT NULL,
            password_salt TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('admin', 'researcher')) DEFAULT 'researcher',
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL,
            last_login_at TEXT
        );

        CREATE TABLE IF NOT EXISTS data_sources (
            id TEXT PRIMARY KEY,
            provider_name TEXT NOT NULL,
            provider_url TEXT NOT NULL,
            docs_url TEXT,
            access_method TEXT NOT NULL,
            auth_required INTEGER NOT NULL DEFAULT 0,
            auth_env_vars TEXT,
            license TEXT NOT NULL,
            citation_requirements TEXT,
            redistribution_allowed INTEGER NOT NULL DEFAULT 1,
            enabled INTEGER NOT NULL DEFAULT 1,
            sync_schedule TEXT NOT NULL CHECK(sync_schedule IN ('manual', 'daily', 'weekly', 'monthly')) DEFAULT 'manual',
            last_checked TEXT,
            last_successful_sync TEXT,
            last_checkpoint TEXT,
            last_error TEXT,
            connection_status TEXT NOT NULL DEFAULT 'unknown',
            available_records_reported INTEGER,
            import_capability TEXT NOT NULL DEFAULT 'metadata',
            organism_coverage TEXT,
            notes TEXT
        );

        CREATE TABLE IF NOT EXISTS microorganisms (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            canonical_taxonomy_id TEXT,
            taxonomy_authority TEXT,
            scientific_name TEXT NOT NULL,
            normalized_name TEXT NOT NULL,
            common_name TEXT,
            rank TEXT,
            organism_group TEXT NOT NULL DEFAULT 'Other',
            domain TEXT,
            kingdom TEXT,
            phylum TEXT,
            class_name TEXT,
            order_name TEXT,
            family TEXT,
            genus TEXT,
            species TEXT,
            subspecies TEXT,
            parent_taxonomy_id TEXT,
            status TEXT NOT NULL CHECK(status IN ('active', 'merged', 'needs_review')) DEFAULT 'active',
            quality_state TEXT NOT NULL CHECK(quality_state IN ('Verified', 'Source-reported', 'Needs review', 'Conflicting', 'Rejected')) DEFAULT 'Source-reported',
            conflict_notes TEXT,
            description TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE UNIQUE INDEX IF NOT EXISTS ux_microorg_taxid
            ON microorganisms(taxonomy_authority, canonical_taxonomy_id)
            WHERE canonical_taxonomy_id IS NOT NULL AND canonical_taxonomy_id != '';
        CREATE INDEX IF NOT EXISTS ix_microorg_norm_name ON microorganisms(normalized_name);
        CREATE INDEX IF NOT EXISTS ix_microorg_group ON microorganisms(organism_group);
        CREATE INDEX IF NOT EXISTS ix_microorg_domain ON microorganisms(domain);
        CREATE INDEX IF NOT EXISTS ix_microorg_rank ON microorganisms(rank);
        CREATE INDEX IF NOT EXISTS ix_microorg_quality ON microorganisms(quality_state);

        CREATE TABLE IF NOT EXISTS microorganism_external_ids (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            microorganism_id INTEGER NOT NULL REFERENCES microorganisms(id) ON DELETE CASCADE,
            source_id TEXT NOT NULL REFERENCES data_sources(id),
            id_type TEXT NOT NULL,
            external_id TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE UNIQUE INDEX IF NOT EXISTS ux_ext_id
            ON microorganism_external_ids(source_id, id_type, external_id);
        CREATE INDEX IF NOT EXISTS ix_ext_id_lookup ON microorganism_external_ids(id_type, external_id);

        CREATE TABLE IF NOT EXISTS microorganism_synonyms (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            microorganism_id INTEGER NOT NULL REFERENCES microorganisms(id) ON DELETE CASCADE,
            synonym TEXT NOT NULL,
            normalized_synonym TEXT NOT NULL,
            synonym_type TEXT NOT NULL DEFAULT 'synonym',
            source_id TEXT NOT NULL REFERENCES data_sources(id),
            created_at TEXT NOT NULL
        );
        CREATE UNIQUE INDEX IF NOT EXISTS ux_synonym
            ON microorganism_synonyms(microorganism_id, normalized_synonym, synonym_type);
        CREATE INDEX IF NOT EXISTS ix_synonym_norm ON microorganism_synonyms(normalized_synonym);

        CREATE TABLE IF NOT EXISTS microorganism_strains (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            microorganism_id INTEGER NOT NULL REFERENCES microorganisms(id) ON DELETE CASCADE,
            strain_name TEXT NOT NULL,
            normalized_strain TEXT NOT NULL,
            strain_identifier TEXT,
            serovar TEXT,
            culture_collection TEXT,
            type_strain INTEGER DEFAULT 0,
            source_id TEXT NOT NULL REFERENCES data_sources(id),
            created_at TEXT NOT NULL
        );
        CREATE UNIQUE INDEX IF NOT EXISTS ux_strain
            ON microorganism_strains(microorganism_id, normalized_strain, COALESCE(strain_identifier, ''));
        CREATE INDEX IF NOT EXISTS ix_strain_norm ON microorganism_strains(normalized_strain);

        CREATE TABLE IF NOT EXISTS microorganism_characteristics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            microorganism_id INTEGER NOT NULL REFERENCES microorganisms(id) ON DELETE CASCADE,
            strain_id INTEGER REFERENCES microorganism_strains(id) ON DELETE SET NULL,
            morphology TEXT,
            gram_stain TEXT,
            oxygen_tolerance TEXT,
            growth_conditions TEXT,
            host TEXT,
            isolation_source TEXT,
            geographic_origin TEXT,
            additional_attributes TEXT,
            source_id TEXT NOT NULL REFERENCES data_sources(id),
            quality_state TEXT NOT NULL DEFAULT 'Source-reported',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
        CREATE UNIQUE INDEX IF NOT EXISTS ux_characteristics
            ON microorganism_characteristics(microorganism_id, COALESCE(strain_id, 0), source_id);

        CREATE TABLE IF NOT EXISTS microorganism_genomes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            microorganism_id INTEGER NOT NULL REFERENCES microorganisms(id) ON DELETE CASCADE,
            strain_id INTEGER REFERENCES microorganism_strains(id) ON DELETE SET NULL,
            accession TEXT,
            assembly_accession TEXT,
            biosample_accession TEXT,
            bioproject_accession TEXT,
            genome_type TEXT,
            sequence_length INTEGER,
            gc_content REAL,
            assembly_level TEXT,
            annotation TEXT,
            host TEXT,
            isolation_source TEXT,
            geographic_origin TEXT,
            collection_date TEXT,
            source_id TEXT NOT NULL REFERENCES data_sources(id),
            quality_state TEXT NOT NULL DEFAULT 'Source-reported',
            created_at TEXT NOT NULL
        );
        CREATE UNIQUE INDEX IF NOT EXISTS ux_genome
            ON microorganism_genomes(source_id, COALESCE(accession, ''), COALESCE(assembly_accession, ''));
        CREATE INDEX IF NOT EXISTS ix_genome_acc ON microorganism_genomes(accession);
        CREATE INDEX IF NOT EXISTS ix_genome_asm ON microorganism_genomes(assembly_accession);

        CREATE TABLE IF NOT EXISTS data_references (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            microorganism_id INTEGER NOT NULL REFERENCES microorganisms(id) ON DELETE CASCADE,
            source_id TEXT NOT NULL REFERENCES data_sources(id),
            external_accession TEXT,
            title TEXT,
            publication_doi TEXT,
            publication_url TEXT,
            retrieved_at TEXT NOT NULL,
            license TEXT,
            provenance TEXT
        );
        CREATE UNIQUE INDEX IF NOT EXISTS ux_reference
            ON data_references(microorganism_id, source_id, COALESCE(external_accession, ''), COALESCE(publication_doi, ''));

        CREATE TABLE IF NOT EXISTS antimicrobial_resistance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            microorganism_id INTEGER REFERENCES microorganisms(id) ON DELETE CASCADE,
            strain_id INTEGER REFERENCES microorganism_strains(id) ON DELETE SET NULL,
            antibiotic TEXT,
            antibiotic_class TEXT,
            resistance_gene TEXT,
            resistance_mechanism TEXT,
            phenotype TEXT,
            interpretation TEXT,
            mic_value TEXT,
            mic_unit TEXT,
            measurement_sign TEXT,
            testing_method TEXT,
            interpretation_standard TEXT,
            evidence_type TEXT NOT NULL CHECK(evidence_type IN ('phenotypic', 'genotypic', 'reference_ontology', 'surveillance')),
            source_id TEXT NOT NULL REFERENCES data_sources(id),
            reference_id INTEGER REFERENCES data_references(id) ON DELETE SET NULL,
            external_record_id TEXT NOT NULL,
            quality_state TEXT NOT NULL DEFAULT 'Source-reported',
            created_at TEXT NOT NULL
        );
        CREATE UNIQUE INDEX IF NOT EXISTS ux_amr_source_rec
            ON antimicrobial_resistance(source_id, external_record_id);
        CREATE INDEX IF NOT EXISTS ix_amr_org ON antimicrobial_resistance(microorganism_id);
        CREATE INDEX IF NOT EXISTS ix_amr_ab ON antimicrobial_resistance(antibiotic);
        CREATE INDEX IF NOT EXISTS ix_amr_gene ON antimicrobial_resistance(resistance_gene);
        CREATE INDEX IF NOT EXISTS ix_amr_ev ON antimicrobial_resistance(evidence_type);

        CREATE TABLE IF NOT EXISTS import_jobs (
            id TEXT PRIMARY KEY,
            source_id TEXT NOT NULL REFERENCES data_sources(id),
            dataset_name TEXT NOT NULL,
            entity_type TEXT NOT NULL DEFAULT 'mixed',
            initiated_by TEXT NOT NULL DEFAULT 'system',
            total_records INTEGER NOT NULL DEFAULT 0,
            processed_records INTEGER NOT NULL DEFAULT 0,
            successful_records INTEGER NOT NULL DEFAULT 0,
            failed_records INTEGER NOT NULL DEFAULT 0,
            duplicate_records INTEGER NOT NULL DEFAULT 0,
            skipped_records INTEGER NOT NULL DEFAULT 0,
            status TEXT NOT NULL CHECK(status IN ('queued', 'running', 'completed', 'completed_with_errors', 'failed', 'cancelled', 'paused')) DEFAULT 'queued',
            current_operation TEXT,
            progress_pct REAL NOT NULL DEFAULT 0.0,
            cancel_requested INTEGER NOT NULL DEFAULT 0,
            parameters TEXT,
            started_at TEXT,
            completed_at TEXT,
            error_summary TEXT
        );

        CREATE TABLE IF NOT EXISTS imported_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            job_id TEXT REFERENCES import_jobs(id) ON DELETE SET NULL,
            source_id TEXT NOT NULL REFERENCES data_sources(id),
            dataset_name TEXT NOT NULL,
            external_record_id TEXT NOT NULL,
            external_taxonomy_id TEXT,
            original_data TEXT NOT NULL,
            normalized_data TEXT,
            import_status TEXT NOT NULL CHECK(import_status IN ('staged', 'imported', 'duplicate', 'failed', 'rejected', 'needs_review')) DEFAULT 'staged',
            quality_state TEXT NOT NULL DEFAULT 'Source-reported',
            validation_errors TEXT,
            microorganism_id INTEGER REFERENCES microorganisms(id) ON DELETE SET NULL,
            imported_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
        CREATE UNIQUE INDEX IF NOT EXISTS ux_imported_src_ext
            ON imported_records(source_id, external_record_id);
        CREATE INDEX IF NOT EXISTS ix_imported_job ON imported_records(job_id);
        CREATE INDEX IF NOT EXISTS ix_imported_status ON imported_records(import_status);

        CREATE TABLE IF NOT EXISTS import_audit_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            job_id TEXT,
            source_id TEXT,
            actor TEXT NOT NULL,
            action TEXT NOT NULL,
            entity_type TEXT,
            entity_id TEXT,
            details TEXT,
            created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS ix_audit_created ON import_audit_log(created_at);

        CREATE TABLE IF NOT EXISTS sync_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            source_id TEXT NOT NULL REFERENCES data_sources(id),
            schedule_type TEXT NOT NULL,
            started_at TEXT NOT NULL,
            completed_at TEXT,
            status TEXT NOT NULL,
            records_checked INTEGER DEFAULT 0,
            records_new_or_updated INTEGER DEFAULT 0,
            message TEXT
        );
        """,
    ),
]


SEED_DATA_SOURCES: List[Dict[str, Any]] = [
    {
        "id": "ncbi",
        "provider_name": "NCBI (Taxonomy, Datasets v2, BioSample, Pathogen Detection, AMRFinderPlus)",
        "provider_url": "https://www.ncbi.nlm.nih.gov/",
        "docs_url": "https://www.ncbi.nlm.nih.gov/datasets/docs/v2/api/",
        "access_method": "REST API (Datasets v2 & E-utilities) + FTP",
        "auth_required": 0,
        "auth_env_vars": "NCBI_API_KEY (optional, raises rate limit)",
        "license": "Public domain (US Government / NCBI)",
        "citation_requirements": "Cite NCBI Taxonomy / Datasets / Pathogen Detection & AMRFinderPlus.",
        "redistribution_allowed": 1,
        "enabled": 1,
        "import_capability": "taxonomy, genomes, biosamples, amr_reference",
        "organism_coverage": "Bacteria, Viruses, Fungi, Yeasts, Archaea, Parasites, Protozoa",
        "notes": "Open REST & FTP access. Metadata-first; selective genome records only.",
    },
    {
        "id": "embl_ebi",
        "provider_name": "EMBL-EBI (ENA, BioSamples & AMR Portal)",
        "provider_url": "https://www.ebi.ac.uk/amr/",
        "docs_url": "https://www.ebi.ac.uk/amr/developers/",
        "access_method": "REST API (ENA Portal, BioSamples) + Parquet",
        "auth_required": 0,
        "auth_env_vars": None,
        "license": "Open access (EMBL-EBI Terms of Use; CC0 where specified)",
        "citation_requirements": "Cite ENA, BioSamples, and EMBL-EBI AMR Portal.",
        "redistribution_allowed": 1,
        "enabled": 1,
        "import_capability": "taxonomy, genomes, biosamples, amr_phenotypes, amr_genotypes, parquet",
        "organism_coverage": "Bacteria, Viruses, Fungi, Archaea, Parasites",
        "notes": "Supports REST queries plus local/remote Parquet antibiogram imports.",
    },
    {
        "id": "card",
        "provider_name": "CARD — Comprehensive Antibiotic Resistance Database",
        "provider_url": "https://card.mcmaster.ca/",
        "docs_url": "https://card.mcmaster.ca/download",
        "access_method": "Official HTTPS archive / Local indexed CARD v4.0.2",
        "auth_required": 0,
        "auth_env_vars": None,
        "license": "CC BY 4.0 (McMaster University)",
        "citation_requirements": "Alcock et al. (CARD) — attribute CC BY 4.0.",
        "redistribution_allowed": 1,
        "enabled": 1,
        "import_capability": "amr_genes, resistance_mechanisms, drug_classes",
        "organism_coverage": "Multi-species AMR gene & mechanism ontology",
        "notes": "6,463 CARD v4.0.2 genes already indexed locally in card_genes; kept separate from lab AST.",
    },
    {
        "id": "bvbrc",
        "provider_name": "BV-BRC (Bacterial and Viral Bioinformatics Resource Center)",
        "provider_url": "https://www.bv-brc.org/",
        "docs_url": "https://www.bv-brc.org/docs/",
        "access_method": "REST JSON API + FTP + Local indexed AST cache",
        "auth_required": 0,
        "auth_env_vars": None,
        "license": "Open access (BV-BRC / PATRIC citation required)",
        "citation_requirements": "Cite BV-BRC (Olson et al., Nucleic Acids Research).",
        "redistribution_allowed": 1,
        "enabled": 1,
        "import_capability": "taxonomy, genomes, isolates, amr_phenotypes, amr_genes",
        "organism_coverage": "Bacteria, Viruses, Archaea",
        "notes": "12,236 cleaned laboratory AST records already cached locally in ast_records.",
    },
    {
        "id": "bacdive",
        "provider_name": "BacDive (DSMZ Bacterial Diversity Metadatabase)",
        "provider_url": "https://bacdive.dsmz.de/",
        "docs_url": "https://api.bacdive.dsmz.de/",
        "access_method": "Authenticated REST API (OAuth2 / JWT)",
        "auth_required": 1,
        "auth_env_vars": "BACDIVE_USERNAME, BACDIVE_PASSWORD",
        "license": "CC BY 4.0 (free academic registration required)",
        "citation_requirements": "Cite BacDive (DSMZ) and strain DOI.",
        "redistribution_allowed": 1,
        "enabled": 1,
        "import_capability": "strains, morphology, physiology, growth_conditions",
        "organism_coverage": "Bacteria, Archaea",
        "notes": "Requires free DSMZ account credentials in backend env vars.",
    },
    {
        "id": "amr_package",
        "provider_name": "AMR for R — Microorganisms & Antimicrobials Reference",
        "provider_url": "https://amr-for-r.org/",
        "docs_url": "https://amr-for-r.org/reference/microorganisms.html",
        "access_method": "HTTPS TSV / CSV / Parquet dataset import",
        "auth_required": 0,
        "auth_env_vars": None,
        "license": "GPL-2 (Open scientific reference; cite package)",
        "citation_requirements": "Berends et al., AMR for R (J. Statistical Software).",
        "redistribution_allowed": 1,
        "enabled": 1,
        "import_capability": "taxonomy, synonyms, lpsn_ids, mycobank_ids, gbif_ids, snomed",
        "organism_coverage": "Bacteria, Fungi, Yeasts, Viruses, Protozoa, Parasites",
        "notes": "Supports direct file upload (TSV/CSV/Parquet) and GitHub reference check.",
    },
    {
        "id": "lpsn",
        "provider_name": "LPSN — List of Prokaryotic Names with Standing in Nomenclature",
        "provider_url": "https://lpsn.dsmz.de/",
        "docs_url": "https://api.lpsn.dsmz.de/",
        "access_method": "Authenticated REST API",
        "auth_required": 1,
        "auth_env_vars": "LPSN_USERNAME, LPSN_PASSWORD",
        "license": "CC BY 4.0 (free DSMZ account required for API)",
        "citation_requirements": "Cite LPSN (Parte et al., DSMZ).",
        "redistribution_allowed": 1,
        "enabled": 1,
        "import_capability": "taxonomy, nomenclature, type_strains, synonyms",
        "organism_coverage": "Bacteria, Archaea",
        "notes": "Requires free DSMZ account credentials in backend env vars; also mapped via AMR package.",
    },
    {
        "id": "gbif",
        "provider_name": "GBIF — Global Biodiversity Information Facility",
        "provider_url": "https://www.gbif.org/",
        "docs_url": "https://techdocs.gbif.org/en/openapi/v1/species",
        "access_method": "Open REST API (v1 Species)",
        "auth_required": 0,
        "auth_env_vars": None,
        "license": "CC0 / CC BY 4.0 (per dataset attribution)",
        "citation_requirements": "Cite GBIF.org backbone taxonomy & taxon key.",
        "redistribution_allowed": 1,
        "enabled": 1,
        "import_capability": "taxonomy, identifiers, synonyms, hierarchy",
        "organism_coverage": "Bacteria, Viruses, Fungi, Yeasts, Archaea, Parasites, Protozoa",
        "notes": "Publicly accessible backbone taxonomy API — no API key required.",
    },
    {
        "id": "ictv",
        "provider_name": "ICTV — International Committee on Taxonomy of Viruses",
        "provider_url": "https://ictv.global/",
        "docs_url": "https://ictv.global/msl",
        "access_method": "HTTPS Master Species List (XLSX/CSV) & API check",
        "auth_required": 0,
        "auth_env_vars": None,
        "license": "CC BY 4.0 (ICTV)",
        "citation_requirements": "Cite ICTV Master Species List (MSL) version.",
        "redistribution_allowed": 1,
        "enabled": 1,
        "import_capability": "viral_taxonomy, file_import",
        "organism_coverage": "Viruses",
        "notes": "Supports official ICTV MSL Excel/CSV upload and release verification.",
    },
    {
        "id": "mycobank",
        "provider_name": "MycoBank — Fungal Nomenclature Database",
        "provider_url": "https://www.mycobank.org/",
        "docs_url": "https://www.mycobank.org/",
        "access_method": "Manual / licensed export import (no unrestricted bulk REST)",
        "auth_required": 1,
        "auth_env_vars": "MYCOBANK_API_KEY (optional if licensed)",
        "license": "Westerdijk Institute / MycoBank Terms (non-commercial research)",
        "citation_requirements": "Cite MycoBank & accession number.",
        "redistribution_allowed": 0,
        "enabled": 1,
        "import_capability": "fungal_taxonomy, file_import",
        "organism_coverage": "Fungi, Yeasts",
        "notes": "No unrestricted public bulk API. Redistribution restricted; use licensed export or AMR package mappings.",
    },
    {
        "id": "uniprot",
        "provider_name": "UniProt Taxonomy & Proteome Metadata",
        "provider_url": "https://www.uniprot.org/",
        "docs_url": "https://www.uniprot.org/help/api_queries",
        "access_method": "Open REST JSON API",
        "auth_required": 0,
        "auth_env_vars": None,
        "license": "CC BY 4.0 (UniProt Consortium)",
        "citation_requirements": "Cite UniProt Consortium (Nucleic Acids Research).",
        "redistribution_allowed": 1,
        "enabled": 1,
        "import_capability": "taxonomy, synonyms, common_names, lineage",
        "organism_coverage": "Bacteria, Viruses, Fungi, Yeasts, Archaea, Parasites, Protozoa",
        "notes": "Open REST API providing rich lineage, common names, and mnemonic organism codes.",
    },
    {
        "id": "who_glass",
        "provider_name": "WHO GLASS / GHO API",
        "provider_url": "https://www.who.int/initiatives/glass",
        "docs_url": "https://www.who.int/data/gho/info/gho-odata-api",
        "access_method": "OData JSON API",
        "auth_required": 0,
        "auth_env_vars": None,
        "license": "CC BY-NC-SA 3.0 IGO (WHO)",
        "citation_requirements": "Cite WHO GLASS / Global Health Observatory.",
        "redistribution_allowed": 1,
        "enabled": 1,
        "import_capability": "aggregated_surveillance",
        "organism_coverage": "Escherichia coli, Staphylococcus aureus (country bloodstream %)",
        "notes": "Aggregated country-level surveillance — NOT isolate-level AST.",
    },
    {
        "id": "cdc",
        "provider_name": "CDC Reference AST Data",
        "provider_url": "https://www.cdc.gov/healthcare-associated-infections/php/lab-resources/reference-ast-data.html",
        "docs_url": "https://www.cdc.gov/healthcare-associated-infections/php/lab-resources/reference-ast-data.html",
        "access_method": "HTTPS XLSX workbooks",
        "auth_required": 0,
        "auth_env_vars": None,
        "license": "Public domain (US CDC)",
        "citation_requirements": "Cite US CDC Reference AST Data.",
        "redistribution_allowed": 1,
        "enabled": 1,
        "import_capability": "reference_mic_distributions",
        "organism_coverage": "Enterobacteriaceae, Staphylococcus aureus",
        "notes": "248 aggregate MIC rows cached locally in cdc_mic.",
    },
    {
        "id": "amrnet",
        "provider_name": "AMRnet Public REST API",
        "provider_url": "https://api.amrnet.org/api-docs",
        "docs_url": "https://api.amrnet.org/api-docs",
        "access_method": "REST JSON API (API Key)",
        "auth_required": 1,
        "auth_env_vars": "AMRNET_API_KEY",
        "license": "AMRnet API Terms (free self-service key)",
        "citation_requirements": "Cite AMRnet.",
        "redistribution_allowed": 1,
        "enabled": 1,
        "import_capability": "aggregated_surveillance",
        "organism_coverage": "Configured AMRnet priority pathogens",
        "notes": "Set AMRNET_API_KEY in backend .env to enable live sync.",
    },
    {
        "id": "icmr",
        "provider_name": "ICMR AMR Surveillance Network (NHRDR)",
        "provider_url": "https://nhrdr.icmr.org.in/datasets/icmr-antimicrobial-resistance-surveillance-network-dataset",
        "docs_url": "https://nhrdr.icmr.org.in/",
        "access_method": "Restricted portal (manual authorised import only)",
        "auth_required": 1,
        "auth_env_vars": None,
        "license": "ICMR NHRDR restricted access policy",
        "citation_requirements": "Requires ICMR NHRDR approval.",
        "redistribution_allowed": 0,
        "enabled": 0,
        "import_capability": "restricted_manual_only",
        "organism_coverage": "Indian priority AMR pathogens",
        "notes": "Login & data-manager approval required. No bypass attempted.",
    },
]


def run_migrations(db_path: Path = DB_PATH) -> List[str]:
    conn = get_db_connection(db_path)
    applied_now: List[str] = []
    try:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS schema_migrations (
                version TEXT PRIMARY KEY,
                applied_at TEXT NOT NULL
            )
            """
        )
        already = {
            r[0] for r in conn.execute("SELECT version FROM schema_migrations").fetchall()
        }
        for version, sql in MIGRATIONS:
            if version not in already:
                conn.executescript(sql)
                conn.execute("PRAGMA foreign_keys=ON")
                conn.execute(
                    "INSERT INTO schema_migrations(version, applied_at) VALUES (?, ?)",
                    (version, utc_now()),
                )
                applied_now.append(version)

        # Idempotent upsert of seed data_sources (never overwrites user config like enabled/sync_schedule)
        for src in SEED_DATA_SOURCES:
            conn.execute(
                """
                INSERT INTO data_sources (
                    id, provider_name, provider_url, docs_url, access_method,
                    auth_required, auth_env_vars, license, citation_requirements,
                    redistribution_allowed, enabled, import_capability,
                    organism_coverage, notes
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    provider_name=excluded.provider_name,
                    provider_url=excluded.provider_url,
                    docs_url=excluded.docs_url,
                    access_method=excluded.access_method,
                    auth_required=excluded.auth_required,
                    auth_env_vars=excluded.auth_env_vars,
                    license=excluded.license,
                    citation_requirements=excluded.citation_requirements,
                    redistribution_allowed=excluded.redistribution_allowed,
                    import_capability=excluded.import_capability,
                    organism_coverage=excluded.organism_coverage
                """,
                (
                    src["id"],
                    src["provider_name"],
                    src["provider_url"],
                    src["docs_url"],
                    src["access_method"],
                    src["auth_required"],
                    src["auth_env_vars"],
                    src["license"],
                    src["citation_requirements"],
                    src["redistribution_allowed"],
                    src["enabled"],
                    src["import_capability"],
                    src["organism_coverage"],
                    src["notes"],
                ),
            )
        conn.commit()
    finally:
        conn.close()
    return applied_now


def log_audit(
    conn: sqlite3.Connection,
    actor: str,
    action: str,
    job_id: str | None = None,
    source_id: str | None = None,
    entity_type: str | None = None,
    entity_id: str | None = None,
    details: Dict[str, Any] | None = None,
) -> None:
    conn.execute(
        """
        INSERT INTO import_audit_log (job_id, source_id, actor, action, entity_type, entity_id, details, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            job_id,
            source_id,
            actor,
            action,
            entity_type,
            str(entity_id) if entity_id is not None else None,
            json.dumps(details or {}, default=str),
            utc_now(),
        ),
    )
