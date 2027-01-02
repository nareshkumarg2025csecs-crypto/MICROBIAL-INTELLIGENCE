"""
LPSN Connector — List of Prokaryotic Names with Standing in Nomenclature (DSMZ).
Honest auth check: api.lpsn.dsmz.de requires free DSMZ credentials (LPSN_USERNAME/LPSN_PASSWORD).
"""

import os
from typing import Any, Dict, Iterable, List, Optional

from backend.connectors.base import BaseConnector, RateLimiter, safe_request
from backend.db import utc_now


class LPSNConnector(BaseConnector):
    source_id = "lpsn"
    limiter = RateLimiter(0.5)

    def test_connection(self) -> Dict[str, Any]:
        if not self.env_present("LPSN_USERNAME", "LPSN_PASSWORD"):
            return {
                "status": "auth_required",
                "auth_status": "credentials_missing",
                "message": "Set LPSN_USERNAME and LPSN_PASSWORD in backend .env (free DSMZ account at https://api.lpsn.dsmz.de/). LPSN IDs can also be imported via AMR package files.",
                "available_records": None,
                "checked_at": utc_now(),
            }
        try:
            resp = safe_request("HEAD", "https://api.lpsn.dsmz.de/", limiter=self.limiter, timeout=12)
            return {
                "status": "configured" if resp.status_code < 500 else "degraded",
                "auth_status": "credentials_configured",
                "message": f"LPSN API endpoint responded HTTP {resp.status_code}. Credentials detected.",
                "available_records": None,
                "checked_at": utc_now(),
            }
        except Exception as exc:
            return {
                "status": "unreachable",
                "auth_status": "credentials_configured",
                "message": f"LPSN error: {exc}",
                "available_records": None,
                "checked_at": utc_now(),
            }

    def list_datasets(self) -> List[Dict[str, Any]]:
        return [
            {
                "id": "nomenclature",
                "name": "LPSN Prokaryotic Nomenclature & Type Strains",
                "entity_type": "taxonomy",
                "format": "REST JSON (Authenticated) / CSV Upload",
                "description": "Validly published prokaryotic names, LPSN record IDs, synonyms, and type strain references.",
                "auth_required": True,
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
        if not self.env_present("LPSN_USERNAME", "LPSN_PASSWORD"):
            raise RuntimeError("LPSN credentials not configured (LPSN_USERNAME / LPSN_PASSWORD).")
        user = os.environ["LPSN_USERNAME"].strip()
        pw = os.environ["LPSN_PASSWORD"].strip()
        tok_resp = safe_request(
            "POST",
            "https://sso.dsmz.de/auth/realms/dsmz/protocol/openid-connect/token",
            data={"grant_type": "password", "client_id": "api.lpsn.public", "username": user, "password": pw},
            limiter=self.limiter,
            timeout=15,
        )
        if tok_resp.status_code != 200:
            raise RuntimeError(f"LPSN authentication failed (HTTP {tok_resp.status_code}).")
        token = tok_resp.json().get("access_token")
        resp = safe_request(
            "GET",
            "https://api.lpsn.dsmz.de/fetch/" + (query or "Escherichia%20coli"),
            headers={"Authorization": f"Bearer {token}"},
            limiter=self.limiter,
            timeout=15,
        )
        if resp.status_code != 200:
            return
        results = resp.json().get("results") or {}
        for lid, entry in list(results.items())[:limit]:
            yield {
                "external_record_id": f"lpsn:{lid}",
                "taxonomy_id": str(lid),
                "taxonomy_authority": "lpsn",
                "scientific_name": entry.get("full_name"),
                "rank": entry.get("category"),
                "domain": "Bacteria",
                "external_ids": [{"id_type": "lpsn_id", "external_id": str(lid)}],
                "references": [
                    {
                        "external_accession": f"LPSN:{lid}",
                        "title": f"LPSN — {entry.get('full_name')}",
                        "publication_url": entry.get("lpsn_address") or f"https://lpsn.dsmz.de/",
                        "license": "CC BY 4.0 (LPSN / DSMZ)",
                        "provenance": "LPSN Authenticated API",
                    }
                ],
                "raw_source": entry,
            }
