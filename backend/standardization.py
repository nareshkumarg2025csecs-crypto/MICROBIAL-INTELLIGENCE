"""
Data Standardization, Validation, Canonical Matching & Deduplication Engine.

Rules enforced:
- Preserves missing values as None (SQL NULL) — never invents biological information.
- Never merges two different strains because they share a species.
- Never merges organisms solely on fuzzy/similar names.
- Detects taxonomic conflicts across sources, preserves original values, and flags 'Conflicting'.
- Never labels imported records 'Verified' solely because they came from a recognized platform.
"""

import json
import re
import sqlite3
from typing import Any, Dict, List, Optional, Tuple

from backend.db import utc_now

WHITESPACE_RE = re.compile(r"\s+")
VALID_SCI_NAME_RE = re.compile(r"^[A-Za-z0-9\[\]][A-Za-z0-9.\-_'\"/():,+=\[\]&#;\s]{1,240}$")
VALID_GENOME_ACC_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9.\-_]{2,36}$")

RANK_FIELDS = [
    "domain",
    "kingdom",
    "phylum",
    "class_name",
    "order_name",
    "family",
    "genus",
    "species",
    "subspecies",
]


def clean_str(val: Any) -> Optional[str]:
    if val is None:
        return None
    s = str(val).strip()
    if s == "" or s.lower() in {"nan", "none", "null", "n/a", "na", "undefined"}:
        return None
    return WHITESPACE_RE.sub(" ", s)


def normalize_name(name: Optional[str]) -> Optional[str]:
    cleaned = clean_str(name)
    if not cleaned:
        return None
    return WHITESPACE_RE.sub(" ", cleaned.lower()).strip()


def normalize_strain(strain: Optional[str]) -> Optional[str]:
    cleaned = clean_str(strain)
    if not cleaned:
        return None
    return re.sub(r"[^a-z0-9]+", "", cleaned.lower()) or None


def infer_organism_group(record: Dict[str, Any]) -> str:
    """Deterministic classification strictly from reported taxonomy/keywords; never guesses without evidence."""
    explicit = clean_str(record.get("organism_group"))
    allowed = {"Bacteria", "Virus", "Fungus", "Yeast", "Archaea", "Parasite", "Protozoa", "Other"}
    if explicit:
        for a in allowed:
            if explicit.lower() == a.lower():
                return a

    domain = (clean_str(record.get("domain")) or "").lower()
    kingdom = (clean_str(record.get("kingdom")) or "").lower()
    phylum = (clean_str(record.get("phylum")) or "").lower()
    class_name = (clean_str(record.get("class_name")) or "").lower()
    order_name = (clean_str(record.get("order_name")) or "").lower()
    family = (clean_str(record.get("family")) or "").lower()
    sci = (clean_str(record.get("scientific_name")) or "").lower()

    if "virus" in domain or "viruses" in kingdom or "virae" in kingdom or "viricota" in phylum or "viridae" in family or "acellular" in domain:
        return "Virus"
    if "archaea" in domain or "archaebacteria" in domain or "methanobacteriati" in kingdom or "euryarchaeota" in phylum or "crenarchaeota" in phylum or "methanobacteriota" in phylum:
        return "Archaea"
    if "fungi" in kingdom or "ascomycota" in phylum or "basidiomycota" in phylum or "mucoromycota" in phylum:
        if any(y in sci or y in family for y in ("candida", "saccharomyces", "cryptococcus", "malassezia", "nakaseomyces", "pichia", "rhodotorula", "saccharomycet")):
            return "Yeast"
        return "Fungus"
    if any(k in phylum or k in class_name for k in ("apicomplexa", "euglenozoa", "evosea", "amoebozoa", "metamonada", "ciliophora", "sar", "protozoa")):
        if any(p in sci for p in ("plasmodium", "toxoplasma", "leishmania", "trypanosoma", "giardia", "cryptosporidium", "entamoeba", "trichomonas")):
            return "Parasite"
        return "Protozoa"
    if any(k in phylum for k in ("platyhelminthes", "nematoda")) or any(p in sci for p in ("plasmodium", "leishmania", "trypanosoma", "schistosoma", "ascaris", "taenia")):
        return "Parasite"
    if "bacteria" in domain or "eubacteria" in domain or "pseudomonadati" in kingdom or "bacillati" in kingdom or any(
        b in phylum
        for b in ("pseudomonadota", "proteobacteria", "bacillota", "firmicutes", "actinomycetota", "actinobacteria", "bacteroidota", "bacteroidetes", "campylobacterota", "spirochaetota", "chlamydiota", "mycoplasmatota")
    ):
        return "Bacteria"
    if any(v in order_name for v in ("virales",)):
        return "Virus"
    return "Other"


def validate_record(record: Dict[str, Any]) -> Tuple[str, List[str]]:
    """
    Validates a standardized record before staging/import.
    Returns (quality_state, list_of_issues).
    """
    issues: List[str] = []
    fatal = False

    ext_id = clean_str(record.get("external_record_id"))
    if not ext_id:
        issues.append("Missing external_record_id.")
        fatal = True

    sci_name = clean_str(record.get("scientific_name"))
    if not sci_name:
        # Allow AMR ontology-only records (e.g., CARD genes without single organism)
        if not clean_str(record.get("resistance_gene")):
            issues.append("Missing both scientific_name and resistance_gene.")
            fatal = True
    elif not VALID_SCI_NAME_RE.match(sci_name):
        issues.append(f"Invalid scientific_name format: '{sci_name[:60]}'.")
        fatal = True

    taxid = clean_str(record.get("taxonomy_id"))
    if taxid and not re.match(r"^[A-Za-z0-9:\-_.]+$", taxid):
        issues.append(f"Invalid taxonomy_id format: '{taxid}'.")

    # Validate genomes if present
    for g in record.get("genomes") or []:
        for acc_key in ("accession", "assembly_accession"):
            acc = clean_str(g.get(acc_key))
            if acc and not VALID_GENOME_ACC_RE.match(acc):
                issues.append(f"Invalid genome {acc_key}: '{acc}'.")
        seq_len = g.get("sequence_length")
        if seq_len is not None and seq_len != "":
            try:
                val = int(float(seq_len))
                if val < 0:
                    issues.append(f"Negative sequence_length: {val}.")
                g["sequence_length"] = val
            except Exception:
                issues.append(f"Non-numeric sequence_length: '{seq_len}'.")
                g["sequence_length"] = None

    # Taxonomic consistency check (genus should align with species binomial when both reported)
    genus = clean_str(record.get("genus"))
    species = clean_str(record.get("species"))
    if genus and species and " " in species:
        sp_genus = species.split()[0].lower()
        if sp_genus != genus.lower() and not species.lower().startswith(("uncultured", "unclassified", "candidatus")):
            issues.append(f"Taxonomic hierarchy warning: genus '{genus}' differs from species binomial '{species}'.")

    if fatal:
        return "Rejected", issues
    if issues:
        return "Needs review", issues
    # Never auto-mark as scientifically 'Verified' just because it came from a known source
    return "Source-reported", []


def find_canonical_microorganism(
    conn: sqlite3.Connection,
    source_id: str,
    record: Dict[str, Any],
) -> Optional[sqlite3.Row]:
    """
    Strict canonical matching (no fuzzy merging, never merges different species/strains):
    1. Exact taxonomy_authority + canonical_taxonomy_id
    2. Exact external_id mapping in microorganism_external_ids
    3. Exact normalized scientific_name match
    4. Exact verified normalized synonym match
    """
    taxid = clean_str(record.get("taxonomy_id"))
    tax_auth = clean_str(record.get("taxonomy_authority")) or source_id

    if taxid:
        row = conn.execute(
            "SELECT * FROM microorganisms WHERE taxonomy_authority = ? AND canonical_taxonomy_id = ?",
            (tax_auth, taxid),
        ).fetchone()
        if row:
            return row

        # Cross-source NCBI Taxonomy ID match (authoritative shared ID)
        if tax_auth.lower() in {"ncbi", "ncbi_taxid"} or record.get("ncbi_taxid"):
            ncbi_id = clean_str(record.get("ncbi_taxid")) or taxid
            ext = conn.execute(
                """
                SELECT m.* FROM microorganisms m
                JOIN microorganism_external_ids e ON e.microorganism_id = m.id
                WHERE e.id_type = 'ncbi_taxid' AND e.external_id = ?
                LIMIT 1
                """,
                (ncbi_id,),
            ).fetchone()
            if ext:
                return ext

    for ext_ref in record.get("external_ids") or []:
        id_type = clean_str(ext_ref.get("id_type"))
        ext_val = clean_str(ext_ref.get("external_id"))
        if id_type and ext_val:
            ext = conn.execute(
                """
                SELECT m.* FROM microorganisms m
                JOIN microorganism_external_ids e ON e.microorganism_id = m.id
                WHERE e.id_type = ? AND e.external_id = ?
                LIMIT 1
                """,
                (id_type, ext_val),
            ).fetchone()
            if ext:
                return ext

    norm_name = normalize_name(record.get("scientific_name"))
    if norm_name:
        row = conn.execute(
            "SELECT * FROM microorganisms WHERE normalized_name = ? LIMIT 1",
            (norm_name,),
        ).fetchone()
        if row:
            return row

        syn_row = conn.execute(
            """
            SELECT m.* FROM microorganisms m
            JOIN microorganism_synonyms s ON s.microorganism_id = m.id
            WHERE s.normalized_synonym = ?
            LIMIT 1
            """,
            (norm_name,),
        ).fetchone()
        if syn_row:
            return syn_row

    return None


def upsert_canonical_record(
    conn: sqlite3.Connection,
    source_id: str,
    record: Dict[str, Any],
    quality_state: str,
) -> Tuple[Optional[int], bool, Optional[str]]:
    """
    Inserts or enriches a canonical microorganism + its synonyms, external IDs,
    strains, characteristics, genomes, AMR records, and provenance references.

    Returns (microorganism_id, is_duplicate_entity, conflict_summary).
    """
    now = utc_now()
    sci_name = clean_str(record.get("scientific_name"))
    taxid = clean_str(record.get("taxonomy_id"))
    tax_auth = clean_str(record.get("taxonomy_authority")) or source_id
    conflict_notes: List[str] = []
    is_duplicate = False

    microorg_id: Optional[int] = None

    if sci_name:
        existing = find_canonical_microorganism(conn, source_id, record)
        org_group = infer_organism_group(record)

        if existing:
            microorg_id = existing["id"]
            is_duplicate = True
            updates: Dict[str, Any] = {}

            # Detect taxonomic conflicts while preserving existing canonical values
            existing_conflicts = existing["conflict_notes"] or ""
            for col in RANK_FIELDS:
                new_val = clean_str(record.get(col))
                old_val = clean_str(existing[col])
                if new_val and not old_val:
                    updates[col] = new_val
                elif new_val and old_val and new_val.lower() != old_val.lower():
                    note = f"[{source_id}] {col}: existing='{old_val}' vs incoming='{new_val}'"
                    if note not in existing_conflicts:
                        conflict_notes.append(note)

            if not clean_str(existing["common_name"]) and clean_str(record.get("common_name")):
                updates["common_name"] = clean_str(record.get("common_name"))
            if not clean_str(existing["rank"]) and clean_str(record.get("rank")):
                updates["rank"] = clean_str(record.get("rank"))
            if (existing["organism_group"] in (None, "", "Other")) and org_group != "Other":
                updates["organism_group"] = org_group
            if not clean_str(existing["parent_taxonomy_id"]) and clean_str(record.get("parent_taxonomy_id")):
                updates["parent_taxonomy_id"] = clean_str(record.get("parent_taxonomy_id"))
            if not clean_str(existing["description"]) and clean_str(record.get("description")):
                updates["description"] = clean_str(record.get("description"))

            if conflict_notes:
                combined = "; ".join(filter(None, [existing_conflicts, "; ".join(conflict_notes)]))
                updates["conflict_notes"] = combined
                updates["quality_state"] = "Conflicting"
                updates["status"] = "needs_review"

            if updates:
                updates["updated_at"] = now
                set_clause = ", ".join(f"{k} = ?" for k in updates)
                conn.execute(
                    f"UPDATE microorganisms SET {set_clause} WHERE id = ?",
                    list(updates.values()) + [microorg_id],
                )
        else:
            norm_name = normalize_name(sci_name)
            cur = conn.execute(
                """
                INSERT INTO microorganisms (
                    canonical_taxonomy_id, taxonomy_authority, scientific_name, normalized_name,
                    common_name, rank, organism_group, domain, kingdom, phylum, class_name,
                    order_name, family, genus, species, subspecies, parent_taxonomy_id,
                    status, quality_state, conflict_notes, description, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    taxid,
                    tax_auth if taxid else None,
                    sci_name,
                    norm_name,
                    clean_str(record.get("common_name")),
                    clean_str(record.get("rank")),
                    org_group,
                    clean_str(record.get("domain")),
                    clean_str(record.get("kingdom")),
                    clean_str(record.get("phylum")),
                    clean_str(record.get("class_name")),
                    clean_str(record.get("order_name")),
                    clean_str(record.get("family")),
                    clean_str(record.get("genus")),
                    clean_str(record.get("species")),
                    clean_str(record.get("subspecies")),
                    clean_str(record.get("parent_taxonomy_id")),
                    "needs_review" if quality_state == "Needs review" else "active",
                    quality_state,
                    None,
                    clean_str(record.get("description")),
                    now,
                    now,
                ),
            )
            microorg_id = int(cur.lastrowid)

        # Store external IDs
        ext_ids = list(record.get("external_ids") or [])
        if taxid:
            id_type = "ncbi_taxid" if tax_auth.lower() in {"ncbi", "ncbi_taxid"} else f"{tax_auth.lower()}_taxid"
            ext_ids.append({"id_type": id_type, "external_id": taxid})
        if clean_str(record.get("ncbi_taxid")):
            ext_ids.append({"id_type": "ncbi_taxid", "external_id": clean_str(record.get("ncbi_taxid"))})
        for ext_ref in ext_ids:
            it = clean_str(ext_ref.get("id_type"))
            ev = clean_str(ext_ref.get("external_id"))
            if it and ev:
                conn.execute(
                    """
                    INSERT OR IGNORE INTO microorganism_external_ids
                    (microorganism_id, source_id, id_type, external_id, created_at)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (microorg_id, source_id, it, ev, now),
                )

        # Store synonyms & previous scientific names
        syn_items = list(record.get("synonyms") or [])
        for prev in record.get("previous_names") or []:
            syn_items.append({"synonym": prev, "synonym_type": "previous_name"})
        if clean_str(record.get("common_name")):
            syn_items.append({"synonym": record.get("common_name"), "synonym_type": "common_name"})
        for syn in syn_items:
            if isinstance(syn, str):
                s_val, s_type = clean_str(syn), "synonym"
            else:
                s_val = clean_str(syn.get("synonym"))
                s_type = clean_str(syn.get("synonym_type")) or "synonym"
            s_norm = normalize_name(s_val)
            if s_val and s_norm and s_norm != normalize_name(sci_name):
                conn.execute(
                    """
                    INSERT OR IGNORE INTO microorganism_synonyms
                    (microorganism_id, synonym, normalized_synonym, synonym_type, source_id, created_at)
                    VALUES (?, ?, ?, ?, ?, ?)
                    """,
                    (microorg_id, s_val, s_norm, s_type, source_id, now),
                )

        # Store strain (NEVER merges two distinct strains!)
        strain_id: Optional[int] = None
        strain_name = clean_str(record.get("strain_name"))
        strain_ident = clean_str(record.get("strain_identifier"))
        if strain_name:
            norm_st = normalize_strain(strain_name) or strain_name.lower()
            s_row = conn.execute(
                """
                SELECT id FROM microorganism_strains
                WHERE microorganism_id = ? AND normalized_strain = ?
                  AND COALESCE(strain_identifier, '') = ?
                """,
                (microorg_id, norm_st, strain_ident or ""),
            ).fetchone()
            if s_row:
                strain_id = int(s_row["id"])
            else:
                s_cur = conn.execute(
                    """
                    INSERT INTO microorganism_strains (
                        microorganism_id, strain_name, normalized_strain, strain_identifier,
                        serovar, culture_collection, type_strain, source_id, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        microorg_id,
                        strain_name,
                        norm_st,
                        strain_ident,
                        clean_str(record.get("serovar")),
                        clean_str(record.get("culture_collection")),
                        1 if record.get("type_strain") else 0,
                        source_id,
                        now,
                    ),
                )
                strain_id = int(s_cur.lastrowid)

        # Store biological characteristics
        char_fields = {
            "morphology": clean_str(record.get("morphology")),
            "gram_stain": clean_str(record.get("gram_stain")),
            "oxygen_tolerance": clean_str(record.get("oxygen_tolerance")),
            "growth_conditions": clean_str(record.get("growth_conditions")),
            "host": clean_str(record.get("host")),
            "isolation_source": clean_str(record.get("isolation_source")),
            "geographic_origin": clean_str(record.get("geographic_origin")),
        }
        extra_attrs = record.get("additional_attributes")
        if any(v is not None for v in char_fields.values()) or extra_attrs:
            conn.execute(
                """
                INSERT INTO microorganism_characteristics (
                    microorganism_id, strain_id, morphology, gram_stain, oxygen_tolerance,
                    growth_conditions, host, isolation_source, geographic_origin,
                    additional_attributes, source_id, quality_state, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(microorganism_id, COALESCE(strain_id, 0), source_id) DO UPDATE SET
                    morphology=COALESCE(excluded.morphology, microorganism_characteristics.morphology),
                    gram_stain=COALESCE(excluded.gram_stain, microorganism_characteristics.gram_stain),
                    oxygen_tolerance=COALESCE(excluded.oxygen_tolerance, microorganism_characteristics.oxygen_tolerance),
                    growth_conditions=COALESCE(excluded.growth_conditions, microorganism_characteristics.growth_conditions),
                    host=COALESCE(excluded.host, microorganism_characteristics.host),
                    isolation_source=COALESCE(excluded.isolation_source, microorganism_characteristics.isolation_source),
                    geographic_origin=COALESCE(excluded.geographic_origin, microorganism_characteristics.geographic_origin),
                    additional_attributes=COALESCE(excluded.additional_attributes, microorganism_characteristics.additional_attributes),
                    updated_at=excluded.updated_at
                """,
                (
                    microorg_id,
                    strain_id,
                    char_fields["morphology"],
                    char_fields["gram_stain"],
                    char_fields["oxygen_tolerance"],
                    char_fields["growth_conditions"],
                    char_fields["host"],
                    char_fields["isolation_source"],
                    char_fields["geographic_origin"],
                    json.dumps(extra_attrs) if extra_attrs else None,
                    source_id,
                    quality_state,
                    now,
                    now,
                ),
            )

        # Store genomes
        for g in record.get("genomes") or []:
            acc = clean_str(g.get("accession"))
            asm = clean_str(g.get("assembly_accession"))
            if not acc and not asm:
                continue
            conn.execute(
                """
                INSERT OR IGNORE INTO microorganism_genomes (
                    microorganism_id, strain_id, accession, assembly_accession,
                    biosample_accession, bioproject_accession, genome_type,
                    sequence_length, gc_content, assembly_level, annotation,
                    host, isolation_source, geographic_origin, collection_date,
                    source_id, quality_state, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    microorg_id,
                    strain_id,
                    acc,
                    asm,
                    clean_str(g.get("biosample_accession")),
                    clean_str(g.get("bioproject_accession")),
                    clean_str(g.get("genome_type")),
                    g.get("sequence_length") if isinstance(g.get("sequence_length"), int) else None,
                    float(g["gc_content"]) if g.get("gc_content") not in (None, "") else None,
                    clean_str(g.get("assembly_level")),
                    clean_str(g.get("annotation")),
                    clean_str(g.get("host")) or char_fields["host"],
                    clean_str(g.get("isolation_source")) or char_fields["isolation_source"],
                    clean_str(g.get("geographic_origin")) or char_fields["geographic_origin"],
                    clean_str(g.get("collection_date")),
                    source_id,
                    quality_state,
                    now,
                ),
            )

        # Store references & provenance
        ref_id: Optional[int] = None
        src_row = conn.execute(
            "SELECT license, citation_requirements FROM data_sources WHERE id = ?",
            (source_id,),
        ).fetchone()
        default_license = src_row["license"] if src_row else None
        refs = list(record.get("references") or [])
        if not refs:
            refs.append(
                {
                    "external_accession": clean_str(record.get("external_record_id")),
                    "publication_url": clean_str(record.get("source_url")),
                    "license": default_license,
                    "provenance": f"Imported from {source_id}",
                }
            )
        for rf in refs:
            ext_acc = clean_str(rf.get("external_accession"))
            doi = clean_str(rf.get("publication_doi"))
            conn.execute(
                """
                INSERT OR IGNORE INTO data_references (
                    microorganism_id, source_id, external_accession, title,
                    publication_doi, publication_url, retrieved_at, license, provenance
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    microorg_id,
                    source_id,
                    ext_acc,
                    clean_str(rf.get("title")),
                    doi,
                    clean_str(rf.get("publication_url")),
                    now,
                    clean_str(rf.get("license")) or default_license,
                    clean_str(rf.get("provenance")) or f"Retrieved via {source_id} connector",
                ),
            )
            r_row = conn.execute(
                """
                SELECT id FROM data_references
                WHERE microorganism_id = ? AND source_id = ?
                  AND COALESCE(external_accession, '') = ?
                  AND COALESCE(publication_doi, '') = ?
                """,
                (microorg_id, source_id, ext_acc or "", doi or ""),
            ).fetchone()
            if r_row and ref_id is None:
                ref_id = int(r_row["id"])
    else:
        strain_id = None
        ref_id = None

    # Store AMR records (can belong to an organism OR be ontology-level like CARD)
    for idx, amr in enumerate(record.get("amr_records") or []):
        ext_rec_id = clean_str(amr.get("external_record_id")) or f"{record.get('external_record_id')}:amr:{idx}"
        conn.execute(
            """
            INSERT OR IGNORE INTO antimicrobial_resistance (
                microorganism_id, strain_id, antibiotic, antibiotic_class,
                resistance_gene, resistance_mechanism, phenotype, interpretation,
                mic_value, mic_unit, measurement_sign, testing_method,
                interpretation_standard, evidence_type, source_id, reference_id,
                external_record_id, quality_state, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                microorg_id,
                strain_id,
                clean_str(amr.get("antibiotic")),
                clean_str(amr.get("antibiotic_class")),
                clean_str(amr.get("resistance_gene")),
                clean_str(amr.get("resistance_mechanism")),
                clean_str(amr.get("phenotype")),
                clean_str(amr.get("interpretation")),
                clean_str(amr.get("mic_value")),
                clean_str(amr.get("mic_unit")),
                clean_str(amr.get("measurement_sign")),
                clean_str(amr.get("testing_method")),
                clean_str(amr.get("interpretation_standard")),
                clean_str(amr.get("evidence_type")) or "reference_ontology",
                source_id,
                ref_id,
                ext_rec_id,
                quality_state,
                now,
            ),
        )

    return microorg_id, is_duplicate, "; ".join(conflict_notes) if conflict_notes else None
