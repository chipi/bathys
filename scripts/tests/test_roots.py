"""scripts/roots.py and web/scripts/roots.mjs: run with `python -m pytest scripts/tests`."""

from __future__ import annotations

import re
import sys
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "scripts"))
import roots  # noqa: E402

SETTINGS = {
    "content": ("BATHYS_CONTENT_DIR", "content"),
    "schema": ("BATHYS_SCHEMA_DIR", "schema"),
    "research": ("BATHYS_RESEARCH_DIR", "docs/research"),
    "pictures": ("BATHYS_PICTURES_DIR", "web/mockup"),
    "mockup": ("BATHYS_MOCKUP_DIR", "web/mockup"),
}


@pytest.fixture(autouse=True)
def unset(monkeypatch: pytest.MonkeyPatch) -> None:
    for setting, _ in SETTINGS.values():
        monkeypatch.delenv(setting, raising=False)


def test_unset_each_root_is_the_repository_folder_and_no_line_is_printed() -> None:
    for name, (_, folder) in SETTINGS.items():
        assert getattr(roots, f"{name}_dir")() == REPO / folder
    assert roots.line() is None


def test_a_setting_moves_its_root_alone_and_is_named(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    monkeypatch.setenv("BATHYS_CONTENT_DIR", str(tmp_path))
    monkeypatch.setenv("BATHYS_SCHEMA_DIR", "schema")

    assert roots.content_dir() == tmp_path.resolve()
    assert roots.line() == f"roots: content={tmp_path.resolve()}"


def test_the_site_has_the_same_settings_and_folders() -> None:
    source = (REPO / "web" / "scripts" / "roots.mjs").read_text("utf-8")
    found = re.findall(r"^\t(\w+): \['(BATHYS_\w+)', '([^']+)'\]", source, re.MULTILINE)
    assert {name: (setting, folder) for name, setting, folder in found} == SETTINGS
