"""
UniProt Taxonomy Connector — Open REST JSON API (CC BY 4.0).
Provides NCBI-aligned taxonomy IDs, scientific names, common names, synonyms,
mnemonic codes, and full lineage across all domains of life.
"""

from typing import Any, Dict, Iterable, List, Optional

from backend.connectors.base import BaseConnector, RateLimiter, safe_request
from backend.db import utc_now


class UniProtConnector(BaseConnector):
    source_id = "uniprot"
    limiter = RateLimiter(0.25)

    def test_connection(self) -> Dict[str, Any]:
        try:
            resp = safe_request(
                "GET",
                "https://rest.uniprot.org/taxonomy/562",
                headers={"Accept": "application/json"},
                limiter=self.limiter,
                timeout=12,
            )
            if resp.status_code == 200:
                d = resp.json()
                return {
                    "status": "connected",
                    "auth_status": "open_public_access",
                    "message": f"UniProt Taxonomy API reachable (verified 562: {d.get('scientificName')}).",
                    "available_records": None,
                    "checked_at": utc_now(),
                }
            return {
                "status": "degraded",
                "auth_status": "open_public_access",
                "message": f"UniProt returned HTTP {resp.status_code}.",
                "available_records": None,
                "checked_at": utc_now(),
            }
        except Exception as exc:
            return {
                "status": "unreachable",
                "auth_status": "open_public_access",
                "message": f"UniProt connection error: {exc}",
                "available_records": None,
                "checked_at": utc_now(),
            }

    def list_datasets(self) -> List[Dict[str, Any]]:
        return [
            {
                "id": "taxonomy",
                "name": "UniProt Taxonomy & Lineage",
                "entity_type": "taxonomy",
                "format": "REST JSON",
                "description": "Taxonomy IDs, scientific & common names, synonyms, mnemonic codes, and full lineages across Bacteria, Viruses, Fungi, Archaea, and Parasites.",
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
        q = (query or "Candida auris").strip()
        resp = safe_request(
            "GET",
            "https://rest.uniprot.org/taxonomy/search",
            params={"query": q, "size": limit, "format": "json"},
            limiter=self.limiter,
            timeout=15,
        )
        if resp.status_code != 200:
            return
        for row in (resp.json().get("results") or [])[:limit]:
            taxid = str(row.get("taxonId") or "")
            if not taxid:
                continue
            rank_map: Dict[str, str] = {}
            for lin in row.get("lineage") or []:
                rk = (lin.get("rank") or "").lower()
                if rk in {"superkingdom", "domain"}:
                    rank_map["domain"] = lin.get("scientificName")
                elif rk == "kingdom":
                    rank_map["kingdom"] = lin.get("scientificName")
                elif rk == "phylum":
                    rank_map["phylum"] = lin.get("scientificName")
                elif rk == "class":
                    rank_map["class_name"] = lin.get("scientificName")
                elif rk == "order":
                    rank_map["order_name"] = lin.get("scientificName")
                elif rk == "family":
                    rank_map["family"] = lin.get("scientificName")
                elif rk == "genus":
                    rank_map["genus"] = lin.get("scientificName")

            synonyms = []
            for s in row.get("otherNames") or []:
                if isinstance(s, str):
                    synonyms.append({"synonym": s, "synonym_type": "synonym"})
            if row.get("mnemonic"):
                synonyms.append({"synonym": row["mnemonic"], "synonym_type": "code"})

            yield {
                "external_record_id": f"uniprot:tax:{taxid}",
                "taxonomy_id": taxid,
                "ncbi_taxid": taxid,
                "taxonomy_authority": "ncbi",
                "scientific_name": row.get("scientificName"),
                "common_name": row.get("commonName"),
                "rank": (row.get("rank") or "").lower() or None,
                "domain": rank_map.get("domain"),
                "kingdom": rank_map.get("kingdom"),
                "phylum": rank_map.get("phylum"),
                "class_name": rank_map.get("class_name"),
                "order_name": rank_map.get("order_name"),
                "family": rank_map.get("family"),
                "genus": rank_map.get("genus"),
                "species": row.get("scientificName") if (row.get("rank") or "").lower() == "species" else None,
                "synonyms": synonyms,
                "external_ids": [
                    {"id_type": "uniprot_taxid", "external_id": taxid},
                    {"id_type": "ncbi_taxid", "external_id": taxid},
                ],
                "source_url": f"https://www.uniprot.org/taxonomy/{taxid}",
                "references": [
                    {
                        "external_accession": f"UniProt:txid{taxid}",
                        "title": f"UniProt Taxonomy — {row.get('scientificName')}",
                        "publication_url": f"https://www.uniprot.org/taxonomy/{taxid}",
                        "license": "CC BY 4.0 (UniProt)",
                        "provenance": "UniProt Taxonomy REST API",
                    }
                ],
                "raw_source": row,
            }
