"""scripts/place_drawing.py on three made-up clones."""

from __future__ import annotations

import difflib
import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

pytest.importorskip("PIL")
from PIL import Image  # noqa: E402

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "place_drawing.py"
TO = "img/science/test-wave.jpg"
RECORDS = "docs/recipes/house-graphics-records.json"
# Written by hand, with a line that re-serialising would change.
GRAPHICS = """{
  "old": {
    "file": "img/science/old.jpg",
    "aspect": 1.0,
    "labels": [["a", "b"]]
  }
}
"""
FIELDS = {
    "prompt": "A made-up wave.",
    "model": "made-up-model",
    "job_id": "0000",
    "date": "2026-01-02",
    "reference": {"file": "A made-up plate", "url": "https://example.invalid/plate"},
    "check": "Pass.",
    "checked_by": "A reader",
    "style": "encyclopedia cutaway",
    "note": "Not to scale.",
}


class Clones:
    def __init__(self, root: Path) -> None:
        self.content = root / "content-clone" / "content"
        self.pictures = root / "pictures-clone"
        self.masters = root / "masters-clone"
        self.raw = root / "raw.png"
        self.fields = root / "fields.json"
        self.graphics = self.content / "graphics.json"
        self.records = self.content.parent / RECORDS

    def state(self) -> dict[str, bytes]:
        found = {}
        for folder in (self.content.parent, self.pictures, self.masters):
            for path in folder.rglob("*"):
                if path.is_file() and ".git" not in path.parts:
                    found[str(path)] = path.read_bytes()
        return found


@pytest.fixture
def clones(tmp_path: Path) -> Clones:
    made = Clones(tmp_path)
    for folder in (made.content, made.pictures / "img", made.masters, made.records.parent):
        folder.mkdir(parents=True)
    made.graphics.write_text(GRAPHICS, encoding="utf-8")
    (made.content / "pictures.json").write_text("{}\n")
    made.records.write_text('{\n  "old": {\n    "model": "m"\n  }\n}\n')
    subprocess.run(["git", "init", "--quiet", str(made.masters)], check=True)
    (made.masters / ".gitattributes").write_text(
        "masters/img/** filter=lfs diff=lfs merge=lfs -text\n"
    )
    Image.new("RGB", (64, 36), "navy").save(made.raw)
    made.fields.write_text(json.dumps(FIELDS))
    return made


def place(clones: Clones, *extra: str, ident="test-wave", to=TO, **env: str):
    command = [sys.executable, str(SCRIPT), "--raw", str(clones.raw), "--id", ident]
    command += ["--to", to, "--fields", str(clones.fields), *extra]
    settings = {
        "BATHYS_CONTENT_DIR": str(clones.content),
        "BATHYS_PICTURES_DIR": str(clones.pictures),
        "BATHYS_STORE_MASTERS_DIR": str(clones.masters),
    }
    return subprocess.run(
        command, capture_output=True, text=True, env={**os.environ, **settings, **env}
    )


def only_added(before: str, after: str) -> bool:
    ops = difflib.SequenceMatcher(None, before.splitlines(), after.splitlines(), False)
    return {tag for tag, *_ in ops.get_opcodes()} <= {"equal", "insert"}


def test_a_drawing_is_placed_with_its_master_and_two_records(clones: Clones) -> None:
    records_before = clones.records.read_text("utf-8")
    done = place(clones)
    assert done.returncode == 0, done.stdout + done.stderr
    served = clones.pictures / TO
    master = clones.masters / "masters" / "img" / "science" / "test-wave.png"
    with Image.open(served) as image:
        assert image.format == "JPEG" and image.size == (64, 36)
    assert master.read_bytes() == clones.raw.read_bytes()
    record = json.loads(clones.graphics.read_text("utf-8"))["test-wave"]
    assert record["sha256"] == hashlib.sha256(served.read_bytes()).hexdigest()
    assert record["bytes"] == served.stat().st_size
    assert record["master"] == {
        "sha256": hashlib.sha256(clones.raw.read_bytes()).hexdigest(),
        "bytes": clones.raw.stat().st_size,
        "kind": "generated",
    }
    assert record["aspect"] == 1.778 and record["tool"] == "image model"
    assert record["modifications"] == ["saved as JPEG"]
    assert not {"prompt", "check", "checked_by", "model", "job_id"} & record.keys()
    making = json.loads(clones.records.read_text("utf-8"))["test-wave"]
    assert making["prompt"] == FIELDS["prompt"] and making["checked_by"] == "A reader"
    assert only_added(GRAPHICS, clones.graphics.read_text("utf-8"))
    assert only_added(records_before, clones.records.read_text("utf-8"))
    assert (clones.pictures / f"{TO}.64.webp").is_file()
    assert TO in json.loads((clones.pictures / "img" / "ladder.json").read_text("utf-8"))


def test_a_dry_run_writes_nothing(clones: Clones) -> None:
    before = clones.state()
    done = place(clones, "--dry-run")
    assert done.returncode == 0, done.stdout + done.stderr
    assert "would write" in done.stdout and "nothing was written" in done.stdout
    assert clones.state() == before


def refused(clones: Clones, message: str, **how) -> None:
    before = clones.state()
    done = place(clones, **how)
    assert done.returncode == 1 and message in done.stdout, done.stdout + done.stderr
    assert clones.state() == before


def test_an_id_or_a_served_path_that_exists_is_refused(clones: Clones) -> None:
    refused(clones, "already in graphics.json", ident="old")
    refused(clones, "already named in graphics.json", to="img/science/old.jpg")
    (clones.pictures / "img" / "science").mkdir()
    (clones.pictures / TO).write_bytes(b"there")
    refused(clones, "already exists")


@pytest.mark.parametrize(
    "change, message",
    [
        ({"reference": {"file": ""}}, "reference is empty"),
        ({"reference": None}, "reference is empty"),
        ({"check": " "}, "unchecked drawing is a placeholder"),
        ({"checked_by": ""}, "unchecked drawing is a placeholder"),
        ({"prompt": ""}, "missing or empty: prompt"),
        ({"promt": "x"}, "unknown fields: promt"),
        ({"date": "today"}, "served record is not valid"),
        ({"aspect": 1.0}, "is not the picture's"),
    ],
)
def test_fields_that_are_not_complete_are_refused(clones, change: dict, message: str) -> None:
    clones.fields.write_text(json.dumps({**FIELDS, **change}))
    refused(clones, message)


def test_a_raw_file_that_is_missing_is_refused(clones: Clones) -> None:
    clones.raw.unlink()
    refused(clones, "raw file is missing")


@pytest.mark.parametrize("to", ["science/x.jpg", "img/../x.jpg", "img/science/x.gif"])
def test_a_served_path_outside_the_pictures_is_refused(clones: Clones, to: str) -> None:
    refused(clones, "served path is img/", to=to)


@pytest.mark.parametrize(
    "setting", ["BATHYS_CONTENT_DIR", "BATHYS_PICTURES_DIR", "BATHYS_STORE_MASTERS_DIR"]
)
def test_an_absent_clone_is_refused(clones: Clones, setting: str) -> None:
    refused(clones, "is not here", **{setting: str(clones.raw.parent / "nowhere")})


def test_the_sample_is_refused(clones: Clones) -> None:
    refused(clones, "are the sample", BATHYS_CONTENT_DIR=str(REPO / "sample" / "content"))


def test_a_masters_path_that_lfs_does_not_track_is_refused(clones: Clones) -> None:
    (clones.masters / ".gitattributes").write_text("")
    refused(clones, "with Git LFS")


def test_a_failure_of_the_sizes_leaves_nothing_behind(clones: Clones) -> None:
    (clones.pictures / "img" / "ladder.json").write_text("not json")
    before = clones.state()
    done = place(clones)
    assert done.returncode == 1 and "pictures-sizes failed" in done.stdout, done.stdout
    assert clones.state() == before
