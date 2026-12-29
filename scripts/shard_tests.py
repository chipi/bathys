"""The extension's test files in shards: `python3 scripts/shard_tests.py 2/3` is the second third.

It prints pytest's `--ignore` for every other file, so that whatever is not dealt out still runs.
Every file is in exactly one shard. The slowest are dealt first, each to the lightest shard so far.
Standard library only.
"""

from __future__ import annotations

import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
# Seconds a file took on the host, for those its size does not foretell; the rest run at about
# BYTES_A_SECOND. A stale number unbalances the shards and leaves nothing out.
SECONDS = {"test_climatology.py": 85, "test_resume.py": 180}
BYTES_A_SECOND = 1600


def shards(files: list[Path], count: int) -> list[list[Path]]:
    held: list[list[Path]] = [[] for _ in range(count)]
    weights = [0.0] * count

    def weight(file: Path) -> float:
        return SECONDS.get(file.name, file.stat().st_size / BYTES_A_SECOND)

    for file in sorted(files, key=lambda f: (-weight(f), f.name)):
        lightest = weights.index(min(weights))
        held[lightest].append(file)
        weights[lightest] += weight(file)
    return [sorted(one) for one in held]


def test_files(repo: Path = REPO) -> list[Path]:
    return sorted((repo / "ocean" / "tests").rglob("test_*.py"))


def ignored(files: list[Path], argv: list[str]) -> list[Path]:
    """The files to leave out of `ocean/tests`: `2/3` keeps that shard, names keep themselves."""
    which, slash, count = argv[0].partition("/")
    if slash and count.isdigit():
        kept = shards(files, int(count))[int(which) - 1]
    else:
        kept = [file for file in files if file.relative_to(REPO).as_posix() in argv]
    if not kept:
        raise SystemExit(f"shard_tests: no test file for {' '.join(argv)}")
    return [file for file in files if file not in kept]


def main(argv: list[str]) -> int:
    for file in ignored(test_files(), argv):
        print(f"--ignore={file.relative_to(REPO).as_posix()}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
