#!/usr/bin/env python3
"""Count how much text exists per language, live from the Hugging Face Hub.

Two public measures, counted live rather than quoted:
  1. Wikipedia articles per language, from the Hub's copy of Wikipedia (wikimedia/wikipedia).
  2. Sentence pairs with English in the Vuk'uzenzele corpus, a government magazine published in
     all eleven South African languages (DSFSI, CC-BY-4.0).

Article counts say nothing about quality. Wikipedia is one source, and the pattern repeats for
transcribed speech and recorded voices: a low-resource language has less of everything.

Usage:
    python scripts/data_gap.py --out data/data_gap.csv

Author: Cavin Otieno (OumaCavin)
"""

from __future__ import annotations

import argparse
import csv
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

import yaml

SIZE_API = "https://datasets-server.huggingface.co/size?dataset={dataset}"
TIMEOUT = 40


def hub_size(dataset: str, config: str | None = None) -> dict:
    url = SIZE_API.format(dataset=dataset) + (f"&config={config}" if config else "")
    with urllib.request.urlopen(url, timeout=TIMEOUT) as fh:
        return json.load(fh)["size"]


def wikipedia_articles(wiki_code: str) -> int:
    """Articles in the Hub's copy of Wikipedia for one language (0 if there is no edition)."""
    try:
        return int(hub_size("wikimedia/wikipedia", f"20231101.{wiki_code}")["config"]["num_rows"])
    except urllib.error.HTTPError as err:
        if err.code == 404:
            return 0
        raise


def vuk_pairs() -> dict[str, int]:
    """Sentence pairs per language in the Vuk'uzenzele sentence-aligned corpus."""
    size = hub_size("dsfsi/vukuzenzele-sentence-aligned")
    return {c["config"]: c["num_rows"] for c in size["configs"]}


def main(argv: list[str] | None = None) -> int:
    here = Path(__file__).resolve().parent
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--config", default=str(here / "languages.yaml"))
    parser.add_argument("--out", default=str(here.parent / "data" / "data_gap.csv"))
    parser.add_argument("--json", dest="json_path", default=str(here.parent / "data" / "data_gap.json"))
    args = parser.parse_args(argv)

    config = yaml.safe_load(Path(args.config).read_text(encoding="utf-8"))
    languages = config["languages"]

    pairs = vuk_pairs()
    rows = []
    for lang in languages:
        wiki_code = lang.get("iso639_1") or lang.get("iso639_3")
        articles = wikipedia_articles(wiki_code)
        pair_key = "-".join(sorted([lang["iso639_3"], "eng"]))
        pair_count = pairs.get(pair_key) if lang["iso639_3"] != "eng" else None
        rows.append({
            "language": lang["name"],
            "iso639_1": lang.get("iso639_1"),
            "iso639_3": lang.get("iso639_3"),
            "Wikipedia articles": articles,
            "Vuk'uzenzele pairs with English": "" if pair_count is None else pair_count,
        })
        print(f"  {lang['name']:12s} Wikipedia {articles:>9,}   Vuk'uzenzele pairs "
              f"{'' if pair_count is None else format(pair_count, ',')}")

    by_name = {r["language"]: r for r in rows}
    en = by_name["English"]["Wikipedia articles"]
    zu = by_name["isiZulu"]["Wikipedia articles"]
    ratio = en / zu if zu else float("inf")
    print(f"\nEnglish has {ratio:.0f} times as many Wikipedia articles as isiZulu.")

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)

    payload = {
        "source": "Hugging Face Hub, counted live by scripts/data_gap.py",
        "wikipedia_dataset": "wikimedia/wikipedia",
        "wikipedia_snapshot": "20231101",
        "vukuzenzele_dataset": "dsfsi/vukuzenzele-sentence-aligned",
        "english_to_isizulu_article_ratio": round(ratio, 1),
        "rows": rows,
    }
    Path(args.json_path).write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"wrote {args.out} and {args.json_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
