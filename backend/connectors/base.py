"""
Base connector interface, rate-limited HTTP client with retry/timeout,
and safe multi-format parser helpers (CSV, TSV, JSON, Excel, Parquet, ZIP).
"""

import abc
import io
import json
import os
import threading
import time
import zipfile
from pathlib import Path
from typing import Any, Dict, Iterable, List, Optional

import pandas as pd
import requests

USER_AGENT = "MicrobialIntelligence-GlobalDataCenter/2.0 (AMR Research Platform)"
DEFAULT_TIMEOUT = 20


class RateLimiter:
    """Thread-safe simple token-interval rate limiter."""

    def __init__(self, min_interval: float = 0.25):
        self.min_interval = min_interval
        self._lock = threading.Lock()
        self._last_call = 0.0

    def wait(self) -> None:
        with self._lock:
            now = time.monotonic()
            elapsed = now - self._last_call
            if elapsed < self.min_interval:
                time.sleep(self.min_interval - elapsed)
            self._last_call = time.monotonic()


def safe_request(
    method: str,
    url: str,
    *,
    params: Optional[Dict[str, Any]] = None,
    headers: Optional[Dict[str, str]] = None,
    json_body: Any = None,
    data: Any = None,
    timeout: int = DEFAULT_TIMEOUT,
    retries: int = 3,
    limiter: Optional[RateLimiter] = None,
    stream: bool = False,
) -> requests.Response:
    merged_headers = {"User-Agent": USER_AGENT, **(headers or {})}
    last_exc: Optional[Exception] = None
    for attempt in range(retries):
        if limiter:
            limiter.wait()
        try:
            resp = requests.request(
                method=method,
                url=url,
                params=params,
                headers=merged_headers,
                json=json_body,
                data=data,
                timeout=timeout,
                stream=stream,
                allow_redirects=True,
            )
            if resp.status_code in {429, 502, 503, 504} and attempt < retries - 1:
                time.sleep(1.2 * (attempt + 1))
                continue
            return resp
        except Exception as exc:
            last_exc = exc
            if attempt < retries - 1:
                time.sleep(1.0 * (attempt + 1))
    raise last_exc or RuntimeError(f"Request failed: {url}")


def parse_tabular_file(content: bytes, filename: str, max_rows: Optional[int] = None) -> List[Dict[str, Any]]:
    """
    Safely parses CSV, TSV, JSON, Excel (.xlsx/.xls), Parquet (.parquet),
    or ZIP archives containing supported files (with zip-slip protection).
    """
    lower = filename.lower()
    if lower.endswith(".zip"):
        records: List[Dict[str, Any]] = []
        with zipfile.ZipFile(io.BytesIO(content)) as zf:
            for info in zf.infolist():
                # Zip-slip guard
                if ".." in Path(info.filename).parts or info.filename.startswith("/"):
                    continue
                if info.is_dir():
                    continue
                if any(info.filename.lower().endswith(ext) for ext in (".csv", ".tsv", ".json", ".xlsx", ".xls", ".parquet")):
                    # Guard against zip bombs (100 MB per entry max)
                    if info.file_size > 100 * 1024 * 1024:
                        raise ValueError(f"Archive entry '{info.filename}' exceeds 100 MB safety limit.")
                    sub_bytes = zf.read(info.filename)
                    remaining = None if max_rows is None else max(0, max_rows - len(records))
                    if remaining == 0:
                        break
                    records.extend(parse_tabular_file(sub_bytes, info.filename, max_rows=remaining))
        return records

    if lower.endswith(".parquet"):
        df = pd.read_parquet(io.BytesIO(content))
        if max_rows is not None:
            df = df.head(max_rows)
        return _df_to_records(df)

    if lower.endswith(".xlsx") or lower.endswith(".xls"):
        df = pd.read_excel(io.BytesIO(content), dtype=str)
        if max_rows is not None:
            df = df.head(max_rows)
        return _df_to_records(df)

    if lower.endswith(".tsv") or lower.endswith(".tab"):
        df = pd.read_csv(io.BytesIO(content), sep="\t", dtype=str, nrows=max_rows, low_memory=False)
        return _df_to_records(df)

    if lower.endswith(".csv"):
        df = pd.read_csv(io.BytesIO(content), dtype=str, nrows=max_rows, low_memory=False)
        return _df_to_records(df)

    if lower.endswith(".json") or lower.endswith(".ndjson"):
        text = content.decode("utf-8", errors="replace").strip()
        if not text:
            return []
        try:
            parsed = json.loads(text)
            if isinstance(parsed, dict):
                for key in ("records", "results", "data", "items", "value"):
                    if isinstance(parsed.get(key), list):
                        parsed = parsed[key]
                        break
                else:
                    parsed = [parsed]
            if isinstance(parsed, list):
                return parsed[:max_rows] if max_rows is not None else parsed
        except json.JSONDecodeError:
            # NDJSON fallback
            out = []
            for line in text.splitlines():
                line = line.strip()
                if not line:
                    continue
                out.append(json.loads(line))
                if max_rows is not None and len(out) >= max_rows:
                    break
            return out

    raise ValueError(f"Unsupported file format: {filename}. Supported: CSV, TSV, JSON, XLSX, Parquet, ZIP.")


def _df_to_records(df: pd.DataFrame) -> List[Dict[str, Any]]:
    clean = df.where(pd.notnull(df), None)
    records = clean.to_dict(orient="records")
    normalized = []
    for row in records:
        out: Dict[str, Any] = {}
        for k, v in row.items():
            key = str(k).strip()
            if isinstance(v, float) and pd.isna(v):
                out[key] = None
            elif hasattr(v, "item"):
                out[key] = v.item()
            else:
                out[key] = v
        normalized.append(out)
    return normalized


class BaseConnector(abc.ABC):
    """Independent scientific provider connector interface."""

    source_id: str = ""
    limiter: RateLimiter = RateLimiter(0.3)

    def env_present(self, *names: str) -> bool:
        return all(bool(os.environ.get(n, "").strip()) for n in names)

    @abc.abstractmethod
    def test_connection(self) -> Dict[str, Any]:
        """Returns {status, auth_status, message, available_records, checked_at}."""

    @abc.abstractmethod
    def list_datasets(self) -> List[Dict[str, Any]]:
        """Returns list of selectable datasets with id, name, entity_type, format, description, auth_required."""

    def search(
        self,
        query: str = "",
        organism_group: Optional[str] = None,
        limit: int = 20,
    ) -> List[Dict[str, Any]]:
        """Searches standardized candidate records from the provider."""
        return self.preview(self.list_datasets()[0]["id"], query=query, organism_group=organism_group, limit=limit)

    def preview(
        self,
        dataset_id: str,
        query: str = "",
        organism_group: Optional[str] = None,
        limit: int = 10,
    ) -> List[Dict[str, Any]]:
        return list(self.fetch_records(dataset_id, query=query, organism_group=organism_group, limit=limit))

    @abc.abstractmethod
    def fetch_records(
        self,
        dataset_id: str,
        query: str = "",
        organism_group: Optional[str] = None,
        limit: int = 50,
        checkpoint: Optional[str] = None,
    ) -> Iterable[Dict[str, Any]]:
        """Yields standardized record dicts ready for validate_record() + upsert_canonical_record()."""

    def map_uploaded_row(self, row: Dict[str, Any], dataset_name: str, idx: int) -> Dict[str, Any]:
        """Generic row mapper for uploaded TSV/CSV/JSON/XLSX/Parquet files; subclasses may override."""
        low = {str(k).lower().strip(): v for k, v in row.items()}
        sci = (
            low.get("scientific_name")
            or low.get("fullname")
            or low.get("organism")
            or low.get("microorganism")
            or low.get("name")
            or low.get("species_name")
        )
        taxid = low.get("taxonomy_id") or low.get("tax_id") or low.get("taxid") or low.get("ncbi_taxid")
        ext_id = (
            low.get("external_record_id")
            or low.get("record_id")
            or low.get("id")
            or low.get("accession")
            or (f"{taxid}" if taxid else f"{dataset_name}:row:{idx}")
        )
        return {
            "external_record_id": str(ext_id),
            "taxonomy_id": str(taxid) if taxid not in (None, "") else None,
            "taxonomy_authority": low.get("taxonomy_authority") or self.source_id,
            "scientific_name": sci,
            "common_name": low.get("common_name"),
            "rank": low.get("rank"),
            "organism_group": low.get("organism_group"),
            "domain": low.get("domain") or low.get("superkingdom"),
            "kingdom": low.get("kingdom"),
            "phylum": low.get("phylum"),
            "class_name": low.get("class") or low.get("class_name"),
            "order_name": low.get("order") or low.get("order_name"),
            "family": low.get("family"),
            "genus": low.get("genus"),
            "species": low.get("species"),
            "subspecies": low.get("subspecies"),
            "strain_name": low.get("strain") or low.get("strain_name"),
            "serovar": low.get("serovar"),
            "morphology": low.get("morphology"),
            "gram_stain": low.get("gram_stain") or low.get("gram"),
            "oxygen_tolerance": low.get("oxygen_tolerance") or low.get("oxygen"),
            "growth_conditions": low.get("growth_conditions"),
            "host": low.get("host"),
            "isolation_source": low.get("isolation_source"),
            "geographic_origin": low.get("geographic_origin") or low.get("country"),
            "raw_source": row,
        }
