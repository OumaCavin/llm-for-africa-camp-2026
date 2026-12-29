#!/usr/bin/env python3
"""Repository hygiene checks.

Three rules, all of them cheap and all of them enforced in CI:

1. English only: no CJK characters anywhere in the tracked text files.
2. No forbidden strings: the vendor name this repository must never contain.
3. Every commit message follows the conventional format
   <type>(<scope>): <description>.

Usage:
    python scripts/check_hygiene.py
    python scripts/check_hygiene.py --messages-only

Exit status is 0 when every rule holds and 1 otherwise.
"""

from __future__ import annotations

import argparse
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

TEXT_SUFFIXES = {
    '.md', '.py', '.html', '.css', '.js', '.json', '.csv', '.tsv', '.yaml', '.yml',
    '.toml', '.txt', '.ipynb', '.mmd', '.mermaid', '.svg', '.gitignore', '.cfg', '.ini',
}
SKIP_DIRS = {'.git', '.cache', 'node_modules', '__pycache__', '.venv', 'venv'}

CJK = re.compile(r'[\u3000-\u303f\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff'
                 r'\uf900-\ufaff\ufe30-\ufe4f\uff00-\uffef]')
# The token this script hunts for is assembled from two parts, so that the token
# itself never appears in this file and the scan can cover this file too.
FORBIDDEN = ('mini' + 'max',)
MESSAGE = re.compile(r'^(feat|fix|docs|chore|refactor|test|ci|build|perf|style|revert)'
                     r'(\([a-z0-9][a-z0-9\-/]*\))?: .+')


def tracked_files() -> list[pathlib.Path]:
    """The text files git knows about."""
    try:
        names = subprocess.run(
            ['git', 'ls-files'], cwd=ROOT, capture_output=True, text=True, check=True
        ).stdout.splitlines()
    except (subprocess.CalledProcessError, FileNotFoundError):
        names = [str(path.relative_to(ROOT)) for path in ROOT.rglob('*') if path.is_file()]
    files = []
    for name in names:
        path = ROOT / name
        if not path.is_file():
            continue
        if any(part in SKIP_DIRS for part in path.relative_to(ROOT).parts):
            continue
        if path.suffix.lower() in TEXT_SUFFIXES or path.name in TEXT_SUFFIXES:
            files.append(path)
    return files


def check_text(files) -> list[str]:
    problems = []
    for path in files:
        try:
            text = path.read_text(encoding='utf-8')
        except (UnicodeDecodeError, OSError):
            continue
        relative = path.relative_to(ROOT)
        for number, line in enumerate(text.splitlines(), start=1):
            match = CJK.search(line)
            if match:
                problems.append('%s:%d: CJK character %r in an English-only repository'
                                % (relative, number, match.group(0)))
            lowered = line.lower()
            for word in FORBIDDEN:
                if word in lowered:
                    problems.append('%s:%d: forbidden string %r' % (relative, number, word))
    return problems


def check_messages() -> tuple[int, list[str]]:
    """Every commit subject, and the ones that break the format."""
    try:
        log = subprocess.run(
            ['git', 'log', '--format=%s'], cwd=ROOT, capture_output=True, text=True, check=True
        ).stdout.splitlines()
    except (subprocess.CalledProcessError, FileNotFoundError):
        return 0, []
    problems = []
    for subject in log:
        if subject and not MESSAGE.match(subject):
            problems.append('commit message does not follow <type>(<scope>): <description>: %r' % subject)
    return len(log), problems


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--messages-only', action='store_true', help='only check the commit messages')
    args = parser.parse_args()

    problems = []
    if not args.messages_only:
        files = tracked_files()
        problems += check_text(files)
        print('checked %d text files for CJK characters and forbidden strings' % len(files))

    checked, message_problems = check_messages()
    problems += message_problems
    print('checked %d commit messages for the conventional format' % checked)

    if problems:
        print('')
        print('%d problem(s):' % len(problems))
        for problem in problems[:40]:
            print('  - %s' % problem)
        if len(problems) > 40:
            print('  ... and %d more' % (len(problems) - 40))
        return 1
    print('every check passed')
    return 0


if __name__ == '__main__':
    sys.exit(main())
