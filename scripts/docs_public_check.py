"""Two checks of scripts/docs_check.sh: no emoji or symbol in documents, nothing private tracked.

    python3 scripts/docs_public_check.py emoji|paths|names [--root DIR]

`emoji` reads the definition documents and the README; the concept package, which keeps its status
marks, is not among them. `paths` finds a local home folder in any tracked file. `names` finds the
name of a private repository in any tracked file: the names are the last part of each address in
`.content-store.env`, so they are written nowhere public, and without that file it says so and
checks nothing (exit status 3). Standard library and git only.
"""

from __future__ import annotations

import argparse
import re
import subprocess
import sys
from pathlib import Path

EMOJI = re.compile("[\U0001f300-\U0001faff\u2600-\u27bf]")
EMOJI_IN = ("docs/prd", "docs/uxs", "docs/rfc", "docs/adr", "README.md")
HOME = re.compile(r"/(?:Users|home)/[A-Za-z0-9._-]+/")
SETTINGS = ".content-store.env"
ADDRESS = re.compile(r"\s*BATHYS_STORE_[A-Z]+_URL\s*=(.*)")
# (file, the text that follows a private name there). The name itself cannot be written here, so an
# entry allows one file and one way the name goes on, and nothing else.
# Each of these tests names its temporary folder after the project, and one repository's name is how
# that prefix starts: mkdtempSync(join(tmpdir(), '<name>-')). It names no repository.
TEMP_PREFIX = "-'))"
ALLOWED_NAMES: tuple[tuple[str, str], ...] = (
    ("web/src/lib/server/content.test.ts", TEMP_PREFIX),
    ("web/src/routes/library/data.test.ts", TEMP_PREFIX),
    ("web/tests/build.test.ts", TEMP_PREFIX),
    ("web/tests/fixtures/content-copy.ts", TEMP_PREFIX),
)
NOTHING_TO_CHECK = 3


def lines_of(path: Path):
    return enumerate(path.read_bytes().decode("utf-8", errors="replace").split("\n"), 1)


def emoji_faults(root: Path) -> list[str]:
    faults = []
    for top in EMOJI_IN:
        base = root / top
        for path in sorted(base.rglob("*")) if base.is_dir() else [base]:
            if not path.is_file():
                continue
            for number, line in lines_of(path):
                for found in EMOJI.findall(line):
                    where = f"{path.relative_to(root).as_posix()}:{number}"
                    faults.append(f"{where}: U+{ord(found):04X} {found}")
    return faults


def tracked(root: Path) -> list[str] | None:
    done = subprocess.run(
        ["git", "-C", str(root), "ls-files", "-z"], capture_output=True, text=True
    )
    return None if done.returncode else [name for name in done.stdout.split("\0") if name]


def private_names(root: Path) -> list[str]:
    path = root / SETTINGS
    if not path.is_file():
        return []
    names = set()
    for line in path.read_text(encoding="utf-8").splitlines():
        found = ADDRESS.match(line)
        address = found[1].strip().strip("\"'").rstrip("/") if found else ""
        name = re.split("[/:]", address)[-1].removesuffix(".git")
        if name:
            names.add(name)
    return sorted(names)


def path_faults(root: Path, files: list[str]) -> list[str]:
    faults = []
    for name in files:
        if not (root / name).is_file():
            continue
        for number, line in lines_of(root / name):
            for found in HOME.findall(line):
                faults.append(f"{name}:{number}: a local path, {found}")
    return faults


def name_faults(root: Path, files: list[str], names: list[str]) -> list[str]:
    pattern = re.compile("|".join(map(re.escape, names)), re.IGNORECASE)
    faults = []
    for name in files:
        for found in pattern.finditer(name):
            faults.append(f"{name}: the file's own name holds '{found[0]}'")
        if not (root / name).is_file():
            continue
        for number, line in lines_of(root / name):
            for found in pattern.finditer(line):
                rest = line[found.end() :]
                if not any(name == file and rest.startswith(on) for file, on in ALLOWED_NAMES):
                    faults.append(f"{name}:{number}: a private repository's name, '{found[0]}'")
    return faults


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("check", choices=("emoji", "paths", "names"))
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    args = parser.parse_args(argv)
    sys.stdout.reconfigure(encoding="utf-8")
    root = args.root.resolve()
    if args.check == "emoji":
        faults = emoji_faults(root)
    else:
        names = private_names(root) if args.check == "names" else []
        if args.check == "names" and not names:
            print(f"no address in {SETTINGS}")
            return NOTHING_TO_CHECK
        files = tracked(root)
        if files is None:
            print("not a git checkout")
            return NOTHING_TO_CHECK
        faults = (
            name_faults(root, files, names) if args.check == "names" else path_faults(root, files)
        )
    for fault in faults:
        print(fault)
    return 1 if faults else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
