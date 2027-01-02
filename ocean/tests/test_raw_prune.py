"""``raw-prune`` and ``raw-restore``: the raw months no weekly run reads go to the archive and
leave, only once this code has published and the archive holds them; they come back from it."""

from __future__ import annotations

import json
from datetime import date
from pathlib import Path

import numpy as np
import pytest
from podcast_scraper.utils.storage_backend import LocalStorageBackend

from bathys_ocean import climatology, raw_prune, resume

NEWEST = date(2026, 12, 30)
MONTHS = ["199712", "199801", "201601", "202508", "202509", "202510", "202612"]


def held(root: Path, months: list[str], newest: date = NEWEST) -> Path:
    folder = root / "raw" / "oisst"
    lines = []
    for month in months:
        (folder / month).mkdir(parents=True)
        name = f"oisst-avhrr-v02r01.{month}01.nc"
        (folder / month / name).write_bytes(b"x" * 10)
        day = f"{month[:4]}-{month[4:]}-01"
        lines.append({"day": day, "file": name, "state": "final", "sha256": "ab" * 32})
    lines.append({"day": newest.isoformat(), "file": "f.nc", "state": "final", "sha256": "cd" * 32})
    (folder / "days-manifest.jsonl").write_text("".join(json.dumps(x) + "\n" for x in lines))
    (folder / "baseline-manifest.jsonl").write_text("")
    return folder


def published(root: Path, code: str) -> None:
    for baseline in climatology.BASELINES:
        folder = root / "detection" / climatology.METHOD_VERSION / baseline
        (folder / "runs" / "r1").mkdir(parents=True)
        (folder / "current.json").write_text(json.dumps({"run": "r1"}))
        document = json.dumps({"meta": {"code": code}}).encode()
        np.savez(folder / "runs" / "r1" / resume.FILE, document=np.frombuffer(document, np.uint8))


def names(folder: Path) -> list[str]:
    return sorted(p.name for p in folder.iterdir())


@pytest.fixture
def cold(tmp_path: Path) -> LocalStorageBackend:
    return LocalStorageBackend(tmp_path / "cold")


def test_old_months_are_archived_then_leave_and_the_editions_and_manifests_stay(
    tmp_path: Path, cold: LocalStorageBackend
) -> None:
    folder = held(tmp_path / "data", MONTHS)
    published(tmp_path / "data", resume.code_key())

    done = raw_prune.prune(tmp_path / "data", cold)

    # 120 days before 2026-12-30 is 2026-09-01: a month that ends before it goes, but 1997 and 1998.
    assert done["removed"] == ["201601", "202508", "202509", "202510"]
    assert done["bytes"] == 40 and done["not_archived"] == []
    assert names(folder) == [
        "199712",
        "199801",
        "202612",
        "baseline-manifest.jsonl",
        "days-manifest.jsonl",
    ]
    for month in done["removed"]:
        assert cold.size(f"oisst/{month}/oisst-avhrr-v02r01.{month}01.nc") == 10


def test_a_month_the_archive_holds_at_another_size_stays(
    tmp_path: Path, cold: LocalStorageBackend
) -> None:
    folder = held(tmp_path / "data", ["201601"])
    published(tmp_path / "data", resume.code_key())
    key = "oisst/201601/oisst-avhrr-v02r01.20160101.nc"
    (cold.root / key).parent.mkdir(parents=True)
    (cold.root / key).write_bytes(b"y" * 3)

    done = raw_prune.prune(tmp_path / "data", cold)

    assert (done["removed"], done["not_archived"]) == ([], ["201601"])
    assert "201601" in names(folder)


def test_a_month_the_archive_holds_at_its_size_but_with_other_bytes_stays(
    tmp_path: Path, cold: LocalStorageBackend
) -> None:
    folder = held(tmp_path / "data", ["201601"])
    published(tmp_path / "data", resume.code_key())
    key = "oisst/201601/oisst-avhrr-v02r01.20160101.nc"
    (cold.root / key).parent.mkdir(parents=True)
    (cold.root / key).write_bytes(b"y" * 10)

    done = raw_prune.prune(tmp_path / "data", cold)

    assert (done["removed"], done["not_archived"]) == ([], ["201601"])
    assert "201601" in names(folder)


def test_a_month_that_reaches_into_the_window_stays(
    tmp_path: Path, cold: LocalStorageBackend
) -> None:
    held(tmp_path / "data", ["202608", "202609"])
    published(tmp_path / "data", resume.code_key())

    assert raw_prune.prune(tmp_path / "data", cold)["removed"] == ["202608"]


def test_nothing_leaves_without_an_archive(tmp_path: Path) -> None:
    folder = held(tmp_path, MONTHS)
    published(tmp_path, resume.code_key())

    done = raw_prune.prune(tmp_path, None)

    assert done["removed"] == [] and raw_prune.ENV_REMOTE in done["kept"]
    assert len(names(folder)) == len(MONTHS) + 2


def test_nothing_leaves_until_this_code_has_published_every_baseline(
    tmp_path: Path, cold: LocalStorageBackend
) -> None:
    folder = held(tmp_path / "data", MONTHS)
    published(tmp_path / "data", "another code")

    done = raw_prune.prune(tmp_path / "data", cold)

    assert done["removed"] == [] and "a full run reads them" in done["kept"]
    assert len(names(folder)) == len(MONTHS) + 2


def test_nothing_leaves_without_a_published_run(tmp_path: Path, cold: LocalStorageBackend) -> None:
    held(tmp_path / "data", MONTHS)

    assert raw_prune.prune(tmp_path / "data", cold)["removed"] == []


def test_a_dry_run_moves_nothing(tmp_path: Path, cold: LocalStorageBackend) -> None:
    folder = held(tmp_path / "data", MONTHS)
    published(tmp_path / "data", resume.code_key())

    done = raw_prune.prune(tmp_path / "data", cold, dry_run=True)

    assert done["removed"] and len(names(folder)) == len(MONTHS) + 2
    assert not cold.root.exists()


@pytest.mark.parametrize("kept", sorted(raw_prune.KEEP_YEARS))
def test_the_editions_years_are_never_let_go(
    tmp_path: Path, cold: LocalStorageBackend, kept: int
) -> None:
    held(tmp_path / "data", [f"{kept}06"], newest=date(2030, 1, 1))
    published(tmp_path / "data", resume.code_key())

    assert raw_prune.prune(tmp_path / "data", cold)["removed"] == []


def test_what_left_comes_back_from_the_archive_to_where_it_was(
    tmp_path: Path, cold: LocalStorageBackend
) -> None:
    folder = held(tmp_path / "data", MONTHS)
    published(tmp_path / "data", resume.code_key())
    raw_prune.prune(tmp_path / "data", cold)

    done = raw_prune.restore(tmp_path / "data", cold, "201601", "202509")

    assert done == {"fetched": 3, "failed": []}
    for month in ("201601", "202508", "202509"):
        assert (folder / month / f"oisst-avhrr-v02r01.{month}01.nc").read_bytes() == b"x" * 10
    assert not (folder / "202510").exists()


def test_the_window_outlasts_what_a_weekly_run_reads() -> None:
    assert raw_prune.KEEP_DAYS > resume.LAG_DAYS + 7
