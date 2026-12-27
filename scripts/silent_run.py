"""Run a command and show only whether it passed.

The job that checks the real content runs in a public repository, so its log
is public. Whatever the command prints may hold content, so none of it is
shown: one line says pass or fail and how many lines were kept back. A failure
is looked into by running the same pair again on a machine that may read it.
"""

from __future__ import annotations

import argparse
import subprocess
import sys
import tempfile


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--label", required=True, help="the name shown for this step")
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
    return done.returncode


if __name__ == "__main__":
    sys.exit(main())
