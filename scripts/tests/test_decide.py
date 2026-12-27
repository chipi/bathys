"""scripts/decide.py on a made-up register."""

from __future__ import annotations

import datetime
import os
import subprocess
import sys
from pathlib import Path

import pytest

SCRIPT = Path(__file__).resolve().parents[1] / "decide.py"
NAME = "2026-12-24-owner-decisions.md"
BEFORE = """# Decisions

| # | Date | Decision | Written into |
|---|---|---|---|
| D9 | 2026-01-01 | one | here |
| D10 | 2026-01-02 | two \\| with a bar | there |

## Open

- nothing
"""


@pytest.fixture
def register(tmp_path: Path) -> Path:
    (tmp_path / "content").mkdir()
    path = tmp_path / "docs" / "wip" / NAME
    path.parent.mkdir(parents=True)
    path.write_text(BEFORE, encoding="utf-8")
    return path


def decide(content: Path, *args: str, **env: str) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, str(SCRIPT), *args],
        capture_output=True,
        text=True,
        env={**os.environ, "BATHYS_CONTENT_DIR": str(content), **env},
    )


def content_of(register: Path) -> Path:
    return register.parents[2] / "content"


def test_a_row_takes_the_next_number_and_follows_the_last_row(register: Path) -> None:
    done = decide(content_of(register), "--text", "A $5 `thing` is kept", "--where", "AGENTS.md")
    today = datetime.date.today().isoformat()
    row = f"| D11 | {today} | A $5 `thing` is kept | AGENTS.md |"
    assert done.returncode == 0 and done.stdout.splitlines() == [row]
    assert register.read_text("utf-8") == BEFORE.replace("| there |\n", f"| there |\n{row}\n")


def test_the_text_is_taken_from_what_make_exports(register: Path) -> None:
    done = decide(content_of(register), DECIDE_TEXT="from make", DECIDE_WHERE="x")
    assert done.returncode == 0 and "| from make | x |" in done.stdout


@pytest.mark.parametrize(
    "args, message",
    [
        (["--text", "  "], "TEXT is empty"),
        (["--text", "a | b"], "write it as: a \\| b"),
        (["--text", "a", "--where", "x|y"], "write it as: x\\|y"),
        (["--text", "a\nb"], "line break"),
    ],
)
def test_a_refusal_writes_nothing(register: Path, args: list, message: str) -> None:
    done = decide(content_of(register), *args)
    assert done.returncode == 1 and message in done.stdout, done.stdout
    assert register.read_text("utf-8") == BEFORE


def test_without_the_content_repository_it_refuses(tmp_path: Path) -> None:
    sample = SCRIPT.parents[1] / "sample" / "content"
    done = decide(sample, "--text", "a")
    assert done.returncode == 1 and "content repository is not here" in done.stdout
    done = decide(tmp_path / "nowhere" / "content", "--text", "a")
    assert done.returncode == 1 and "has no docs/wip/" in done.stdout
