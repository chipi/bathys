"""The Pulse page's bundle, on made-up grids: no day file is read."""

from __future__ import annotations

import os
from datetime import date, timedelta
from pathlib import Path
from types import SimpleNamespace

import numpy as np
import pytest

from bathys_ocean import cells, interactive_build as built, pulse_build as pulse

SEA = np.ones((720, 1440), bool)
SEA[:, :40] = False


def inputs(first: date, last: date) -> list[built.Input]:
    days = [first + timedelta(days=k) for k in range((last - first).days + 1)]
    return [
        built.Input(d, Path(f"{d}.nc"), "0" * 64, "final" if d < last else "preliminary", "")
        for d in days
    ]


class Thresholds:
    def day(self, day: date) -> tuple[np.ndarray, np.ndarray]:
        mean = np.where(SEA, 20.0, np.nan).astype("f4")
        return mean, mean + 1


def read(item: built.Input, variable: str) -> np.ndarray:
    warm = 3.0 if item.day >= date(2025, 3, 1) else 0.2
    base = 20.0 if variable == "sst" else 0.0
    return np.where(SEA, base + warm, np.nan).astype("f4")


def test_the_maps_grid_keeps_the_days_categories_and_marks_land() -> None:
    state = np.zeros(SEA.shape, np.uint8)
    state[360:364, 400:404] = 3
    state[364:368, 400:404] = cells.STATE_GAP_DAY
    grid = pulse.map_grid(state, SEA)
    assert grid.shape == (480, 1440)
    assert sorted(np.unique(grid)) == [0, 1, 3, pulse.LAND]
    # From 75 E round the globe, rows from the north.
    assert grid[236 + 0, (400 - 300) % 1440] == 3
    assert (grid == pulse.LAND).sum() == 480 * 40


def test_the_shares_of_settled_years_are_kept(tmp_path: Path) -> None:
    held = {i.day: i for i in inputs(date(2022, 1, 1), date(2025, 6, 1))}
    asked: list[int] = []

    def of_year(year: int) -> dict[str, float]:
        asked.append(year)
        return {d.isoformat(): 1.0 for d in held if d.year == year}

    cache = tmp_path / "shares.json"
    first = pulse.shares(held, cache, "one", of_year)
    assert asked == [2022, 2023, 2024, 2025] and len(first) == len(held)
    asked.clear()
    assert pulse.shares(held, cache, "one", of_year) == first
    assert asked == [2024, 2025]
    asked.clear()
    pulse.shares(held, cache, "another method", of_year)
    assert asked == [2022, 2023, 2024, 2025]


def test_the_facts_of_a_day(monkeypatch, tmp_path: Path) -> None:
    held = inputs(date(1997, 1, 1), date(1997, 3, 1)) + inputs(date(2024, 10, 1), date(2025, 6, 1))
    flagged = np.zeros(int(SEA.sum()), bool)
    flagged[: flagged.size // 2] = True
    monkeypatch.setattr(cells, "flags", lambda inp, thr: np.tile(flagged, (len(inp.days), 1)))
    daily = {i.day.isoformat(): 25.0 for i in held}
    sst = {i.day.isoformat(): 20.0 + i.day.year / 10000 for i in held}
    events = [
        {
            "id": "mhw-test",
            "region_name": "Test Sea",
            "lon": 0.0,
            "lat": 0.0,
            "severity_level": 2,
            "day_count": 3,
            "since": "2025-05-01",
            "area_km2": 5.0,
            "days": [
                {"day": "2024-12-31", "area_km2": 9.0},
                {"day": "2025-05-01", "area_km2": 4.4},
                {"day": "2025-05-02", "area_km2": None},
            ],
        }
    ]
    data, grid = pulse.facts(held, events, daily, sst, Thresholds(), tmp_path, read)
    assert data["last"] == "2025-06-01" and data["shown"] == "2025-05-25"
    assert data["el-nino"]["under-way"] is True
    assert data["first-warm"] == {"peru": "2025-03-01", "nino34": "2025-03-01"}
    assert 0 < data["share"]["all"] < 100
    assert data["preliminary"] == ["2025-06-01"]
    assert data["events"][0]["series"] == [("2024-12-31", 9), ("2025-05-01", 4)]
    assert [p["first"] for p in data["peru"]] == [1997, 2025]
    assert [row[0] for row in data["stripes"]] == [1997, 2024, 2025]
    assert data["pacific"]["columns"] == 162
    assert len(data["pacific"]["values"]) == 162 * len(data["pacific"]["days"])
    assert data["map"]["columns"] == grid.shape[1]
    # Today's value and the same day of other years, from the one daily record.
    assert data["today"]["same-day"][0] == [2025, round(sst["2025-06-01"], 3)]


def test_an_el_nino_is_not_under_way_in_a_usual_year(monkeypatch, tmp_path: Path) -> None:
    held = inputs(date(2024, 10, 1), date(2025, 2, 1))
    monkeypatch.setattr(cells, "flags", lambda inp, thr: np.zeros((len(inp.days), SEA.sum()), bool))
    record = {i.day.isoformat(): 20.0 for i in held}
    data, _ = pulse.facts(held, [], record, record, Thresholds(), tmp_path, read)
    assert data["el-nino"]["under-way"] is False
    assert data["first-warm"] == {"peru": None, "nino34": None}
    assert data["share"]["all"] == 0


def test_a_bundle_that_disagrees_with_what_is_published_is_not_written(
    monkeypatch, tmp_path: Path
) -> None:
    data = {"shown": "2025-05-25", "share": {"all": 47.8}, "events": []}
    monkeypatch.setattr(
        cells, "thresholds", lambda root, baseline: SimpleNamespace(evidence_name="")
    )
    monkeypatch.setattr(pulse, "shares", lambda *a, **k: {})
    monkeypatch.setattr(
        pulse, "facts", lambda *a, **k: (dict(data, map={}), np.zeros((2, 2), "u1"))
    )
    held = inputs(date(2025, 5, 1), date(2025, 6, 1))
    day, before = date(2025, 5, 25), date(2025, 5, 18)
    for published, said in (
        (pulse.Published(before, day, 47.8), "open heatwaves of 2025-05-18"),
        (pulse.Published(day, before, 47.8), "published share of 2025-05-18"),
        (pulse.Published(None, None, None), "of None"),
        (pulse.Published(day, day, 40.0), "40.0 as published"),
    ):
        with pytest.raises(pulse.Mismatch, match=said):
            pulse.build(held, tmp_path, tmp_path, [], published)
        assert not list(tmp_path.rglob("*"))
    pulse.build(held, tmp_path, tmp_path, [], pulse.Published(day, day, 47.8001))
    assert list((tmp_path / "pulse").glob("*/data.json"))


def test_older_revisions_are_removed_and_the_caches_stay(tmp_path: Path) -> None:
    revs = [f"{k:016x}" for k in range(12)]
    for k, rev in enumerate(revs):
        (tmp_path / rev).mkdir()
        (tmp_path / rev / "manifest.json").write_text("{}")
        os.utime(tmp_path / rev, ns=(k * 10**9, k * 10**9))
    for name in ("current.json", "shares.json", "sst.json"):
        (tmp_path / name).write_text("{}")
    (tmp_path / "not-a-revision").mkdir()
    # The current one stays though it is the oldest, and seven beside it.
    built.prune(tmp_path, revs[0])
    left = sorted(path.name for path in tmp_path.iterdir())
    assert left == sorted(
        [revs[0], *revs[5:], "current.json", "shares.json", "sst.json", "not-a-revision"]
    )


# The turn of a year. The sea is warm from 1 June 2026, and was from June 2023 to April 2024 for an
# event that has ended.
def turn(item: built.Input, variable: str) -> np.ndarray:
    warm = date(2023, 6, 1) <= item.day < date(2024, 5, 1) or item.day >= date(2026, 6, 1)
    base = 20.0 if variable == "sst" else 0.0
    return np.where(SEA, base + (3.0 if warm else 0.2), np.nan).astype("f4")


def quiet(item: built.Input, variable: str) -> np.ndarray:
    return np.where(SEA, 20.0 if variable == "sst" else 0.1, np.nan).astype("f4")


def facts_on(monkeypatch, tmp_path: Path, last: date, read=turn) -> dict:
    held = inputs(date(1997, 1, 1), date(1998, 12, 31)) + inputs(date(2022, 1, 1), last)
    held = [built.Input(i.day, i.path, i.sha256, "preliminary", "") for i in held]
    flagged = np.zeros(int(SEA.sum()), bool)
    flagged[: flagged.size // 2] = True
    monkeypatch.setattr(cells, "flags", lambda inp, thr: np.tile(flagged, (len(inp.days), 1)))
    daily = {i.day.isoformat(): 40.0 for i in held}
    days = ("2025-01-01", "2026-06-10", "2026-12-20")
    event = {
        "id": "mhw-test",
        "region_name": "Test Sea",
        "lon": 0.0,
        "lat": 0.0,
        "severity_level": 2,
        "day_count": 200,
        "since": "2026-06-10",
        "area_km2": 5.0,
        "days": [{"day": day, "area_km2": 4.0} for day in days],
    }
    return pulse.facts(held, [event], daily, daily, Thresholds(), tmp_path, read)[0]


@pytest.mark.parametrize(
    "last, first, share_of",
    [
        (date(2027, 1, 1), "2026-01-02", 2026),
        (date(2027, 1, 2), "2026-01-03", 2026),
        (date(2027, 1, 31), "2026-02-01", 2026),
        (date(2027, 3, 1), "2026-03-02", 2027),
    ],
)
def test_the_page_at_the_turn_of_a_year(
    monkeypatch, tmp_path: Path, last: date, first: str, share_of: int
) -> None:
    data = facts_on(monkeypatch, tmp_path, last)
    # Twelve months to the newest day, whatever the year.
    assert data["seas"]["days"][0] == first and data["seas"]["days"][-1] == last.isoformat()
    assert len(data["seas"]["days"]) > 90
    assert data["pacific"]["days"] == data["seas"]["days"]
    assert [day for day, _ in data["events"][0]["series"]] == ["2026-06-10", "2026-12-20"]
    assert first in data["preliminary"] and "2026-12-20" in data["preliminary"]
    # The El Niño keeps the year in which it began.
    assert data["el-nino"]["under-way"] is True
    assert [pair["first"] for pair in data["peru"]] == [1997, 2026]
    assert data["peru"][-1]["points"][0][0] == "2026-01-01"
    assert data["peru"][-1]["points"][-1][0] == last.isoformat()
    assert data["first-warm"] == {"peru": "2026-06-01", "nino34": "2026-06-01"}
    # A year's share so far waits for thirty days of it.
    assert data["yearly"][-1][0] == share_of


@pytest.mark.parametrize(
    "last, newest",
    [
        (date(2027, 1, 1), 2026),
        (date(2027, 1, 2), 2026),
        (date(2027, 1, 29), 2026),
        (date(2027, 1, 30), 2027),
        (date(2027, 3, 1), 2027),
    ],
)
def test_a_year_has_no_stripe_before_thirty_days_of_it(
    monkeypatch, tmp_path: Path, last: date, newest: int
) -> None:
    data = facts_on(monkeypatch, tmp_path, last)
    assert data["stripes"][-1][0] == newest
    # Each year's line is there, the new one's among them.
    assert list(data["years"])[-1] == "2027"


def test_an_el_nino_that_has_ended_is_compared_over_two_years(monkeypatch, tmp_path: Path) -> None:
    data = facts_on(monkeypatch, tmp_path, date(2027, 1, 2), quiet)
    assert data["el-nino"]["under-way"] is False
    assert [pair["first"] for pair in data["peru"]] == [1997, 2026]
    assert data["peru"][-1]["points"][0][0] == "2026-01-01"


def test_a_day_in_summer(monkeypatch, tmp_path: Path) -> None:
    data = facts_on(monkeypatch, tmp_path, date(2026, 7, 15))
    assert [pair["first"] for pair in data["peru"]] == [1997, 2026]
    assert data["peru"][-1]["points"][0][0] == "2026-01-01"
    assert data["first-warm"] == {"peru": "2026-06-01", "nino34": "2026-06-01"}
    assert data["yearly"][-1][0] == 2026 and data["stripes"][-1][0] == 2026
    assert data["seas"]["days"][0] == "2025-07-16"


def test_the_sampled_days_stay_as_the_twelve_months_move(monkeypatch, tmp_path: Path) -> None:
    one, two = (
        facts_on(monkeypatch, tmp_path, last)["seas"]["days"]
        for last in (date(2027, 1, 2), date(2027, 1, 3))
    )
    assert set(one[1:-1]) - {two[0]} <= set(two)
    # The days the released page took of 2026.
    assert "2026-01-05" in one and "2026-01-09" in one


def test_the_frames_are_of_the_shown_days_year(monkeypatch, tmp_path: Path) -> None:
    day = date(2026, 12, 26)
    data = {"last": "2027-01-02", "shown": "2026-12-26", "share": {"all": 47.8}, "events": []}
    monkeypatch.setattr(
        cells, "thresholds", lambda root, baseline: SimpleNamespace(evidence_name="")
    )
    monkeypatch.setattr(pulse, "shares", lambda *a, **k: {})
    monkeypatch.setattr(
        pulse, "facts", lambda *a, **k: (dict(data, map={}), np.zeros((2, 2), "u1"))
    )
    held = inputs(date(2026, 12, 1), date(2027, 1, 2))
    pulse.build(held, tmp_path, tmp_path, [], pulse.Published(day, day, 47.8))
    assert list((tmp_path / "pulse").glob("*/frames-2026.bin.gz"))
