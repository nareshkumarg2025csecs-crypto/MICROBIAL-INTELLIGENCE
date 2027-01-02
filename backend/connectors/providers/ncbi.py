"""
NCBI Connector — Taxonomy, Datasets v2 API, Genome metadata, BioSample,
Pathogen Detection FTP release check, and AMRFinderPlus reference check.
"""

import os
import re
from typing import Any, Dict, Iterable, List, Optional

from backend.connectors.base import BaseConnector, RateLimiter, safe_request
from backend.db import utc_now

RANK_MAP = {
    "SUPERKINGDOM": "domain",
    "DOMAIN": "domain",
    "KINGDOM": "kingdom",
    "PHYLUM": "phylum",
    "CLASS": "class_name",
    "ORDER": "order_name",
    "FAMILY": "family",
    "GENUS": "genus",
    "SPECIES": "species",
    "SUBSPECIES": "subspecies",
}

DEFAULT_TAXA_SEEDS = {
    "Bacteria": ["Escherichia coli", "Klebsiella pneumoniae", "Staphylococcus aureus", "Pseudomonas aeruginosa", "Acinetobacter baumannii", "Mycobacterium tuberculosis", "Salmonella enterica"],
    "Virus": ["SARS-CoV-2", "Influenza A virus", "Human immunodeficiency virus 1", "Dengue virus"],
    "Fungus": ["Aspergillus fumigatus", "Trichophyton rubrum"],
    "Yeast": ["Candida auris", "Candida albicans", "Cryptococcus neoformans"],
    "Archaea": ["Methanobrevibacter smithii", "Halobacterium salinarum"],
    "Parasite": ["Plasmodium falciparum", "Toxoplasma gondii", "Leishmania donovani"],
    "Protozoa": ["Entamoeba histolytica", "Giardia intestinalis"],
}


class NCBIConnector(BaseConnector):
    source_id = "ncbi"
    limiter = RateLimiter(0.35)

    def _api_headers(self) -> Dict[str, str]:
        key = os.environ.get("NCBI_API_KEY", "").strip()
        return {"api-key": key} if key else {}

    def _eutils_params(self, extra: Dict[str, Any]) -> Dict[str, Any]:
        params = dict(extra)
        key = os.environ.get("NCBI_API_KEY", "").strip()
        if key:
            params["api_key"] = key
        return params

    def test_connection(self) -> Dict[str, Any]:
        has_key = bool(os.environ.get("NCBI_API_KEY", "").strip())
        try:
            resp = safe_request(
                "GET",
                "https://api.ncbi.nlm.nih.gov/datasets/v2/taxonomy/taxon/562/dataset_report",
                headers=self._api_headers(),
                limiter=self.limiter,
                timeout=15,
            )
            if resp.status_code == 200:
                data = resp.json()
                reports = data.get("reports") or []
                sample_name = (
                    (
                        reports[0].get("taxonomy", {}).get("organism_name")
                        or (reports[0].get("taxonomy", {}).get("current_scientific_name") or {}).get("name")
                    )
                    if reports
                    else "ok"
                )
                return {
                    "status": "connected",
                    "auth_status": "api_key_configured" if has_key else "open_public_access",
                    "message": f"NCBI Datasets v2 API reachable (verified taxon 562: {sample_name}).",
                    "available_records": None,
                    "checked_at": utc_now(),
                }
            return {
                "status": "degraded",
                "auth_status": "api_key_configured" if has_key else "open_public_access",
                "message": f"NCBI Datasets v2 returned HTTP {resp.status_code}.",
                "available_records": None,
                "checked_at": utc_now(),
            }
        except Exception as exc:
            return {
                "status": "unreachable",
                "auth_status": "api_key_configured" if has_key else "open_public_access",
                "message": f"NCBI Datasets v2 error: {exc}",
                "available_records": None,
                "checked_at": utc_now(),
            }

    def list_datasets(self) -> List[Dict[str, Any]]:
        return [
            {
                "id": "taxonomy",
                "name": "NCBI Taxonomy (Datasets v2)",
                "entity_type": "taxonomy",
                "format": "REST JSON",
                "description": "Official organism classification, ranks, lineage, common names, synonyms, and NCBI Taxonomy IDs across all domains.",
                "auth_required": False,
            },
            {
                "id": "genomes",
                "name": "NCBI Genome Assemblies (Metadata Only)",
                "entity_type": "genomes",
                "format": "REST JSON",
                "description": "Selective assembly metadata (accession, assembly level, BioSample, BioProject, sequence length) without downloading massive FASTA archives.",
                "auth_required": False,
            },
            {
                "id": "pathogen_detection",
                "name": "NCBI Pathogen Detection (Release Metadata)",
                "entity_type": "amr_reference",
                "format": "FTP / TSV",
                "description": "Checks latest Escherichia_coli_Shigella / Klebsiella / S. aureus daily release metadata pointer on NCBI FTP.",
                "auth_required": False,
            },
            {
                "id": "amrfinderplus",
                "name": "NCBI AMRFinderPlus Reference Catalog",
                "entity_type": "amr_reference",
                "format": "HTTPS TSV",
                "description": "Official NCBI Reference Gene Catalog (antibiotic resistance alleles & genes) from NCBI FTP.",
                "auth_required": False,
            },
        ]

    def _search_taxids(self, term: str, limit: int) -> List[str]:
        resp = safe_request(
            "GET",
            "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi",
            params=self._eutils_params({"db": "taxonomy", "term": term, "retmax": min(limit, 50), "retmode": "json"}),
            limiter=self.limiter,
            timeout=15,
        )
        if resp.status_code != 200:
            return []
        return list((resp.json().get("esearchresult") or {}).get("idlist") or [])

    def _fetch_taxonomy_reports(self, taxids: List[str]) -> List[Dict[str, Any]]:
        if not taxids:
            return []
        # Datasets v2 accepts comma-separated taxids
        joined = ",".join(str(t) for t in taxids[:50])
        resp = safe_request(
            "GET",
            f"https://api.ncbi.nlm.nih.gov/datasets/v2/taxonomy/taxon/{joined}/dataset_report",
            headers=self._api_headers(),
            limiter=self.limiter,
            timeout=20,
        )
        if resp.status_code != 200:
            return []
        return list(resp.json().get("reports") or [])

    def _report_to_record(self, report: Dict[str, Any]) -> Dict[str, Any]:
        tax = report.get("taxonomy") or {}
        taxid = str(tax.get("tax_id") or "")
        sci_name = (
            tax.get("organism_name")
            or (tax.get("current_scientific_name") or {}).get("name")
        )
        common = tax.get("common_name") or (tax.get("curator_common_name") if isinstance(tax.get("curator_common_name"), str) else None)
        rank = (tax.get("rank") or "").lower() or None
        cls = tax.get("classification") or {}

        mapped: Dict[str, Any] = {
            "external_record_id": f"ncbi:tax:{taxid}",
            "taxonomy_id": taxid,
            "ncbi_taxid": taxid,
            "taxonomy_authority": "ncbi",
            "scientific_name": sci_name,
            "common_name": common,
            "rank": rank,
            "parent_taxonomy_id": str(tax["parents"][-1]) if tax.get("parents") else None,
            "external_ids": [{"id_type": "ncbi_taxid", "external_id": taxid}] if taxid else [],
            "synonyms": [
                {"synonym": s, "synonym_type": "synonym"}
                for s in (tax.get("curator_common_name") or []) if isinstance(s, str)
            ] if isinstance(tax.get("curator_common_name"), list) else [],
            "source_url": f"https://www.ncbi.nlm.nih.gov/Taxonomy/Browser/wwwtax.cgi?id={taxid}",
            "references": [
                {
                    "external_accession": f"NCBI:txid{taxid}",
                    "title": f"NCBI Taxonomy — {sci_name}",
                    "publication_url": f"https://www.ncbi.nlm.nih.gov/Taxonomy/Browser/wwwtax.cgi?id={taxid}",
                    "license": "Public domain (US Government / NCBI)",
                    "provenance": "NCBI Datasets v2 Taxonomy API",
                }
            ],
            "raw_source": report,
        }

        for api_key, our_col in RANK_MAP.items():
            entry = cls.get(api_key.lower())
            if isinstance(entry, dict) and entry.get("name"):
                mapped[our_col] = entry["name"]

        # Datasets v2 also exposes group_name / lineage names
        if not mapped.get("domain"):
            if cls.get("acellular_root"):
                mapped["domain"] = cls["acellular_root"].get("name")
            elif cls.get("superkingdom"):
                mapped["domain"] = cls["superkingdom"].get("name")
            elif cls.get("domain"):
                mapped["domain"] = cls["domain"].get("name")
        if rank == "species" and not mapped.get("species"):
            mapped["species"] = sci_name
        if rank == "genus" and not mapped.get("genus"):
            mapped["genus"] = sci_name
        if rank == "subspecies" and not mapped.get("subspecies"):
            mapped["subspecies"] = sci_name

        # Fallback: detect synonyms from group/other names if present
        other_names = tax.get("other_names") or []
        if isinstance(other_names, list):
            for o in other_names[:10]:
                if isinstance(o, str):
                    mapped["synonyms"].append({"synonym": o, "synonym_type": "synonym"})
        return mapped

    def fetch_records(
        self,
        dataset_id: str,
        query: str = "",
        organism_group: Optional[str] = None,
        limit: int = 25,
        checkpoint: Optional[str] = None,
    ) -> Iterable[Dict[str, Any]]:
        limit = max(1, min(int(limit or 25), 100))

        if dataset_id == "taxonomy":
            q = (query or "").strip()
            taxids: List[str] = []
            if q.isdigit():
                taxids = [q]
            elif q:
                taxids = self._search_taxids(q, limit)
            else:
                names = DEFAULT_TAXA_SEEDS.get(organism_group or "", [])
                if not names:
                    names = [n for grp in DEFAULT_TAXA_SEEDS.values() for n in grp]
                for name in names[:limit]:
                    found = self._search_taxids(f"{name}[Scientific Name]", 1)
                    taxids.extend(found)
            # Batch fetch via Datasets v2
            seen = set()
            unique_ids = [t for t in taxids if not (t in seen or seen.add(t))][:limit]
            for i in range(0, len(unique_ids), 25):
                batch = unique_ids[i : i + 25]
                for rep in self._fetch_taxonomy_reports(batch):
                    yield self._report_to_record(rep)
            return

        if dataset_id == "genomes":
            q = (query or "Escherichia coli").strip()
            taxon_ref = q if q.isdigit() else None
            if not taxon_ref:
                ids = self._search_taxids(f"{q}[Scientific Name]", 1)
                taxon_ref = ids[0] if ids else "562"
            resp = safe_request(
                "GET",
                f"https://api.ncbi.nlm.nih.gov/datasets/v2/genome/taxon/{taxon_ref}/dataset_report",
                params={"page_size": min(limit, 50), "filters.reference_only": "false"},
                headers=self._api_headers(),
                limiter=self.limiter,
                timeout=20,
            )
            if resp.status_code != 200:
                return
            for rep in (resp.json().get("reports") or [])[:limit]:
                org = rep.get("organism") or {}
                asm_info = rep.get("assembly_info") or {}
                asm_stats = rep.get("assembly_stats") or {}
                bios = asm_info.get("biosample") or {}
                accession = rep.get("accession")
                taxid = str(org.get("tax_id") or taxon_ref)
                strain = (org.get("infraspecific_names") or {}).get("strain")
                yield {
                    "external_record_id": f"ncbi:genome:{accession}",
                    "taxonomy_id": taxid,
                    "ncbi_taxid": taxid,
                    "taxonomy_authority": "ncbi",
                    "scientific_name": org.get("organism_name"),
                    "strain_name": strain,
                    "host": bios.get("host"),
                    "isolation_source": bios.get("isolation_source"),
                    "geographic_origin": bios.get("geo_loc_name"),
                    "external_ids": [{"id_type": "ncbi_taxid", "external_id": taxid}],
                    "genomes": [
                        {
                            "accession": accession,
                            "assembly_accession": accession,
                            "biosample_accession": bios.get("accession"),
                            "bioproject_accession": (asm_info.get("bioproject_lineage") or [{}])[0].get("bioprojects", [{}])[0].get("accession") if asm_info.get("bioproject_lineage") else None,
                            "genome_type": asm_info.get("assembly_type"),
                            "sequence_length": int(asm_stats["total_sequence_length"]) if str(asm_stats.get("total_sequence_length", "")).isdigit() else None,
                            "gc_content": asm_stats.get("gc_percent"),
                            "assembly_level": asm_info.get("assembly_level"),
                            "annotation": (rep.get("annotation_info") or {}).get("name"),
                            "host": bios.get("host"),
                            "isolation_source": bios.get("isolation_source"),
                            "geographic_origin": bios.get("geo_loc_name"),
                            "collection_date": bios.get("collection_date"),
                        }
                    ],
                    "references": [
                        {
                            "external_accession": accession,
                            "title": f"NCBI Assembly {accession}",
                            "publication_url": f"https://www.ncbi.nlm.nih.gov/datasets/genome/{accession}/",
                            "license": "Public domain (US Government / NCBI)",
                            "provenance": "NCBI Datasets v2 Genome API (metadata only)",
                        }
                    ],
                    "raw_source": rep,
                }
            return

        if dataset_id == "pathogen_detection":
            targets = [
                ("Escherichia coli", "562", "Escherichia_coli_Shigella"),
                ("Klebsiella pneumoniae", "573", "Klebsiella"),
                ("Staphylococcus aureus", "1280", "Staphylococcus"),
            ]
            for sp, taxid, folder in targets[:limit]:
                url = f"https://ftp.ncbi.nlm.nih.gov/pathogen/Results/{folder}/latest_snps/Metadata/"
                resp = safe_request("GET", url, limiter=self.limiter, timeout=15)
                if resp.status_code != 200:
                    continue
                m = re.search(r"(PDG[\d.]+\.metadata\.tsv)", resp.text)
                release_file = m.group(1) if m else "latest_release"
                yield {
                    "external_record_id": f"ncbi:pd:{folder}:{release_file}",
                    "taxonomy_id": taxid,
                    "ncbi_taxid": taxid,
                    "taxonomy_authority": "ncbi",
                    "scientific_name": sp,
                    "domain": "Bacteria",
                    "references": [
                        {
                            "external_accession": release_file,
                            "title": f"NCBI Pathogen Detection Metadata ({folder})",
                            "publication_url": f"{url}{release_file}" if m else url,
                            "license": "Public domain (US Government / NCBI)",
                            "provenance": "NCBI Pathogen Detection FTP release metadata pointer",
                        }
                    ],
                    "raw_source": {"folder": folder, "release_file": release_file, "url": url},
                }
            return

        if dataset_id == "amrfinderplus":
            url = "https://ftp.ncbi.nlm.nih.gov/pathogen/Antimicrobial_resistance/AMRFinderPlus/database/latest/ReferenceGeneCatalog.txt"
            resp = safe_request("GET", url, limiter=self.limiter, timeout=25, stream=True)
            if resp.status_code != 200:
                return
            q = (query or "").strip().lower()
            headers: Optional[List[str]] = None
            count = 0
            try:
                for line in resp.iter_lines(decode_unicode=True):
                    if not line:
                        continue
                    cols = line.split("\t")
                    if headers is None:
                        headers = cols
                        continue
                    row = dict(zip(headers, cols))
                    gene = row.get("gene_family") or row.get("allele") or ""
                    drug_class = row.get("class") or ""
                    if q and q not in gene.lower() and q not in drug_class.lower():
                        continue
                    allele_id = row.get("allele") or row.get("gene_family") or f"row_{count}"
                    yield {
                        "external_record_id": f"ncbi:amrfinder:{allele_id}",
                        "scientific_name": None,
                        "resistance_gene": gene,
                        "amr_records": [
                            {
                                "external_record_id": f"ncbi:amrfinder:{allele_id}",
                                "resistance_gene": row.get("allele") or row.get("gene_family"),
                                "antibiotic": row.get("subclass") or None,
                                "antibiotic_class": drug_class or None,
                                "resistance_mechanism": row.get("product_name") or None,
                                "evidence_type": "reference_ontology",
                            }
                        ],
                        "raw_source": row,
                    }
                    count += 1
                    if count >= limit:
                        break
            finally:
                resp.close()
