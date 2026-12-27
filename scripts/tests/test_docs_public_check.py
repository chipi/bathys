"""scripts/docs_public_check.py and its place in scripts/docs_check.sh."""

from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

import pytest

SCRIPTS = Path(__file__).resolve().parents[1]
# Put together, so that this file holds no path and no name the check looks for.
HOME = "/" + "Users" + "/someone/notes"
LINUX_HOME = "/" + "home" + "/someone/notes"
NAME = "made-up-private-store"


def write(root: Path, name: str, text: str) -> None:
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def check(root: Path, which: str) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, str(SCRIPTS / "docs_public_check.py"), which, "--root", str(root)],
        capture_output=True,
        text=True,
        encoding="utf-8",
    )


@pytest.fixture
def repo(tmp_path: Path) -> Path:
    write(tmp_path, "README.md", "A page.\n")
    subprocess.run(["git", "init", "--quiet", str(tmp_path)], check=True)
    return tmp_path


def add(root: Path) -> None:
    subprocess.run(["git", "-C", str(root), "add", "-A"], check=True)


@pytest.mark.parametrize("character", ["\u2600", "\u2705", "\u27bf", "\U0001f300", "\U0001faff"])
def test_an_emoji_in_a_definition_document_fails(repo: Path, character: str) -> None:
    write(repo, "docs/rfc/RFC-001-x.md", f"one\ntwo {character}\n")
    done = check(repo, "emoji")
    assert done.returncode == 1
    assert done.stdout.startswith(f"docs/rfc/RFC-001-x.md:2: U+{ord(character):04X}")


def test_the_concept_package_keeps_its_marks(repo: Path) -> None:
    write(repo, "docs/concept/BA-00.md", "\u2705 locked \U0001f536 proposed\n")
    write(repo, "docs/adr/ADR-001.md", "an arrow \u2192 and a section \u00a7\n")
    assert check(repo, "emoji").returncode == 0


@pytest.mark.parametrize("path", [HOME, LINUX_HOME])
def test_a_home_folder_in_a_tracked_file_fails(repo: Path, path: str) -> None:
    write(repo, "src/a.py", f"ROOT = '{path}'\n")
    assert check(repo, "paths").returncode == 0, "an untracked file is not read"
    add(repo)
    done = check(repo, "paths")
    assert done.returncode == 1 and done.stdout.startswith("src/a.py:1: a local path")


def test_without_the_settings_the_names_are_not_checked_and_that_is_said(repo: Path) -> None:
    write(repo, "a.txt", NAME)
    add(repo)
    done = check(repo, "names")
    assert done.returncode == 3 and "no address in .content-store.env" in done.stdout


@pytest.mark.parametrize(
    "address",
    [f"git@host.example:owner/{NAME}.git", f"https://host.example/owner/{NAME}/"],
)
def test_a_private_name_in_a_tracked_file_fails(repo: Path, address: str) -> None:
    write(repo, ".content-store.env", f"# x\nBATHYS_STORE_CONTENT_URL={address}\n")
    write(repo, ".gitignore", ".content-store.env\n")
    write(repo, "a.txt", f"clone {NAME.upper()} first\n")
    add(repo)
    done = check(repo, "names")
    assert done.returncode == 1
    assert done.stdout.splitlines() == [f"a.txt:1: a private repository's name, '{NAME.upper()}'"]


def test_an_allowed_temp_prefix_allows_that_file_and_that_ending_alone(repo: Path) -> None:
    write(repo, ".content-store.env", f"BATHYS_STORE_CONTENT_URL=host:{NAME}\n")
    write(repo, ".gitignore", ".content-store.env\n")
    allowed = f"mkdtempSync(join(tmpdir(), '{NAME}-'));\n"
    write(repo, "web/tests/build.test.ts", allowed)
    add(repo)
    assert check(repo, "names").returncode == 0
    write(repo, "web/tests/build.test.ts", f"{allowed}// {NAME}\n")
    write(repo, "other.ts", allowed)
    add(repo)
    done = check(repo, "names")
    assert [line.split(": ")[0] for line in done.stdout.splitlines()] == [
        "other.ts:1",
        "web/tests/build.test.ts:2",
    ]


def test_the_checklist_fails_on_each_of_the_three(repo: Path) -> None:
    for name in ("docs_check.sh", "docs_public_check.py"):
        write(repo, f"scripts/{name}", "")
        shutil.copyfile(SCRIPTS / name, repo / "scripts" / name)
    write(repo, ".content-store.env", f"BATHYS_STORE_CONTENT_URL=host:{NAME}\n")
    write(repo, ".gitignore", ".content-store.env\n")
    write(repo, "docs/prd/x.md", "\u2705\n")
    write(repo, "a.txt", f"{HOME} {NAME}\n")
    add(repo)
    done = subprocess.run(
        ["bash", str(repo / "scripts" / "docs_check.sh")], capture_output=True, text=True
    )
    assert done.returncode == 1
    for label in (
        "emoji or symbol in the definition documents or README",
        "local path in a tracked file",
        "private repository name in a tracked file",
    ):
        assert f"FAIL  {label}" in done.stdout, done.stdout
