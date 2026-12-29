#!/usr/bin/env python3
"""Capture the screenshots that demonstrate the Camp Explorer in this repository.

The shots are taken from the built site, served locally, at a desktop width and
at a phone width, and they are written to assets/screenshots/.

Usage:
    python scripts/capture_screenshots.py
    python scripts/capture_screenshots.py --out /tmp/shots

Exit status is 0 when every shot was written and 1 otherwise.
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

DESKTOP = {'width': 1440, 'height': 960}
MOBILE = {'width': 390, 'height': 844}


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass


def free_port() -> int:
    with socket.socket() as probe:
        probe.bind(('127.0.0.1', 0))
        return probe.getsockname()[1]


def serve(directory: pathlib.Path):
    handler = functools.partial(QuietHandler, directory=str(directory))
    socketserver.TCPServer.allow_reuse_address = True
    server = socketserver.TCPServer(('127.0.0.1', free_port()), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, 'http://127.0.0.1:%d/' % server.server_address[1]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', default=str(ROOT / 'assets' / 'screenshots'))
    args = parser.parse_args()

    out = pathlib.Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    from playwright.sync_api import sync_playwright

    server, url = serve(SITE)
    written = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(viewport=DESKTOP)
            page.goto(url, wait_until='load')
            page.wait_for_selector('#coverage-body tr', timeout=30000)
            page.wait_for_timeout(1500)

            page.screenshot(path=str(out / 'camp-explorer-desktop.png'))
            written.append('camp-explorer-desktop.png')

            for section, name in [('#coverage', 'camp-explorer-coverage.png'),
                                  ('#token', 'camp-explorer-token-tax.png'),
                                  ('#gap', 'camp-explorer-data-gap.png'),
                                  ('#cascade', 'camp-explorer-cascade.png'),
                                  ('#diagrams', 'camp-explorer-diagrams.png'),
                                  ('#day5', 'camp-explorer-day5.png')]:
                element = page.query_selector(section)
                if element is None:
                    continue
                element.scroll_into_view_if_needed()
                page.wait_for_timeout(900)
                box = element.bounding_box()
                if box is None:
                    continue
                clip = {
                    'x': max(box['x'], 0),
                    'y': max(box['y'], 0),
                    'width': min(box['width'], DESKTOP['width']),
                    'height': min(box['height'], 1100),
                }
                page.screenshot(path=str(out / name), clip=clip)
                written.append(name)

            page.set_viewport_size(MOBILE)
            page.evaluate('window.scrollTo(0, 0)')
            page.wait_for_timeout(900)
            page.screenshot(path=str(out / 'camp-explorer-mobile.png'))
            written.append('camp-explorer-mobile.png')

            browser.close()
    finally:
        server.shutdown()

    for name in written:
        path = out / name
        try:
            from PIL import Image
            image = Image.open(path)
            image.save(path, optimize=True)
        except Exception:
            pass
        print('%-40s %8.1f kB' % (name, path.stat().st_size / 1024))
    print('%d screenshots written to %s' % (len(written), out))
    return 0 if written else 1


if __name__ == '__main__':
    sys.exit(main())
