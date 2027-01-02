"""
EMBL-EBI Connector — ENA Portal REST API, BioSamples REST API, and AMR Portal.
Supports open REST metadata queries and local/uploaded Parquet antibiograms.
"""

from typing import Any, Dict, Iterable, List, Optional

from backend.connectors.base import BaseConnector, RateLimiter, safe_request
from backend.db import utc_now


class EMBLEBIConnector(BaseConnector):
    source_id = "embl_ebi"
    limiter = RateLimiter(0.3)

    def test_connection(self) -> Dict[str, Any]:
        try:
            resp = safe_request(
                "GET",
                "https://www.ebi.ac.uk/ena/portal/api/search",
                params={"result": "taxon", "query": 'tax_id="562"', "fields": "tax_id,scientific_name", "format": "json", "limit": 1},
                limiter=self.limiter,
                timeout=15,
            )
            if resp.status_code == 200:
                rows = resp.json()
                sample = rows[0].get("scientific_name") if isinstance(rows, list) and rows else "ok"
                return {
                    "status": "connected",
                    "auth_status": "open_public_access",
                    "message": f"EMBL-EBI ENA Portal API reachable (verified tax_id 562: {sample}).",
                    "available_records": None,
                    "checked_at": utc_now(),
                }
            return {
                "status": "degraded",
                "auth_status": "open_public_access",
                "message": f"ENA Portal returned HTTP {resp.status_code}.",
                "available_records": None,
                "checked_at": utc_now(),
            }
        except Exception as exc:
            return {
                "status": "unreachable",
                "auth_status": "open_public_access",
                "message": f"EMBL-EBI connection error: {exc}",
                "available_records": None,
                "checked_at": utc_now(),
            }

    def list_datasets(self) -> List[Dict[str, Any]]:
        return [
            {
                "id": "ena_taxon",
                "name": "ENA Taxonomy Search",
                "entity_type": "taxonomy",
                "format": "REST JSON",
                "description": "European Nucleotide Archive taxonomic records with lineage, common names, and NCBI-aligned tax IDs.",
                "auth_required": False,
            },
            {
                "id": "ena_assemblies",
                "name": "ENA Genome Assembly Metadata",
                "entity_type": "genomes",
                "format": "REST JSON",
                "description": "Genome assembly accessions, BioSample links, sequence metadata, and isolation sources.",
                "auth_required": False,
            },
            {
                "id": "biosamples",
                "name": "EMBL-EBI BioSamples",
                "entity_type": "characteristics",
                "format": "REST JSON",
                "description": "Sample metadata including host, isolation source, geographic origin, and strain annotations.",
                "auth_required": False,
            },
            {
                "id": "amr_portal_parquet",
                "name": "EMBL-EBI AMR Portal (Parquet / File Import)",
                "entity_type": "amr_phenotypes",
                "format": "Parquet / TSV / CSV",
                "description": "Upload official EMBL-EBI AMR Portal antibiogram Parquet/TSV files for phenotypic & genotypic AMR import.",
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

        if dataset_id == "ena_taxon":
            ena_query = f'tax_id="{q}"' if q.isdigit() else f'scientific_name="{q}*"'
            resp = safe_request(
                "GET",
                "https://www.ebi.ac.uk/ena/portal/api/search",
                params={
                    "result": "taxon",
                    "query": ena_query,
                    "fields": "tax_id,scientific_name,common_name,rank,lineage",
                    "format": "json",
                    "limit": limit,
                },
                limiter=self.limiter,
                timeout=20,
            )
            if resp.status_code != 200:
                return
            for row in resp.json()[:limit]:
                taxid = str(row.get("tax_id") or "")
                lineage = [p.strip() for p in (row.get("lineage") or "").split(";") if p.strip()]
                yield {
                    "external_record_id": f"ena:tax:{taxid}",
                    "taxonomy_id": taxid,
                    "ncbi_taxid": taxid,
                    "taxonomy_authority": "ncbi",
                    "scientific_name": row.get("scientific_name"),
                    "common_name": row.get("common_name") or None,
                    "rank": (row.get("rank") or "").lower() or None,
                    "domain": lineage[0] if lineage else None,
                    "external_ids": [
                        {"id_type": "ena_taxon_id", "external_id": taxid},
                        {"id_type": "ncbi_taxid", "external_id": taxid},
                    ],
                    "source_url": f"https://www.ebi.ac.uk/ena/browser/view/Taxon:{taxid}",
                    "references": [
                        {
                            "external_accession": f"ENA:Taxon:{taxid}",
                            "title": f"ENA Taxonomy — {row.get('scientific_name')}",
                            "publication_url": f"https://www.ebi.ac.uk/ena/browser/view/Taxon:{taxid}",
                            "license": "EMBL-EBI Open Access",
                            "provenance": "EMBL-EBI ENA Portal API",
                        }
                    ],
                    "raw_source": row,
                }
            return

        if dataset_id == "ena_assemblies":
            ena_query = f'tax_eq({q})' if q.isdigit() else f'tax_name("{q}")'
            resp = safe_request(
                "GET",
                "https://www.ebi.ac.uk/ena/portal/api/search",
                params={
                    "result": "assembly",
                    "query": ena_query,
                    "fields": "accession,tax_id,scientific_name,assembly_level,genome_representation,base_count,strain,description,study_accession,sample_accession",
                    "format": "json",
                    "limit": limit,
                },
                limiter=self.limiter,
                timeout=20,
            )
            if resp.status_code != 200:
                return
            for row in resp.json()[:limit]:
                acc = row.get("accession")
                taxid = str(row.get("tax_id") or "")
                yield {
                    "external_record_id": f"ena:asm:{acc}",
                    "taxonomy_id": taxid or None,
                    "ncbi_taxid": taxid or None,
                    "taxonomy_authority": "ncbi",
                    "scientific_name": row.get("scientific_name"),
                    "strain_name": row.get("strain") or None,
                    "external_ids": [{"id_type": "ncbi_taxid", "external_id": taxid}] if taxid else [],
                    "genomes": [
                        {
                            "accession": acc,
                            "assembly_accession": acc,
                            "biosample_accession": row.get("sample_accession") or None,
                            "bioproject_accession": row.get("study_accession") or None,
                            "genome_type": row.get("genome_representation") or None,
                            "sequence_length": int(row["base_count"]) if str(row.get("base_count", "")).isdigit() else None,
                            "assembly_level": row.get("assembly_level") or None,
                            "annotation": row.get("description") or None,
                        }
                    ],
                    "references": [
                        {
                            "external_accession": acc,
                            "title": f"ENA Assembly {acc}",
                            "publication_url": f"https://www.ebi.ac.uk/ena/browser/view/{acc}",
                            "license": "EMBL-EBI Open Access",
                            "provenance": "EMBL-EBI ENA Portal Assembly API",
                        }
                    ],
                    "raw_source": row,
                }
            return

        if dataset_id == "biosamples":
            resp = safe_request(
                "GET",
                "https://www.ebi.ac.uk/biosamples/samples",
                params={"text": q, "size": min(limit, 25)},
                headers={"Accept": "application/hal+json"},
                limiter=self.limiter,
                timeout=20,
            )
            if resp.status_code != 200:
                return
            samples = ((resp.json().get("_embedded") or {}).get("samples")) or []
            for s in samples[:limit]:
                acc = s.get("accession")
                chars = s.get("characteristics") or {}

                def _first(key: str) -> Optional[str]:
                    vals = chars.get(key) or []
                    if vals and isinstance(vals, list):
                        return vals[0].get("text")
                    return None

                taxid = str(s.get("taxId") or "") or None
                sci = _first("organism") or s.get("name")
                yield {
                    "external_record_id": f"ebi:biosample:{acc}",
                    "taxonomy_id": taxid,
                    "ncbi_taxid": taxid,
                    "taxonomy_authority": "ncbi",
                    "scientific_name": sci,
                    "strain_name": _first("strain"),
                    "serovar": _first("serovar"),
                    "host": _first("host"),
                    "isolation_source": _first("isolation source") or _first("isolation_source"),
                    "geographic_origin": _first("geographic location (country and/or sea)") or _first("geo_loc_name"),
                    "external_ids": [{"id_type": "ncbi_taxid", "external_id": taxid}] if taxid else [],
                    "references": [
                        {
                            "external_accession": acc,
                            "title": f"EMBL-EBI BioSample {acc}",
                            "publication_url": f"https://www.ebi.ac.uk/biosamples/samples/{acc}",
                            "license": "EMBL-EBI Open Access",
                            "provenance": "EMBL-EBI BioSamples API",
                        }
                    ],
                    "raw_source": s,
                }
            return

        # amr_portal_parquet is file-upload driven (never invents records)
        return
