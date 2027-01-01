"""The products ``places-today`` and ``ocean-floats`` (RFC-023), on a made-up detection and a
made-up
profile index."""

from __future__ import annotations

import gzip
import json
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

import numpy as np
import pytest
import synthetic
from test_comparison import LAND, made_up

from bathys_ocean import (
    argo,
    interactive_build as built,
    ocean_floats,
    places_today as places,
    watch,
)
from bathys_ocean.marine_heatwaves import SHOWN_BACK

FIRST, LAST = date(2020, 1, 1), date(2021, 3, 1)
SEA = ~LAND
FETCHED = datetime(2026, 1, 2, tzinfo=timezone.utc)


def grids(changed: set[date] = frozenset()):
    """Each day's states: the warm cell is in a heatwave from June 2020 on."""
    read: list[date] = []

    def state(day: date) -> np.ndarray:
        read.append(day)
        out = np.zeros(SEA.shape, np.uint8)
        if day >= date(2020, 6, 1):
            out[360, 100] = 2
        if day in changed:
            out[360, 200] = 1
        return out

    return state, read


def detected(run: str = "one", changed: set[date] = frozenset()) -> places.Detected:
    days = {
        FIRST + timedelta(days=k): f"{'b' if FIRST + timedelta(days=k) in changed else 'a'}{k}"
        for k in range((LAST - FIRST).days + 1)
    }
    return places.Detected(run, days, grids(changed)[0])


OURS = [
    places.Place("warm", "Warm", 25.1, 0.1, 360 * 1440 + 100),
    places.Place("cool", "Cool", 50.1, 0.1, 360 * 1440 + 200),
    places.Place("inland", "Inland", 2.0, 2.0, None),
]


def page_of(made) -> watch.Stored:
    said = json.loads((made.folder / "data.json").read_bytes())["watch"]
    return watch.Stored.model_validate(said)


def test_places_counts_each_day_from_the_detections_own_grids(tmp_path: Path) -> None:
    held = made_up(FIRST, LAST)

    made = places.build(
        held, tmp_path, OURS, detected(), SEA, written={"warm": True, "cool": False}
    )

    page = page_of(made)
    shown = LAST - timedelta(days=SHOWN_BACK)
    assert (page.today.value, page.today.of, page.today.day) == (1, 2, shown)
    assert [f.value for f in page.today.facts] == [1, 1]
    counts = page.history.series[0].values
    assert (counts[0], counts[-1], len(counts)) == (0, 1, (shown - FIRST).days + 1)
    assert [(p.name, p.code) for p in page.map.points] == [("Warm", 1), ("Cool", 2), ("Inland", 0)]
    assert page.drawing.info == page.map
    assert (page.map.columns, page.map.rows) == (1440, 624)


def test_only_the_days_the_detection_changed_are_counted_again(tmp_path: Path) -> None:
    held = made_up(FIRST, LAST)
    first = places.build(held, tmp_path, OURS, detected(), SEA)

    built.point(tmp_path, first, 1)
    days = detected(changed={date(2020, 3, 5)}).days
    state, read = grids({date(2020, 3, 5)})

    made = places.build(held, tmp_path, OURS, places.Detected("two", days, state), SEA)

    assert set(read) == {date(2020, 3, 5), LAST, LAST - timedelta(days=SHOWN_BACK)}
    assert page_of(made).history.series[0].values[(date(2020, 3, 5) - FIRST).days] == 1
    assert made.rev != first.rev


def test_places_refuses_states_the_detection_did_not_write(tmp_path: Path) -> None:
    with pytest.raises(places.CheckFailed, match="'cool'"):
        places.build(
            made_up(FIRST, LAST),
            tmp_path,
            OURS,
            detected(),
            SEA,
            written={"warm": True, "cool": True},
        )

    assert not list(tmp_path.rglob("*"))


def test_floats_are_counted_over_thirty_days_to_each_day() -> None:
    days = {
        "1": {date(2020, 1, 1), date(2020, 1, 10)},
        "2": {date(2019, 12, 20)},
        "3": {date(2020, 3, 1)},
    }

    found = ocean_floats.counts(days, FIRST, date(2020, 3, 1))

    def on(day: date) -> int:
        return found[(day - FIRST).days]

    assert on(date(2020, 1, 1)) == 2
    # The second float's window ends on 18 January; the first's, from its later profile, 8 February.
    assert (on(date(2020, 1, 18)), on(date(2020, 1, 19))) == (2, 1)
    assert (on(date(2020, 2, 8)), on(date(2020, 2, 9))) == (1, 0)
    assert on(date(2020, 3, 1)) == 1


def index(folder: Path) -> Path:
    newest = datetime(2021, 3, 1, 12, tzinfo=timezone.utc)
    lines = [
        synthetic.argo_line(1, newest, 10.0, 20.0),
        synthetic.argo_line(2, newest - timedelta(days=29), -40.0, -150.0),
        synthetic.argo_line(3, newest - timedelta(days=30), 5.0, 5.0),
        synthetic.argo_line(4, newest - timedelta(days=3), "", ""),
    ]
    return synthetic.argo_index(folder / "index.txt.gz", lines, updated=newest, compress=True)


def test_the_newest_days_number_is_the_one_argo_index_stores(tmp_path: Path) -> None:
    file = index(tmp_path)

    made = ocean_floats.build(tmp_path / "out", [file], FETCHED, SEA)

    page = page_of(made)
    stored = argo.read_index(file).count
    assert (page.today.value, page.today.day) == (stored.floats, stored.last) == (3, LAST)
    assert [(p.name, p.lon, p.lat) for p in page.map.points] == [
        ("1", 20.0, 10.0),
        ("2", -150.0, -40.0),
    ]
    assert page.drawing.info.points == [] and page.today.provider == "Argo"
    assert "10.17882/42182" in page.citation.credit_line
    cells_of = np.frombuffer(gzip.decompress((made.folder / watch.MAP_FILE).read_bytes()), np.uint8)
    assert (cells_of == 1).sum() == 18

    built.point(tmp_path / "out", made, 1)
    assert ocean_floats.build(tmp_path / "out", [file], FETCHED, SEA).rev == made.rev


def test_places_shows_the_settled_day_and_keeps_the_newest_apart(tmp_path: Path) -> None:
    held = made_up(FIRST, LAST)
    shown = LAST - timedelta(days=SHOWN_BACK)
    newer = {shown + timedelta(days=1), LAST}

    def state(day: date) -> np.ndarray:
        out = grids()[0](day)
        if day in newer:
            out[360, 200] = 1
        return out

    made = places.build(
        held,
        tmp_path,
        OURS,
        places.Detected("one", detected().days, state),
        SEA,
        written={"warm": True, "cool": True},
    )

    page = page_of(made)
    today = page.today
    assert (today.day, today.newest_input_day, today.lag_days) == (shown, LAST, SHOWN_BACK)
    assert (today.value, today.of) == (1, 2)
    assert [(p.name, p.code) for p in page.map.points] == [("Warm", 1), ("Cool", 2), ("Inland", 0)]
    assert page.map.day == shown
    series = page.history.series[0]
    assert series.first + timedelta(days=len(series.values) - 1) == shown
    assert all(mark.day <= shown for mark in page.history.marks)
    unsettled = [f for f in today.facts if f.key == "newest-day-unsettled"]
    assert [(f.value, f.day) for f in unsettled] == [(2, LAST)]


def test_floats_says_how_many_dots_are_older_than_the_floats_newest_report(tmp_path: Path) -> None:
    newest = datetime(2021, 3, 1, 12, tzinfo=timezone.utc)
    lines = [
        synthetic.argo_line(1, newest - timedelta(days=5), 10.0, 20.0),
        synthetic.argo_line(1, newest, "", "", cycle=2),
        synthetic.argo_line(2, newest, -40.0, -150.0),
    ]
    file = synthetic.argo_index(tmp_path / "index.txt.gz", lines, updated=newest, compress=True)

    page = page_of(ocean_floats.build(tmp_path / "out", [file], FETCHED, SEA))

    facts = {f.key: f.value for f in page.today.facts}
    assert facts == {"without-position": 0, "older-position": 1}
    assert len(page.map.points) == 2
