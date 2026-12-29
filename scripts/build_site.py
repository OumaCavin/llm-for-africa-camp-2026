#!/usr/bin/env python3
"""Build the Camp Explorer static site from the measured data in this repository.

Three jobs:

1. Render every diagrams/*.mmd to a static SVG. The site therefore ships no
   Mermaid JavaScript and loads with zero external requests: the diagrams are
   pictures that the browser draws immediately.
2. Assemble site/data/*.json from data/*.csv, data/*.json and the organisers'
   reference-run numbers transcribed in data/camp_reference_runs.json.
3. Bundle the same payloads into site/assets/data.js as window.CAMP_DATA, so
   the page needs no fetch() and works straight from the file system.

Usage:

    python scripts/build_site.py
    python scripts/build_site.py --mermaid-js /path/to/mermaid.min.js
    python scripts/build_site.py --skip-diagrams

The renderer needs Playwright (pip install playwright; playwright install chromium)
and a Mermaid 11 bundle. It looks for node_modules/mermaid/dist/mermaid.min.js,
then .cache/mermaid.min.js, then downloads a pinned build from jsDelivr.
"""

import argparse
import csv
import json
import pathlib
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / 'site'
DATA_OUT = SITE / 'data'
DIAG_OUT = SITE / 'assets' / 'diagrams'
MERMAID_URL = 'https://cdn.jsdelivr.net/npm/mermaid@11.17.2/dist/mermaid.min.js'

PAYLOADS = ('summary', 'coverage', 'token', 'gap', 'cascade', 'reference', 'diagrams', 'method')


def find_mermaid(explicit=None):
    """Locate a Mermaid bundle: explicit path, node_modules, cache, then download."""
    if explicit:
        path = pathlib.Path(explicit)
        if path.is_file():
            return path
        raise SystemExit('mermaid bundle not found: %s' % path)
    candidates = [
        ROOT / 'node_modules' / 'mermaid' / 'dist' / 'mermaid.min.js',
        ROOT / '.cache' / 'mermaid.min.js',
    ]
    for path in candidates:
        if path.is_file():
            return path
    cache = ROOT / '.cache' / 'mermaid.min.js'
    cache.parent.mkdir(parents=True, exist_ok=True)
    print('downloading Mermaid 11.12.0 from jsDelivr ...')
    with urllib.request.urlopen(MERMAID_URL, timeout=120) as response:
        cache.write_bytes(response.read())
    return cache


def render_diagrams(mermaid_js):
    """Render every .mmd file to an SVG in site/assets/diagrams."""
    from playwright.sync_api import sync_playwright

    DIAG_OUT.mkdir(parents=True, exist_ok=True)
    for old in DIAG_OUT.glob('*.svg'):
        old.unlink()

    js = pathlib.Path(mermaid_js).read_text(encoding='utf-8')
    page_html = (
        '<!doctype html><html><head><meta charset="utf-8"></head><body>'
        '<div id="host"></div><script>' + js + '</script><script>'
        'mermaid.initialize({startOnLoad:false, securityLevel:"loose", useMaxWidth:false,'
        '  flowchart:{htmlLabels:false}, htmlLabels:false});'
        'window.__render = async function(code, id){'
        '  const res = await mermaid.render(id, code);'
        '  document.getElementById("host").innerHTML = res.svg;'
        '  const svg = document.querySelector("#host svg");'
        '  const box = svg.getAttribute("viewBox").split(" ").map(Number);'
        '  svg.setAttribute("viewBox", box.join(" "));'
        '  svg.setAttribute("width", box[2]); svg.setAttribute("height", box[3]);'
        '  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");'
        '  svg.removeAttribute("style");'
        '  return svg.outerHTML;'
        '};'
        '</script></body></html>'
    )

    written, failed = [], []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={'width': 2400, 'height': 1400})
        page.set_content(page_html, wait_until='load')
        page.wait_for_function('typeof mermaid !== "undefined"')
        for source in sorted((ROOT / 'diagrams').glob('*.mmd')):
            code = source.read_text(encoding='utf-8')
            try:
                svg = page.evaluate(
                    '([code, id]) => window.__render(code, id)',
                    [code, 'm' + source.stem.replace('_', '')],
                )
            except Exception as error:
                failed.append((source.name, str(error).splitlines()[0][:160]))
                continue
            try:
                ET.fromstring(svg)
            except ET.ParseError as error:
                failed.append((source.name, 'not valid XML: %s' % error))
                continue
            target = DIAG_OUT / (source.stem + '.svg')
            target.write_text(svg, encoding='utf-8')
            written.append(target.name)
        browser.close()

    print('rendered %d diagrams to %s' % (len(written), DIAG_OUT.relative_to(ROOT)))
    for name, message in failed:
        print('  FAILED %s: %s' % (name, message), file=sys.stderr)
    if failed:
        raise SystemExit('%d diagrams failed to render' % len(failed))
    return written


def read_csv(name):
    with (ROOT / 'data' / name).open(encoding='utf-8') as handle:
        return list(csv.DictReader(handle))


def build_coverage():
    """The coverage matrix plus the evidence string behind every cell."""
    matrix = read_csv('coverage_matrix.csv')
    evidence = read_csv('coverage_evidence.csv')
    columns = [c for c in matrix[0].keys() if c != 'language']

    by_key = {}
    for row in evidence:
        key = (row['language'], row['stage'], row['model'])
        by_key.setdefault(key, []).append(row)

    rows = []
    for row in matrix:
        cells = []
        for column in columns:
            stage, _, model = column.partition(' | ')
            found = by_key.get((row['language'], stage, model), [])
            cells.append({
                'stage': stage,
                'model': model,
                'ok': row[column].strip() == '✓',
                'evidence': [
                    {'result': item['result'], 'evidence': item['evidence'], 'licence': item['licence']}
                    for item in found
                ],
            })
        rows.append({'language': row['language'], 'cells': cells})

    stages = []
    for column in columns:
        stage, _, model = column.partition(' | ')
        stages.append({'stage': stage, 'model': model})
    return {'columns': columns, 'stages': stages, 'rows': rows}


def build_token():
    tax = read_csv('token_tax.csv')
    splits = read_csv('token_splits.csv')
    return {
        'tax': [
            {
                'tokenizer': r['tokenizer'],
                'model': r['model'],
                'isizulu': int(r['isiZulu tokens']),
                'english': int(r['English tokens']),
                'ratio': float(r['isiZulu / English']),
            }
            for r in tax
        ],
        'splits': [
            {
                'word': r['word'],
                'tokenizer': r['tokenizer'],
                'pieces': int(r['pieces']),
                'split': r['split'],
            }
            for r in splits
        ],
    }


def build_gap():
    rows = read_csv('data_gap.csv')
    out = []
    for row in rows:
        pairs = row["Vuk'uzenzele pairs with English"].strip()
        out.append({
            'language': row['language'],
            'iso639_1': row['iso639_1'],
            'iso639_3': row['iso639_3'],
            'wikipedia': int(row['Wikipedia articles']) if row['Wikipedia articles'].strip() else 0,
            'pairs': int(pairs) if pairs else None,
        })
    return {'rows': out}


def build_cascade():
    """The cascade measurement, exactly as it was recorded."""
    return json.loads((ROOT / 'data' / 'cascade_measurement.json').read_text(encoding='utf-8'))


def build_reference():
    """The organisers' Day 5 reference-run numbers, transcribed."""
    return json.loads((ROOT / 'data' / 'camp_reference_runs.json').read_text(encoding='utf-8'))


def build_diagram_index():
    """Titles and groupings for the gallery, taken from diagrams/README.md."""
    readme = (ROOT / 'diagrams' / 'README.md').read_text(encoding='utf-8')
    entries = []
    pattern = re.compile(r'^\| `([0-9]{2}_[^`|]+)` \| ([^|]+?) \| ([^|]+?) \|$', re.M)
    for match in pattern.finditer(readme):
        file_name = match.group(1).strip()
        title = match.group(2).strip()
        origin = match.group(3).strip()
        number = int(file_name[:2])
        if number <= 19:
            group = 'Day 1 and Day 2'
        elif number <= 32:
            group = 'Day 3 and Day 4'
        else:
            group = 'Day 5'
        entries.append({
            'file': file_name[:-4] + '.svg',
            'source': file_name,
            'title': title,
            'origin': origin,
            'group': group,
        })
    return {'entries': entries}


def build_languages():
    """Which languages the camp counts as South Africa's official spoken languages."""
    text = (ROOT / 'scripts' / 'languages.yaml').read_text(encoding='utf-8')
    entries = []
    current = None
    in_sign = False
    for line in text.splitlines():
        if re.match(r'^[a-z_]+:', line):
            in_sign = line.startswith('sign_languages:')
            continue
        stripped = line.strip()
        if stripped.startswith('- '):
            current = {'sign': in_sign, 'name': None, 'official': False}
            entries.append(current)
            rest = stripped[2:].strip()
            if rest.startswith('name:'):
                current['name'] = rest.split(':', 1)[1].strip()
        elif current is not None and stripped.startswith('name:'):
            current['name'] = stripped.split(':', 1)[1].strip()
        elif current is not None and stripped.startswith('official_za:'):
            current['official'] = stripped.split(':', 1)[1].strip().lower() == 'true'
    return {
        'official': [e['name'] for e in entries if not e['sign'] and e['official']],
        'sign': [e['name'] for e in entries if e['sign']],
    }


def build_method():
    """The scripts that produced the numbers, read from their own docstrings."""
    import ast

    scripts = []
    for path in sorted((ROOT / 'scripts').glob('*.py')):
        try:
            tree = ast.parse(path.read_text(encoding='utf-8'))
        except SyntaxError:
            continue
        doc = (ast.get_docstring(tree) or '').strip()
        scripts.append({
            'script': path.name,
            'what': doc.split('\n\n')[0].replace('\n', ' ').strip(),
        })
    return {'scripts': scripts}


def build_summary():
    """The headline numbers, derived from the measured files rather than typed in."""
    coverage = build_coverage()
    cascade = build_cascade()
    languages = build_languages()
    official = languages['official']

    def cascade_ok(row):
        cell = next((c for c in row['cells'] if c['stage'] == 'Cascade'), None)
        return bool(cell and cell['ok'])

    full = [r['language'] for r in coverage['rows'] if cascade_ok(r)]
    full_spoken = [name for name in full if name in official]
    summary = {
        'languages_total': len(coverage['rows']),
        'spoken_total': len(official),
        'full_cascade': full_spoken,
        'full_cascade_count': len(full_spoken),
        'full_cascade_rows': full,
        'not_served': languages['sign'],
        'checked_utc': cascade.get('checked_utc'),
        'device': cascade.get('device'),
    }
    gap = build_gap()
    english = next((r for r in gap['rows'] if r['language'] == 'English'), None)
    isizulu = next((r for r in gap['rows'] if r['language'] == 'isiZulu'), None)
    if english and isizulu and isizulu['wikipedia']:
        summary['wikipedia_ratio'] = round(english['wikipedia'] / isizulu['wikipedia'], 1)
    token = build_token()
    summary['token_tax'] = {row['tokenizer']: row['ratio'] for row in token['tax']}
    summary['diagram_count'] = len(build_diagram_index()['entries'])
    return summary


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--mermaid-js', default=None, help='path to a Mermaid 11 bundle')
    parser.add_argument('--skip-diagrams', action='store_true', help='only rebuild the data files')
    args = parser.parse_args()

    DATA_OUT.mkdir(parents=True, exist_ok=True)
    (SITE / 'assets').mkdir(parents=True, exist_ok=True)

    if not args.skip_diagrams:
        render_diagrams(find_mermaid(args.mermaid_js))

    payloads = {
        'summary': build_summary(),
        'coverage': build_coverage(),
        'token': build_token(),
        'gap': build_gap(),
        'cascade': build_cascade(),
        'reference': build_reference(),
        'diagrams': build_diagram_index(),
        'method': build_method(),
    }
    for name in PAYLOADS:
        payload = payloads[name]
        (DATA_OUT / (name + '.json')).write_text(
            json.dumps(payload, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
        print('wrote site/data/%s.json' % name)

    bundle = 'window.CAMP_DATA = ' + json.dumps(
        {name: payloads[name] for name in PAYLOADS}, ensure_ascii=False, indent=1) + ';\n'
    (SITE / 'assets' / 'data.js').write_text(bundle, encoding='utf-8')
    print('wrote site/assets/data.js (%.1f kB)' % (len(bundle.encode('utf-8')) / 1024))

    total = sum(p.stat().st_size for p in DATA_OUT.glob('*.json'))
    diagrams = sum(p.stat().st_size for p in DIAG_OUT.glob('*.svg'))
    print('data %.1f kB, diagrams %.1f kB' % (total / 1024, diagrams / 1024))


if __name__ == '__main__':
    main()
