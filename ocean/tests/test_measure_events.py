"""Tables H, I and J of ``heatwave-measure`` on the made-up ocean of ``test_measure``, every column
counted by hand. No file of a provider, no database."""

from __future__ import annotations

import numpy as np
import pytest
from test_measure import (
    _centre,
    _sea,
    _Source,
    _Thresholds,
    A0,
    A1,
    A2,
    A3,
    A4,
    A5,
    OPTIONS,
)

from bathys_ocean import measure, measure_events

#: ``hot`` and ``warm`` hold one heatwave each, ``cool`` none, ``dry`` is land.
PLACES = {"hot": _centre(2, 1), "dry": _centre(5, 0), "cool": _centre(1, 1), "warm": _centre(4, 9)}
BAND = 12 * (A1 + A2 + A3 + A4) - A3
ALL = 12 * (A0 + A1 + A2 + A3 + A4 + A5) - A5 - A3
#: Cell-days in 60S-60N from 1 January, by the least category.
IN_BAND = {
    1: 5 * A1 + (6 + 5) * A2 + 5 * A3 + 11 * A4,
    2: 6 * A2 + 5 * A3 + 11 * A4,
    3: 5 * A3 + 11 * A4,
}


def _entry(kind: str, first: str, last: str, level: int = 1) -> dict:
    return {
        "source": "made up",
        "url": "https://example.org/",
        "read": "2026-12-26",
        "quote": "made up",
        "baseline": "none",
        "dataset": "none",
        "kind": kind,
        "from": first,
        "to": last,
        "value": "1 %",
        "level": level,
    }


PUBLISHED = [
    _entry("mean", "2020-01-01", "2020-01-01"),
    _entry("mean", "2020-01-01", "2020-01-20", 2),
    _entry("ever", "2020-01-01", "2020-01-20"),
    _entry("ever", "2020-01-01", "2020-01-20", 2),
    _entry("mean", "2019-12-31", "2020-01-02"),
    _entry("peak", "2020-01-01", "2020-01-20"),
]


class _Higher(_Thresholds):
    def day(self, day):
        mean, _ = super().day(day)
        return mean, np.where(_sea(), np.float32(15), np.float32(np.nan))


class _Other(_Source):
    def thresholds(self):
        return _Higher()


@pytest.fixture(scope="module")
def made(tmp_path_factory):
    out = tmp_path_factory.mktemp("events")
    measure.measure(
        _Other(), out / "other", "HIJ", OPTIONS, PLACES, baseline="other", published=PUBLISHED
    )
    result = measure.measure(
        _Source(),
        out / "this",
        "HIJ",
        OPTIONS,
        PLACES,
        baseline="this",
        published=PUBLISHED,
        beside=out / "other",
    )
    return result, out / "this"


def test_h_events_from_the_stronger_cells(made):
    rows = {row["rule"]: row for row in made[0]["tables"]["H"]["rows"]}
    assert list(rows) == ["I and up", "II and up", "III and up", "II and up, opening"]
    one, two, three, cut = rows.values()

    assert [r["events"] for r in rows.values()] == [7, 5, 3, 0]
    assert [r["events_at_second_floor"] for r in rows.values()] == [4, 2, 1, 0]
    assert [r["areas_per_day"] for r in rows.values()] == [2, 1.5, 1, 0]
    for level, row in ((1, one), (2, two), (3, three)):
        assert row["share_by_year"] == {"2020": pytest.approx(100 * IN_BAND[level] / (20 * BAND))}
    assert cut["share_by_year"] == {"2020": 0}
    assert [r["largest_km2"] for r in rows.values()] == pytest.approx([2 * A2, 2 * A2, A3, 0])
    assert two["largest_percent"] == pytest.approx(100 * 2 * A2 / ALL)
    assert [r["longest_days"] for r in rows.values()] == [11, 11, 11, 0]
    assert [r["over_1_percent"] for r in rows.values()] == [7, 4, 3, 0]
    assert [r["over_5_percent"] for r in rows.values()] == [0, 0, 0, 0]
    # of the 94 heatwave cell-days of category I and up
    assert [r["held_by_large_percent"] for r in rows.values()] == pytest.approx(
        [100 * 47 / 94, 100 * 11 / 94, 100 * 5 / 94, 0]
    )
    assert [(r["merges"], r["splits"]) for r in rows.values()] == [(1, 0), (0, 0), (0, 0), (0, 0)]

    first = two["ten_largest"][0]
    assert (first["start"], first["end"], first["days"]) == ("2019-12-26", "2020-01-03", 9)
    assert (first["peak_day"], first["sea"]) == ("2019-12-26", "Indian Ocean")
    assert three["ten_largest"][0]["sea"] == "Caribbean Sea"
    assert len(three["ten_largest"]) == 3 and cut["ten_largest"] == []


def test_i_our_places_against_the_ocean(made):
    table = made[0]["tables"]["I"]
    assert (table["on_land"], table["places"]) == (["dry"], 3)
    year, newest = table["rows"]
    assert (year["when"], newest["when"]) == ("2020", "2020-01-20")
    assert year["places_percent"] == pytest.approx(100 * (3 + 11) / (3 * 20))
    assert year["places_strong_percent"] == pytest.approx(100 * (3 + 11) / (3 * 20))
    assert year["ocean_percent"] == pytest.approx(100 * IN_BAND[1] / (20 * BAND))
    assert year["ocean_strong_percent"] == pytest.approx(100 * IN_BAND[2] / (20 * BAND))
    assert newest["places_percent"] == pytest.approx(100 / 3)
    assert newest["ocean_percent"] == pytest.approx(100 * A4 / BAND)
    by_place = {row["place"]: row for row in table["by_place"]}
    assert by_place["hot"] == {
        "place": "hot",
        "days_by_year": {"2020": 3},
        "heatwaves": 1,
        "longest_days": 9,
        "highest": 2,
        "now": False,
    }
    warm, cool = by_place["warm"], by_place["cool"]
    assert (warm["days_by_year"], warm["heatwaves"], warm["longest_days"]) == ({"2020": 11}, 1, 11)
    assert (warm["highest"], warm["now"]) == (4, True)
    assert (cool["heatwaves"], cool["longest_days"], cool["highest"]) == (0, 0, 0)


def test_j_beside_published_figures(made):
    table = made[0]["tables"]["J"]
    assert table["baselines"] == ["this", "other"]
    day, strong, ever, ever_strong, early, peak = (row["ours"] for row in table["rows"])
    assert day["this"]["60S-60N"] == pytest.approx(100 * 2 * A2 / BAND)
    assert day["this"]["all ocean"] == pytest.approx(100 * (2 * A2 + 3 * A5) / ALL)
    assert day["other"] == {"60S-60N": 0, "all ocean": 0}
    assert strong["this"]["60S-60N"] == pytest.approx(100 * IN_BAND[2] / (20 * BAND))
    cells = A1 + 3 * A2 + A3 + A4
    assert ever["this"]["60S-60N"] == pytest.approx(100 * cells / BAND)
    assert ever["this"]["all ocean"] == pytest.approx(100 * (cells + 4 * A0 + 5 * A5) / ALL)
    assert ever_strong["this"]["60S-60N"] == pytest.approx(100 * (2 * A2 + A3 + A4) / BAND)
    assert ever_strong["this"]["all ocean"] == pytest.approx(
        100 * (2 * A2 + A3 + A4 + 3 * A0) / ALL
    )
    assert early["this"] == {"60S-60N": None, "all ocean": None}
    # 5 to 9 January: W in two rows and Z
    assert peak["this"]["60S-60N"] == pytest.approx(100 * (A1 + A2 + A3) / BAND)


def test_h_i_j_are_written_and_a_second_run_computes_nothing(made):
    result, out = made
    text = (out / "table.md").read_text()
    for letter in "HIJ":
        assert f"\n## Table {letter}" in text
    again = _Source()
    second = measure.measure(
        again,
        out,
        "HIJ",
        OPTIONS,
        PLACES,
        baseline="this",
        published=PUBLISHED,
        beside=out.parent / "other",
    )
    assert again.asked == []
    assert second["tables"] == result["tables"]
    assert not list(out.glob("*.npy"))


def test_a_gap_day_keeps_the_category_of_the_day_before():
    flags = np.array([[1], [1], [1], [1], [0]], dtype=bool)
    sst = [np.float32([v]) for v in (12.5, 10.5, 9.0, 13.5, 14.0)]
    mean, p90 = np.float32([10]), np.float32([11])
    held = np.zeros(1, dtype=np.uint8)
    got = []
    for flag, value in zip(flags, sst):
        held = measure_events.categories(flag, value, mean, p90, held)
        got.append(int(held[0]))
    assert got == [2, 2, 2, 3, 0]


def test_the_heatwaves_of_one_cell_from_the_shown_day():
    series = np.array([1, 1, 0, 0, 2, 2, 0, 1, 1, 1], dtype=np.uint8)
    assert measure_events.spells_of(series, 3) == [(4, 5), (7, 9)]
    assert measure_events.spells_of(series, 1) == [(0, 1), (4, 5), (7, 9)]


@pytest.mark.parametrize(
    "lon, lat, sea",
    [
        (18.0, 36.0, "Mediterranean Sea"),
        (-40.0, 40.0, "North Atlantic"),
        (-150.0, 40.0, "Northeast Pacific"),
        (160.0, 40.0, "Northwest Pacific"),
        (-140.0, 0.0, "Tropical Pacific"),
        (-90.0, 0.0, "Tropical Pacific"),
        (-90.0, 25.0, "Gulf of Mexico"),
        (70.0, -20.0, "Indian Ocean"),
        (-20.0, -35.0, "South Atlantic"),
        (-110.0, -35.0, "South Pacific"),
        (100.0, -60.0, "Southern Ocean"),
        (0.0, 75.0, "Arctic"),
    ],
)
def test_the_coarse_names_of_the_seas(lon, lat, sea):
    assert measure_events.sea_of(lon, lat) == sea


def test_the_command_takes_the_new_letters():
    ns = measure.parse(["--baseline", "1982-2011", "--tables", "h,i,j"])
    assert (ns.tables, ns.published, ns.beside) == ("HIJ", None, None)
