"""
AMR Package (amr-for-r.org) Connector.
Supports reference release checks and full TSV/CSV/Parquet file imports for the
`microorganisms` dataset (LPSN, MycoBank, GBIF, SNOMED, synonyms, taxonomy).
"""

from typing import Any, Dict, Iterable, List, Optional

from backend.connectors.base import BaseConnector, RateLimiter, safe_request
from backend.db import utc_now


class AMRPackageConnector(BaseConnector):
    source_id = "amr_package"
    limiter = RateLimiter(0.4)

    def test_connection(self) -> Dict[str, Any]:
        try:
            resp = safe_request("HEAD", "https://amr-for-r.org/reference/microorganisms.html", limiter=self.limiter, timeout=12)
            if resp.status_code == 200:
                return {
                    "status": "connected",
                    "auth_status": "open_public_access",
                    "message": "AMR for R documentation reachable. Supports direct TSV/CSV/Parquet import of microorganisms reference dataset.",
                    "available_records": None,
                    "checked_at": utc_now(),
                }
            return {
                "status": "degraded",
                "auth_status": "open_public_access",
                "message": f"amr-for-r.org returned HTTP {resp.status_code}. File upload import still operational.",
                "available_records": None,
                "checked_at": utc_now(),
            }
        except Exception as exc:
            return {
                "status": "degraded",
                "auth_status": "open_public_access",
                "message": f"Remote check failed ({exc}); local TSV/CSV/Parquet upload import remains ready.",
                "available_records": None,
                "checked_at": utc_now(),
            }

    def list_datasets(self) -> List[Dict[str, Any]]:
        return [
            {
                "id": "microorganisms_file",
                "name": "AMR for R Microorganisms Dataset (TSV / CSV / Parquet Upload)",
                "entity_type": "taxonomy",
                "format": "TSV / CSV / Parquet",
                "description": "Import exported microorganisms table from amr-for-r.org with fullname, mo code, LPSN, MycoBank, GBIF, and SNOMED mappings.",
                "auth_required": False,
            },
            {
                "id": "github_microorganisms_sample",
                "name": "AMR for R Microorganisms (Official Release Metadata Check)",
                "entity_type": "taxonomy",
                "format": "HTTPS CSV/TSV",
                "description": "Checks official msberends/AMR release metadata; use file upload for full Parquet/TSV import.",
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
        if dataset_id == "github_microorganisms_sample":
            # Fetch official AMR package CRAN/GitHub release metadata as provenance note (no fake rows)
            resp = safe_request("GET", "https://api.github.com/repos/msberends/AMR/releases/latest", limiter=self.limiter, timeout=12)
            if resp.status_code != 200:
                return
            rel = resp.json()
            # Keep empty unless user uploads TSV/CSV/Parquet dataset
            _ = rel
        return

    def map_uploaded_row(self, row: Dict[str, Any], dataset_name: str, idx: int) -> Dict[str, Any]:
        low = {str(k).lower().strip(): v for k, v in row.items()}
        mo = low.get("mo") or low.get("code")
        fullname = low.get("fullname") or low.get("scientific_name") or low.get("name")
        ext_ids = []
        if mo:
            ext_ids.append({"id_type": "amr_mo_id", "external_id": str(mo)})
        if low.get("lpsn"):
            ext_ids.append({"id_type": "lpsn_id", "external_id": str(low["lpsn"])})
        if low.get("mycobank"):
            ext_ids.append({"id_type": "mycobank_id", "external_id": str(low["mycobank"])})
        if low.get("gbif"):
            ext_ids.append({"id_type": "gbif_key", "external_id": str(low["gbif"])})
        if low.get("snomed"):
            ext_ids.append({"id_type": "snomed", "external_id": str(low["snomed"])})
        if low.get("ncbi") or low.get("ncbi_taxid"):
            ext_ids.append({"id_type": "ncbi_taxid", "external_id": str(low.get("ncbi") or low.get("ncbi_taxid"))})

        syns = []
        for syn_key in ("synonyms", "synonym"):
            raw_syn = low.get(syn_key)
            if raw_syn and str(raw_syn).strip():
                for part in str(raw_syn).split(";"):
                    if part.strip():
                        syns.append({"synonym": part.strip(), "synonym_type": "synonym"})
        if mo:
            syns.append({"synonym": str(mo), "synonym_type": "code"})

        return {
            "external_record_id": f"amr_pkg:{mo or idx}",
            "taxonomy_id": str(low.get("gbif") or low.get("lpsn") or mo or "") or None,
            "taxonomy_authority": "gbif" if low.get("gbif") else ("lpsn" if low.get("lpsn") else "amr_package"),
            "ncbi_taxid": str(low.get("ncbi") or low.get("ncbi_taxid") or "") or None,
            "scientific_name": fullname,
            "rank": low.get("rank"),
            "domain": low.get("domain") or low.get("superkingdom"),
            "kingdom": low.get("kingdom"),
            "phylum": low.get("phylum"),
            "class_name": low.get("class") or low.get("class_name"),
            "order_name": low.get("order") or low.get("order_name"),
            "family": low.get("family"),
            "genus": low.get("genus"),
            "species": low.get("species"),
            "subspecies": low.get("subspecies"),
            "oxygen_tolerance": low.get("oxygen_tolerance"),
            "gram_stain": low.get("gram_stain"),
            "external_ids": ext_ids,
            "synonyms": syns,
            "references": [
                {
                    "external_accession": f"AMR:{mo or idx}",
                    "title": f"AMR for R microorganisms — {fullname}",
                    "publication_url": "https://amr-for-r.org/reference/microorganisms.html",
                    "license": "GPL-2 (Berends et al., AMR for R)",
                    "provenance": f"Uploaded file: {dataset_name}",
                }
            ],
            "raw_source": row,
        }
