# LLM for Africa Camp 2026

**AI and Large Language Models in the African Context** - Days 1 to 5

[![Live app](https://img.shields.io/badge/live%20app-Camp%20Explorer-FF4B2B)](https://llm-for-africa.streamlit.app/)
[![GitHub Pages](https://img.shields.io/badge/static%20site-GitHub%20Pages-2088FF)](https://oumacavin.github.io/llm-for-africa-camp-2026/)
[![Streamlit](https://img.shields.io/badge/hosted%20on-Streamlit%20Community%20Cloud-FF4B2B)](https://share.streamlit.io)
[![Mermaid](https://img.shields.io/badge/diagrams-Mermaid%2011.17.2-8A2BE2)](https://mermaid.js.org)
[![Python](https://img.shields.io/badge/build-Python%203.11-3776AB)](https://www.python.org)
[![Playwright](https://img.shields.io/badge/tests-Playwright-2EAD33)](https://playwright.dev)
[![GitHub Actions](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF)](https://github.com/OumaCavin/llm-for-africa-camp-2026/actions)
[![Hugging Face](https://img.shields.io/badge/models-Hugging%20Face-FFD21E)](https://huggingface.co)
[![MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)

Participant repository for Day 1 (Monday 14 December 2026) of the
[LLM for Africa Camp 2026](https://wits-dc-ai-portal-82558467539.africa-south1.run.app/):
*AI Language Model Development, Training and Data Centres for Africa*, hosted by Wits FEBE, ADU,
AFRISMAT and Ed.Ai-Frica.

The camp builds one project over five days: **a speech-to-speech translator for African
languages**, isiZulu to English first. Day 1 maps which South African languages that translator
can serve today, runs the pretrained cascade on isiZulu speech, and finds where and why it fails.

Everything in `data/` was **measured live** against the Hugging Face Hub on
**15 December 2026**, not copied from the organisers' reference run. Where the two agree, this
repository says so; where they differ, it says that too.

Days 2 to 5 - *Building and training multilingual AI language models*, *Compute power and access to
affordable GPU resources*, *Affordable, energy-efficient and scalable AI data centres* and
*Hands-on AI language model development* - are in the same repository: the organisers' notebooks and
slide decks, the notebook figures redrawn as **Mermaid** diagrams, and a set of **sixty-two raw
Mermaid files** in `diagrams/` covering the architecture and the system design of every stage of
the whole week.

---

## The Camp Explorer

The measurements in this repository are also an application. **Camp Explorer** is an explorable
front door to the coverage matrix, the token tax, the data gap, the cascade on real isiZulu
speech and the sixty-two diagrams: every number on the page is read from a file in `data/` at
build time, and none of them is typed in by hand.

| Deployment | Address | Published by |
|---|---|---|
| **Streamlit app** | <https://llm-for-africa.streamlit.app/> | the repository itself: Streamlit Community Cloud rebuilds it on every push to `main` |
| **Static site** | <https://oumacavin.github.io/llm-for-africa-camp-2026/> | `.github/workflows/pages.yml`, which builds `site/` and publishes it on every push to `main` |

The Streamlit app is the interactive one: six tabs over the same measured files, with the coverage
matrix filterable by language, stage and model. Streamlit Community Cloud serves it privately by
default, so a visitor is asked to sign in with GitHub before the app opens. The static site is the
same content without that step. It runs on Python 3.12; see
[`streamlit_app/README.md`](streamlit_app/README.md) for why the version matters.

The static site has **no runtime dependency at all**: the diagrams are rendered to SVG at build
time, the data is bundled into a single JavaScript file, and the page loads with zero requests
to another origin, from a server or straight off the disk. `scripts/verify_site.py` holds it to
that bar at a desktop width and a phone width, and the same script runs in CI on every push. The
Streamlit app reads those same files, so the two deployments cannot drift apart.

![The Camp Explorer on a desktop](assets/screenshots/camp-explorer-desktop.png)

The coverage matrix, with the evidence behind every cell one click away:

![The coverage matrix](assets/screenshots/camp-explorer-coverage.png)

The sixty-two diagrams, pre-rendered so the page needs no Mermaid at runtime:

![The diagram gallery](assets/screenshots/camp-explorer-diagrams.png)

The same application at a phone width:

![The Camp Explorer on a phone](assets/screenshots/camp-explorer-mobile.png)

---

## What is in this repository

| Path | What it is |
|---|---|
| `site/` | The Camp Explorer static site: the HTML, the stylesheet, the behaviour, the bundled data and the sixty-two pre-rendered diagrams |
| `streamlit_app/` | The Streamlit twin of the same application, with its requirements and its theme |
| `scripts/build_site.py` | Builds the static site from the measured data: renders every `.mmd` to SVG and bundles the payloads |
| `scripts/verify_site.py` | The acceptance tests for the site: no console error, no 404, no external request, at both widths |
| `scripts/check_streamlit_app.py` | The acceptance tests for the Streamlit app: it must render all six tabs in a browser, not merely answer its health endpoint |
| `scripts/capture_screenshots.py` | Takes the screenshots in `assets/screenshots/` from the built site |
| `assets/screenshots/` | The screenshots of the working application |
| `notebooks/Day1_LLMs_in_the_African_Context.ipynb` | The Day 1 lab notebook (organisers' copy, runnable top to bottom in Colab) |
| `notebooks/Day2_Building_and_Training_Multilingual_Language_Models.ipynb` | The Day 2 lab notebook, with its three figures redrawn as Mermaid so they render on GitHub |
| `notebooks/Day3_Compute_Power_and_Affordable_GPUs.ipynb` | The Day 3 lab notebook: inside the GPU, the arithmetic of LLMs, and the training-cost planner |
| `notebooks/Day4_Affordable_Energy_Efficient_AI_Data_Centres.ipynb` | The Day 4 lab notebook: from one GPU rack to a 10 MW campus on the Gauteng Highveld |
| `notebooks/Day5a_Hands_on_isiZulu_Speech_Recognition.ipynb` | The Day 5 lab notebook (Track A): isiZulu speech recognition on your own voice, and a new adapter from scratch |
| `diagrams/` | Sixty-two raw Mermaid files: the architecture and the system design of every stage of Days 2 to 5, the Day 1 translator and the Day 4 data-centre systems |
| `scripts/languages.yaml` | One row per language: the model codes each family would use, and the sign-language row that has no speech path |
| `scripts/coverage.py` | Asks the Hub a factual question per (language, model) pair and records the answer with its evidence |
| `scripts/token_tax.py` | Measures how many more tokens isiZulu needs than English for the same sentences |
| `scripts/data_gap.py` | Counts Wikipedia articles and Vuk'uzenzele sentence pairs per language, live |
| `scripts/cascade_measurement.py` | Runs the four stages on isiZulu speech and measures each one |
| `data/` | The measured results, as CSV and JSON |
| `docs/` | The findings, with sources and the reasoning behind them |
| `assets/` | The camp poster, the slide decks of Days 1 to 5, and the original notebook figures |

## Reproducing the measurements

```bash
pip install -r requirements.txt

# Which languages can the cascade serve today? (no GPU, no model downloads)
python scripts/coverage.py

# How many tokens does isiZulu cost against English? (needs the tokenizers only)
python scripts/token_tax.py --sentences 300

# How much text exists per language? (Hub metadata only)
python scripts/data_gap.py

# Run the cascade on real isiZulu speech and measure every stage.
# The models are large: run one stage per process on a small machine.
python scripts/cascade_measurement.py --clips 8 --stage lid
python scripts/cascade_measurement.py --clips 8 --stage asr
python scripts/cascade_measurement.py --clips 8 --stage mt
```

---

## The coverage matrix

Checked live on the Hugging Face Hub, 15 December 2026. **yes** means the Hub shows evidence that
the model supports the language; **no** means it does not; **FULL** means all four stages have at
least one model.

| Language | SLID-49 | MMS-LID | LID | Whisper | DSFSI | MMS-ASR | ASR | NLLB | MADLAD | AfriNLLB | MT | MMS-TTS | OmniVoice | Sema | TTS | FULL |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **isiZulu** | yes | yes | yes | no | yes | yes | yes | yes | yes | yes | yes | no | yes | yes | yes | **yes** |
| **English** | yes | yes | yes | yes | no | yes | yes | yes | yes | yes | yes | yes | yes | yes | yes | **yes** |
| **isiXhosa** | yes | yes | yes | no | yes | yes | yes | yes | yes | no | yes | no | yes | yes | yes | **yes** |
| **Afrikaans** | yes | yes | yes | yes | no | yes | yes | yes | yes | yes | yes | no | yes | yes | yes | **yes** |
| **Sepedi** | yes | yes | yes | no | no | yes | yes | yes | yes | no | yes | no | yes | yes | yes | **yes** |
| **Sesotho** | yes | yes | yes | no | yes | no | yes | yes | yes | no | yes | no | no | no | no | no |
| **Setswana** | yes | yes | yes | no | yes | no | yes | yes | yes | no | yes | no | yes | no | yes | **yes** |
| **siSwati** | yes | yes | yes | no | no | no | no | yes | yes | no | yes | no | no | no | no | no |
| **Tshivenda** | yes | yes | yes | no | yes | no | yes | no | yes | no | yes | no | no | no | no | no |
| **Xitsonga** | yes | yes | yes | no | yes | yes | yes | yes | yes | no | yes | yes | no | no | yes | **yes** |
| **isiNdebele** | yes | no | yes | no | yes | no | yes | no | yes | no | yes | no | no | no | no | no |
| **Kiswahili** | yes | yes | yes | yes | no | yes | yes | yes | yes | yes | yes | yes | yes | yes | yes | **yes** |

**A full cascade exists for 7 of the 11 spoken official languages**: isiZulu, English, isiXhosa,
Afrikaans, Sepedi, Setswana and Xitsonga (and for Kiswahili, which is not a South African official
language). South African Sign Language is the twelfth official language and has no speech path at
all, so no speech-to-speech translator can serve it.

This matrix reproduces the organisers' reference run of 13 December 2026 **cell for cell**: all 192
cells identical. See [docs/findings.md](docs/findings.md) for the places where the live check and the
reference snapshot disagree, and what causes it.

### Where the gaps are

- **Speech synthesis is the bottleneck.** Four languages have no TTS model at all: Sesotho,
  siSwati, Tshivenda and isiNdebele. OmniVoice's card lists 646 languages and still names none of
  these four; Sema Afro TTS covers 23 languages and covers only isiZulu, isiXhosa and Afrikaans
  among the South African ones.
- **siSwati has no recogniser either.** It is the only spoken official language with neither a
  DSFSI fine-tune nor an MMS adapter, so it fails at two stages.
- **NLLB-200 is missing two languages the translator needs.** Its tokenizer has no token for
  Tshivenda (`ven_Latn`) or isiNdebele (`nbl_Latn`); MADLAD-400 has both.
- **Stock Whisper has no isiZulu token**, and none for isiXhosa, Sepedi, Sesotho, Setswana,
  siSwati, Tshivenda, Xitsonga or isiNdebele either. The DSFSI fine-tune exists precisely because
  of this.

---

## Running the cascade on isiZulu speech

Eight FLEURS clips, the same selection the camp uses (seed 1, restricted to sentences that also
exist in English). Measured live on 15 December 2026.

| Measurement | This run | Organisers' reference run |
|---|---|---|
| Spoken language ID | isiZulu named for **1 of 8**, 7 of 8 in the Nguni family | 1 of 8, 7 of 8 |
| Speech recognition | WER **31.6%**, CER **7.7%** | WER 31.6%, CER 7.5% |
| isiZulu speech to English (full cascade) | chrF++ **42.4** | chrF++ 42.2 |
| isiZulu text to English (perfect ASR) | chrF++ **59.3** | chrF++ 58.8 |
| English text to isiZulu | chrF++ **49.1** | chrF++ 49.2 |
| **Cost of speech-recognition errors** | **16.9 chrF++ points** | 17 chrF++ points |

Every figure reproduces the organisers' reference run within a third of a point.

The two translation rows differ only in stage 2, so the 16.9-point gap is exactly what
speech-recognition errors charge the translation stage. Reading the clips individually
(`data/cascade_measurement.json`), the error starts in **stage 2** on every clip where the cascade
is badly wrong: the recogniser mishears a word, and the translator turns it into fluent English
that says something else. That is why the exercise to find "which stage did the error start in"
is worth doing in breakout rooms - the answer here is the recogniser, every time.

The recogniser also writes `<|en|>` or `<|sw|>` (Kiswahili) before its isiZulu text, because
Whisper has no isiZulu token at all.

---

## Why it fails

Two root causes, both measured here rather than asserted.

### 1. Sub-word splitting

isiZulu is agglutinative: *ngiyabonga* ("I thank you") is one word, built from *ngi-* "I",
*-ya-* present tense, *-bong-* "thank" and *-a*. A tokenizer built mostly from English text has
never seen these parts and chops the word into pieces that mean nothing.

Tokens needed for the same 300 parallel FLEURS sentences, isiZulu against English:

| Tokenizer | isiZulu tokens | English tokens | isiZulu divided by English |
|---|---|---|---|
| NLLB-200 | 11,312 | 9,180 | **1.23** |
| Qwen2.5 (general LLM) | 18,014 | 8,257 | **2.18** |
| GPT-2 (2019) | 19,532 | 8,111 | **2.41** |

A general LLM pays a **2.2x token tax** on isiZulu. NLLB, which was built with African-language
text, pays 1.2x. The same word shows it plainly: `zentelaziyehlukahlukakusuka` takes 7 pieces for
NLLB, 12 for Qwen2.5 and 14 for GPT-2, and only NLLB's pieces are real word parts.

### 2. The data gap

| Language | Wikipedia articles | Vuk'uzenzele pairs with English |
|---|---|---|
| isiZulu | 11,561 | 3,780 |
| English | 6,407,814 | - |
| isiXhosa | 1,883 | 3,804 |
| Afrikaans | 112,518 | 3,801 |
| Sepedi | 8,650 | 3,738 |
| Sesotho | 1,099 | 3,817 |
| Setswana | 1,585 | 3,596 |
| siSwati | 945 | 3,804 |
| Tshivenda | 840 | 399 |
| Xitsonga | 785 | 3,748 |
| isiNdebele | **0 (no Wikipedia edition)** | 297 |
| Kiswahili | 78,587 | - |

English Wikipedia has **554x** as many articles as isiZulu Wikipedia. isiZulu is the most common
home language in South Africa (24.4% of the population, Census 2022) and still has 1.2% of
English's text.

---

## The discussion question

> Should the translator ask the user which language they speak every time, or only when its
> confidence is below the gate? Who is harmed by each choice?

Both choices have a real cost, and they fall on different people. Asking every time puts a small
tax on every speaker, including the confident ones: the cost lands on everyone who wants to
speak, to insure against a model that is right most of the time. Asking only when unsure moves
the cost onto the speakers the model is unsure about, and those are exactly the speakers whose
speech falls outside the model's training distribution: older speakers, speakers with a different
accent, speakers of isiZulu dialects other than the recorded ones, and code-switchers.

Our answer: **ask only when unsure, but make the override cheap and always available**, and treat
a misidentification as a recoverable event rather than a silent one. A wrong language sends speech
to the wrong recogniser and the wrong translation direction, and the user never sees the mistake:
the system simply produces a confident wrong answer. A gate plus an override converts a silent
failure into a correctable one, and a cheap override (one tap, remembered for the session) costs
a confident speaker almost nothing.

The deeper point is that the language-ID model is weakest precisely where the stakes are highest.
Its failure mode is confusion between Nguni languages - isiZulu, isiXhosa, siSwati, isiNdebele -
which share words and click consonants. The people most likely to be misidentified are the people
whose language is least represented in the training data. Asking every time does not fix that; it
only makes the app slower for everyone while leaving the same speakers mis-served behind a
higher-confidence guess.

The honest conclusion for a builder: the gate threshold is a placeholder, not a solution. The
real fix is more isiZulu speech from more isiZulu speakers, which is what the camp's own dataset
on Day 2 is for.

---

## Ethics: the voice data

Day 2 records 12 short isiZulu phrases from every participant for the shared dataset. Voice is
**special personal information** under South Africa's Protection of Personal Information Act
(POPIA, Act 4 of 2013): biometric information, and processing it needs specific authorisation.
The camp's design is consistent with that: recording is voluntary, participants use a code rather
than a name, the recordings stay in the participant's own Colab session, and they are used to test
speech recognition, never to build or copy a voice.

Two things a builder should not lose sight of. First, licence travels with the weights: NLLB-200,
MMS and AfriNLLB are **CC-BY-NC** (fine for a camp, not for a product), MADLAD-400 and Sema Afro
TTS are Apache-2.0, and OmniVoice's code is Apache-2.0 while its weights are CC-BY-NC because of
its training data. Second, "it was public" is not the same as "it is mine to train on": a video
under CC BY still contains voices that are personal information.

---

## Day 2 - Building and training multilingual AI language models

Day 2 (Tuesday 15 December 2026, 15:00-18:00 CAT) is the practical day: the six stages of building
a language model, run end to end on one Creative Commons isiZulu video that you collect yourself. The
organisers' notebook and slide deck are in `notebooks/` and `assets/`.

This repository's own contribution to Day 2 is the diagram set. The three figures that came with
the notebook - the six stages, the video-to-dataset flow and LoRA - are redrawn as Mermaid and put
back into the notebook, so the notebook renders on GitHub instead of showing flat pictures; the
original PNGs stay in `assets/notebook-figures/`. Each diagram is also a standalone `.mmd` file in
`diagrams/`, holding raw Mermaid and nothing else, which GitHub renders on its own.
`diagrams/README.md` lists all nineteen.

They cover the whole session: collecting the data (the collector Space, the dataset row, the three
checks per line, the choice of collector, the licensing decisions), the tokenizer (the pipeline, the
BPE merges, why the lesson pays a lower tax than Day 1), pre-training (the TinyGPT, the training
loop), adaptation (LoRA, full fine-tuning against LoRA, the domain gap in bits per character),
evaluation (the translator, the speech recognition and the round trip), and sharing (what a run
produces and where it goes).

The Day 1 translator - the runtime path of the four models and the data and training loop behind it
- closes the set as `19_translator_architecture.mmd`.

---

## Day 3 - Compute power and access to affordable GPU resources

Day 3 (Wednesday 16 December 2026, 15:00-18:00 CAT) prices the compute: what a GPU actually does
for a transformer, how much memory a model needs to run and to train, and what one training run
costs in FLOPs, hours, watt-hours and rand. The organisers' notebook and slide deck are in
`notebooks/` and `assets/`.

The Day 3 notebook carries no figures of its own, so the diagrams here redraw the systems its
slides and notes describe, in the same raw Mermaid:

- the arithmetic of the hardware: the GEMM that almost all of a transformer is (20), the memory
  hierarchy (21), and the roofline that decides whether a computation is compute-bound or
  memory-bound (22);
- the arithmetic of a model: what inference costs, the weights plus the KV cache (23), what
  training costs, the sixteen bytes per parameter that Adam and mixed precision need (24), and
  what compute costs, 6ND to train and 2N to generate (25);
- the practice: the seven routes to affordable GPUs in Africa (26), the training-cost planner from
  assumptions to rand (27), what fits on which GPU (28), how long each run takes on one, eight or
  6 912 H100s (29), the token tax as a compute tax (30), and the two labs: benchmarking the GPU
  (31) and checking the memory calculator against reality (32).

---

## Day 4 - Affordable, energy-efficient and scalable AI data centres

Day 4 (Thursday 17 December 2026, 15:00-18:00 CAT) follows the compute into a real design: a 10 MW
AI campus on the Gauteng Highveld, from one GPU rack to eight pods. The organisers' notebook and
slide deck are in `notebooks/` and `assets/`, with the five figures of the design - the campus
overview, the pod cutaway, the hot aisle, the power yard and the QGIS siting map - kept as the
organisers drew them.

Day 4's figures are renders and a map rather than diagrams, so they stay pictures. The sixteen new
Mermaid files draw the systems around them: the three levels of the design, rack to pod to campus
(33), the campus and its yards (34), the inside of a pod (35), the direct-to-chip liquid loop (36),
the cooling chain from cold plates to compressors (37), the 2N power architecture (38), the
load-shedding ride-through (39), the QGIS siting criteria (40), the Highveld physics (41), the
efficiency metrics (42), the four levers of affordability (43), the bin-method energy model and
its what-ifs (44), the true cost of a GPU-hour (45), operating the facility with AI (46), the full
course toolchain (47) and the shape of the session (48).

---

## Day 5 - Hands-on AI language model development

Day 5 (Friday 18 December 2026, 15:00-18:00 CAT) is the finale, and it runs two tracks. Track A is
speech: Meta's **MMS** recogniser, the twelve recordings you made on Day 2, and a new isiZulu
adapter trained from random weights. Track B is text: **Qwen2.5-0.5B** adapted to isiZulu with
**LoRA**. This repository holds the Track A notebook, the organisers' slide deck for both tracks,
and the participant's own one-line note about the camp portal's structure page
(`docs/run.appstructure.docx`).

The Day 5 notebook carries no figures, so the fourteen new Mermaid files draw the systems it
describes: the MMS architecture and its per-language adapter (49), the CTC decoding that turns
frames into text (50), WER and CER (51), the three data sources and their licences (52), the lab
pipeline from the baseline to your own voice (53), the surprise of the English and isiXhosa
adapters on isiZulu speech (54), the new adapter trained from random weights (55), how close that
gets to Meta's own adapter (56), and for Track B the LoRA adaptation (57), the before-and-after bits
per character with transfer and forgetting (58), the privacy flow for your recordings (59), the
shape of the week (60), the session plan (61) and where to go next (62).

---

## Licence and attribution

- The Day 1, Day 2, Day 3, Day 4 and Day 5 notebooks in `notebooks/`, the slide decks and the poster in `assets/` and
  the notebook figures in `assets/notebook-figures/` are the organisers' material, reproduced with
  attribution to Ali Denewade, Wits Faculty of Engineering and the Built Environment, and the camp
  hosts. The Day 2 notebook differs from the organisers' copy in one respect only: its three
  figures are Mermaid diagrams instead of embedded pictures. Every code cell is untouched.
- The Mermaid redraws in `diagrams/` and the Mermaid blocks inside the Day 2 notebook are this
  repository's own work, released under the MIT licence (see [LICENSE](LICENSE)).
- Scripts and measurements in `scripts/` and `data/` are this repository's own work and are
  released under the MIT licence (see [LICENSE](LICENSE)).
- Every measured number here was produced by the scripts in this repository against the live
  Hugging Face Hub on 15 December 2026. Re-running them on another day may show different
  numbers, which is the point: the Hub moves.

### Provenance of the camp material

The organisers' files are included byte for byte, except for the Day 2 notebook whose three figures
are replaced by Mermaid diagrams. Anyone can confirm these copies by comparing hashes:

| File here | SHA-256 |
|---|---|
| `notebooks/Day1_LLMs_in_the_African_Context.ipynb` | `9166347557a2e98f702ead5da5c6cf81df8403e58de62e1cef015032ffd652a7` (as published) |
| `notebooks/Day2_Building_and_Training_Multilingual_Language_Models.ipynb` | `40560d2be9645293418235644dfc02858721ebdfe8974497654ccb408b4bfcce` as published `7342957f9dbae65dd83766c70eb0a2686e6bf30d12c71da4eb5c248fac728c20` |
| `assets/LLM-for-Africa-Camp-2026_Day-1_slides.pdf` | `4215d810f5c555bb833a2a8258ea9e22cadfd80e67fdcf93bd6972628640a6aa` |
| `assets/LLM-for-Africa-Camp-2026_Day-2_slides.pdf` | `c70323850525cf3d771077dbde08436bcd22e9d7ab595701a31e239b211ffa10` |
| `notebooks/Day3_Compute_Power_and_Affordable_GPUs.ipynb` | `f785ccc4dc6418f1732ccf37f98a882cb0d24c55a5fa69ba50a555842ae49310` (as published) |
| `assets/LLM-for-Africa-Camp-2026_Day-3_slides.pdf` | `f81430c6f92c18ea88ec8fb69d1bb3b0560fa6a2772f2e075151f50a10fde22d` |
| `notebooks/Day4_Affordable_Energy_Efficient_AI_Data_Centres.ipynb` | `0fbf16c35d675b00ac60e24fe357c2304e8509631ad7361295610f2d2eac5a73` (as published) |
| `assets/LLM-for-Africa-Camp-2026_Day-4_slides.pdf` | `6131da8ae9cb1a021a8787bf7bfb806002c708037429f1f7f64669ec0023d7c0` |
| `notebooks/Day5a_Hands_on_isiZulu_Speech_Recognition.ipynb` | `c228e3844ceaa517520cc39d9fb8c69ea4def317ef768395b72d806eedd840aa` (as published) |
| `assets/LLM-for-Africa-Camp-2026_Day-5_slides.pdf` | `1a244f0d4807aa4ab070d39b4181969f00fb63cf852ed0373b7bff1055bd5c87` |
| `docs/run.appstructure.docx` | `ae668f0aeb9f2c32abd971ea8a7246253adaf98ba859b2f9a45ae5ab9986f39b` (the participant's own note) |
| `assets/poster.png` | `8e78fb73b84471b3febefd03535c289cb4ca4787ad5b599e8ec6b4e7c8786d98` |
| `assets/notebook-figures/six_stages.png` | `ad81b0affac99f6cd76962b423068762e61ca23c42ba2a48e69747d40590e14b` |
| `assets/notebook-figures/data_flow.png` | `94b1c1c7558b999fac95943bce2bc6360c6f48115ee25920171d8645ddfa614f` |
| `assets/notebook-figures/lora.png` | `e00f23328359ef9783ddd9cab9558c1d9c46de366c5c8e5e186fa51dd3b9175b` |
| `assets/notebook-figures/translator-architecture.png` | `68e3f3443112a95ce9365a820c72b4f53793714155be27afed6daac39a5b6c52` |

The notebook copy also carries the embedded reference snapshot and bake-off results that the Day 1
lab cells read, and the translator-architecture diagram of the four-stage cascade. That is why it
is larger than a stripped re-export of the same notebook.

## Sources

- [LLM for Africa Camp 2026 portal, Day 1](https://wits-dc-ai-portal-82558467539.africa-south1.run.app/#/day-1)
- [LLM for Africa Camp 2026 portal, Day 2](https://wits-dc-ai-portal-82558467539.africa-south1.run.app/#/day-2)
- [LLM for Africa Camp 2026 portal, Day 3](https://wits-dc-ai-portal-82558467539.africa-south1.run.app/#/day-3)
- [LLM for Africa Camp 2026 portal, Day 4](https://wits-dc-ai-portal-82558467539.africa-south1.run.app/#/day-4)
- [LLM for Africa Camp 2026 portal, Day 5](https://wits-dc-ai-portal-82558467539.africa-south1.run.app/#/day-5)
- [The camp portal's structure page](https://wits-dc-ai-portal-82558467539.africa-south1.run.app/#/structure) - the link the note in `docs/` points at
- [YouTube collector Space](https://huggingface.co/spaces/alidenewade/youtube-isizulu-dataset) - the Day 2 data collector
- [Voice translation tool Space](https://huggingface.co/spaces/alidenewade/wits-adu-voice-translation-data) - the consented voice collector
- [UBC-NLP/Simba-SLID-49](https://huggingface.co/UBC-NLP/Simba-SLID-49) - spoken language ID
- [dsfsi-anv/whisper-large-v3-turbo-anv-zul](https://huggingface.co/dsfsi-anv/whisper-large-v3-turbo-anv-zul) - isiZulu ASR
- [facebook/nllb-200-distilled-600M](https://huggingface.co/facebook/nllb-200-distilled-600M) - translation
- [k2-fsa/OmniVoice](https://huggingface.co/k2-fsa/OmniVoice) - speech synthesis
- [google/fleurs](https://huggingface.co/datasets/google/fleurs) - the parallel test speech
- [dsfsi/vukuzenzele-sentence-aligned](https://huggingface.co/datasets/dsfsi/vukuzenzele-sentence-aligned) - parallel text
- [wikimedia/wikipedia](https://huggingface.co/datasets/wikimedia/wikipedia) - the text corpus
- [Census 2022 (Stats SA), P0301.4](https://census.statssa.gov.za/assets/documents/2022/P03014_Census_2022_Statistical_Release.pdf) - home languages
- [Constitution Eighteenth Amendment Act 3 of 2023](https://www.gov.za/documents/constitutional-amendments/constitution-eighteenth-amendment-act-3-2023-english-sesotho-27) - SASL as an official language
- [POPIA, Act 4 of 2013](https://www.westerncape.gov.za/education/popia-protection-personal-information-act-2013) - voice as special personal information

## Author

Cavin Otieno ([@OumaCavin](https://github.com/OumaCavin)) - participant, LLM for Africa Camp 2026.
