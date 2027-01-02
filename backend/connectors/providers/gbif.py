"""
GBIF Connector — Global Biodiversity Information Facility (Open REST v1 API).
Provides backbone taxonomy across Bacteria, Viruses, Fungi, Yeasts, Archaea, Parasites, Protozoa.
"""

from typing import Any, Dict, Iterable, List, Optional

from backend.connectors.base import BaseConnector, RateLimiter, safe_request
from backend.db import utc_now


class GBIFConnector(BaseConnector):
    source_id = "gbif"
    limiter = RateLimiter(0.25)

    def test_connection(self) -> Dict[str, Any]:
        try:
            resp = safe_request(
                "GET",
                "https://api.gbif.org/v1/species/match",
                params={"name": "Escherichia coli"},
                limiter=self.limiter,
                timeout=12,
            )
            if resp.status_code == 200:
                d = resp.json()
                return {
                    "status": "connected",
                    "auth_status": "open_public_access",
                    "message": f"GBIF Species API reachable (verified key {d.get('usageKey')}: {d.get('canonicalName')}).",
                    "available_records": None,
                    "checked_at": utc_now(),
                }
            return {
                "status": "degraded",
                "auth_status": "open_public_access",
                "message": f"GBIF returned HTTP {resp.status_code}.",
                "available_records": None,
                "checked_at": utc_now(),
            }
        except Exception as exc:
            return {
                "status": "unreachable",
                "auth_status": "open_public_access",
                "message": f"GBIF connection error: {exc}",
                "available_records": None,
                "checked_at": utc_now(),
            }

    def list_datasets(self) -> List[Dict[str, Any]]:
        return [
            {
                "id": "species_backbone",
                "name": "GBIF Backbone Taxonomy",
                "entity_type": "taxonomy",
                "format": "REST JSON",
                "description": "Global taxonomic backbone identifiers (GBIF usage keys), ranks, hierarchy, and synonyms across all biological kingdoms.",
                "auth_required": False,
            }
        ]

    def fetch_records(
        self,
        dataset_id: str,
        query: str = "",
        organism_group: Optional[str] = None,
        limit: int = 20,
        checkpoint: Optional[str] = None,
    ) -> Iterable[Dict[str, Any]]:
        limit = max(1, min(int(limit or 20), 100))
        q = (query or "").strip()
        if not q:
            group_defaults = {
                "Bacteria": "Escherichia coli",
                "Virus": "Influenza A virus",
                "Fungus": "Aspergillus fumigatus",
                "Yeast": "Candida albicans",
                "Archaea": "Methanobrevibacter",
                "Parasite": "Plasmodium falciparum",
                "Protozoa": "Entamoeba histolytica",
            }
            q = group_defaults.get(organism_group or "", "Candida")

        resp = safe_request(
            "GET",
            "https://api.gbif.org/v1/species/search",
            params={"q": q, "limit": limit, "status": "ACCEPTED"},
            limiter=self.limiter,
            timeout=15,
        )
        if resp.status_code != 200:
            return
        for row in (resp.json().get("results") or [])[:limit]:
            key = str(row.get("key") or row.get("nubKey") or "")
            if not key:
                continue
            kingdom = row.get("kingdom")
            yield {
                "external_record_id": f"gbif:{key}",
                "taxonomy_id": key,
                "taxonomy_authority": "gbif",
                "scientific_name": row.get("canonicalName") or row.get("scientificName"),
                "common_name": row.get("vernacularName"),
                "rank": (row.get("rank") or "").lower() or None,
                "kingdom": kingdom,
                "domain": kingdom if kingdom in {"Bacteria", "Archaea", "Viruses"} else None,
                "phylum": row.get("phylum"),
                "class_name": row.get("class"),
                "order_name": row.get("order"),
                "family": row.get("family"),
                "genus": row.get("genus"),
                "species": row.get("species"),
                "parent_taxonomy_id": str(row.get("parentKey")) if row.get("parentKey") else None,
                "external_ids": [{"id_type": "gbif_key", "external_id": key}],
                "source_url": f"https://www.gbif.org/species/{key}",
                "references": [
                    {
                        "external_accession": f"GBIF:{key}",
                        "title": f"GBIF Backbone — {row.get('canonicalName') or row.get('scientificName')}",
                        "publication_url": f"https://www.gbif.org/species/{key}",
                        "license": "CC BY 4.0 / CC0 (GBIF)",
                        "provenance": "GBIF v1 Species Search API",
                    }
                ],
                "raw_source": row,
            }
