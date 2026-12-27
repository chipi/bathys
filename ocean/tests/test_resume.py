"""A run that goes on from the stored state publishes what a full run publishes: every file and
every row, on the made-up world of ``test_detect`` with thresholds that change with the day of
year."""

from __future__ import annotations

import hashlib
import json
import shutil
from dataclasses import replace
from datetime import date, timedelta
from pathlib import Path
from typing import Any

import numpy as np
import pytest
import synthetic
from sqlalchemy.engine import Connection
from test_detect import (
    BASE,
    cleared,
    conn,
    COOL,
    folder,
    MEAN,
    MODERATE,
    needs_database,
    OTHER,
    P90,
    PARAMS,
    place,
    rows,
    SHAPE,
    tiny,
    WIPED,
    World,
)

from bathys_ocean import climatology, detect, resume
from bathys_ocean.tables import metadata, ocean_evidence

__all__ = ["conn", "tiny"]

pytestmark = needs_database

#: A threshold that differs from one day of year to the next, 29 February among them.
P90_BY_DAY = np.broadcast_to(
    (P90 + 0.3 * np.sin(np.arange(366) * 1.7))[:, None, None], (366, *SHAPE)
)
TABLES = (
    "ocean_detection_day",
    "ocean_event",
    "ocean_event_day",
    "ocean_event_place",
    "ocean_place_heatwave",
)
LAG = 8
#: Strong or above on every day of the year, under both baselines.
HOT = 12.2
START = date(2019, 12, 1)


def world(last: date) -> World:
    return World(last)


def thresholds(root: Path, baseline: str = BASE, mean: float = MEAN, add: float = 0.0) -> None:
    land = np.isnan(world(START).sst[0])
    synthetic.threshold_set(
        root, baseline, np.where(land, np.nan, mean), np.where(land, np.nan, P90_BY_DAY + add)
    )


def publish_to(root: Path, built: World, last: date) -> None:
    built.write(root, [d for d in built.days if d <= last])
    for baseline, mean in ((BASE, MEAN), (OTHER, MEAN - 0.2)):
        # 366 files a baseline: written once, as they do not change with the days.
        if not (climatology.method_dir(root, baseline) / "manifest.json").is_file():
            thresholds(root, baseline, mean)


def wipe(open_: Connection) -> None:
    for name in WIPED:
        open_.execute(metadata.tables[name].delete())


def snapshot(open_: Connection, root: Path) -> dict:
    """Everything a run writes: the rows, their evidence by what it says, and every file."""
    evidence = {r.pop("id"): r for r in rows(open_, ocean_evidence, "id")}
    out: dict[str, Any] = {"evidence": sorted((repr(sorted(r.items())) for r in evidence.values()))}
    for name in TABLES:
        table = metadata.tables[name]
        found = rows(open_, table, *(c.name for c in table.primary_key))
        for row in found:
            if "evidence_id" in row:
                said = evidence[row.pop("evidence_id")]
                row["evidence"] = said["file_name"], said["sha256"]
        out[name] = found
    for baseline in (BASE, OTHER):
        held = folder(root, baseline)
        if not held.is_dir():
            continue
        current = json.loads((held / "current.json").read_text())["run"]
        files = [held / "current.json", *(held / "runs" / current).rglob("*"), *held.glob("ev*/*")]
        out[baseline] = {
            str(f.relative_to(held)): hashlib.sha256(f.read_bytes()).hexdigest()
            for f in files
            if f.is_file()
        }
    shared = folder(root, BASE).parent / "shared.npz"
    with np.load(shared) as arrays:
        out["shared"] = {name: arrays[name].tolist() for name in arrays.files}
    return out


def differences(full: dict, stored: dict) -> list[str]:
    return [name for name in full.keys() | stored.keys() if full.get(name) != stored.get(name)]


def steps(
    open_: Connection,
    tmp_path: Path,
    built: World,
    lasts: list[date],
    *,
    full: bool,
    lag: int = LAG,
    places: tuple = (),
) -> tuple[list[dict], list[dict]]:
    """Both baselines through each of ``lasts`` in turn, from an empty database: the summaries and
    what was published after each."""
    wipe(open_)
    cleared(open_)
    for place_id, row, col in places:
        place(open_, place_id, row, col)
    root = tmp_path / ("full" if full else "stored")
    shutil.rmtree(root, ignore_errors=True)
    params = replace(PARAMS, show_from=date(2019, 12, 10))
    summaries, published = [], []
    for last in lasts:
        publish_to(root, built, last)
        found = {}
        for baseline in (BASE, OTHER):
            found[baseline] = detect.detect(
                root, baseline, params, full=full, lag_days=lag, through=last
            )
        summaries.append(found)
        published.append(snapshot(open_, root))
    return summaries, published


def same(
    open_: Connection, tmp_path: Path, built: World, lasts: list[date], **more: Any
) -> list[dict]:
    _, full = steps(open_, tmp_path, built, lasts, full=True, **more)
    summaries, stored = steps(open_, tmp_path, built, lasts, full=False, **more)
    for last, a, b in zip(lasts, full, stored):
        assert differences(a, b) == [], last
    for found in summaries[1:]:
        assert {s["mode"] for s in found.values()} == {"incremental"}, found
    return full


def following(first: date, count: int) -> list[date]:
    return [first + timedelta(days=k) for k in range(count)]


N = date(2020, 1, 30)
NEW = N + timedelta(days=1)


def day(k: int) -> date:
    """``k`` days from the new day."""
    return NEW + timedelta(days=k)


def hard_cases() -> World:
    built = world(date(2020, 2, 3))
    # Long enough only with the new day.
    built.hot(2, 4, day(-4), day(0), HOT)
    # Two spells that the new day joins across a gap of two days. The first gap day is as far back
    # as a flag can change.
    built.hot(5, 8, day(-14), day(-7), HOT).hot(5, 8, day(-4), day(0), HOT)
    # One that ends and one that ended long ago.
    built.hot(7, 12, day(-20), day(-3), HOT).hot(7, 20, date(2019, 12, 12), date(2019, 12, 30), HOT)
    # One area that splits when its bridge cools, and two that a bridge merges.
    built.hot(11, slice(2, 7), day(-30), day(-8), HOT)
    built.hot(11, [2, 3, 5, 6], day(-7), day(2), HOT)
    built.hot(13, [10, 12], day(-25), day(3), HOT).hot(13, 11, day(-4), day(3), HOT)
    # A moderate one, over the turn of the year.
    built.hot(9, 25, date(2019, 12, 26), date(2020, 1, 6), MODERATE)
    return built


PLACES = (("joined", 5, 8), ("ended", 7, 12), ("long", 2, 4), ("merged", 13, 11))


@pytest.mark.parametrize("lag", [resume.WINDOW_DAYS, LAG, 25])
def test_one_new_day_publishes_what_a_full_run_does(
    conn: Connection, tmp_path: Path, lag: int
) -> None:
    built = hard_cases()

    published = same(conn, tmp_path, built, [N, NEW], lag=lag, places=PLACES)

    before, after = (p["ocean_event"] for p in published)
    assert len(after) > len(before)
    assert published[0]["ocean_event_place"] and published[1]["ocean_place_heatwave"]
    assert any(e["merged_into"] for e in after) and any(e["split_from"] for e in after)


def test_each_of_the_following_days_does_too(conn: Connection, tmp_path: Path) -> None:
    same(conn, tmp_path, hard_cases(), following(N, 5), places=PLACES)


@pytest.mark.parametrize(
    "first",
    [date(2019, 12, 29), date(2020, 2, 27)],
    ids=["a new year and month", "a leap day and a new month"],
)
def test_over_a_turn_of_the_calendar(conn: Connection, tmp_path: Path, first: date) -> None:
    built = world(first + timedelta(days=6))
    built.hot(2, 4, first - timedelta(days=12), first + timedelta(days=6), HOT)
    built.hot(5, 8, first - timedelta(days=3), first + timedelta(days=4), HOT)
    built.hot(11, slice(2, 7), first - timedelta(days=20), first + timedelta(days=1), HOT)

    same(conn, tmp_path, built, following(first, 6))


def drawn(seed: int, last: date) -> World:
    """Blocks of sea warm for a while, some broken by short gaps, over one another."""
    rng = np.random.default_rng(seed)
    built = world(last)
    length = (last - START).days + 1
    for _ in range(110):
        row, col = int(rng.integers(1, 16)), int(rng.integers(0, 34))
        high, wide = int(rng.integers(1, 3)), int(rng.integers(1, 3))
        first = int(rng.integers(0, length))
        value = float(rng.choice([MODERATE, HOT, 13.0]))
        for _ in range(int(rng.integers(1, 4))):
            until = min(first + int(rng.integers(2, 14)), length - 1)
            built.sst[first : until + 1, row : row + high, col : col + wide] = value
            first = until + int(rng.integers(1, 4))
            if first >= length:
                break
    built.sst[rng.random(built.sst.shape) < 0.01] = COOL
    built.sst[:, 9, 30] = np.nan
    return built


@pytest.mark.parametrize("seed", [1, 2, 3, 4])
def test_random_fields_over_successive_days(conn: Connection, tmp_path: Path, seed: int) -> None:
    built = drawn(seed, date(2020, 2, 6))
    places = tuple((f"p{k}", 2 + 2 * k, 3 + 5 * k) for k in range(6))

    published = same(conn, tmp_path, built, following(date(2020, 1, 28), 10), places=places)

    assert len(published[-1]["ocean_event"]) > 10


def test_a_window_one_day_shorter_would_differ(
    conn: Connection, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    built = hard_cases()
    lag = resume.WINDOW_DAYS - 1
    _, full = steps(conn, tmp_path, built, [N, NEW], full=True, lag=lag)
    monkeypatch.setattr(resume, "WINDOW_DAYS", lag)

    summaries, stored = steps(conn, tmp_path, built, [N, NEW], full=False, lag=lag)

    assert summaries[1][BASE]["mode"] == "incremental"
    assert summaries[1][BASE]["computed_days"] == lag + 1
    edge = day(-resume.WINDOW_DAYS - 1)
    flags = []
    for root in ("full", "stored"):
        held = folder(tmp_path / root)
        current = json.loads((held / "current.json").read_text())["run"]
        with np.load(held / "runs" / current / "days" / f"{edge}.npz") as arrays:
            flags.append(int(arrays["state"][5, 8]))
    assert flags[0] != 0 and flags[1] == 0
    assert differences(full[1], stored[1])


def test_only_the_days_after_the_state_are_read(
    conn: Connection, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    built = hard_cases()
    read: list[date] = []
    real = climatology.verify_inputs

    def seen(root: Path, days: list[date]) -> list[dict]:
        read.extend(days)
        return real(root, days)

    cleared(conn)
    publish_to(tmp_path, built, N)
    detect.detect(tmp_path, BASE, PARAMS, lag_days=LAG, through=N)
    publish_to(tmp_path, built, NEW)
    monkeypatch.setattr(climatology, "verify_inputs", seen)

    found = detect.detect(tmp_path, BASE, PARAMS, lag_days=LAG, through=NEW)

    assert (found["mode"], found["computed_days"]) == ("incremental", LAG + 1)
    assert min(read) == NEW - timedelta(days=LAG + max(PARAMS.lead_in_days, resume.WINDOW_DAYS))


def test_a_run_with_nothing_new_writes_nothing(conn: Connection, tmp_path: Path) -> None:
    cleared(conn)
    publish_to(tmp_path, hard_cases(), N)
    detect.detect(tmp_path, BASE, PARAMS, lag_days=LAG, through=N)

    found = detect.detect(tmp_path, BASE, PARAMS, lag_days=LAG, through=N)

    assert (found["mode"], found["written"]) == ("incremental", 0)


def test_a_missing_day_is_refused_by_both(conn: Connection, tmp_path: Path) -> None:
    built = hard_cases()
    cleared(conn)
    publish_to(tmp_path, built, N)
    detect.detect(tmp_path, BASE, PARAMS, lag_days=LAG, through=N)
    built.write(tmp_path, [d for d in built.days if N + timedelta(days=1) < d <= day(2)])

    for full in (True, False):
        with pytest.raises(climatology.InputError, match="not listed"):
            detect.detect(tmp_path, BASE, PARAMS, lag_days=LAG, through=day(2), full=full)


def _again(root: Path, **more: Any) -> dict:
    return detect.detect(root, BASE, more.pop("params", PARAMS), lag_days=LAG, **more)


def test_what_makes_a_run_full(
    conn: Connection,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    built = hard_cases()
    cleared(conn)
    publish_to(tmp_path, built, N)
    assert _again(tmp_path, through=N)["why"] == "nothing is published"
    state = next(folder(tmp_path).glob(f"runs/*/{resume.FILE}"))

    assert _again(tmp_path, through=N, full=True)["why"] == "--full was given"
    assert _again(tmp_path, through=N, rebuild=True)["why"] == "--rebuild was given"
    other = replace(PARAMS, min_peak_area_km2=90_000.0)
    assert _again(tmp_path, through=N, params=other)["why"] == "a parameter changed"
    assert _again(tmp_path, through=N)["why"] == "a parameter changed"
    with monkeypatch.context() as patch:
        patch.setattr(resume, "code_key", lambda: "other")
        assert _again(tmp_path, through=N)["why"] == "the code changed"
    _again(tmp_path, through=N)

    place(conn, "new", 5, 8)
    assert _again(tmp_path, through=N)["why"] == "the places changed"

    # Other thresholds give other days, which stay refused without --rebuild.
    thresholds(tmp_path, add=0.3)
    capsys.readouterr()
    with pytest.raises(detect.Refused, match="--rebuild"):
        _again(tmp_path, through=N)
    assert "full run, the thresholds changed" in capsys.readouterr().out
    _again(tmp_path, through=N, rebuild=True)

    state = next(folder(tmp_path).glob(f"runs/*/{resume.FILE}"))
    state.write_bytes(state.read_bytes()[:-40])
    assert _again(tmp_path, through=N)["why"].startswith("the stored state cannot be read")
    next(folder(tmp_path).glob(f"runs/*/{resume.FILE}")).unlink()
    assert _again(tmp_path, through=N)["why"] == "no stored state"


@pytest.mark.parametrize(
    "back, mode",
    [(LAG - resume.WINDOW_DAYS - 1, "incremental"), (LAG - resume.WINDOW_DAYS, "full")],
    ids=["after the window", "within it"],
)
def test_a_final_file_that_replaces_an_old_day(
    conn: Connection, tmp_path: Path, back: int, mode: str
) -> None:
    built = hard_cases()
    cleared(conn)
    thresholds(tmp_path)
    replaced = N - timedelta(days=back)
    built.write(tmp_path, [d for d in built.days if d <= N and d != replaced])
    built.write(tmp_path, [replaced], state="preliminary")
    _again(tmp_path, through=N)
    built.sst[(replaced - START).days, 7, 12] = COOL
    built.write(tmp_path, [replaced])

    found = _again(tmp_path, through=N)

    assert found["mode"] == mode, found["why"]
    stored = snapshot_of(conn, tmp_path)
    _again(tmp_path, through=N, full=True)
    assert differences(snapshot_of(conn, tmp_path), stored) == []


def snapshot_of(open_: Connection, root: Path) -> dict:
    """The rows alone, for one root run twice: evidence that is no longer named stays."""
    out = {}
    for name in TABLES:
        table = metadata.tables[name]
        found = rows(open_, table, *(c.name for c in table.primary_key))
        out[name] = [{k: v for k, v in r.items() if k != "evidence_id"} for r in found]
    return out
