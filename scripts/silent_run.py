"""Run a command and show only whether it passed.

The job that checks the real content runs in a public repository, so its log
is public. Whatever the command prints may hold content, so none of it is
shown: one line says pass or fail and how many lines were kept back. With
--places, a failed command's failed tests are also shown, as file, line, kind and
time, and only for a file this repository holds. A failure
is looked into by running the same pair again on a machine that may read it.
"""

from __future__ import annotations

import argparse
import pathlib
import re
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
PLACE = re.compile(r"(web/[^\s:]+\.test\.ts):(\d{1,6}) (assertion|timeout|other) (\d{1,7}) ms")


def places(listed: pathlib.Path) -> list[str]:
    """The lines of `listed` that say nothing but where a test of this repository failed."""
    if not listed.is_file():
        return []
    found = (PLACE.fullmatch(line) for line in listed.read_text(errors="replace").splitlines())
    return [m.group(0) for m in found if m and ".." not in m[1] and (ROOT / m[1]).is_file()]


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--label", required=True, help="the name shown for this step")
    parser.add_argument("--places", type=pathlib.Path, help="a list of failed tests to show")
    parser.add_argument("command", nargs=argparse.REMAINDER, help="the command, after --")
    args = parser.parse_args(argv)
    command = args.command[1:] if args.command[:1] == ["--"] else args.command
    if not command:
        parser.error("no command given")

    with tempfile.TemporaryFile() as kept:
        done = subprocess.run(command, stdout=kept, stderr=subprocess.STDOUT, check=False)
        kept.seek(0)
        lines = sum(1 for _ in kept)

    if done.returncode == 0:
        print(f"{args.label}: pass ({lines} lines kept back)")
    else:
        print(f"{args.label}: FAIL, exit {done.returncode} ({lines} lines kept back)")
        for line in places(args.places) if args.places else []:
            print(f"{args.label}: failed at {line}")
    return done.returncode


if __name__ == "__main__":
    sys.exit(main())
