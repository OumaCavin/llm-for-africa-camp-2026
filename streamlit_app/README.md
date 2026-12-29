# Camp Explorer - Streamlit deployment

The Streamlit twin of the **Camp Explorer** static site in `site/`. Both read the same
measured files in `data/`, so the two cannot drift apart.

## What it shows

| Tab | The measurement behind it |
|---|---|
| Coverage | The coverage matrix from `data/coverage_matrix.csv`, one row per language |
| Token tax | `data/token_tax.csv`: the same 300 parallel FLEURS sentences, counted with three tokenizers |
| Data gap | `data/data_gap.csv`: Wikipedia articles and Vuk'uzenzele parallel pairs per language |
| Cascade | `data/cascade_measurement.json`: eight isiZulu clips through all four stages |
| Day 5 | `data/camp_reference_runs.json`: the organisers' reference run, transcribed |
| Diagrams | The 62 Mermaid files in `diagrams/`, rendered to SVG by `scripts/build_site.py` |

## The Python version it runs on

**Set the Python version to 3.12 in the Streamlit Community Cloud settings.** That is the
interpreter this app was tested against, and it is the one the pinned wheels in
`requirements.txt` are built for. On Python 3.13 or 3.14 the older pins have no matching
wheel, pip falls back to building them from source, and the app fails to start with "Error
running app".

The requirements carry both sets behind environment markers: the tested pins below Python 3.13,
and a newer set with wheels for 3.13 and 3.14 above it. Either way the install resolves; the
3.12 path is the one the CI job exercises.

## Publishing it on Streamlit Community Cloud

**It is published: <https://llm-for-africa.streamlit.app/>.** The repository is the source of
truth, so the app redeploys itself on every push to `main`. Publishing it was a one-time step
that needed the repository owner's GitHub account:

1. Sign in at <https://share.streamlit.io> with the GitHub account that owns
   `OumaCavin/llm-for-africa-camp-2026`.
2. Choose **Deploy an existing app** and point it at this repository.
3. Set the **branch** to `main` and the **entrypoint** to `streamlit_app/app.py`.
4. Press **Deploy**. Streamlit installs `streamlit_app/requirements.txt`, starts the
   app and gives it a `*.streamlit.app` address.

Nothing else has to be configured: `.streamlit/config.toml` sets the theme and turns
off usage statistics, and `requirements.txt` pins the three packages the app imports.

## Running it locally

```bash
pip install -r streamlit_app/requirements.txt
streamlit run streamlit_app/app.py
```

The app reads the repository root two levels up, so it finds `data/` and `diagrams/`
whether it is started from the repository root or from inside `streamlit_app/`.

## What it does not do

It does not re-run the measurements. The Hugging Face queries and the four-stage
cascade are expensive and were run once, by `scripts/coverage.py` and
`scripts/cascade_measurement.py`, and their results are committed in `data/`. The app
renders those committed files; it never invents a number.
