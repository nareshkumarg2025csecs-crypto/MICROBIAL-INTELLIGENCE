"""
ICTV Connector — International Committee on Taxonomy of Viruses.
Verifies ICTV portal availability and supports Master Species List (MSL) XLSX/CSV import.
"""

from typing import Any, Dict, Iterable, List, Optional

from backend.connectors.base import BaseConnector, RateLimiter, safe_request
from backend.db import utc_now


class ICTVConnector(BaseConnector):
    source_id = "ictv"
    limiter = RateLimiter(0.4)

    def test_connection(self) -> Dict[str, Any]:
        try:
            resp = safe_request("HEAD", "https://ictv.global/msl", limiter=self.limiter, timeout=12)
            if resp.status_code == 200:
                return {
                    "status": "connected",
                    "auth_status": "open_public_access",
                    "message": "ICTV Master Species List portal reachable. Upload official ICTV MSL XLSX/CSV for bulk viral taxonomy import.",
                    "available_records": None,
                    "checked_at": utc_now(),
                }
            return {
                "status": "degraded",
                "auth_status": "open_public_access",
                "message": f"ICTV returned HTTP {resp.status_code}. File import still available.",
                "available_records": None,
                "checked_at": utc_now(),
            }
        except Exception as exc:
            return {
                "status": "degraded",
                "auth_status": "open_public_access",
                "message": f"ICTV unreachable ({exc}). File import remains available.",
                "available_records": None,
                "checked_at": utc_now(),
            }

    def list_datasets(self) -> List[Dict[str, Any]]:
        return [
            {
                "id": "msl_upload",
                "name": "ICTV Master Species List (XLSX / CSV Upload)",
                "entity_type": "viral_taxonomy",
                "format": "XLSX / CSV",
                "description": "Import official ICTV Master Species List (Realm, Kingdom, Phylum, Class, Order, Family, Genus, Species).",
                "auth_required": False,
            }
        ]

    def fetch_records(
        self,
        dataset_id: str,
        query: str = "",
        organism_group: Optional[str] = None,
        limit: int = 25,
        checkpoint: Optional[str] = None,
    ) -> Iterable[Dict[str, Any]]:
        # ICTV MSL is distributed as an official downloadable XLSX; use upload endpoint
        return

    def map_uploaded_row(self, row: Dict[str, Any], dataset_name: str, idx: int) -> Dict[str, Any]:
        low = {str(k).lower().strip(): v for k, v in row.items()}
        sp = low.get("species") or low.get("scientific_name") or low.get("name")
        msl_id = low.get("msl") or low.get("ictv_id") or low.get("id") or f"row:{idx}"
        return {
            "external_record_id": f"ictv:{msl_id}",
            "taxonomy_id": str(low.get("ictv_id") or "") or None,
            "taxonomy_authority": "ictv",
            "scientific_name": sp,
            "organism_group": "Virus",
            "rank": "species" if sp else None,
            "domain": low.get("realm") or "Viruses",
            "kingdom": low.get("kingdom") or "Viruses",
            "phylum": low.get("phylum"),
            "class_name": low.get("class"),
            "order_name": low.get("order"),
            "family": low.get("family"),
            "genus": low.get("genus"),
            "species": sp,
            "external_ids": [{"id_type": "ictv_id", "external_id": str(msl_id)}],
            "references": [
                {
                    "external_accession": f"ICTV:{msl_id}",
                    "title": f"ICTV MSL — {sp}",
                    "publication_url": "https://ictv.global/msl",
                    "license": "CC BY 4.0 (ICTV)",
                    "provenance": f"Uploaded ICTV file: {dataset_name}",
                }
            ],
            "raw_source": row,
        }
