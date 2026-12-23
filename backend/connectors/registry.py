"""
Registry of all independent scientific data source connectors.
"""

from typing import Dict, List, Optional

from backend.connectors.base import BaseConnector
from backend.connectors.providers.amr_package import AMRPackageConnector
from backend.connectors.providers.bacdive import BacDiveConnector
from backend.connectors.providers.bvbrc import BVBRCConnector
from backend.connectors.providers.card import CARDConnector
from backend.connectors.providers.embl_ebi import EMBLEBIConnector
from backend.connectors.providers.gbif import GBIFConnector
from backend.connectors.providers.ictv import ICTVConnector
from backend.connectors.providers.lpsn import LPSNConnector
from backend.connectors.providers.mycobank import MycoBankConnector
from backend.connectors.providers.ncbi import NCBIConnector
from backend.connectors.providers.uniprot import UniProtConnector

_CONNECTORS: Dict[str, BaseConnector] = {
    "ncbi": NCBIConnector(),
    "embl_ebi": EMBLEBIConnector(),
    "card": CARDConnector(),
    "bvbrc": BVBRCConnector(),
    "bacdive": BacDiveConnector(),
    "amr_package": AMRPackageConnector(),
    "lpsn": LPSNConnector(),
    "gbif": GBIFConnector(),
    "ictv": ICTVConnector(),
    "mycobank": MycoBankConnector(),
    "uniprot": UniProtConnector(),
}


def get_connector(source_id: str) -> Optional[BaseConnector]:
    return _CONNECTORS.get(source_id)


def list_connector_ids() -> List[str]:
    return list(_CONNECTORS.keys())
