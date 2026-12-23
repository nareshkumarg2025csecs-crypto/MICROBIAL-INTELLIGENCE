"""
CARD Connector — Comprehensive Antibiotic Resistance Database (CC BY 4.0).
Checks official CARD download archive and previews/imports from the local indexed
CARD v4.0.2 catalog (6,463 curated genes) while strictly preserving attribution.
"""

from typing import Any, Dict, Iterable, List, Optional

from backend.connectors.base import BaseConnector, RateLimiter, safe_request
from backend.db import DB_PATH, get_db_connection, utc_now


class CARDConnector(BaseConnector):
    source_id = "card"
    limiter = RateLimiter(0.5)

    def test_connection(self) -> Dict[str, Any]:
        local_count = 0
        try:
            conn = get_db_connection(DB_PATH)
            local_count = conn.execute("SELECT COUNT(*) FROM card_genes").fetchone()[0]
            conn.close()
        except Exception:
            pass
        try:
            resp = safe_request("GET", "https://card.mcmaster.ca/download", limiter=self.limiter, timeout=15)
            if resp.status_code == 200:
                return {
                    "status": "connected",
                    "auth_status": "open_public_access",
                    "message": f"CARD download portal reachable (HTTP 200). Local v4.0.2 catalog: {local_count:,} genes.",
                    "available_records": local_count,
                    "checked_at": utc_now(),
                }
            return {
                "status": "degraded",
                "auth_status": "open_public_access",
                "message": f"CARD returned HTTP {resp.status_code}. Local catalog intact ({local_count:,}).",
                "available_records": local_count,
                "checked_at": utc_now(),
            }
        except Exception as exc:
            return {
                "status": "degraded",
                "auth_status": "open_public_access",
                "message": f"CARD unreachable ({exc}). Local catalog intact ({local_count:,}).",
                "available_records": local_count,
                "checked_at": utc_now(),
            }

    def list_datasets(self) -> List[Dict[str, Any]]:
        return [
            {
                "id": "aro_genes_local",
                "name": "CARD v4.0.2 Curated AMR Genes & Mechanisms (Local Archive)",
                "entity_type": "amr_reference",
                "format": "SQLite / TSV (CC BY 4.0)",
                "description": "6,463 ARO resistance genes, gene families, drug classes, and resistance mechanisms (strictly reference ontology, NOT lab AST).",
                "auth_required": False,
            }
        ]

    def fetch_records(
        self,
        dataset_id: str,
        query: str = "",
        organism_group: Optional[str] = None,
        limit: int = 50,
        checkpoint: Optional[str] = None,
    ) -> Iterable[Dict[str, Any]]:
        conn = get_db_connection(DB_PATH)
        try:
            q = (query or "").strip()
            if q:
                like = f"%{q}%"
                rows = conn.execute(
                    """
                    SELECT * FROM card_genes
                    WHERE resistance_gene LIKE ? OR gene_family LIKE ? OR drug_class LIKE ? OR resistance_mechanism LIKE ? OR aro_accession LIKE ?
                    LIMIT ?
                    """,
                    (like, like, like, like, like, limit),
                ).fetchall()
            else:
                rows = conn.execute("SELECT * FROM card_genes LIMIT ?", (limit,)).fetchall()
        finally:
            conn.close()

        for r in rows:
            d = dict(r)
            aro = d.get("aro_accession") or d.get("record_id")
            yield {
                "external_record_id": f"card:{aro}",
                "scientific_name": None,  # Ontology record — not tied to a single organism
                "resistance_gene": d.get("resistance_gene"),
                "amr_records": [
                    {
                        "external_record_id": f"card:{aro}",
                        "antibiotic_class": d.get("drug_class"),
                        "resistance_gene": d.get("resistance_gene"),
                        "resistance_mechanism": d.get("resistance_mechanism"),
                        "evidence_type": "reference_ontology",
                    }
                ],
                "raw_source": d,
            }
