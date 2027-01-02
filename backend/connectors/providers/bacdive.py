"""
BacDive Connector — DSMZ Bacterial Diversity Metadatabase (CC BY 4.0).
Honest authentication check: requires free DSMZ account credentials in
BACDIVE_USERNAME and BACDIVE_PASSWORD env vars. Never bypasses authentication.
"""

import os
from typing import Any, Dict, Iterable, List, Optional

from backend.connectors.base import BaseConnector, RateLimiter, safe_request
from backend.db import utc_now


class BacDiveConnector(BaseConnector):
    source_id = "bacdive"
    limiter = RateLimiter(0.5)

    def _get_token(self) -> Optional[str]:
        user = os.environ.get("BACDIVE_USERNAME", "").strip()
        pw = os.environ.get("BACDIVE_PASSWORD", "").strip()
        if not user or not pw:
            return None
        resp = safe_request(
            "POST",
            "https://sso.dsmz.de/auth/realms/dsmz/protocol/openid-connect/token",
            data={"grant_type": "password", "client_id": "api.bacdive.public", "username": user, "password": pw},
            limiter=self.limiter,
            timeout=15,
        )
        if resp.status_code == 200:
            return resp.json().get("access_token")
        return None

    def test_connection(self) -> Dict[str, Any]:
        if not self.env_present("BACDIVE_USERNAME", "BACDIVE_PASSWORD"):
            return {
                "status": "auth_required",
                "auth_status": "credentials_missing",
                "message": "Set BACDIVE_USERNAME and BACDIVE_PASSWORD in backend .env (free DSMZ academic registration at https://api.bacdive.dsmz.de/).",
                "available_records": None,
                "checked_at": utc_now(),
            }
        try:
            token = self._get_token()
            if not token:
                return {
                    "status": "auth_required",
                    "auth_status": "invalid_credentials",
                    "message": "BacDive authentication failed. Verify BACDIVE_USERNAME and BACDIVE_PASSWORD.",
                    "available_records": None,
                    "checked_at": utc_now(),
                }
            resp = safe_request(
                "GET",
                "https://api.bacdive.dsmz.de/taxon/Escherichia%20coli",
                headers={"Authorization": f"Bearer {token}"},
                limiter=self.limiter,
                timeout=15,
            )
            if resp.status_code == 200:
                cnt = resp.json().get("count")
                return {
                    "status": "connected",
                    "auth_status": "authenticated",
                    "message": f"BacDive API authenticated & reachable (E. coli strains: {cnt}).",
                    "available_records": cnt,
                    "checked_at": utc_now(),
                }
            return {
                "status": "degraded",
                "auth_status": "authenticated",
                "message": f"BacDive returned HTTP {resp.status_code}.",
                "available_records": None,
                "checked_at": utc_now(),
            }
        except Exception as exc:
            return {
                "status": "unreachable",
                "auth_status": "error",
                "message": f"BacDive error: {exc}",
                "available_records": None,
                "checked_at": utc_now(),
            }

    def list_datasets(self) -> List[Dict[str, Any]]:
        return [
            {
                "id": "strain_profiles",
                "name": "BacDive Strain Characteristics & Physiology",
                "entity_type": "characteristics",
                "format": "REST JSON (Authenticated)",
                "description": "Bacterial & archaeal strain morphology, Gram stain, oxygen tolerance, growth conditions, culture collections, and isolation sources.",
                "auth_required": True,
            }
        ]

    def fetch_records(
        self,
        dataset_id: str,
        query: str = "",
        organism_group: Optional[str] = None,
        limit: int = 15,
        checkpoint: Optional[str] = None,
    ) -> Iterable[Dict[str, Any]]:
        token = self._get_token()
        if not token:
            raise RuntimeError("BacDive credentials not configured (BACDIVE_USERNAME / BACDIVE_PASSWORD).")
        headers = {"Authorization": f"Bearer {token}"}
        q = (query or "Escherichia coli").strip().replace(" ", "%20")
        resp = safe_request("GET", f"https://api.bacdive.dsmz.de/taxon/{q}", headers=headers, limiter=self.limiter, timeout=15)
        if resp.status_code != 200:
            return
        ids = (resp.json().get("results") or [])[: min(limit, 25)]
        for bid in ids:
            d_resp = safe_request("GET", f"https://api.bacdive.dsmz.de/fetch/{bid}", headers=headers, limiter=self.limiter, timeout=15)
            if d_resp.status_code != 200:
                continue
            results = d_resp.json().get("results") or {}
            entry = results.get(str(bid)) or next(iter(results.values()), {})
            nt = entry.get("Name and taxonomic classification") or {}
            morph = entry.get("Morphology") or {}
            cell = morph.get("cell morphology") or {}
            phys = entry.get("Physiology and metabolism") or {}
            ox = phys.get("oxygen tolerance")
            oxygen = ox.get("oxygen tolerance") if isinstance(ox, dict) else (ox[0].get("oxygen tolerance") if isinstance(ox, list) and ox else None)
            isol = entry.get("Isolation, sampling and environmental information") or {}
            iso_info = isol.get("isolation") or {}
            ext_info = entry.get("External links") or {}
            yield {
                "external_record_id": f"bacdive:{bid}",
                "taxonomy_id": str(nt.get("NCBI tax id", {}).get("NCBI tax id") or "") or None if isinstance(nt.get("NCBI tax id"), dict) else None,
                "taxonomy_authority": "ncbi",
                "scientific_name": nt.get("species") or nt.get("full scientific name"),
                "domain": nt.get("domain"),
                "phylum": nt.get("phylum"),
                "class_name": nt.get("class"),
                "order_name": nt.get("order"),
                "family": nt.get("family"),
                "genus": nt.get("genus"),
                "species": nt.get("species"),
                "strain_name": nt.get("strain designation") or str(bid),
                "culture_collection": ext_info.get("culture collection no."),
                "type_strain": nt.get("type strain") == "yes",
                "morphology": cell.get("cell shape") if isinstance(cell, dict) else None,
                "gram_stain": cell.get("gram stain") if isinstance(cell, dict) else None,
                "oxygen_tolerance": oxygen,
                "isolation_source": iso_info.get("sample type") if isinstance(iso_info, dict) else None,
                "geographic_origin": iso_info.get("country") if isinstance(iso_info, dict) else None,
                "external_ids": [{"id_type": "bacdive_id", "external_id": str(bid)}],
                "references": [
                    {
                        "external_accession": f"BacDive:{bid}",
                        "title": f"BacDive Strain {bid}",
                        "publication_url": f"https://bacdive.dsmz.de/strain/{bid}",
                        "license": "CC BY 4.0 (DSMZ BacDive)",
                        "provenance": "BacDive Authenticated REST API",
                    }
                ],
                "raw_source": entry,
            }
