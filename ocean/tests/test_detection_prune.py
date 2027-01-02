"""``detection-prune``: each baseline keeps its published run and the newest before it."""

from __future__ import annotations

import json
import os
from pathlib import Path

from bathys_ocean import climatology, detection_prune, resume


def runs(root: Path, baseline: str, names: list[str], current: str) -> Path:
    folder = root / "detection" / climatology.METHOD_VERSION / baseline
    for age, name in enumerate(reversed(names)):
        run = folder / "runs" / name
        (run / "days").mkdir(parents=True)
        (run / "days" / "2026-12-30.npz").write_bytes(b"z" * 5)
        stamp = 1_000_000 - age * 1000
        os.utime(run, (stamp, stamp))
    (folder / "current.json").write_text(json.dumps({"run": current}))
    return folder / "runs"


def names(folder: Path) -> list[str]:
    return sorted(p.name for p in folder.iterdir())


def test_the_published_run_and_the_newest_before_it_stay(tmp_path: Path) -> None:
    # Named from the oldest to the newest; the newest of all is published.
    held = runs(tmp_path, "1982-2011", ["a1", "b2", "c3", "d4"], current="d4")
    other = runs(tmp_path, "1991-2020", ["e5", "f6"], current="f6")

    done = detection_prune.prune(tmp_path)

    assert names(held) == ["c3", "d4"]
    assert names(other) == ["e5", "f6"]
    assert done == {"removed": ["1982-2011/b2", "1982-2011/a1"], "bytes": 10}


def test_a_published_run_older_than_another_is_kept_all_the_same(tmp_path: Path) -> None:
    held = runs(tmp_path, "1982-2011", ["a1", "b2", "c3"], current="a1")
    runs(tmp_path, "1991-2020", ["e5"], current="e5")

    detection_prune.prune(tmp_path)

    assert names(held) == ["a1", "c3"]


def test_the_folder_a_run_is_built_in_is_never_touched(tmp_path: Path) -> None:
    held = runs(tmp_path, "1982-2011", ["a1", "b2", "c3"], current="c3")
    runs(tmp_path, "1991-2020", ["e5"], current="e5")
    (held / ".building").mkdir()
    os.utime(held / ".building", (1, 1))

    detection_prune.prune(tmp_path)

    assert names(held) == [".building", "b2", "c3"]


def test_nothing_goes_without_a_published_run(tmp_path: Path) -> None:
    held = runs(tmp_path, "1982-2011", ["a1", "b2", "c3"], current="c3")
    (held.parent / "current.json").unlink()

    assert detection_prune.prune(tmp_path)["removed"] == []
    assert names(held) == ["a1", "b2", "c3"]


def test_a_dry_run_removes_nothing(tmp_path: Path) -> None:
    held = runs(tmp_path, "1982-2011", ["a1", "b2", "c3"], current="c3")

    assert detection_prune.prune(tmp_path, dry_run=True)["removed"] == ["1982-2011/a1"]
    assert names(held) == ["a1", "b2", "c3"]


def test_it_is_not_a_module_of_the_state_so_it_forces_no_full_run() -> None:
    assert "detection_prune.py" not in resume._CODE
