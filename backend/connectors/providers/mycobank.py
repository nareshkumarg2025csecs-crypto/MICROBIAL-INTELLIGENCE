"""
MycoBank Connector — Fungal & Yeast Nomenclature Database.
No unrestricted public bulk REST API; respects MycoBank licensing & redistribution terms.
Supports manual/licensed CSV, TSV, JSON, or Excel export imports.
"""

from typing import Any, Dict, Iterable, List, Optional

from backend.connectors.base import BaseConnector, RateLimiter, safe_request
from backend.db import utc_now


class MycoBankConnector(BaseConnector):
    source_id = "mycobank"
    limiter = RateLimiter(0.5)

    def test_connection(self) -> Dict[str, Any]:
        try:
            resp = safe_request("HEAD", "https://www.mycobank.org/", limiter=self.limiter, timeout=12)
            note = (
                f"MycoBank portal online (HTTP {resp.status_code}). No unrestricted bulk API; "
                "redistribution restricted. Upload licensed export CSV/XLSX or map MycoBank IDs via AMR package."
            )
            return {
                "status": "restricted" if resp.status_code < 500 else "degraded",
                "auth_status": "manual_export_required",
                "message": note,
                "available_records": None,
                "checked_at": utc_now(),
            }
        except Exception as exc:
            return {
                "status": "restricted",
                "auth_status": "manual_export_required",
                "message": f"MycoBank requires licensed manual export ({exc}). File import ready.",
                "available_records": None,
                "checked_at": utc_now(),
            }

    def list_datasets(self) -> List[Dict[str, Any]]:
        return [
            {
                "id": "mycobank_export_upload",
                "name": "MycoBank Licensed Export (CSV / TSV / XLSX Upload)",
                "entity_type": "fungal_taxonomy",
                "format": "CSV / TSV / XLSX",
                "description": "Import authorised MycoBank fungal & yeast nomenclature exports (redistribution disabled automatically).",
                "auth_required": True,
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
        return

    def map_uploaded_row(self, row: Dict[str, Any], dataset_name: str, idx: int) -> Dict[str, Any]:
        low = {str(k).lower().strip(): v for k, v in row.items()}
        mb_id = low.get("mycobank") or low.get("mycobank_id") or low.get("id") or f"row:{idx}"
        sci = low.get("taxon name") or low.get("scientific_name") or low.get("name")
        return {
            "external_record_id": f"mycobank:{mb_id}",
            "taxonomy_id": str(mb_id),
            "taxonomy_authority": "mycobank",
            "scientific_name": sci,
            "organism_group": "Fungus",
            "kingdom": "Fungi",
            "rank": low.get("rank"),
            "phylum": low.get("phylum"),
            "class_name": low.get("class"),
            "order_name": low.get("order"),
            "family": low.get("family"),
            "genus": low.get("genus"),
            "species": low.get("species"),
            "external_ids": [{"id_type": "mycobank_id", "external_id": str(mb_id)}],
            "references": [
                {
                    "external_accession": f"MB:{mb_id}",
                    "title": f"MycoBank — {sci}",
                    "publication_url": "https://www.mycobank.org/",
                    "license": "MycoBank Terms (redistribution restricted)",
                    "provenance": f"Authorised upload: {dataset_name}",
                }
            ],
            "raw_source": row,
        }
