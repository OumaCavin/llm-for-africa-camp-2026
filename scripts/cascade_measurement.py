#!/usr/bin/env python3
"""Reproduce the Day 1 cascade measurement: where does the error start?

Runs the pretrained cascade on isiZulu speech from FLEURS and measures every stage separately:

  stage 1  spoken language ID   (UBC-NLP/Simba-SLID-49)
  stage 2  speech recognition  (dsfsi-anv/whisper-large-v3-turbo-anv-zul)
  stage 3  translation         (facebook/nllb-200-distilled-600M)
  stage 4  speech synthesis    (k2-fsa/OmniVoice)

The point of the exercise is the comparison at the end: the cascade's chrF++ against the same
translation from a perfect transcript. The gap between them is the price of speech-recognition
errors, paid again at stage 3.

Each stage can be run on its own, because the models are large and a single process that holds
all of them may run out of memory on a small machine:

    python scripts/cascade_measurement.py --stage lid
    python scripts/cascade_measurement.py --stage asr
    python scripts/cascade_measurement.py --stage mt
    python scripts/cascade_measurement.py --stage all        # everything in one process

Results are cached under data/cache/ between stages, and the final JSON lands in data/.

A GPU is not required, but CPU runs are slower: treat a small run as a direction, not a
measurement.

Usage:
    python scripts/cascade_measurement.py --clips 8 --stage all
    python scripts/cascade_measurement.py --clips 8 --stage mt --out data/cascade_measurement.json

Author: Cavin Otieno (OumaCavin)
"""

from __future__ import annotations

import argparse
import gc
import io
import json
import re
import sys
import time
import unicodedata
from pathlib import Path

import jiwer
import pandas as pd
import sacrebleu
import torch

LID_ID = "UBC-NLP/Simba-SLID-49"
ASR_ID = "dsfsi-anv/whisper-large-v3-turbo-anv-zul"
MT_ID = "facebook/nllb-200-distilled-600M"
TTS_ID = "k2-fsa/OmniVoice"

GATE = 0.60
_PUNCT = re.compile(r"[^\w\s']", flags=re.UNICODE)


# --------------------------------------------------------------------------- scoring helpers
def norm_text(s: str) -> str:
    """Lower case, no punctuation, single spaces: how speech transcripts are usually compared."""
    s = unicodedata.normalize("NFC", str(s)).lower().replace("\u2019", "'")
    return re.sub(r"\s+", " ", _PUNCT.sub(" ", s)).strip()


def wer_cer(refs, hyps) -> tuple[float, float]:
    r, h = [norm_text(x) for x in refs], [norm_text(x) for x in hyps]
    return jiwer.wer(r, h), jiwer.cer(r, h)


CHRF = sacrebleu.CHRF(word_order=2)  # chrF++: character n-grams plus word bigrams


def chrf(hyps, refs) -> float:
    return CHRF.corpus_score(hyps, [refs]).score


# --------------------------------------------------------------------------- FLEURS
def fleurs_sentences(cfg: str, splits=("train", "dev", "test")) -> pd.DataFrame:
    """FLEURS transcripts for one language, one row per sentence id (parallel across languages)."""
    from huggingface_hub import hf_hub_download

    frames = []
    for split in splits:
        path = hf_hub_download("google/fleurs", f"data/{cfg}/{split}.tsv", repo_type="dataset")
        df = pd.read_csv(path, sep="\t", header=None, quoting=3, dtype=str, keep_default_na=False)
        df = df.iloc[:, :4]
        df.columns = ["id", "file_name", "raw", "norm"]
        frames.append(df)
    df = pd.concat(frames).drop_duplicates("id").set_index("id")
    return df[["raw", "norm"]]


def fleur_clip_ids(cfg="zu_za", split="validation", n=8, seed=0, only_ids=None):
    """Pick the same clip positions as the camp notebook: sample rows that also exist in English."""
    import pyarrow.parquet as pq
    from huggingface_hub import hf_hub_download

    path = hf_hub_download("google/fleurs", f"parquet-data/{cfg}/{split}-00000-of-00001.parquet",
                           repo_type="dataset")
    meta = pq.read_table(path, columns=["id", "raw_transcription", "transcription", "gender"]).to_pandas()
    meta = meta.drop_duplicates("id")  # FLEURS has several readings per sentence: keep one
    if only_ids is not None:
        meta = meta[meta["id"].isin(only_ids)]
    pick = meta.sample(n, random_state=seed).index.tolist()
    return path, meta, pick


def fleurs_clips(cfg="zu_za", split="validation", n=8, seed=0, only_ids=None):
    """n FLEURS recordings, one per sentence, as dicts: id, audio, raw, norm, gender.

    The audio column of one FLEURS split is a few hundred megabytes uncompressed, so the rows are
    streamed in small batches and only the sampled ones are kept. Loading the whole column at once
    is what makes this run out of memory on a small machine.
    """
    import pyarrow.parquet as pq
    import soundfile as sf

    path, meta, pick = fleur_clip_ids(cfg, split, n, seed, only_ids)
    wanted = set(pick)
    audio_by_position: dict[int, bytes] = {}
    position = 0
    for batch in pq.ParquetFile(path).iter_batches(batch_size=8, columns=["audio"]):
        for value in batch.column("audio").to_pylist():
            if position in wanted:
                audio_by_position[position] = value["bytes"]
            position += 1
        del batch

    clips = []
    for i in pick:
        wav, sr = sf.read(io.BytesIO(audio_by_position[i]), dtype="float32")
        if wav.ndim > 1:
            wav = wav.mean(axis=1)
        if sr != 16000:
            import torchaudio
            wav = torchaudio.functional.resample(torch.from_numpy(wav), sr, 16000).numpy()
        m = meta.loc[i]
        clips.append({"id": int(m["id"]), "audio": wav, "raw": m["raw_transcription"],
                      "norm": m["transcription"], "gender": m["gender"]})
    return clips


def stage_prep(clips, cache_dir: Path) -> None:
    """Cache the sampled clips as a small npz, so later stages never read the FLEURS parquet.

    The audio column of one FLEURS split is a few hundred megabytes uncompressed. Keeping it out
    of the process that loads a large model is what makes this run inside a small memory budget.
    """
    import numpy as np

    path = cache_dir / "clips.npz"
    if path.exists():
        print("stage 0: reusing cached clips")
        return
    cache_dir.mkdir(parents=True, exist_ok=True)
    np.savez(path,
             ids=np.array([c["id"] for c in clips]),
             audio=np.array([c["audio"] for c in clips], dtype=object),
             raw=np.array([c["raw"] for c in clips]),
             norm=np.array([c["norm"] for c in clips]),
             gender=np.array([c["gender"] for c in clips]))
    print(f"stage 0: cached {len(clips)} clips to {path}")


def load_clips(cache_dir: Path):
    """Load the clips cached by stage_prep, or None when they have not been cached yet."""
    import numpy as np

    path = cache_dir / "clips.npz"
    if not path.exists():
        return None
    data = np.load(path, allow_pickle=True)
    return [{"id": int(data["ids"][i]), "audio": np.asarray(data["audio"][i], dtype="float32"),
             "raw": str(data["raw"][i]), "norm": str(data["norm"][i]),
             "gender": int(data["gender"][i])} for i in range(len(data["ids"]))]


# --------------------------------------------------------------------------- cache
def cache_path(cache_dir: Path, name: str) -> Path:
    return cache_dir / f"{name}.json"


def load_cache(cache_dir: Path, name: str):
    path = cache_path(cache_dir, name)
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))
    return None


def save_cache(cache_dir: Path, name: str, payload) -> None:
    cache_dir.mkdir(parents=True, exist_ok=True)
    cache_path(cache_dir, name).write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n",
                                           encoding="utf-8")


def release(*objs) -> None:
    for obj in objs:
        del obj
    gc.collect()
    if torch.cuda.is_available():
        torch.cuda.empty_cache()


# --------------------------------------------------------------------------- stages
def stage_lid(clips, device, dtype, cache_dir: Path) -> dict:
    from transformers import AutoFeatureExtractor, HubertForSequenceClassification

    cached = load_cache(cache_dir, "lid")
    if cached:
        print("stage 1: reusing cached language-ID results")
        return cached

    lid_fe = AutoFeatureExtractor.from_pretrained(LID_ID)
    lid = HubertForSequenceClassification.from_pretrained(LID_ID, low_cpu_mem_usage=True).to(device).eval()
    labels = {int(k): v for k, v in lid.config.id2label.items()}

    t0 = time.time()
    rows = []
    for c in clips:
        inputs = lid_fe(c["audio"], sampling_rate=16000, return_tensors="pt")
        feats = inputs.input_values.to(device, dtype)
        with torch.no_grad():
            logits = lid(feats).logits[0]
        probs = torch.softmax(logits, dim=-1)
        top = int(probs.argmax())
        rows.append({"id": c["id"], "guess": labels[top], "confidence": float(probs[top]),
                     "below_gate": bool(probs[top] < GATE)})
    seconds = (time.time() - t0) / len(clips)

    nguni = {"isiZulu", "isiXhosa", "siSwati", "isiNdebele", "zul", "xho", "ssw", "nbl"}
    correct = sum(r["guess"] == "zul" for r in rows)
    family = sum(r["guess"] in nguni for r in rows)
    below = sum(r["below_gate"] for r in rows)
    payload = {"seconds_per_clip": round(seconds, 3), "rows": rows,
               "isiZulu_named_for": f"{correct}/{len(rows)}",
               "nguni_family": f"{family}/{len(rows)}",
               "below_gate": f"{below}/{len(rows)}"}
    print(f"stage 1: isiZulu named for {correct}/{len(rows)}; {family}/{len(rows)} in the Nguni family; "
          f"{below}/{len(rows)} below the {GATE} gate")
    release(lid)
    save_cache(cache_dir, "lid", payload)
    return payload


def stage_asr(clips, device, dtype, cache_dir: Path) -> dict:
    from transformers import WhisperForConditionalGeneration, WhisperProcessor

    cached = load_cache(cache_dir, "asr")
    if cached:
        print("stage 2: reusing cached speech-recognition results")
        return cached

    asr_proc = WhisperProcessor.from_pretrained(ASR_ID)
    asr = WhisperForConditionalGeneration.from_pretrained(ASR_ID, dtype=dtype,
                                                          low_cpu_mem_usage=True).to(device).eval()

    t0 = time.time()
    rows = []
    for c in clips:
        feats = asr_proc(c["audio"], sampling_rate=16000, return_tensors="pt").input_features.to(device, dtype)
        with torch.no_grad():
            out = asr.generate(feats, task="transcribe", max_new_tokens=200, return_dict_in_generate=True)
        token = asr_proc.tokenizer.convert_ids_to_tokens(out.sequences[0][1:2].tolist())[0]
        text = asr_proc.batch_decode(out.sequences, skip_special_tokens=True)[0].strip()
        rows.append({"id": c["id"], "language_token": token, "text": text})
        print(f"  clip {c['id']}: {token} | {text[:70]}")
    seconds = (time.time() - t0) / len(clips)

    payload = {"seconds_per_clip": round(seconds, 3), "rows": rows}
    print(f"stage 2: {seconds:.1f}s per clip on this device")
    release(asr)
    save_cache(cache_dir, "asr", payload)
    return payload


def stage_translation(clips, en_ref, asr_result, device, dtype, cache_dir: Path) -> dict:
    from transformers import AutoModelForSeq2SeqLM, AutoTokenizer

    cached = load_cache(cache_dir, "translation")
    if cached:
        print("stage 3: reusing cached translation results")
        return cached

    mt_tok = AutoTokenizer.from_pretrained(MT_ID)
    mt = AutoModelForSeq2SeqLM.from_pretrained(MT_ID, dtype=dtype,
                                            low_cpu_mem_usage=True).to(device).eval()

    def translate(texts, src="zul_Latn", tgt="eng_Latn", beams=4):
        mt_tok.src_lang = src
        batch = mt_tok(texts, return_tensors="pt", padding=True, truncation=True, max_length=256).to(device)
        with torch.no_grad():
            out = mt.generate(**batch, forced_bos_token_id=mt_tok.convert_tokens_to_ids(tgt),
                              num_beams=beams, max_new_tokens=200)
        return mt_tok.batch_decode(out, skip_special_tokens=True)

    heard = {r["id"]: r["text"] for r in asr_result["rows"]}
    refs_en = [en_ref[c["id"]] for c in clips]
    refs_zu = [c["raw"] for c in clips]
    asr_texts = [heard[c["id"]] for c in clips]

    t0 = time.time()
    cascade_en = translate(asr_texts)
    seconds = (time.time() - t0) / len(clips)
    perfect_asr_en = translate(refs_zu)
    en_to_zu = translate(refs_en, "eng_Latn", "zul_Latn")

    wer, cer = wer_cer([c["norm"] for c in clips], asr_texts)
    scores = {
        "isiZulu speech -> English (full cascade)": round(chrf(cascade_en, refs_en), 1),
        "isiZulu text -> English (perfect ASR)": round(chrf(perfect_asr_en, refs_en), 1),
        "English text -> isiZulu": round(chrf(en_to_zu, refs_zu), 1),
    }
    gap = round(scores["isiZulu text -> English (perfect ASR)"]
                - scores["isiZulu speech -> English (full cascade)"], 1)
    for k, v in scores.items():
        print(f"stage 3: {k}: chrF++ {v}")
    print(f"stage 3: the price of speech-recognition errors: {gap} chrF++ points")
    print(f"stage 3: WER {wer:.1%}, CER {cer:.1%}")

    payload = {"seconds_per_clip": round(seconds, 3), "chrf": scores,
               "cost_of_asr_errors_chrf_points": gap,
               "wer": round(wer, 4), "cer": round(cer, 4),
               "rows": [{"id": c["id"], "asr_heard": asr_texts[i],
                          "cascade_translation": cascade_en[i],
                          "english_reference": refs_en[i],
                          "isiZulu": refs_zu[i]} for i, c in enumerate(clips)]}
    release(mt)
    save_cache(cache_dir, "translation", payload)
    return payload


def stage_tts(device, dtype, cache_dir: Path, translation_result: dict) -> dict:
    cached = load_cache(cache_dir, "tts")
    if cached:
        print("stage 4: reusing cached speech-synthesis results")
        return cached
    try:
        from omnivoice import OmniVoice

        tts = OmniVoice.from_pretrained(TTS_ID, device_map=device, dtype=dtype)
        voice = "female, middle-aged, moderate pitch"  # a designed voice, described in words
        text = translation_result["rows"][0]["cascade_translation"]
        t0 = time.time()
        audio = tts.generate(text, language="en", spk_id=voice)
        seconds = time.time() - t0
        payload = {"seconds": round(seconds, 2), "samples": len(audio), "text": text}
        print(f"stage 4: OmniVoice synthesised {len(audio)} sample(s) in {seconds:.1f}s")
        release(tts)
        save_cache(cache_dir, "tts", payload)
        return payload
    except Exception as err:
        payload = {"skipped": f"{type(err).__name__}: {err}"}
        print(f"stage 4: skipped ({type(err).__name__}: {err})")
        save_cache(cache_dir, "tts", payload)
        return payload


# --------------------------------------------------------------------------- main
def main(argv: list[str] | None = None) -> int:
    here = Path(__file__).resolve().parent
    root = here.parent
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--clips", type=int, default=8, help="number of isiZulu clips to run")
    parser.add_argument("--seed", type=int, default=1, help="clip sampling seed")
    parser.add_argument("--device", default="auto", help="auto, cpu or cuda")
    parser.add_argument("--dtype", default="auto", help="auto, float32, bfloat16 or float16")
    parser.add_argument("--stage", default="all",
                        help="all, lid, asr, mt or tts")
    parser.add_argument("--cache", default=str(root / "data" / "cache"), help="intermediate results directory")
    parser.add_argument("--out", default=str(root / "data" / "cascade_measurement.json"))
    args = parser.parse_args(argv)

    device = args.device
    if device == "auto":
        device = "cuda" if torch.cuda.is_available() else "cpu"
    if args.dtype == "auto":
        dtype = torch.float16 if device == "cuda" else torch.float32
    else:
        dtype = {"float32": torch.float32, "bfloat16": torch.bfloat16,
                 "float16": torch.float16}[args.dtype]
    torch.set_num_threads(max(1, (torch.get_num_threads() or 2)))
    print(f"device: {device} (dtype {dtype})")

    cache_dir = Path(args.cache)
    en_ref = fleurs_sentences("en_us")["raw"]
    en_ref.index = en_ref.index.astype(int)

    # The clip selection is deterministic, so every stage sees the same clips.
    _, meta, pick = fleur_clip_ids("zu_za", "validation", args.clips, args.seed, set(en_ref.index))
    # pick holds DataFrame positions; the FLEURS sentence id is what the results are keyed by.
    clip_ids = [int(meta.loc[i]["id"]) for i in pick]
    print(f"clip ids: {clip_ids}")

    result = {"checked_utc": pd.Timestamp.now("UTC").strftime("%Y-%m-%d %H:%M UTC"),
              "device": device, "clips": len(clip_ids), "seed": args.seed,
              "clip_ids": clip_ids,
              "models": {"language_id": LID_ID, "asr": ASR_ID, "translation": MT_ID, "tts": TTS_ID},
              "gate": GATE}

    stages = ["prep", "lid", "asr", "mt", "tts"] if args.stage == "all" else [args.stage]

    # Stages that need audio load it; the translation stage only needs the cached text.
    if stages[0] == "prep":
        clips = fleurs_clips("zu_za", "validation", n=args.clips, seed=args.seed, only_ids=set(en_ref.index))
        stage_prep(clips, cache_dir)
        clips = load_clips(cache_dir)
    else:
        clips = load_clips(cache_dir)
        if clips is None:
            print("no cached clips: run --stage prep first")
            return 2

    lid_result = asr_result = translation_result = tts_result = None
    for stage in stages:
        if stage == "prep":
            continue
        elif stage == "lid":
            lid_result = stage_lid(clips, device, dtype, cache_dir)
        elif stage == "asr":
            asr_result = stage_asr(clips, device, dtype, cache_dir)
        elif stage == "mt":
            asr_result = asr_result or load_cache(cache_dir, "asr")
            if not asr_result:
                print("stage 3: no cached speech-recognition results; run --stage asr first")
                return 2
            translation_result = stage_translation(clips, en_ref, asr_result, device, dtype, cache_dir)
        elif stage == "tts":
            translation_result = translation_result or load_cache(cache_dir, "translation")
            if not translation_result:
                print("stage 4: no cached translation results; run --stage mt first")
                return 2
            tts_result = stage_tts(device, dtype, cache_dir, translation_result)

    # Merge whatever is cached with whatever this run produced.
    lid_result = lid_result or load_cache(cache_dir, "lid")
    asr_result = asr_result or load_cache(cache_dir, "asr")
    translation_result = translation_result or load_cache(cache_dir, "translation")
    tts_result = tts_result or load_cache(cache_dir, "tts")

    if lid_result:
        result["language_id"] = {k: v for k, v in lid_result.items() if k != "rows"}
    if asr_result:
        wer = wer_cer([m for m in [None]] , [None]) if False else None
        result["speech_recognition"] = {"seconds_per_clip": asr_result["seconds_per_clip"],
                                        "language_tokens": [r["language_token"] for r in asr_result["rows"]]}
    if translation_result:
        result["translation"] = {"chrf": translation_result["chrf"],
                                 "cost_of_asr_errors_chrf_points": translation_result["cost_of_asr_errors_chrf_points"],
                                 "wer": translation_result["wer"], "cer": translation_result["cer"]}
    if tts_result:
        result["tts"] = tts_result

    timing = {}
    if lid_result:
        timing["1 spoken language ID"] = lid_result["seconds_per_clip"]
    if asr_result:
        timing["2 speech recognition"] = asr_result["seconds_per_clip"]
    if translation_result:
        timing["3 translation"] = translation_result["seconds_per_clip"]
    if tts_result and "seconds" in tts_result:
        timing["4 speech synthesis"] = tts_result["seconds"]
    result["timing_seconds_per_clip"] = timing

    # Per-clip detail.
    detail = {}
    if asr_result:
        for r in asr_result["rows"]:
            detail[r["id"]] = {"asr_heard": r["text"], "language_token": r["language_token"]}
    if lid_result:
        for r in lid_result["rows"]:
            detail.setdefault(r["id"], {}).update({"language_id_guess": r["guess"],
                                                   "language_id_confidence": round(r["confidence"], 4),
                                                   "below_gate": r["below_gate"]})
    if translation_result:
        for r in translation_result["rows"]:
            detail.setdefault(r["id"], {}).update({"isiZulu": r["isiZulu"],
                                                   "english_reference": r["english_reference"],
                                                   "cascade_translation": r["cascade_translation"]})
    result["clips"] = [{"id": cid, **detail[cid]} for cid in clip_ids if cid in detail]

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"wrote {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
