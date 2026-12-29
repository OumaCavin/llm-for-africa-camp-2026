#!/usr/bin/env python3
"""Check that the Streamlit app actually runs, not just that the server starts.

Streamlit answers its health endpoint even when the script raises on every
run, so a health check alone is not evidence that the app works. This script
starts the app, loads it in a real browser and asserts that the page renders:
the six tabs, the landing headline, and no exception.

Usage:
    python scripts/check_streamlit_app.py
    python scripts/check_streamlit_app.py --port 8502

Exit status is 0 when the app renders and 1 otherwise.
"""

from __future__ import annotations

import argparse
import pathlib
import subprocess
import sys
import time
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
APP = ROOT / 'streamlit_app' / 'app.py'

TABS = ['Coverage', 'Token tax', 'Data gap', 'Cascade', 'Day 5', 'Diagrams']

# Streamlit changed how it marks a tab between 1.41 and 1.69: the older build
# renders a button with data-baseweb="tab", the newer one a div with
# data-testid="stTab" and role="tab". The union below matches either, and
# querySelectorAll returns each tab once even when several selectors hit it.
TAB_SELECTOR = '[data-testid="stTab"], button[data-baseweb="tab"], [role="tab"]'


def wait_for_health(port: int, timeout: float = 120.0) -> bool:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with urllib.request.urlopen('http://127.0.0.1:%d/_stcore/health' % port, timeout=5) as response:
                if response.read().strip() == b'ok':
                    return True
        except (urllib.error.URLError, OSError):
            time.sleep(2)
    return False


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8502)
    parser.add_argument('--timeout', type=float, default=120.0)
    args = parser.parse_args()

    if not APP.is_file():
        print('no %s' % APP)
        return 1

    server = subprocess.Popen(
        [sys.executable, '-m', 'streamlit', 'run', str(APP),
         '--server.headless', 'true', '--server.port', str(args.port),
         '--server.address', '127.0.0.1'],
        cwd=str(ROOT), stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
    )

    failures = []
    try:
        if not wait_for_health(args.port, args.timeout):
            print('FAIL  the app did not answer its health endpoint')
            server.terminate()
            return 1
        print('PASS  the app answers its health endpoint')

        from playwright.sync_api import sync_playwright

        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(viewport={'width': 1440, 'height': 1100})
            page.goto('http://127.0.0.1:%d' % args.port, wait_until='domcontentloaded', timeout=90000)
            page.wait_for_timeout(9000)

            exception = page.query_selector('[data-testid="stException"]')
            if exception is not None:
                text = exception.inner_text()[:400]
                failures.append('the app raised an exception: %s' % text)
                print('FAIL  the app raised an exception')
                print(text)
            else:
                print('PASS  the app raised no exception')

            tab_elements = page.query_selector_all(TAB_SELECTOR)
            labels = [t.inner_text().strip() for t in tab_elements]
            missing = [tab for tab in TABS if tab not in labels]
            if missing:
                failures.append('missing tabs: %s' % ', '.join(missing))
                print('FAIL  missing tabs: %s' % ', '.join(missing))
            else:
                print('PASS  all six tabs are present')

            headline = page.query_selector('h1')
            if headline is None or 'languages' not in headline.inner_text():
                failures.append('the landing headline did not render')
                print('FAIL  the landing headline did not render')
            else:
                print('PASS  the landing headline renders')

            for tab in TABS:
                target = None
                for element in tab_elements:
                    if element.inner_text().strip() == tab:
                        target = element
                        break
                if target is None:
                    continue
                target.click()
                page.wait_for_timeout(3000)
                if page.query_selector('[data-testid="stException"]') is not None:
                    failures.append('the %s tab raised an exception' % tab)
                    print('FAIL  the %s tab raised an exception' % tab)
                else:
                    print('PASS  the %s tab renders' % tab)

            browser.close()
    finally:
        server.terminate()
        try:
            server.wait(timeout=15)
        except subprocess.TimeoutExpired:
            server.kill()

    if failures:
        print('')
        print('%d check(s) failed' % len(failures))
        return 1
    print('every check passed')
    return 0


if __name__ == '__main__':
    sys.exit(main())
