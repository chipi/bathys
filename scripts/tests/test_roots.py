"""The three root helpers (ocean/bathys_ocean/roots.py, scripts/roots.py and web/scripts/roots.mjs),
asked the same questions of the same made-up repository: `python -m pytest scripts/tests`."""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
NAMES = ("content", "schema", "research", "pictures", "mockup")
HELPERS = ("ocean/bathys_ocean/roots.py", "scripts/roots.py", "web/scripts/roots.mjs")

ASK_PYTHON = """
import json, sys, importlib.util
spec = importlib.util.spec_from_file_location("r", sys.argv[1])
r = importlib.util.module_from_spec(spec); spec.loader.exec_module(r)
found = {n: str(getattr(r, n + "_dir")()) for n in sys.argv[2:]}
found["line"] = r.line()
r.report(); r.report()
print(json.dumps(found))
"""
ASK_NODE = """
const [file, ...names] = process.argv.slice(1);
const r = await import(file);
const found = Object.fromEntries(names.map((n) => [n, r[n + 'Dir']()]));
found.line = r.bodyLine();
r.reportRoots();
r.reportRoots();
console.log(JSON.stringify(found));
"""


@pytest.fixture
def repo(tmp_path: Path) -> Path:
    root = tmp_path.resolve() / "public"
    for name in HELPERS:
        (root / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(REPO / name, root / name)
    return root


def clones(repo: Path, content: str = "texts", pictures: str = "files") -> tuple[Path, Path]:
    text, image = repo.parent / content, repo.parent / pictures
    for folder in (text / "content", text / "docs" / "research", text / "web" / "mockup", image):
        folder.mkdir(parents=True)
    return text, image


def ask(repo: Path, **settings: str) -> dict:
    """What all three helpers say, which must be one answer, with the line printed once."""
    env = {k: v for k, v in os.environ.items() if not k.startswith("BATHYS_")}
    env.update(settings)
    answers = []
    for helper in HELPERS:
        if helper.endswith(".mjs"):
            command = ["node", "--input-type=module", "-e", ASK_NODE]
        else:
            command = [sys.executable, "-c", ASK_PYTHON]
        done = subprocess.run(
            [*command, str(repo / helper), *NAMES],
            capture_output=True,
            text=True,
            env=env,
            cwd=repo.parent,
        )
        assert done.returncode == 0, done.stderr
        *printed, found = done.stdout.splitlines()
        found = json.loads(found)
        assert printed == [found["line"]], helper
        answers.append(found)
    assert answers[0] == answers[1] == answers[2]
    return answers[0]


def sample(repo: Path) -> dict:
    return {
        "content": str(repo / "sample" / "content"),
        "schema": str(repo / "schema"),
        "research": str(repo / "sample" / "docs" / "research"),
        "pictures": str(repo / ".build" / "sample-pictures"),
        "mockup": str(repo / "sample" / "web" / "mockup"),
        "line": "content: the sample",
    }


def cloned(repo: Path, text: Path, image: Path) -> dict:
    return {
        "content": str(text / "content"),
        "schema": str(repo / "schema"),
        "research": str(text / "docs" / "research"),
        "pictures": str(image),
        "mockup": str(text / "web" / "mockup"),
        "line": f"content: the content repository at {text.name}",
    }


def test_with_no_setting_and_no_store_the_body_is_the_sample(repo: Path) -> None:
    assert ask(repo) == sample(repo)


def test_the_clones_the_environment_names_are_the_body(repo: Path) -> None:
    text, image = clones(repo)

    found = ask(repo, BATHYS_STORE_CONTENT_DIR=str(text), BATHYS_STORE_PICTURES_DIR="../files")

    assert found == cloned(repo, text, image)


def test_the_settings_file_names_them_too_and_the_environment_wins(repo: Path) -> None:
    text, image = clones(repo)
    other, _ = clones(repo, "other-texts", "other-files")
    (repo / ".content-store.env").write_text(
        "# the store\nBATHYS_STORE_CONTENT_DIR='../texts'\nBATHYS_STORE_PICTURES_DIR=../files\n"
    )

    assert ask(repo) == cloned(repo, text, image)
    assert ask(repo, BATHYS_STORE_CONTENT_DIR=str(other)) == cloned(repo, other, image)
    # An empty setting is no setting, as scripts/content_store.py reads it.
    assert ask(repo, BATHYS_STORE_CONTENT_DIR="") == cloned(repo, text, image)


def test_a_store_with_addresses_alone_is_read_where_git_would_clone_it(repo: Path) -> None:
    text, image = clones(repo)
    (repo / ".content-store.env").write_text(
        "BATHYS_STORE_CONTENT_URL=https://example.org/a/texts.git\n"
        "BATHYS_STORE_PICTURES_URL=store-pictures:a/files\n"
    )

    assert ask(repo) == cloned(repo, text, image)


def test_a_store_whose_clones_are_not_there_gives_the_sample(repo: Path) -> None:
    found = ask(repo, BATHYS_STORE_CONTENT_DIR="../none", BATHYS_STORE_PICTURES_DIR="../none")

    assert found == sample(repo)


def test_a_folder_setting_comes_before_the_store(repo: Path) -> None:
    text, image = clones(repo)

    found = ask(
        repo,
        BATHYS_STORE_CONTENT_DIR=str(text),
        BATHYS_STORE_PICTURES_DIR=str(image),
        BATHYS_CONTENT_DIR="sample/content",
        BATHYS_SCHEMA_DIR="elsewhere",
    )

    assert found["content"] == str(repo / "sample" / "content")
    assert found["schema"] == str(repo / "elsewhere")
    assert found["research"] == str(text / "docs" / "research")
    assert found["line"] == "content: the sample"
