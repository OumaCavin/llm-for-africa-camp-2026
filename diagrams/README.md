# Diagrams

Every file in this folder is **raw Mermaid**: the diagram type on the first line, the diagram and
nothing else. No Markdown wrappers, no code fences, no headings, so GitHub renders each `.mmd` file
as a diagram when you open it.

The three figures that came with the Day 2 notebook - the six stages, the video-to-dataset flow and
LoRA - are redrawn here and put back into the notebook as Mermaid blocks, so the notebook renders
on GitHub instead of showing flat pictures. The original PNGs stay with the rest of the organisers'
material in `assets/notebook-figures/`. The same source drives both, so a change to a `.mmd` file
can be copied straight back into the notebook.

| File | What it shows | Where it comes from |
|---|---|---|
| `01_six_stages.mmd` | The six stages of building a language model, and where the practical runs each one | Day 2 notebook, the figure above the stage table |
| `02_data_flow.mmd` | From an openly licensed YouTube video to your private dataset and into Colab | Day 2 notebook, the figure after the two collectors |
| `03_lora.mmd` | LoRA: a frozen weight matrix plus a trainable low-rank update | Day 2 notebook, the figure in the adaptation section |
| `04_hf_space_architecture.mmd` | The collector Space: download, captions, sound, translation, voice, upload | Day 2 slides, Practical 1 |
| `05_dataset_row.mmd` | What one row of the dataset holds | Day 2 notebook, section 1 |
| `06_data_checks.mmd` | The three checks per line, the clean-up and the train/test split | Day 2 notebook, section 1 |
| `07_tokenizer_pipeline.mmd` | From the corpus to a trained BPE tokenizer and the token tax | Day 2 notebook, section 2 |
| `08_bpe_merges.mmd` | The five BPE merge steps on the toy corpus | Day 2 notebook, section 2 |
| `09_transformer_architecture.mmd` | The TinyGPT: embeddings, six blocks, head and loss | Day 2 notebook, section 3 |
| `10_training_loop.mmd` | The training loop, the learning-rate schedule, and how over-fitting shows | Day 2 notebook, section 3 |
| `11_adaptation_paths.mmd` | Full fine-tuning against LoRA, with the measured bits per character | Day 2 notebook, section 4 |
| `12_evaluation_pipeline.mmd` | Scoring the machines against your corrections, and the round trip | Day 2 notebook, section 5 |
| `13_bpc_domains.mmd` | The domain gap between written and spoken isiZulu | Day 2 notebook, section 4 |
| `14_collectors_choice.mmd` | Why the YouTube collector today, and where POPIA applies | Day 2 notebook, section 0 |
| `15_licensing_and_consent.mmd` | Licence, credit, privacy and the dataset card | Day 2 notebook, section 0 |
| `16_sharing_outputs.mmd` | What a run produces, and where it goes | Day 2 notebook, section 6 |
| `17_token_tax_explained.mmd` | Why the lesson pays a lower token tax than Day 1 | Day 2 notebook, section 2 |
| `18_session_map.mmd` | The shape of the three-hour session | Day 2 notebook, session plan |
| `19_translator_architecture.mmd` | The Day 1 translator: the runtime path and the data and training loop | Day 1 notebook, the translator figure |

| `20_gemm.mmd` | Almost all of a transformer is matrix multiplication: Y = X · W and its 2mkn FLOPs | Day 3 slides, lecture 1 |
| `21_memory_hierarchy.mmd` | The memory hierarchy: HBM/GDDR, on-chip SRAM, registers and tensor cores | Day 3 slides, lecture 1 |
| `22_roofline.mmd` | The roofline: compute-bound or memory-bound | Day 3 slides, lecture 1 |
| `23_inference_memory.mmd` | Memory to run a model: weights, KV cache and the four precisions | Day 3 slides, lecture 2 |
| `24_training_memory.mmd` | Memory to train a model: the sixteen bytes per parameter, LoRA and QLoRA | Day 3 slides, lecture 2 |
| `25_compute_model.mmd` | Compute to train (6ND) and to generate (2N), Chinchilla and the African multiplier | Day 3 slides, lecture 2 |
| `26_gpu_access_routes.mmd` | The seven routes to affordable GPUs, and the efficiency that multiplies them | Day 3 slides, lecture 2 |
| `27_training_cost_planner.mmd` | The training-cost planner, from assumptions to rand | Day 3 slides, lab 3c |
| `28_what_fits_where.mmd` | What fits where: inference and training memory against the hardware | Day 3 slides, lab 3b |
| `29_scale_wall_clock.mmd` | How long each run takes on one, eight or 6 912 H100s | Day 3 slides, lab 3c |
| `30_token_tax_compute_tax.mmd` | The token tax as a compute tax: what an answer costs in each language | Day 3 slides, lab 3c |
| `31_gpu_benchmark.mmd` | Benchmarking your GPU against the datasheet, and the MFU it reaches | Day 3 slides, lab 3a |
| `32_quantisation_check.mmd` | The memory calculator against reality, from fp32 to 4-bit | Day 3 slides, lab 3b |

The set covers the whole session: collecting the data (`04`, `05`, `06`, `14`, `15`), the tokenizer
(`07`, `08`, `17`), pre-training a model (`09`, `10`), adaptation (`03`, `11`, `13`), evaluation
(`12`) and sharing (`16`), with the six stages (`01`) and the session map (`18`) for the shape of
the day and the Day 1 translator (`19`) for the project it all serves.

Day 3 has no figures of its own, so its thirteen diagrams redraw the systems the Day 3 slides
and notes describe: the GEMM that almost all of a transformer is (`20`), the memory hierarchy and
the roofline (`21`, `22`), the memory and compute arithmetic of a model (`23`, `24`, `25`), the
routes to affordable GPUs (`26`), the cost planner (`27`), what fits where (`28`), the wall-clock
times (`29`), the token tax as a compute tax (`30`), and the two labs (`31`, `32`).

All of them are this repository's own work and are released under the MIT licence; the content is
the organisers' camp material, credited in the main README.
