"""What a release build refuses and the pair of commits it names (web/scripts/release-guard.mjs)."""

from __future__ import annotations

import os
import shutil
import subprocess
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]


def git(folder: Path, *args: str) -> str:
    env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
    env |= {
        "GIT_CONFIG_GLOBAL": os.devnull,
        "GIT_CONFIG_SYSTEM": os.devnull,
        "GIT_AUTHOR_NAME": "test",
        "GIT_AUTHOR_EMAIL": "test@example.org",
        "GIT_COMMITTER_NAME": "test",
        "GIT_COMMITTER_EMAIL": "test@example.org",
    }
    done = subprocess.run(
        ["git", "-C", str(folder), *args], capture_output=True, text=True, check=True, env=env
    )
    return done.stdout.strip()


def commit(folder: Path) -> str:
    git(folder, "add", "-A")
    git(folder, "commit", "-q", "-m", "test data")
    return git(folder, "rev-parse", "HEAD")


@pytest.fixture
def world(tmp_path: Path) -> Path:
    """A public repository holding the guard, and a clean, pushed content clone beside it."""
    root = tmp_path.resolve()
    for name in ("roots.mjs", "release-guard.mjs"):
        (root / "public" / "web" / "scripts").mkdir(parents=True, exist_ok=True)
        shutil.copy(REPO / "web" / "scripts" / name, root / "public" / "web" / "scripts" / name)
    (root / "public" / "sample" / "content").mkdir(parents=True)
    git(root, "init", "-q", "-b", "main", "public")
    commit(root / "public")
    git(root, "init", "-q", "--bare", "-b", "main", "remote.git")
    git(root, "clone", "-q", str(root / "remote.git"), "texts")
    (root / "texts" / "content").mkdir()
    (root / "texts" / "content" / "a.json").write_text("{}")
    commit(root / "texts")
    git(root / "texts", "push", "-q", "origin", "HEAD:main")
    (root / "files").mkdir()
    return root


def guard(world: Path, *args: str, **settings: str) -> subprocess.CompletedProcess[str]:
    env = {k: v for k, v in os.environ.items() if not k.startswith("BATHYS_")}
    env |= {"BATHYS_STORE_CONTENT_DIR": "../texts", "BATHYS_STORE_PICTURES_DIR": "../files"}
    env |= settings
    return subprocess.run(
        ["node", str(world / "public" / "web" / "scripts" / "release-guard.mjs"), *args],
        capture_output=True,
        text=True,
        env=env,
    )


def refused(world: Path, message: str, **settings: str) -> None:
    done = guard(world, **settings)
    assert done.returncode == 1, done.stdout + done.stderr
    assert done.stderr.startswith("release: refused."), done.stderr
    assert message in done.stderr
    assert str(world) not in done.stderr


def test_a_clean_and_pushed_clone_passes_and_the_pair_is_named(world: Path) -> None:
    done = guard(world)
    assert done.returncode == 0, done.stdout + done.stderr

    code, content = (git(world / n, "rev-parse", "--short=7", "HEAD") for n in ("public", "texts"))
    assert guard(world, "--pair").stdout == f"code {code}, content {content}\n"


def test_the_sample_is_refused(world: Path) -> None:
    refused(world, "the sample", BATHYS_STORE_CONTENT_DIR="../none")
    refused(world, "the sample", BATHYS_CONTENT_DIR="sample/content")
    assert guard(world, "--pair", BATHYS_STORE_CONTENT_DIR="../none").stdout.endswith(
        "content the sample\n"
    )


def test_the_placeholder_pictures_are_refused(world: Path) -> None:
    refused(world, "placeholder", BATHYS_STORE_PICTURES_DIR="../none")


def test_uncommitted_and_untracked_work_is_refused(world: Path) -> None:
    (world / "texts" / "content" / "a.json").write_text("[]")
    refused(world, "uncommitted")
    git(world / "texts", "checkout", "-q", "--", ".")
    (world / "texts" / "content" / "new.json").write_text("{}")
    refused(world, "uncommitted")


def test_unpushed_work_is_refused(world: Path) -> None:
    (world / "texts" / "content" / "a.json").write_text("[]")
    commit(world / "texts")

    refused(world, "not pushed")


def test_a_folder_that_is_no_clone_is_refused(world: Path) -> None:
    (world / "loose").mkdir()

    refused(world, "not a git clone", BATHYS_CONTENT_DIR=str(world / "loose"))
