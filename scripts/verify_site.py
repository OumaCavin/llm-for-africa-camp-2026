#!/usr/bin/env python3
"""Check that the Camp Explorer site loads properly.

The bar this script holds the site to:

* the page loads over HTTP with no console error and no uncaught exception;
* nothing is requested from another origin, so the page has no runtime CDN
  dependency and works offline;
* no request 404s, including every pre-rendered diagram;
* the data actually reaches the page: the matrix is filled, the bars are drawn,
  the diagram gallery has its cards;
* the same holds at a phone width and from the file system, without a server.

Usage:
    python scripts/verify_site.py
    python scripts/verify_site.py --keep-screenshots assets/screenshots

Exit status is 0 when every check passes and 1 otherwise.
"""

from __future__ import annotations

import argparse
import functools
import http.server
import pathlib
import socket
import socketserver
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / 'site'

PASS = 'PASS'
FAIL = 'FAIL'


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    """A static file handler that says nothing unless something breaks."""

    def log_message(self, fmt, *args):  # noqa: D102 - silence the default logging
        pass


def free_port() -> int:
    with socket.socket() as probe:
        probe.bind(('127.0.0.1', 0))
        return probe.getsockname()[1]


def serve(directory: pathlib.Path):
    """Serve a directory on a free port; returns (server, url, shutdown)."""
    handler = functools.partial(QuietHandler, directory=str(directory))
    socketserver.TCPServer.allow_reuse_address = True
    server = socketserver.TCPServer(('127.0.0.1', free_port()), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    url = 'http://127.0.0.1:%d/' % server.server_address[1]
    return server, url


def run_checks(console, exceptions, external, failed, not_found, failures, label):
    """Record everything that went wrong on one page load."""
    for entry in console:
        if entry['type'] == 'error':
            failures.append('%s: console error: %s' % (label, entry['text']))
    for text in exceptions:
        failures.append('%s: uncaught exception: %s' % (label, text))
    for url in failed:
        failures.append('%s: request failed: %s' % (label, url))
    for url in external:
        failures.append('%s: external request: %s' % (label, url))
    for url in not_found:
        failures.append('%s: 404: %s' % (label, url))


def check(page, name, ok, detail, failures):
    if ok:
        print('  %s  %s' % (PASS, name))
    else:
        print('  %s  %s: %s' % (FAIL, name, detail))
        failures.append('%s: %s' % (name, detail))


def inspect(page, viewport, label, failures, shots):
    """Load the page at one viewport and assert everything it must show."""
    console: list[dict] = []
    page.on('console', lambda msg: console.append({'type': msg.type, 'text': msg.text}))
    exceptions: list[str] = []
    page.on('pageerror', lambda error: exceptions.append(str(error)))

    external: list[str] = []
    failed: list[str] = []
    not_found: list[str] = []

    def on_request(request):
        url = request.url
        if url.startswith('data:') or url.startswith('blob:'):
            return
        if not url.startswith(page_url_base):
            external.append(url)

    def on_response(response):
        if response.status == 404:
            not_found.append(response.url)

    def on_request_failed(request):
        failed.append(request.url + ' (' + (request.failure or '') + ')')

    page.on('request', on_request)
    page.on('response', on_response)
    page.on('requestfailed', on_request_failed)

    page.set_viewport_size(viewport)
    page.goto(page_url_base, wait_until='load')
    page.wait_for_selector('#coverage-body tr', timeout=20000)
    page.wait_for_timeout(1200)

    run_checks(console, exceptions, external, failed, not_found, failures, label)

    check(page, '%s: coverage rows' % label,
          page.locator('#coverage-body tr').count() >= 10,
          'only %d rows' % page.locator('#coverage-body tr').count(), failures)
    check(page, '%s: diagram cards' % label,
          page.locator('#diagram-grid .dcard').count() == 62,
          '%d cards' % page.locator('#diagram-grid .dcard').count(), failures)
    check(page, '%s: token bars' % label,
          page.locator('#token-bars .bar-row').count() == 3,
          '%d bars' % page.locator('#token-bars .bar-row').count(), failures)
    check(page, '%s: gap bars' % label,
          page.locator('#gap-bars .bar-row').count() == 12,
          '%d bars' % page.locator('#gap-bars .bar-row').count(), failures)
    check(page, '%s: cascade rows' % label,
          page.locator('#cascade-body tr').count() == 8,
          '%d clips' % page.locator('#cascade-body tr').count(), failures)
    check(page, '%s: day 5 groups' % label,
          page.locator('#day5-adapters .bar-group').count() == 4,
          '%d groups' % page.locator('#day5-adapters .bar-group').count(), failures)
    check(page, '%s: headline number' % label,
          '7 of 11' in page.locator('.hero .stat-value').first.inner_text(),
          page.locator('.hero .stat-value').first.inner_text(), failures)

    page.evaluate("""async () => {
      const root = document.documentElement;
      const previous = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      const step = Math.round(window.innerHeight * 0.8);
      const height = () => Math.max(root.scrollHeight, document.body.scrollHeight);
      for (let y = 0; y < height(); y += step) {
        window.scrollTo(0, y);
        await new Promise(resolve => setTimeout(resolve, 130));
      }
      window.scrollTo(0, 0);
      root.style.scrollBehavior = previous;
      await new Promise(resolve => setTimeout(resolve, 500));
    }""")
    page.wait_for_timeout(2000)

    broken = page.evaluate(
        """() => Array.from(document.images)
              .filter(i => !i.complete || i.naturalWidth === 0)
              .map(i => i.getAttribute('src'))""")
    check(page, '%s: every image loaded' % label, not broken,
          'broken: %s' % ', '.join(broken[:4]), failures)

    if shots:
        page.screenshot(path=shots, full_page=False)
    return external, failed, not_found


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--shot-dir', default=None, help='write screenshots into this directory')
    args = parser.parse_args()

    if not (SITE / 'index.html').is_file():
        print('%s  no site/index.html - run scripts/build_site.py first' % FAIL)
        return 1

    from playwright.sync_api import sync_playwright

    failures: list[str] = []
    shots = pathlib.Path(args.shot_dir) if args.shot_dir else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)

    server, url = serve(SITE)
    global page_url_base
    page_url_base = url

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            context = browser.new_context(viewport={'width': 1440, 'height': 960})
            page = context.new_page()

            print('desktop 1440x960')
            inspect(page, {'width': 1440, 'height': 960}, 'desktop', failures,
                    str(shots / 'desktop.png') if shots else None)

            print('mobile 390x844')
            inspect(page, {'width': 390, 'height': 844}, 'mobile', failures,
                    str(shots / 'mobile.png') if shots else None)

            print('interaction: filter, evidence panel, theme')
            page.set_viewport_size({'width': 1440, 'height': 960})
            page.fill('#coverage-search', 'xhosa')
            page.wait_for_timeout(300)
            check(page, 'search filters the matrix',
                  page.locator('#coverage-body tr').count() == 1,
                  '%d rows' % page.locator('#coverage-body tr').count(), failures)
            page.fill('#coverage-search', '')
            page.wait_for_timeout(200)
            page.locator('#coverage-body tr').first.locator('button').first.click()
            page.wait_for_timeout(400)
            check(page, 'evidence panel opens',
                  page.locator('#panel').evaluate('d => d.open') is True,
                  'dialog did not open', failures)
            page.keyboard.press('Escape')
            page.wait_for_timeout(300)
            page.click('#theme-toggle')
            page.wait_for_timeout(300)
            check(page, 'theme toggles to dark',
                  page.evaluate("document.documentElement.getAttribute('data-theme')") == 'dark',
                  'theme did not change', failures)
            page.click('#theme-toggle')

            print('isolation: every origin except this server is blocked')
            blocked = []

            def guard(route):
                if route.request.url.startswith('http://127.0.0.1'):
                    route.continue_()
                else:
                    blocked.append(route.request.url)
                    route.abort()

            page.route('**/*', guard)
            page.reload(wait_until='load')
            page.wait_for_selector('#coverage-body tr', timeout=20000)
            page.wait_for_timeout(900)
            check(page, 'isolation: the page still renders',
                  page.locator('#diagram-grid .dcard').count() == 62,
                  '%d cards' % page.locator('#diagram-grid .dcard').count(), failures)
            check(page, 'isolation: nothing was fetched from another origin',
                  not blocked, ', '.join(blocked[:4]), failures)
            page.unroute('**/*')

            browser.close()
    finally:
        server.shutdown()

    print('file system: file:// with no server')
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        errors: list[str] = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto((SITE / 'index.html').as_uri(), wait_until='load')
        page.wait_for_selector('#coverage-body tr', timeout=20000)
        page.wait_for_timeout(800)
        check(page, 'file://: the matrix renders',
              page.locator('#coverage-body tr').count() >= 10,
              '%d rows' % page.locator('#coverage-body tr').count(), failures)
        check(page, 'file://: no script errors', not errors, '; '.join(errors[:3]), failures)
        browser.close()

    print('')
    if failures:
        print('%d check(s) failed:' % len(failures))
        for item in failures:
            print('  - %s' % item)
        return 1
    print('every check passed')
    return 0


if __name__ == '__main__':
    sys.exit(main())
