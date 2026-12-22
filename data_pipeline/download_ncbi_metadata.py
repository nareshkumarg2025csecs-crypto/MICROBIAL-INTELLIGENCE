"""
Reproducible helper script for downloading bulk NCBI Pathogen Detection metadata TSVs.

NOTE:
The full species metadata files on ftp.ncbi.nlm.nih.gov are very large (~200-600 MB each).
They are NOT downloaded automatically during lightweight setup to conserve bandwidth/disk.
Run with `--download` if you want the complete bulk snapshot locally.
"""

import argparse
from pathlib import Path
import requests

NCBI_SPECIES_URLS = {
    "Escherichia_coli_Shigella": "https://ftp.ncbi.nlm.nih.gov/pathogen/Results/Escherichia_coli_Shigella/latest_snps/Metadata/",
    "Klebsiella": "https://ftp.ncbi.nlm.nih.gov/pathogen/Results/Klebsiella/latest_snps/Metadata/",
    "Staphylococcus_aureus": "https://ftp.ncbi.nlm.nih.gov/pathogen/Results/Staphylococcus_aureus/latest_snps/Metadata/",
}

OUT_DIR = Path(__file__).resolve().parents[1] / "datasets" / "raw" / "ncbi"


def list_latest_metadata_file(folder_url: str) -> str | None:
    import re
    resp = requests.get(folder_url, timeout=20)
    resp.raise_for_status()
    matches = re.findall(r'href="(PDG[^"]+\.metadata\.tsv)"', resp.text)
    return matches[0] if matches else None


def main():
    parser = argparse.ArgumentParser(description="Inspect or download NCBI Pathogen Detection metadata TSVs.")
    parser.add_argument("--download", action="store_true", help="Actually download the large bulk TSV files.")
    args = parser.parse_args()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for group, url in NCBI_SPECIES_URLS.items():
        fname = list_latest_metadata_file(url)
        if not fname:
            print(f"[warn] Could not find metadata TSV for {group}")
            continue
        full_url = f"{url}{fname}"
        print(f"{group}: {full_url}")
        if args.download:
            dest = OUT_DIR / fname
            print(f"  Streaming download to {dest}...")
            with requests.get(full_url, stream=True, timeout=60) as r:
                r.raise_for_status()
                with open(dest, "wb") as f:
                    for chunk in r.iter_content(chunk_size=1024 * 1024):
                        if chunk:
                            f.write(chunk)
            print(f"  Saved {dest}")


if __name__ == "__main__":
    main()
