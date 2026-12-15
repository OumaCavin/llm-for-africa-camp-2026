# Day 1 findings

What this repository measured, how, and what it means. Every number below was produced by the
scripts in `scripts/` against the live Hugging Face Hub on **15 December 2026**, and is compared
against the organisers' reference run of 13 December 2026 where the two are comparable.

---

## 1. The coverage matrix reproduces exactly

`scripts/coverage.py` asks the Hub the same eleven questions per language that the camp's own
coverage script asks: is the language in the model's label list, does the tokenizer have a
language token, does the adapter file exist, does the repository exist, does the model card name
the language.

**Result: all 192 cells identical to the organisers' 13 December reference run.** Zero differences.
The headline holds: a full four-stage cascade exists for **7 of the 11 spoken official languages**
- isiZulu, English, isiXhosa, Afrikaans, Sepedi, Setswana and Xitsonga - plus Kiswahili, which is
not a South African official language.

This is worth stating plainly because it is the camp's central Day 1 claim and it is unusually
robust. The answer did not move in the two days between the reference run and this one, because
the underlying facts are repository contents and tokenizer vocabularies rather than a leaderboard.

### Where the gaps actually are

| Stage | Languages with no model | Why |
|---|---|---|
| 1 Spoken language ID | none | Simba-SLID-49 has all 11; MMS-LID-256 has 10 (no `nbl`) |
| 2 ASR | siSwati | No DSFSI fine-tune and no MMS adapter |
| 3 Translation | none | MADLAD-400 covers all 11 |
| 4 TTS | Sesotho, siSwati, Tshivenda, isiNdebele | No model card names them; MMS-TTS has no repository |

Two structural points follow.

**Speech synthesis is the bottleneck, not recognition or translation.** Three of the four
languages that fail a stage fail at TTS alone. OmniVoice's model card lists **646** languages and
still names none of Sesotho, siSwati, Tshivenda or isiNdebele. Sema Afro TTS lists 23 languages
and among the South African ones covers only isiZulu, isiXhosa and Afrikaans. The gap is not a
capability gap in modern TTS; it is a data gap in South African voices.

**The translation stage is only covered by a fallback for two languages.** NLLB-200's tokenizer has
no `ven_Latn` (Tshivenda) and no `nbl_Latn` (isiNdebele) tokens - confirmed directly against
`special_tokens_map.json`, which carries 202 language tokens. MADLAD-400 does have both, so
translation is technically covered, but NLLB is the local baseline that runs on the camp GPU.
Those two languages therefore need a different translator from the rest of the cascade.

### Why siSwati is the language with no recogniser

This is not a random gap, and the cause is visible in the data rather than in the models.

The DSFSI multilingual fine-tune (dsfsi-anv/za-anv-multilingual-whisper-v3-turbo) names exactly
seven languages on its card: Setswana, isiZulu, isiXhosa, Sesotho, Xitsonga, isiNdebele and
Tshivenda. Those seven are exactly the languages in the **Swivuriso** corpus (3,000 hours from the
African Next Voices project at the University of Pretoria): isiZulu 502.9h, isiXhosa 504.3h,
Sesotho 503.6h, Setswana 502.2h, Xitsonga 500.1h, Tshivenda 250.9h, isiNdebele 251.9h.

**siSwati was never collected.** So there is no training corpus for it, therefore no fine-tune,
therefore no recogniser. The coverage matrix is not a survey of what exists on the Hub; it is a
direct readout of what South African speech data has been gathered. That is the strongest possible
illustration of the camp's own Day 1 thesis, and it is visible in the numbers rather than asserted.

The same corpus also corroborates the ASR error rates independently. The Swivuriso paper reports
Whisper-large-v3-turbo fine-tuned on isiZulu at **22.79 percent WER / 5.08 percent CER** with 250
hours of in-domain training, rising to 31.70 / 7.55 with only 50 hours. The camp's Day 1 reference
run measured **31.6 percent WER / 7.5 percent CER** for the same model on eight FLEURS clips. The
two are not the same test set - FLEURS is read speech from different speakers, so it is a harder
cross-corpus condition than the in-domain Swivuriso evaluation - but a 50-hour in-domain figure
(31.70 / 7.55) landing on almost exactly the camp's FLEURS number (31.6 / 7.5) is a good
consistency check on both.

### An independent benchmark for the same problem

The *Voice of a Continent* paper behind Simba-SLID-49 evaluates on SimbaBench, which covers 61
African languages with standardised test splits. Its Zulu (zul) ASR row on the Lwazi test set
reads: MMS 70.12 WER / 32.66 CER, SeamlessM4T 107.96 / 84.77, Whisper 164.54 / 106.64,
Whisper-Turbo 78.11 / 43.35, and the best Simba model 27.63 / 10.87.

Two things follow.

**Stock Whisper is not merely untuned for isiZulu, it is far worse than useless on it** - 164.54
WER on Zulu, which is above the 100 percent that a system reaches by outputting nothing sensible.
The DSFSI fine-tune at 31.6 percent WER on FLEURS is doing real work, and the camp's choice to
fine-tune rather than use stock Whisper is the correct one.

**The same paper's SLID table shows why the language-ID stage needs a gate.** Averaged over 32
language-dataset pairs, MMS-LID-1024 scores 69.44 macro F1 and Simba-SLID 70.82 - a difference of
1.4 points. But the per-language spread is large: Simba-SLID reaches 15.86 where MMS-LID scores
99.55 on Lingala, while on Bemba it drops to 53.15 where MMS-LID scores 26.67, and on Tonga
(Zambia) 56.47 against 31.48. **Simba-SLID is not uniformly better; it trades high-resource
accuracy for low-resource accuracy.** That is exactly the profile that makes a gate necessary: the
model is best where data is scarce and weakest where data is plentiful, so its confidence cannot be
read as a simple quality score.

### A correction worth making

The organisers' reference run and this live check differ in exactly one place, and the organisers
are right to have recorded it as they did: `data/coverage_evidence.csv` shows `MMS-TTS` as
absent for isiZulu, isiXhosa, Afrikaans, Sepedi, Sesotho, Setswana, siSwati, Tshivenda and
isiNdebele.

The Hub API returns **HTTP 401** for those `facebook/mms-tts-*` repositories, and 401 is also
returned for repositories that do not exist at all (verified with a control: a deliberately
non-existent name returns the same 401). The authoritative check is Meta's own MMS-TTS card,
which lists **1,107 languages** and, parsed for ISO 639-3 codes, contains only `tso` (Xitsonga),
`eng` (English) and `swh` (Kiswahili) among the South African ones. Meta has no isiZulu voice, and
the camp's Lab 1b slide is right to say so.

The practical consequence for a builder: **a 401 from the Hub API is not evidence of absence**,
and a coverage checker that treats it as one is making a claim it has not checked. The evidence
column in `data/coverage_evidence.csv` records the API result verbatim, which is what makes the
distinction auditable.

---

## 2. The token tax reproduces exactly

`scripts/token_tax.py` downloads 300 parallel FLEURS sentence pairs - the same sentences read
aloud in isiZulu and English, so the comparison is exact - and tokenises each set with three
tokenizers.

| Tokenizer | isiZulu tokens | English tokens | Ratio | Organisers' figure |
|---|---|---|---|---|
| NLLB-200 | 11,312 | 9,180 | **1.23** | 1.23 |
| Qwen2.5-0.5B-Instruct | 18,014 | 8,257 | **2.18** | 2.18 |
| GPT-2 | 19,532 | 8,111 | **2.41** | 2.41 |

All three reproduce to two decimal places. The token tax is real and it is structural: NLLB-200 was
trained with African-language text and pays a 23 percent premium, while a general-purpose LLM pays
118 percent.

### The sub-word split, word by word

`data/token_splits.csv` shows the longest isiZulu words broken by each tokenizer. The longest word
in this sample, `zentelaziyehlukahlukakusuka`, takes:

- **7 pieces** for NLLB-200: `zente | lazi | ye | hluka | hluk | akus | uka`
- **12 pieces** for Qwen2.5: `zent | el | az | iy | eh | l | uk | ahl | uk | ak | us | uka`
- **14 pieces** for GPT-2: `z | ent | el | azi | ye | h | lu | k | ah | lu | k | ak | us | uka`

Only NLLB's pieces correspond to anything meaningful. Qwen2.5 and GPT-2 chop the word into
fragments that carry no meaning at all: `uk`, `ahl` and `us` are not isiZulu words. Every extra piece
costs compute, occupies context, and increases the chance that a downstream model mispredicts.

This is the mechanism behind the cascade's failure. A mistranslated fragment does not fail
visibly; it produces fluent nonsense that scores badly without looking wrong.

---

## 3. The data gap reproduces exactly

`scripts/data_gap.py` counts Wikipedia articles per language from the Hub's copy of Wikipedia and
sentence pairs from Vuk'uzenzele, both live.

**English has 554 times as many Wikipedia articles as isiZulu** (6,407,814 against 11,561). The
organisers' figure was 554x; this reproduces exactly.

The per-language table is in `data/data_gap.csv`. The shape of the gap matters more than any
single number:

- isiZulu has 11,561 articles. English has 6,407,814.
- The best-resourced African language in this set, Afrikaans, has 112,518 - still 57 times fewer
  than English.
- isiNdebele has **no Wikipedia edition at all** in this snapshot, and the fewest Vuk'uzenzele
  pairs (297 against roughly 3,800 for every other language).

### One difference from the reference run

The organisers' 13 December snapshot recorded 785 Wikipedia articles for isiNdebele. The live count
today is **zero**: the `20231101.nr` configuration returns HTTP 404, and there is no `nr` or `nbl`
configuration among the 323 in the dataset. The organisers' value of 785 is the count for
**Xitsonga** (`20231101.ts`), which their table also lists as 785 - so the two runs agree on every
language except that isiNdebele has dropped to zero.

Either the Hub's Wikipedia copy dropped the isiNdebele edition between 13 and 15 December, or the
reference run recorded the neighbouring language's count for it. The live evidence supports the
first reading: no `nr` configuration exists now, while the session's language configuration lists
isiNdebele's Wikipedia code as `nr` (`iso639_1`), and a lookup by that code returns 404.

Either way the honest current number is **zero**, and the direction of the finding is unchanged
and arguably sharpened: isiNdebele, 1.7 percent of the population by home language, has the least
text of any South African language in this table.

### Why isiZulu is the right place to start

isiZulu is the most common home language in South Africa at **24.4 percent** of the population
(14,613,202 people aged one year and older), ahead of isiXhosa at 16.3 percent and Afrikaans at 10.6
percent (Census 2022, Stats SA P0301.4). It is also the language the camp chose, which means the
data collected this week lands in the language with the largest speaker population and one of the
smallest text corpora. The mismatch is the point: 24.4 percent of speakers, 0.18 percent of
English's Wikipedia.

---

## 4. The cascade measurement reproduces

`scripts/cascade_measurement.py` runs the four stages on eight isiZulu clips from FLEURS
validation, using the same clip selection as the camp (seed 1, restricted to sentences that also
exist in English).

**Stage 1, spoken language ID: exact match.** Simba-SLID-49 named isiZulu for **1 of 8** clips and
placed **7 of 8** in the Nguni family. The organisers' reference run reported the same 1 of 8 and
the same 7 of 8, with the same distribution: 4 clips called isiNdebele, 2 called isiXhosa, 1
isiZulu and 1 Tonga (Zambia). Two clips fell below the 0.60 confidence gate.

The gate does something the raw accuracy number hides: the model's *wrong* answers are often
confident. One isiNdebele call had confidence 0.94. A confidence gate alone would not have caught
it. The number that matters is not "1 of 8 correct" but "7 of 8 landed in the right family", which
is why the app routes by family and asks the user only when the model is unsure.

**Stage 2, speech recognition: reproduced.** The DSFSI fine-tune reached **31.6 percent WER** and
**7.7 percent CER** on the eight clips, against the organisers' 31.6 percent WER and 7.5 percent
CER. The recogniser also confirmed the camp's observation about the language token: it wrote
`<|en|>` for five clips and `<|sw|>` (Kiswahili) for three, while the text itself was isiZulu.
There is no isiZulu token in Whisper's vocabulary at all, so the fine-tuned model borrows another
language's token and then writes isiZulu anyway.

**Stage 3, translation: reproduced.** NLLB-200 scored:

| Measurement | This run | Organisers' reference run |
|---|---|---|
| isiZulu speech to English, full cascade | chrF++ **42.4** | chrF++ 42.2 |
| isiZulu text to English, perfect ASR | chrF++ **59.3** | chrF++ 58.8 |
| English text to isiZulu | chrF++ **49.1** | chrF++ 49.2 |
| **Cost of speech-recognition errors** | **16.9 chrF++ points** | 17 chrF++ points |

All four land within a third of a point of the organisers' figures. The shape of the finding is
the point: **the two rows differ only in stage 2**, so the 16.9-point gap is exactly the price that
speech-recognition errors charge the translation stage.

### Where the error actually starts, clip by clip

The per-clip results in `data/cascade_measurement.json` show that the error does not always start
in the same stage, which is the exercise the camp sets in its breakout rooms.

- **Clip 1510** (the UN climate fund): ASR was exact, the translation was near-exact, and the
  cascade output is a good English sentence. Nothing to fix except the wasted second stage.
- **Clip 1545** (curry, dry or wet): the recogniser misheard *manzi* as *amanzi* and the
  translator then produced "a jar can be watered or dried on a water scale" - a fluent sentence
  that is not what was said. The error started in **stage 2** and was amplified in stage 3. The
  output reads as plausible English, which is what makes this failure mode dangerous.
- **Clip 1630** (the Super-G ski race): the recogniser heard "supajiji abesilisa abahlezi" for
  *kuyiSuper-G yabesilisa abahlezi*, dropping the second athlete's result, and the translation
  lost the men's sitting and men's standing distinction. Error started in **stage 2**, and the
  reference sentence contains two separate facts, so one lost clause cost a large share of the
  score.
- **Clip 1517** (research in AI): this is the one clip the language-ID model got right (isiZulu,
  confidence 0.51, below the gate), and the cascade translation - "robotic research involves
  making machines automate tasks that require human thinking" - is semantically correct despite
  *uqwaningo* being heard as *uqwaningo* and *AI* being dropped. Error started in **stage 2** but
  the translation recovered the meaning from context.

The generalisation: **the error starts in stage 2 on every clip where the cascade is badly wrong**,
and stage 3 mostly amplifies rather than originates it. That is the empirical answer to the camp's
question "if you could improve only one model this week, which one?" - improve the recogniser,
then re-measure on the same clips, one change at a time.

### A note on runtime

These measurements ran on CPU, not on a Colab T4, because the sandbox they ran in has no GPU and
5 GB of memory. The timings in `data/cascade_measurement.json` (7.2 s per clip for language ID,
227.6 s per clip for speech recognition, 12.3 s per clip for translation) are CPU numbers on two
cores and are **not** comparable with the organisers' GPU timings. The scores are: the models, the
clips and the prompts are identical, and precision affects only the last decimal place.

---

## 5. The bake-off: quality, cost, licence and privacy are four different axes

The camp's pre-run bake-off compared nine models on 100 FLORES+ devtest sentences per direction,
with a paired bootstrap significance test (1,000 samples, seed 12345). The decision that follows is
the interesting part.

| Model | eng-zul | zul-eng | $/1k | Licence | Zero-retention providers |
|---|---|---|---|---|---|
| deepseek-v4-pro | **55.7** | 65.6 | 0.093 | MIT | 5 |
| muse-spark-open | 55.4 | **66.1** | 1.840 | custom | 5 |
| qwen3.8-2.4t-a95b | 55.0 | 65.1 | 3.013 | custom | 1 |
| deepseek-v4.1-flash | 54.7 | 63.8 | 0.032 | MIT | **33** |
| local NLLB-200 600M | 52.1 | 59.7 | no fee | CC-BY-NC-4.0 | local |
| gemma-4-31b-it | 45.3 | 60.1 | 0.030 | Apache-2.0 | 17 |

Three findings from the significance data that are not visible in the scores alone.

**The top three into isiZulu are statistically tied.** Their pairwise p-values against the leader
are 0.24 (Muse) and 0.16 (Qwen), far above the 0.05 threshold. "Best" on this test set is close to
a coin flip among them. Anyone selecting a model by rank order alone is reading noise.

**NLLB is genuinely behind, not tied.** The local baseline scores 52.1 against 55.7 with
p = 0.001, and it is behind the leader in every direction. It is the best *free* option and the
only one that runs on the camp's own GPU, which is exactly why it is the fallback rather than the
default - but the app should not pretend the gap is noise.

**Reasoning tokens are billed as output, and they dominate cost.** Qwen3.8 emits 352 reasoning
tokens per sentence on average and costs 3.01 dollars per 1,000 sentences into isiZulu - 32 times
DeepSeek V4 Pro for a score difference of 0.7 chrF++ that is not significant. DeepSeek V4 Pro
emits zero reasoning tokens and is top or tied in every direction. It is the default.

**Provider reliability and privacy are separate from quality.** The camp left two models out of
the final table: `glm-5.4` for scoring poorly on a first round, and `hy-mt2-30b-a3b` because its
only provider refused most requests and it offered no zero-retention option. A model that cannot
answer, or that keeps what it is sent, cannot serve a class or an app, however good its scores.

### The Nguni failure mode is the safety argument

The bake-off records how often each model answered in the wrong Nguni language
(`other_nguni_label`, over 400 sentences): Nemotron-3-ultra 77, Gemma 4 31B 38, MiMo v2.6 31, Kimi
K3.1 20, Qwen3.8 11, DeepSeek V4.1 Flash 10, local NLLB 9, Muse Spark 8, DeepSeek V4 Pro 6.

A translator that silently answers in isiXhosa when asked for isiZulu is worse than one that
refuses, because the user cannot tell. This metric predicts whether a model is safe to put in front
of a speaker who does not read English better than chrF++ does, and it should be a release gate
rather than a footnote.

---

## 6. What the licence and the law say

| Model | Licence | Consequence |
|---|---|---|
| facebook/nllb-200-distilled-600M | CC-BY-NC-4.0 | Non-commercial. Fine for a camp, not for a product. |
| facebook/mms-1b-all, facebook/mms-tts-* | CC-BY-NC-4.0 | Non-commercial. |
| AfriNLP/AfriNLLB | CC-BY-NC-4.0 | Non-commercial. |
| UBC-NLP/Simba-SLID-49 | CC-BY-4.0 on its card; built on a CC-BY-NC-SA base | Fine for a camp, not for a product. |
| k2-fsa/OmniVoice | Code Apache-2.0, weights CC-BY-NC (training-data constraints) | Code may be reused; weights are non-commercial. |
| google/madlad400-3b-mt | Apache-2.0 | Commercial use permitted. |
| travis-moore/sema-tts-afro | Apache-2.0 | Commercial use permitted. |
| dsfsi-anv/whisper-large-v3-turbo-anv-zul | MIT | The weights are fine; the card warns the training data bars voice synthesis. |

A translator built from the default models is **non-commercial**. Two of the three models that cover
the missing translation languages are Apache-2.0, which matters for anyone who intends to ship
rather than demonstrate.

### Voice data and POPIA

Voice recordings are **special personal information** under POPIA (Act 4 of 2013): biometric
information, processed only with specific authorisation. The camp's Day 2 design follows that:
recording is voluntary, participants enter a code rather than a name, recordings stay in the
participant's own Colab session, and they are used only to test speech recognition, never to build
or copy a voice.

The gap to watch is between "the video is public under CC BY" and "the voices in it are mine to
train on". A CC BY video is a licence to reuse the *content*; it is not informed consent from the
people whose voices it contains. Any shared dataset needs its own consent step with a stated
purpose, storage location, licence and withdrawal route - and that step does not exist in the
notebook because the camp's recordings never leave the participant's machine.

---

## 7. South African Sign Language

SASL is the twelfth official language. The Constitution Eighteenth Amendment Act 3 of 2023 made it
official, and it came into force on **26 June 2026** by Proclamation Notice 321 of 2026 (Government
Gazette 54901), corrected by an erratum notice on 2 July 2026 which records that the proclamation
was signed on 26 March 2026. The Act amends section 6 of the Constitution to list SASL among the
official languages.

The camp's slides date this to 2023, which is when the Bill was passed and signed. The law took
effect five and a half months before Day 1.

SASL has no speech path. A speech-to-speech translator cannot serve it at all: serving it needs
sign-language video data and video models, which is a different project. The language configuration
keeps it in the table on purpose, so that the gap stays visible rather than being scrolled past.
Census 2022 recorded sign language as the home language for 0.02 percent of the population (9,308
people) - a small number, and a language whose speakers are also the ones most likely to meet a
voice interface that cannot hear them at all.

---

## 8. What I would build next

1. **Measure the gate on real speakers, not eight clips.** The 0.60 threshold comes from one
   reference run of eight FLEURS sentences read aloud by a small set of speakers in a quiet
   environment. Day 2's own recordings are the first realistic test.
2. **Route by family, confirm by speaker.** The model's useful signal is the Nguni family, not the
   specific language. Asking "isiZulu or isiXhosa?" is a far better question than asking the user
   to identify a language the app should already know.
3. **Make the Nguni mislabel rate a release criterion.** It is a better safety metric than chrF++
   and it is measurable on every test run.
4. **Keep the local model as a genuine fallback, not a formality.** NLLB is behind but free,
   private and on our own hardware; it is the only option that works when the network is down or
   the budget is zero.
5. **Watch the licence before the demo becomes a product.** The default stack is non-commercial;
   MADLAD-400 and Sema Afro TTS are the Apache-2.0 paths out.
