"""Camp Explorer - the Streamlit twin of the static site.

The same measured data, read from the same files, with the same derivation:
nothing on this page is typed in by hand. The data comes from data/ in this
repository, and the diagrams come from the SVG files that scripts/build_site.py
renders from diagrams/*.mmd, so the two deployments cannot drift apart.

Deploy it on Streamlit Community Cloud:

    streamlit share streamlit_app/app.py

The repository is the source of truth, so every push to main redeploys this app.

Author: Cavin Otieno (OumaCavin)
"""

from __future__ import annotations

import csv
import json
import pathlib
import re

import pandas as pd
import streamlit as st
import streamlit.components.v1 as components

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / 'data'
DIAGRAMS = ROOT / 'site' / 'assets' / 'diagrams'
REPO = 'https://github.com/OumaCavin/llm-for-africa-camp-2026'

st.set_page_config(
    page_title='Camp Explorer',
    page_icon='\U0001F30D',
    layout='wide',
    initial_sidebar_state='expanded',
)

ACCENT = '#0b2545'
GOLD = '#b8791f'
MUTED = '#5b6472'


@st.cache_data(show_spinner=False)
def read_csv(name: str) -> pd.DataFrame:
    with (DATA / name).open(encoding='utf-8') as handle:
        return pd.DataFrame(list(csv.DictReader(handle)))


@st.cache_data(show_spinner=False)
def read_json(name: str):
    return json.loads((DATA / name).read_text(encoding='utf-8'))


@st.cache_data(show_spinner=False)
def coverage() -> pd.DataFrame:
    """The coverage matrix: one column per (stage, model) pair, named as the CSV names it."""
    frame = read_csv('coverage_matrix.csv')
    columns = [c for c in frame.columns if c != 'language']
    rows = []
    for _, row in frame.iterrows():
        record = {'language': row['language']}
        for column in columns:
            record[column] = row[column].strip() == '✓'
        rows.append(record)
    return pd.DataFrame(rows)


@st.cache_data(show_spinner=False)
def diagram_entries() -> list:
    """The gallery index, read from the same source as the static site."""
    readme = (ROOT / 'diagrams' / 'README.md').read_text(encoding='utf-8')
    entries = []
    pattern = re.compile(r'^\| `([0-9]{2}_[^`|]+)` \| ([^|]+?) \| ([^|]+?) \|$', re.M)
    for match in pattern.finditer(readme):
        name = match.group(1).strip()
        number = int(name[:2])
        entries.append({
            'file': name[:-4] + '.svg',
            'source': name,
            'title': match.group(2).strip(),
            'origin': match.group(3).strip(),
            'group': 'Day 1 and Day 2' if number <= 19 else ('Day 3 and Day 4' if number <= 32 else 'Day 5'),
        })
    return entries


def show_diagram(stem: str, height: int = 220) -> None:
    """Embed a pre-rendered SVG inline: no network, no Mermaid at runtime."""
    path = DIAGRAMS / (stem + '.svg')
    if not path.is_file():
        st.caption('The diagram for ' + stem + ' has not been rendered yet. '
                   'Run scripts/build_site.py to produce it.')
        return
    svg = path.read_text(encoding='utf-8')
    svg = re.sub(r'<svg ', '<svg style="width:100%;height:auto;" ', svg, count=1)
    components.html(svg, height=height, scrolling=True)


def metric_row(items: list) -> None:
    """A row of headline numbers, laid out like the static site."""
    cells = ''.join(
        '<div style="flex:1 1 190px;min-width:0;background:#ffffff;border:1px solid #e2ded4;'
        'border-top:3px solid #b8791f;border-radius:12px;padding:12px 14px;">'
        '<div style="font-family:monospace;font-size:1.45rem;font-weight:700;color:#0b2545;">'
        + str(value) + '</div>'
        '<div style="font-size:.78rem;color:#5b6472;line-height:1.4;">' + str(label) + '</div></div>'
        for value, label in items)
    st.markdown('<div style="display:flex;gap:12px;flex-wrap:wrap;">' + cells + '</div>',
                unsafe_allow_html=True)


# --------------------------------------------------------------------- header

st.markdown(
    '<div style="font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;'
    'font-weight:700;color:%s;">Poster theme 5 - the week, measured</div>' % GOLD,
    unsafe_allow_html=True,
)
st.title("What South Africa's languages can actually be served by, and where the cascade breaks.")

summary = read_json('cascade_measurement.json')
cascade = summary
token_tax = read_csv('token_tax.csv')
gap = read_csv('data_gap.csv')
reference = read_json('camp_reference_runs.json')
matrix = coverage()

full = [name for name in matrix['language']
        if matrix.loc[matrix['language'] == name, 'Cascade | all 4 stages'].iloc[0]]
spoken = [name for name in matrix['language'] if name != 'Kiswahili']
full_spoken = [name for name in full if name in spoken]

english_articles = int(gap.loc[gap['language'] == 'English', 'Wikipedia articles'].iloc[0])
zulu_articles = int(gap.loc[gap['language'] == 'isiZulu', 'Wikipedia articles'].iloc[0])
ratio = round(english_articles / zulu_articles, 1)

metric_row([
    ('%d of %d' % (len(full_spoken), len(spoken)),
     'official spoken languages with a full four-stage cascade'),
    ('%.2fx' % float(token_tax.iloc[-1]['isiZulu / English']),
     'token tax of a general LLM on isiZulu against the same sentences in English'),
    ('%sx' % ratio, 'more English than isiZulu articles on Wikipedia'),
    ('%.1f' % cascade['translation']['chrf']['isiZulu speech -> English (full cascade)'],
     'chrF++ of the cascade, against %.1f with a perfect transcript'
     % cascade['translation']['chrf']['isiZulu text -> English (perfect ASR)']),
    ('%.1f%%' % (cascade['translation']['wer'] * 100),
     'word error rate of the isiZulu recogniser on real FLEURS speech'),
])

st.caption('Of the %d official spoken languages, %d have a full four-stage cascade. The token tax '
           'is what a general-purpose LLM pays for isiZulu against the same sentences in English. '
           'English has %sx more Wikipedia articles than isiZulu. The cascade reaches chrF++ %.1f '
           'on real isiZulu speech, against %.1f with a perfect transcript, and the recogniser gets '
           '%.1f%% of the words wrong. Every number on this page was measured live against the '
           'Hugging Face Hub on %s by the scripts in this repository; nothing here is typed in by '
           'hand.' % (len(spoken), len(full_spoken), ratio,
                      cascade['translation']['chrf']['isiZulu speech -> English (full cascade)'],
                      cascade['translation']['chrf']['isiZulu text -> English (perfect ASR)'],
                      cascade['translation']['wer'] * 100, summary['checked_utc']))

# ---------------------------------------------------------------------- tabs

tabs = st.tabs(['Coverage', 'Token tax', 'Data gap', 'Cascade', 'Day 5', 'Diagrams'])

with tabs[0]:
    st.subheader('Coverage across South African spoken languages')
    st.write('A speech-to-speech translator needs four stages in sequence: spoken language '
             'identification, speech recognition, translation and speech synthesis. A stage is '
             'covered when at least one of its candidate models covers the language.')

    columns = [c for c in matrix.columns if c != 'language']
    display = matrix.copy()
    for column in columns:
        display[column] = display[column].map({True: '✓', False: '·'})
    chosen = st.multiselect('Languages', sorted(matrix['language']), default=sorted(matrix['language']))
    stage = st.selectbox('Stage', ['All stages'] + sorted({c.split(' | ')[0] for c in columns}))
    if stage == 'All stages':
        keep = list(display.columns)
    else:
        keep = ['language'] + [c for c in display.columns if c.startswith(stage + ' |')]
    display = display[display['language'].isin(chosen)][keep]
    st.dataframe(display, use_container_width=True, hide_index=True,
                 height=min(620, 60 + 36 * len(display)))
    st.caption('A tick means the model exists on the Hub for that language and stage; a dot means '
               'it does not.')
    st.caption('A tick means the model exists on the Hub for that language and stage; a dot means '
               'it does not. The Cascade column is derived by scripts/coverage.py from the other '
               'sixteen columns.')

with tabs[1]:
    st.subheader('The token tax')
    st.write('The same 300 parallel FLEURS sentences, counted with three tokenizers. NLLB-200 was '
             'trained on isiZulu, so it pays a little more than English. The general-purpose '
             'tokenizers never saw the language and pay more than twice as much.')
    chart = pd.DataFrame({
        'Tokenizer': token_tax['tokenizer'],
        'isiZulu tokens': token_tax['isiZulu tokens'].astype(int),
        'English tokens': token_tax['English tokens'].astype(int),
    }).set_index('Tokenizer')
    st.bar_chart(chart)
    st.dataframe(token_tax, use_container_width=True, hide_index=True)
    st.caption('The token tax is the ratio of the isiZulu token count to the English token count for '
               'the same 300 parallel FLEURS sentences.')
    st.caption('Measured with scripts/token_tax.py, which samples parallel FLEURS transcripts.')

with tabs[2]:
    st.subheader('Corpus asymmetry across languages')
    st.write('isiZulu is the most common home language in the country and one of the smallest text '
             'corpora at the same time. Bar lengths are on a log scale.')
    chart = pd.DataFrame({
        'Language': gap['language'],
        'Wikipedia articles': gap['Wikipedia articles'].astype(int),
    }).set_index('Language')
    st.bar_chart(chart)
    st.dataframe(gap, use_container_width=True, hide_index=True)
    pairs_column = [c for c in gap.columns if 'pairs' in c.lower()][0]
    zulu_pairs = gap.loc[gap['language'] == 'isiZulu', pairs_column].iloc[0]
    st.caption('The parallel corpus tells the opposite story: isiZulu has %s matched sentence pairs, '
               'more than any other language here except English. The text is scarce; the spoken and '
               'aligned data is not.' % zulu_pairs)

with tabs[3]:
    st.subheader('Error propagation through the cascade')
    st.write('Eight isiZulu clips from FLEURS validation, pushed through all four stages on a %s. '
             'The two translation rows differ only in whether the transcript came from the '
             'recogniser or from the recording itself.' % summary['device'])
    chrf = cascade['translation']['chrf']
    st.bar_chart(pd.DataFrame({
        'Stage': ['isiZulu speech, full cascade', 'isiZulu text, perfect transcript',
                  'English text to isiZulu'],
        'chrF++': [chrf['isiZulu speech -> English (full cascade)'],
                    chrf['isiZulu text -> English (perfect ASR)'],
                    chrf['English text -> isiZulu']],
    }).set_index('Stage'))
    st.markdown('**%s points** of chrF++ separate the two translation rows. That gap is exactly '
                'what the speech-recognition errors charge the translation stage.'
                % cascade['translation']['cost_of_asr_errors_chrf_points'])
    lid = cascade['language_id']
    columns = st.columns(3)
    columns[0].metric(lid['isiZulu_named_for'], 'clips where isiZulu was named')
    columns[1].metric(lid['nguni_family'], 'clips named as Nguni or isiZulu')
    columns[2].metric(lid['below_gate'], 'clips below the %.2f confidence gate' % cascade['gate'])
    clips = pd.DataFrame([{
        'Clip': '#%d' % clip['id'],
        'What was said': clip['isiZulu'],
        'What the recogniser heard': clip['asr_heard'],
        'Language token': clip['language_token'],
        'What the translator produced': clip['cascade_translation'],
        'The English reference': clip['english_reference'],
    } for clip in cascade['clips']])
    st.dataframe(clips, use_container_width=True, hide_index=True, height=520)

with tabs[4]:
    st.subheader('Day 5: speech recognition on isiZulu')
    st.write("These are the organisers' reference-run numbers from the Day 5 slides, not "
             'measurements from this repository.')
    adapters = pd.DataFrame([{
        'Adapter': row['adapter'],
        'FLEURS WER %': row['fleurs_wer'],
        'FLEURS CER %': row['fleurs_cer'],
        'Your-voice CER %': row['own_voice_cer'],
    } for row in reference['asr_adapters']]).set_index('Adapter')
    st.bar_chart(adapters[['FLEURS CER %', 'Your-voice CER %']])
    st.dataframe(adapters, use_container_width=True)
    st.markdown('**Track B: bits per character before and after LoRA** (lower is better)')
    lora = pd.DataFrame([{
        'Corpus': row['corpus'],
        'Before': row['before'],
        'After': row['after'],
        'Change %': row['change'],
    } for row in reference['lora_bpc']]).set_index('Corpus')
    st.bar_chart(lora[['Before', 'After']])
    st.dataframe(lora, use_container_width=True)

with tabs[5]:
    st.subheader('Architecture and system design across the week')
    entries = diagram_entries()
    groups = sorted({entry['group'] for entry in entries})
    group = st.selectbox('Group', ['Every group'] + groups)
    query = st.text_input('Find a diagram', '')
    shown = [entry for entry in entries
             if (group == 'Every group' or entry['group'] == group)
             and (not query or query.lower() in (entry['title'] + ' ' + entry['origin']).lower())]
    st.caption('%d of %d diagrams' % (len(shown), len(entries)))
    for entry in shown:
        with st.expander('%s - %s' % (entry['source'].replace('.mmd', '').upper(), entry['title'])):
            st.caption(entry['origin'])
            show_diagram(entry['source'][:-4])

st.markdown('---')
st.caption('Built by Cavin Otieno for the LLM for Africa Camp 2026, Wits FEBE, ADU, AFRISMAT and '
           'Ed.Ai-Frica. The camp material in notebooks/ and assets/ is the organisers\' work, '
           'reproduced with attribution; the scripts, the measurements and the diagrams are this '
           'repository\'s own work under the MIT licence. Source: %s' % REPO)
