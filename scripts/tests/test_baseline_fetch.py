"""What the baseline's fetch does with a file already on disk. No network and no netCDF."""

import hashlib
import importlib.util
import json
from datetime import date
from pathlib import Path

SCRIPT = Path(__file__).parents[1] / "baseline_fetch.py"
spec = importlib.util.spec_from_file_location("baseline_fetch", SCRIPT)
fetch = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fetch)

DAY = date(1990, 5, 4)
NAME = "oisst-avhrr-v02r01.19900504.nc"
URL = "https://example.org/test-data/" + NAME


def valid(path: Path, day: date, content: bytes) -> None:
    assert day == DAY


def take(tmp_path: Path, check=valid) -> tuple[str, list[dict]]:
    manifest = tmp_path / "manifest.jsonl"
    known = fetch.listed(manifest)
    outcome = fetch.take_held(tmp_path / NAME, DAY, URL, manifest, known, check)
    lines = manifest.read_text().splitlines() if manifest.exists() else []
    return outcome, [json.loads(line) for line in lines]


def test_a_file_with_no_line_is_verified_and_listed(tmp_path: Path) -> None:
    (tmp_path / NAME).write_bytes(b"the file")

    outcome, lines = take(tmp_path)

    assert outcome == "adopted"
    assert [(line["day"], line["file"], line["url"], line["state"]) for line in lines] == [
        ("1990-05-04", NAME, URL, "final")
    ]
    assert lines[0]["bytes"] == 8
    assert lines[0]["sha256"] == hashlib.sha256(b"the file").hexdigest()
    assert lines[0]["retrieved_at"].endswith("+00:00")
    assert take(tmp_path) == ("listed", lines)


def test_a_file_that_is_not_the_days_is_reported_and_not_listed(tmp_path: Path) -> None:
    (tmp_path / NAME).write_bytes(b"cut sh")

    def refuses(path: Path, day: date, content: bytes) -> None:
        raise ValueError("file of another day")

    outcome, lines = take(tmp_path, refuses)

    assert "another day" in outcome and lines == []


def test_a_file_whose_size_is_not_its_lines_is_reported(tmp_path: Path) -> None:
    (tmp_path / NAME).write_bytes(b"the file")
    take(tmp_path)
    (tmp_path / NAME).write_bytes(b"other")

    outcome, lines = take(tmp_path)

    assert "size" in outcome and len(lines) == 1
