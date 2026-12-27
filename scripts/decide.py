"""Add one row to the owner's decisions register, which is kept with the private content.

    make decide TEXT="..." WHERE="..."
    python3 scripts/decide.py --text "..." --where "..."

The row takes the next number and today's date and goes after the last row of the register's table;
no other line changes. Nothing is committed. Standard library only.
"""

from __future__ import annotations

import argparse
import datetime
import os
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import roots  # noqa: E402

# Inside the content repository.
REGISTER = Path("docs") / "wip" / "2026-12-24-owner-decisions.md"
ROW = re.compile(r"\| D(\d+) \|")
BARE_BAR = re.compile(r"(?<!\\)\|")


class Refused(Exception):
    pass


def cell(name: str, value: str) -> str:
    value = value.strip()
    if "\n" in value or "\r" in value:
        raise Refused(f"{name} has a line break; a row is one line")
    if BARE_BAR.search(value):
        escaped = BARE_BAR.sub(r"\\|", value)
        raise Refused(f"{name} has a vertical bar, which breaks the table; write it as: {escaped}")
    return value


def register() -> Path:
    content = roots.content_dir().resolve()
    if content.is_relative_to(roots.REPO):
        raise Refused("the content repository is not here (make content-pull)")
    path = content.parent / REGISTER
    if not path.is_file():
        raise Refused(f"the content repository has no {REGISTER.as_posix()}")
    return path


def add(path: Path, text: str, where: str, date: str) -> str:
    text, where = cell("TEXT", text), cell("WHERE", where)
    if not text:
        raise Refused("TEXT is empty")
    lines = path.read_bytes().decode("utf-8").splitlines(keepends=True)
    rows = [(at, int(found[1])) for at, line in enumerate(lines) if (found := ROW.match(line))]
    if not rows:
        raise Refused(f"{REGISTER.as_posix()} has no row to follow")
    last = rows[-1][0]
    row = f"| D{max(number for _, number in rows) + 1} | {date} | {text} | {where} |"
    ending = "\r\n" if lines[last].endswith("\r\n") else "\n"
    if not lines[last].endswith("\n"):
        lines[last] += ending
    lines.insert(last + 1, row + ending)
    path.write_bytes("".join(lines).encode("utf-8"))
    return row


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--text", default=os.environ.get("DECIDE_TEXT", ""))
    parser.add_argument("--where", default=os.environ.get("DECIDE_WHERE", ""))
    args = parser.parse_args(argv)
    try:
        print(add(register(), args.text, args.where, datetime.date.today().isoformat()))
    except Refused as error:
        print(f"decide: {error}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
