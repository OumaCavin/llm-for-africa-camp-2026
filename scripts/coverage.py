#!/usr/bin/env python3
"""Coverage checker for the LLM for Africa Camp 2026 speech-to-speech translator.

Asks the Hugging Face Hub a factual question for every (language, model) pair and records the
answer together with its evidence. Nothing is typed in by hand.

A stage is covered when any of its candidate models covers it. A full speech-to-speech cascade
needs all four stages: spoken language ID, speech recognition, translation and speech synthesis.

Usage:
    python scripts/coverage.py --out data/coverage_matrix.csv
    python scripts/coverage.py --out data/coverage_matrix.csv --evidence data/coverage_evidence.csv

Author: Cavin Otieno (OumaCavin)
"""

from __future__ import annotations

import argparse
import concurrent.futures as cf
import csv
import datetime as dt
import json
import sys
from dataclasses import dataclass
from pathlib import Path

import requests
import yaml

API_ROOT = "https://huggingface.co"
TIMEOUT = 30

YES, NO, UNKNOWN = "yes", "no", "unknown"
MARK = {YES: "\u2713", NO: "\u00b7", UNKNOWN: "?"}


@dataclass
class Check:
    """One model column of the coverage matrix."""

    stage: str
    column: str
    repo: str
    kind: str
    licence: str
    code_key: str = ""
    extra_repo: str = ""  # a second repository whose card also counts (multilingual sibling)


# Stage -> [(column label, repository template, check kind, licence of the weights)].
# Repository templates may contain {code}: filled from the language's codes entry named by code_key.
CHECKS = [
    Check("1 Spoken language ID", "Simba-SLID-49", "UBC-NLP/Simba-SLID-49", "labels",
          "CC-BY-4.0 on its card; base model CC-BY-NC-SA (check)", "simba_slid"),
    Check("1 Spoken language ID", "MMS-LID-256", "facebook/mms-lid-256", "labels", "CC-BY-NC-4.0", "iso639_3"),
    Check("2 ASR", "Whisper (stock)", "openai/whisper-large-v3-turbo", "whisper_token", "MIT", "whisper"),
    Check("2 ASR", "DSFSI Whisper", "dsfsi-anv/whisper-large-v3-turbo-anv-{code}", "repo",
          "MIT; its training data bars voice synthesis (check)", "dsfsi_asr",
          extra_repo="dsfsi-anv/za-anv-multilingual-whisper-v3-turbo"),
    Check("2 ASR", "MMS-1b-all adapter", "facebook/mms-1b-all", "adapter", "CC-BY-NC-4.0", "mms"),
    Check("3 Translation", "NLLB-200", "facebook/nllb-200-distilled-600M", "nllb_token", "CC-BY-NC-4.0", "nllb"),
    Check("3 Translation", "MADLAD-400", "google/madlad400-3b-mt", "card", "Apache-2.0"),
    Check("3 Translation", "AfriNLLB", "AfriNLP/AfriNLLB-12enc-12dec-full-ft-kd", "card", "CC-BY-NC-4.0"),
    Check("4 TTS", "MMS-TTS", "facebook/mms-tts-{code}", "repo", "CC-BY-NC-4.0", "mms"),
    Check("4 TTS", "OmniVoice", "k2-fsa/OmniVoice", "card", "code Apache-2.0, weights CC-BY-NC"),
    Check("4 TTS", "Sema Afro TTS", "travis-moore/sema-tts-afro", "card", "Apache-2.0"),
]

STAGE_ORDER = ["1 Spoken language ID", "2 ASR", "3 Translation", "4 TTS"]


# --------------------------------------------------------------------------- Hub look-ups (cached per run)
_cache: dict = {}


def _cached(key, fn):
    if key not in _cache:
        _cache[key] = fn()
    return _cache[key]


def _get_json(url: str) -> dict:
    return _cached(("get", url), lambda: requests.get(url, timeout=TIMEOUT).json())


def _repo_file(repo: str, filename: str) -> dict:
    return _get_json(f"{API_ROOT}/{repo}/raw/main/{filename}")


def _card_languages(repo: str) -> set[str]:
    """Language codes named by a model card (its language field and its 2-3 letter tags)."""
    def fetch() -> set[str]:
        info = _get_json(f"{API_ROOT}/api/models/{repo}")
        langs: set[str] = set()
        card = info.get("cardData") or {}
        val = card.get("language")
        if isinstance(val, str):
            langs.add(val.lower())
        elif isinstance(val, list):
            langs.update(str(v).lower() for v in val)
        langs.update(t.lower() for t in (info.get("tags") or []) if len(t) in (2, 3) and t.isalpha())
        return langs

    return _cached(("card", repo), fetch)


def _repo_exists(repo: str) -> bool:
    def fetch() -> bool:
        r = requests.get(f"{API_ROOT}/api/models/{repo}", timeout=TIMEOUT)
        return r.status_code == 200

    return _cached(("exists", repo), fetch)


def _repo_files(repo: str) -> set[str]:
    def fetch() -> set[str]:
        info = _get_json(f"{API_ROOT}/api/models/{repo}")
        return {s.get("rfilename", "") for s in (info.get("siblings") or [])}

    return _cached(("files", repo), fetch)


def _labels(repo: str) -> set[str]:
    cfg = _repo_file(repo, "config.json")
    return {str(v) for v in (cfg.get("id2label") or {}).values()}


def _whisper_tokens(repo: str) -> set[str]:
    gen = _repo_file(repo, "generation_config.json")
    return {k.strip("<|>") for k in (gen.get("lang_to_id") or {})}


def _nllb_tokens(repo: str) -> set[str]:
    stm = _repo_file(repo, "special_tokens_map.json")
    toks = stm.get("additional_special_tokens") or []
    return {t if isinstance(t, str) else t.get("content", "") for t in toks}


# --------------------------------------------------------------------------- one cell
def check_cell(chk: Check, lang: dict) -> tuple[str, str]:
    """Return (result, evidence) for one model x language pair."""
    codes = dict(lang.get("codes") or {})
    codes.setdefault("iso639_1", lang.get("iso639_1"))
    codes.setdefault("iso639_3", lang.get("iso639_3"))
    code = codes.get(chk.code_key) if chk.code_key else None
    iso = {c for c in (lang.get("iso639_1"), lang.get("iso639_3")) if c}
    try:
        if chk.kind == "labels":
            ok = bool(code) and code in _labels(chk.repo)
            return (YES if ok else NO), f"label '{code}' {'in' if ok else 'not in'} config.json"
        if chk.kind == "whisper_token":
            ok = bool(code) and code in _whisper_tokens(chk.repo)
            return (YES if ok else NO), (f"<|{code}|> {'in' if ok else 'not in'} lang_to_id" if code
                                         else "no Whisper language code")
        if chk.kind == "adapter":
            ok = bool(code) and f"adapter.{code}.safetensors" in _repo_files(chk.repo)
            return (YES if ok else NO), f"adapter.{code}.safetensors {'present' if ok else 'absent'}"
        if chk.kind == "nllb_token":
            ok = bool(code) and code in _nllb_tokens(chk.repo)
            return (YES if ok else NO), f"token {code} {'in' if ok else 'not in'} the tokenizer"
        if chk.kind == "card":
            langs = _card_languages(chk.repo)
            hit = sorted(iso & langs)
            return (YES if hit else NO), (f"card lists {hit[0]}" if hit else "not on the model card")
        if chk.kind == "repo":
            repo = chk.repo.format(code=code) if code else None
            if repo and _repo_exists(repo):
                return YES, f"{repo} exists"
            if chk.extra_repo:
                hit = sorted(iso & _card_languages(chk.extra_repo))
                if hit:
                    return YES, f"{chk.extra_repo} card lists {hit[0]}"
            return NO, f"no {repo}" if repo else "no code"
    except Exception as err:  # network, rate limit, gated repository ...
        return UNKNOWN, f"could not check: {type(err).__name__}"
    return UNKNOWN, f"unknown check kind {chk.kind}"


# --------------------------------------------------------------------------- the matrix
def coverage(languages: list[dict], workers: int = 8):
    """Return (matrix, evidence): matrix rows = languages, columns = (stage, model)."""
    jobs = [(chk, lang) for lang in languages for chk in CHECKS]
    with cf.ThreadPoolExecutor(workers) as pool:
        results = list(pool.map(lambda job: check_cell(*job), jobs))

    rows: dict[str, dict] = {}
    evidence = []
    for (chk, lang), (result, why) in zip(jobs, results):
        rows.setdefault(lang["name"], {})[(chk.stage, chk.column)] = result
        evidence.append({"language": lang["name"], "stage": chk.stage, "model": chk.column,
                         "result": result, "evidence": why, "licence": chk.licence})

    columns: list[tuple[str, str]] = []
    for stage in STAGE_ORDER:
        columns.extend((stage, chk.column) for chk in CHECKS if chk.stage == stage)
        columns.append((stage, "any"))

    columns.append(("Cascade", "all 4 stages"))
    matrix = {name: [row.get(col, UNKNOWN) for col in columns] for name, row in rows.items()}
    for values in matrix.values():
        for stage in STAGE_ORDER:
            cols = [i for i, c in enumerate(columns) if c[0] == stage and c[1] != "any"]
            values[columns.index((stage, "any"))] = YES if any(values[i] == YES for i in cols) else NO
        any_cols = [columns.index((s, "any")) for s in STAGE_ORDER]
        values[columns.index(("Cascade", "all 4 stages"))] = (
            YES if all(values[i] == YES for i in any_cols) else NO)
    return columns, matrix, evidence


def write_csv(path: Path, columns, matrix, evidence) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.writer(fh)
        writer.writerow(["language"] + [f"{stage} | {model}" for stage, model in columns])
        for name, values in matrix.items():
            writer.writerow([name] + [MARK[v] for v in values])


def write_evidence(path: Path, evidence) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=["language", "stage", "model", "result", "evidence", "licence"])
        writer.writeheader()
        for row in evidence:
            writer.writerow({**row, "result": MARK[row["result"]]})


def write_json(path: Path, columns, matrix, evidence, languages) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "checked_utc": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
        "source": "Hugging Face Hub, queried live by scripts/coverage.py",
        "columns": [list(c) for c in columns],
        "matrix": matrix,
        "evidence": evidence,
        "languages": languages,
    }
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def main(argv: list[str] | None = None) -> int:
    here = Path(__file__).resolve().parent
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--config", default=str(here / "languages.yaml"), help="language configuration file")
    parser.add_argument("--out", default=str(here.parent / "data" / "coverage_matrix.csv"), help="matrix CSV path")
    parser.add_argument("--evidence", default=str(here.parent / "data" / "coverage_evidence.csv"),
                        help="evidence CSV path")
    parser.add_argument("--json", dest="json_path", default=str(here.parent / "data" / "coverage_snapshot.json"),
                        help="snapshot JSON path")
    parser.add_argument("--workers", type=int, default=8, help="parallel Hub requests")
    args = parser.parse_args(argv)

    config = yaml.safe_load(Path(args.config).read_text(encoding="utf-8"))
    languages = config["languages"]
    sign_languages = config.get("sign_languages", [])

    columns, matrix, evidence = coverage(languages, workers=args.workers)

    write_csv(Path(args.out), columns, matrix, evidence)
    write_evidence(Path(args.evidence), evidence)
    write_json(Path(args.json_path), columns, matrix, evidence, {"languages": languages,
                                                                "sign_languages": sign_languages})

    cascade_col = columns.index(("Cascade", "all 4 stages"))
    full = [name for name, values in matrix.items() if values[cascade_col] == YES]
    spoken = [l for l in languages if l.get("official_za")]
    full_spoken = [name for name, values in matrix.items()
                   if values[cascade_col] == YES and name in {l["name"] for l in spoken}]

    print(f"checked {len(languages)} languages x {len(CHECKS)} models at "
          f"{dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}")
    print(f"full cascade: {len(full_spoken)} of {len(spoken)} spoken official languages "
          f"({', '.join(full_spoken)})")
    print(f"all rows with a full cascade: {', '.join(full)}")
    for lang in sign_languages:
        print(f"not served (no speech path): {lang['name']} ({lang['iso639_3']})")
    print(f"wrote {args.out}, {args.evidence}, {args.json_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
