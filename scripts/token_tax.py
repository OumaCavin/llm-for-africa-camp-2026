#!/usr/bin/env python3
"""Measure the token tax: how many more tokens isiZulu needs than English for the same sentences.

FLEURS reads the same sentences aloud in many languages, so the isiZulu and English transcripts are
parallel. A tokenizer built mostly from English text has rarely seen isiZulu's long, agglutinative
words and chops them into pieces that mean nothing.

Usage:
    python scripts/token_tax.py --sentences 300 --out data/token_tax.csv

Author: Cavin Otieno (OumaCavin)
"""

from __future__ import annotations

import argparse
import csv
import json
import sys
from pathlib import Path

import pandas as pd
from huggingface_hub import hf_hub_download

# The three tokenizers compared in the camp's Lab 1c.
TOKENIZERS = {
    "NLLB-200": "facebook/nllb-200-distilled-600M",
    "Qwen2.5 (general LLM)": "Qwen/Qwen2.5-0.5B-Instruct",
    "GPT-2 (2019)": "openai-community/gpt2",
}


def fleurs_sentences(cfg: str, splits=("train", "dev", "test")) -> pd.DataFrame:
    """FLEURS transcripts for one language, one row per sentence id (parallel across languages).

    Reads the small per-split TSV files only (about 2 MB per language), not the audio.
    All three splits are read because FLEURS assigns sentences to splits differently per language.
    Columns in the TSV: id, file_name, raw_transcription, transcription, phonemes, num_samples, gender.
    """
    frames = []
    for split in splits:
        path = hf_hub_download("google/fleurs", f"data/{cfg}/{split}.tsv", repo_type="dataset")
        df = pd.read_csv(path, sep="\t", header=None, quoting=3, dtype=str, keep_default_na=False)
        df = df.iloc[:, :4]
        df.columns = ["id", "file_name", "raw", "norm"]
        frames.append(df)
    df = pd.concat(frames).drop_duplicates("id").set_index("id")
    return df[["raw", "norm"]]


def longest_words(frames: pd.DataFrame, n: int = 4) -> list[str]:
    """The longest lowercase alphabetic isiZulu words in the sample."""
    words = sorted(
        {w.strip(".,;:!?\"'()\u201c\u201d") for s in frames for w in str(s).split()
         if w.strip(".,;:!?\"'()\u201c\u201d").isalpha() and w.strip(".,;:!?\"'()\u201c\u201d").islower()},
        key=len, reverse=True,
    )
    return words[:n]


def main(argv: list[str] | None = None) -> int:
    here = Path(__file__).resolve().parent
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--sentences", type=int, default=300, help="parallel sentence pairs to measure")
    parser.add_argument("--seed", type=int, default=0, help="sampling seed")
    parser.add_argument("--out", default=str(here.parent / "data" / "token_tax.csv"))
    parser.add_argument("--splits-out", default=str(here.parent / "data" / "token_splits.csv"))
    args = parser.parse_args(argv)

    from transformers import AutoTokenizer

    zu_all = fleurs_sentences("zu_za")["raw"]
    zu_all.index = zu_all.index.astype(int)
    en_ref = fleurs_sentences("en_us")["raw"]
    en_ref.index = en_ref.index.astype(int)

    pairs = pd.concat({"isiZulu": zu_all, "English": en_ref}, axis=1, join="inner").sample(
        args.sentences, random_state=args.seed)
    print(f"measured {len(pairs)} parallel FLEURS sentence pairs")

    rows = []
    for name, repo in TOKENIZERS.items():
        tk = AutoTokenizer.from_pretrained(repo)
        counts = {
            lang: sum(len(tk(str(s), add_special_tokens=False)["input_ids"]) for s in pairs[lang])
            for lang in pairs
        }
        ratio = counts["isiZulu"] / counts["English"]
        rows.append({"tokenizer": name, "model": repo,
                     "isiZulu tokens": counts["isiZulu"], "English tokens": counts["English"],
                     "isiZulu / English": round(ratio, 4)})
        print(f"  {name:24s} isiZulu {counts['isiZulu']:7d}  English {counts['English']:7d}  ratio {ratio:.2f}")

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)

    # How each tokenizer splits the longest isiZulu words.
    split_rows = []
    for word in longest_words(zu_all):
        for name, repo in TOKENIZERS.items():
            tk = AutoTokenizer.from_pretrained(repo)
            pieces = tk.tokenize(word)
            split_rows.append({"word": word, "tokenizer": name, "pieces": len(pieces),
                               "split": " | ".join(p.replace("\u2581", "\u00b7").replace("\u0120", "\u00b7") for p in pieces)})
    splits_out = Path(args.splits_out)
    with splits_out.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=["word", "tokenizer", "pieces", "split"])
        writer.writeheader()
        writer.writerows(split_rows)
    for word in longest_words(zu_all):
        print(f"\n{word}")
        for row in split_rows:
            if row["word"] == word:
                print(f"  {row['tokenizer']:24s} {row['pieces']:2d} pieces: {row['split']}")

    print(f"\nwrote {args.out} and {args.splits_out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
