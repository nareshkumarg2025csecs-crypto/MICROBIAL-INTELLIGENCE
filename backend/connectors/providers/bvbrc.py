"""
BV-BRC Connector — Bacterial and Viral Bioinformatics Resource Center.
Supports live REST API queries (bacteria, viruses, archaea genomes, taxonomy, AMR)
and imports from the locally cached ast_records table (12,236 cleaned lab records).
"""

from typing import Any, Dict, Iterable, List, Optional

from backend.connectors.base import BaseConnector, RateLimiter, safe_request
from backend.db import DB_PATH, get_db_connection, utc_now


class BVBRCConnector(BaseConnector):
    source_id = "bvbrc"
    limiter = RateLimiter(0.35)

    def test_connection(self) -> Dict[str, Any]:
        local_count = 0
        try:
            conn = get_db_connection(DB_PATH)
            local_count = conn.execute("SELECT COUNT(*) FROM ast_records").fetchone()[0]
            conn.close()
        except Exception:
            pass
        try:
            resp = safe_request(
                "GET",
                "https://www.bv-brc.org/api/genome_amr/?limit(1)&http_accept=application/json",
                limiter=self.limiter,
                timeout=15,
            )
            if resp.status_code == 200:
                cr = resp.headers.get("Content-Range", "")
                total = int(cr.split("/")[-1]) if "/" in cr and cr.split("/")[-1].isdigit() else None
                return {
                    "status": "connected",
                    "auth_status": "open_public_access",
                    "message": f"BV-BRC REST API reachable. Local AST cache: {local_count:,} records.",
                    "available_records": total,
                    "checked_at": utc_now(),
                }
            return {
                "status": "degraded",
                "auth_status": "open_public_access",
                "message": f"BV-BRC returned HTTP {resp.status_code}. Local cache intact ({local_count:,}).",
                "available_records": local_count,
                "checked_at": utc_now(),
            }
        except Exception as exc:
            return {
                "status": "degraded",
                "auth_status": "open_public_access",
                "message": f"BV-BRC unreachable ({exc}). Local cache intact ({local_count:,}).",
                "available_records": local_count,
                "checked_at": utc_now(),
            }

    def list_datasets(self) -> List[Dict[str, Any]]:
        return [
            {
                "id": "taxonomy",
                "name": "BV-BRC Taxonomy (Bacteria, Viruses, Archaea)",
                "entity_type": "taxonomy",
                "format": "REST JSON",
                "description": "Live BV-BRC taxonomic classifications and lineage metadata.",
                "auth_required": False,
            },
            {
                "id": "genomes",
                "name": "BV-BRC Genome Metadata",
                "entity_type": "genomes",
                "format": "REST JSON",
                "description": "Bacterial, viral, and archaeal genome metadata (strain, host, isolation source, country, length, GC%).",
                "auth_required": False,
            },
            {
                "id": "genome_amr",
                "name": "BV-BRC Laboratory AMR Phenotypes",
                "entity_type": "amr_phenotypes",
                "format": "REST JSON",
                "description": "Live laboratory-method AST phenotypes with MIC values, methods, and interpretation standards.",
                "auth_required": False,
            },
        ]

    def fetch_records(
        self,
        dataset_id: str,
        query: str = "",
        organism_group: Optional[str] = None,
        limit: int = 25,
        checkpoint: Optional[str] = None,
    ) -> Iterable[Dict[str, Any]]:
        limit = max(1, min(int(limit or 25), 100))
        q = (query or "Escherichia coli").strip()

        if dataset_id == "taxonomy":
            url = f"https://www.bv-brc.org/api/taxonomy/?keyword({q})&limit({limit})&http_accept=application/json"
            resp = safe_request("GET", url, limiter=self.limiter, timeout=20)
            if resp.status_code != 200:
                return
            for row in resp.json()[:limit]:
                tid = str(row.get("taxon_id") or "")
                lineage = row.get("lineage_names") or []
                yield {
                    "external_record_id": f"bvbrc:tax:{tid}",
                    "taxonomy_id": tid or None,
                    "ncbi_taxid": tid or None,
                    "taxonomy_authority": "ncbi",
                    "scientific_name": row.get("taxon_name"),
                    "rank": (row.get("taxon_rank") or "").lower() or None,
                    "domain": lineage[1] if len(lineage) > 1 else (lineage[0] if lineage else None),
                    "external_ids": [
                        {"id_type": "bvbrc_taxon_id", "external_id": tid},
                        {"id_type": "ncbi_taxid", "external_id": tid},
                    ] if tid else [],
                    "source_url": f"https://www.bv-brc.org/view/Taxonomy/{tid}",
                    "references": [
                        {
                            "external_accession": f"BV-BRC:Taxon:{tid}",
                            "title": f"BV-BRC Taxonomy — {row.get('taxon_name')}",
                            "publication_url": f"https://www.bv-brc.org/view/Taxonomy/{tid}",
                            "license": "Open access (BV-BRC citation required)",
                            "provenance": "BV-BRC Taxonomy API",
                        }
                    ],
                    "raw_source": row,
                }
            return

        if dataset_id == "genomes":
            url = f"https://www.bv-brc.org/api/genome/?keyword({q})&limit({limit})&http_accept=application/json"
            resp = safe_request("GET", url, limiter=self.limiter, timeout=20)
            if resp.status_code != 200:
                return
            for row in resp.json()[:limit]:
                gid = str(row.get("genome_id") or "")
                tid = str(row.get("taxon_id") or "")
                yield {
                    "external_record_id": f"bvbrc:genome:{gid}",
                    "taxonomy_id": tid or None,
                    "ncbi_taxid": tid or None,
                    "taxonomy_authority": "ncbi",
                    "scientific_name": row.get("species") or row.get("genome_name"),
                    "strain_name": row.get("strain") or row.get("genome_name"),
                    "serovar": row.get("serovar"),
                    "domain": row.get("superkingdom"),
                    "kingdom": row.get("kingdom"),
                    "phylum": row.get("phylum"),
                    "class_name": row.get("class"),
                    "order_name": row.get("order"),
                    "family": row.get("family"),
                    "genus": row.get("genus"),
                    "species": row.get("species"),
                    "host": row.get("host_name"),
                    "isolation_source": row.get("isolation_source"),
                    "geographic_origin": row.get("isolation_country"),
                    "external_ids": [{"id_type": "bvbrc_taxon_id", "external_id": tid}] if tid else [],
                    "genomes": [
                        {
                            "accession": row.get("genbank_accessions") or gid,
                            "assembly_accession": row.get("assembly_accession") or gid,
                            "biosample_accession": row.get("biosample_accession"),
                            "bioproject_accession": row.get("bioproject_accession"),
                            "genome_type": row.get("genome_status"),
                            "sequence_length": int(row["genome_length"]) if str(row.get("genome_length", "")).isdigit() else None,
                            "gc_content": row.get("gc_content"),
                            "host": row.get("host_name"),
                            "isolation_source": row.get("isolation_source"),
                            "geographic_origin": row.get("isolation_country"),
                            "collection_date": row.get("collection_date"),
                        }
                    ],
                    "references": [
                        {
                            "external_accession": gid,
                            "title": f"BV-BRC Genome {gid}",
                            "publication_url": f"https://www.bv-brc.org/view/Genome/{gid}",
                            "license": "Open access (BV-BRC citation required)",
                            "provenance": "BV-BRC Genome API",
                        }
                    ],
                    "raw_source": row,
                }
            return

        if dataset_id == "genome_amr":
            url = (
                f"https://www.bv-brc.org/api/genome_amr/?keyword({q})"
                f"&eq(evidence,Laboratory%20Method)&limit({limit})&http_accept=application/json"
            )
            resp = safe_request("GET", url, limiter=self.limiter, timeout=25)
            if resp.status_code != 200:
                return
            for row in resp.json()[:limit]:
                rid = str(row.get("id") or "")
                tid = str(row.get("taxon_id") or "")
                yield {
                    "external_record_id": f"bvbrc:amr:{rid}",
                    "taxonomy_id": tid or None,
                    "ncbi_taxid": tid or None,
                    "taxonomy_authority": "ncbi",
                    "scientific_name": row.get("genome_name") or q,
                    "domain": "Bacteria",
                    "amr_records": [
                        {
                            "external_record_id": f"bvbrc:amr:{rid}",
                            "antibiotic": row.get("antibiotic"),
                            "phenotype": row.get("resistant_phenotype"),
                            "interpretation": row.get("resistant_phenotype"),
                            "mic_value": str(row.get("measurement_value") or "") or None,
                            "mic_unit": row.get("measurement_unit"),
                            "measurement_sign": row.get("measurement_sign"),
                            "testing_method": row.get("laboratory_typing_method"),
                            "interpretation_standard": row.get("testing_standard"),
                            "evidence_type": "phenotypic",
                        }
                    ],
                    "references": [
                        {
                            "external_accession": rid,
                            "title": f"BV-BRC Lab AMR {rid}",
                            "publication_url": f"https://www.bv-brc.org/view/Genome/{row.get('genome_id', '')}",
                            "license": "Open access (BV-BRC citation required)",
                            "provenance": "BV-BRC Genome AMR API (Laboratory Method)",
                        }
                    ],
                    "raw_source": row,
                }
