"""``heatwave-measure`` on a made-up ocean of 6 rows and 12 columns, where every column of every
table is counted by hand. No file, no database."""

from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import date, timedelta

import numpy as np
import pytest

from bathys_ocean import measure, patches

SHAPE = (6, 12)
FIRST, SHOW, THROUGH = date(2019, 12, 20), date(2020, 1, 1), date(2020, 1, 20)
LATE = date(2019, 12, 28)
AREA = patches.cell_area_km2(SHAPE)
#: Rows are centred on 75 S, 45 S, 15 S, 15 N, 45 N and 75 N.
A0, A1, A2, A3, A4, A5 = AREA.tolist()


def _d(month: int, day: int) -> date:
    return date(2019 if month == 12 else 2020, month, day)


def _sea() -> np.ndarray:
    sea = np.ones(SHAPE, dtype=bool)
    sea[5, 0] = sea[3, 0] = False
    return sea


#: ``(cells, first day, last day, temperature)``; the normal is 10 and the threshold 11.
SPELLS = [
    # X: alive on 2020-01-01, category 2
    ([(2, 1), (2, 2)], _d(12, 26), _d(1, 3), 12.5),
    # before X: one day above the threshold, two warm days below it
    ([(2, 1), (2, 2)], _d(12, 23), _d(12, 23), 10.5),
    ([(2, 1), (2, 2)], _d(12, 24), _d(12, 24), 12.0),
    ([(2, 1), (2, 2)], _d(12, 25), _d(12, 25), 10.5),
    # M1, M2 and the bridge that joins them: M2, the larger, ends
    ([(0, 7)], _d(1, 2), _d(1, 12), 12.2),
    ([(0, 9), (0, 10)], _d(1, 5), _d(1, 12), 13.5),
    ([(0, 8)], _d(1, 8), _d(1, 12), 11.2),
    # Z: the cell with a gap of 0.08 between normal and threshold
    ([(3, 9)], _d(1, 5), _d(1, 9), 10.5),
    # Y: open at the end
    ([(4, 9)], _d(1, 10), _d(1, 20), 14.2),
    # W: two cells that touch only at a corner
    ([(1, 4), (2, 5)], _d(1, 5), _d(1, 9), 11.5),
    # V: moves on, keeping one of three cells
    ([(5, 2), (5, 3)], _d(1, 1), _d(1, 5), 11.5),
    ([(5, 4)], _d(1, 1), _d(1, 10), 11.5),
    ([(5, 5), (5, 6)], _d(1, 6), _d(1, 10), 11.5),
    # four days: no heatwave
    ([(1, 0)], _d(1, 14), _d(1, 17), 12.0),
]


@dataclass
class _Days:
    days: list
    sea: np.ndarray

    def sst(self, day: date) -> np.ndarray:
        grid = np.where(self.sea, np.float32(9), np.float32(np.nan))
        for cells, first, last, value in SPELLS:
            if first <= day <= last:
                for cell in cells:
                    grid[cell] = value
        return grid


class _Thresholds:
    def day(self, day: date) -> tuple[np.ndarray, np.ndarray]:
        sea = _sea()
        mean = np.where(sea, np.float32(10), np.float32(np.nan))
        p90 = np.where(sea, np.float32(11), np.float32(np.nan))
        p90[3, 9] = 10.08
        return mean, p90


class _Source:
    def __init__(self) -> None:
        self.sea = _sea()
        self.asked: list = []

    def inputs(self, days):
        self.asked.append(list(days))
        return _Days(list(days), self.sea)

    def thresholds(self):
        return _Thresholds()


def _centre(row: int, col: int) -> dict:
    return {"lat": -90 + (row + 0.5) * 30, "lon": ((col + 0.5) * 30 + 180) % 360 - 180}


PLACES = {"hot": _centre(2, 1), "dry": _centre(5, 0), "cool": _centre(1, 1)}

OPTIONS = measure.Options(
    first=FIRST,
    through=THROUGH,
    show_from=SHOW,
    floors=(0.0, A2),
    lead_ins=(2, 7),
    gaps=(None, 0.1),
    named_dates=(_d(1, 1), _d(1, 9)),
    starts=(FIRST, LATE),
    second_floor=A2,
    workers=1,
)


@pytest.fixture(scope="module")
def made(tmp_path_factory):
    out = tmp_path_factory.mktemp("measure")
    return measure.measure(_Source(), out, "ABCDEFG", OPTIONS, PLACES), out


def test_a_smallest_area(made):
    none, one_cell = made[0]["tables"]["A"]["rows"]
    assert none == {
        "floor_km2": 0.0,
        "events": 7,
        "open_now": 1,
        "alive_on_show_from": 2,
        "cell_days_percent": pytest.approx(100),
        "median_days": 9,
        "longest_days": 11,
        "places_covered": 1,
        "places": 3,
        "places_on_land": 1,
    }
    assert (one_cell["events"], one_cell["open_now"], one_cell["alive_on_show_from"]) == (4, 0, 1)
    assert one_cell["cell_days_percent"] == pytest.approx(100 * 47 / 94)
    assert (one_cell["median_days"], one_cell["longest_days"]) == (7, 11)


def test_b_what_joins_two_days(made):
    rows = {row["rule"]: row for row in made[0]["tables"]["B"]["rows"]}
    assert list(rows) == ["8 f=0", "4 f=0", "8 f=0.1", "8 f=0.25", "8 f=0.5", "8 f=0 opening"]
    assert [row["events"] for row in rows.values()] == [7, 8, 7, 7, 8, 0]
    base = rows["8 f=0"]
    assert (base["merges"], base["splits"], base["lost_to_smaller"]) == (1, 0, 1)
    ocean = 12 * AREA.sum() - A5 - A3
    assert base["largest_km2"] == pytest.approx(2 * A2)
    assert base["largest_percent"] == pytest.approx(100 * 2 * A2 / ocean)
    assert base["longest_days"] == 11
    assert base["events_at_second_floor"] == 4
    assert (base["over_1_percent"], base["over_5_percent"]) == (7, 0)
    assert base["cell_days_in_over_1_percent"] == pytest.approx(100)
    top = base["ten_largest"][0]
    assert (top["start"], top["end"], top["peak_day"]) == ("2019-12-26", "2020-01-03", "2019-12-26")
    assert top["peak_km2"] == pytest.approx(2 * A2)
    assert (top["box"][1], top["box"][3]) == (-30.0, 0.0)
    assert len(base["ten_largest"]) == 7
    assert rows["8 f=0 opening"]["largest_km2"] == 0


def test_c_lead_in(made):
    every, large, fresh = made[0]["tables"]["C"]["blocks"]
    assert [b["not_split_off"] for b in (every, large, fresh)] == [False, False, True]
    assert fresh["rows"] == every["rows"]
    blocks = {block["floor_km2"]: block["rows"] for block in (every, large)}
    two, seven = blocks[0.0]
    assert two == {
        "lead_in_days": 2,
        "events": 7,
        "above_threshold_percent": pytest.approx(100 / 7),
        "crosses_normal_percent": pytest.approx(600 / 7),
        "rows": 68,
    }
    assert seven["above_threshold_percent"] == pytest.approx(100 / 7)
    assert seven["crosses_normal_percent"] == pytest.approx(100)
    assert seven["rows"] == 102
    assert blocks[A2][0]["events"] == 4


def test_d_one_category(made):
    blocks = {block["floor_km2"]: block["rows"] for block in made[0]["tables"]["D"]["blocks"]}
    rows = {row["rule"]: row for row in blocks[0.0]}
    counts = {rule: [row[k] for k in ("I", "II", "III", "IV")] for rule, row in rows.items()}
    assert counts == {
        "median": [2, 2, 1, 2],
        "mean_ratio": [2, 2, 1, 2],
        "max": [2, 1, 2, 2],
        "p90_cell": [2, 1, 2, 2],
    }
    assert rows["max"]["differ_percent"] == pytest.approx(100 / 7)
    assert rows["mean_ratio"]["differ_percent"] == 0
    assert rows["median"]["none"] == 0


def test_e_smallest_gap(made):
    none, tenth = made[0]["tables"]["E"]["rows"]
    assert (none["ocean_under_percent"], none["lost_percent"], none["severe_lost_percent"]) == (
        0,
        0,
        0,
    )
    assert tenth["ocean_under_percent"] == pytest.approx(100 / 70)
    assert tenth["lost_percent"] == pytest.approx(100 * 5 / 94)
    assert tenth["severe_lost_percent"] == pytest.approx(100 * 5 / 32)
    assert tenth["lost_by_band_percent"]["30S-30N"] == pytest.approx(100)
    assert sum(tenth["lost_by_band_percent"].values()) == pytest.approx(100)


def test_f_share_band(made):
    band, everywhere = made[0]["tables"]["F"]["rows"]
    held_band = 12 * (A1 + A2 + A3 + A4) - A3
    held_all = 12 * AREA.sum() - A5 - A3
    assert (band["band"], everywhere["band"]) == ("60S-60N", "all ocean")
    assert band["dates"]["2020-01-01"] == pytest.approx(100 * 2 * A2 / held_band)
    assert everywhere["dates"]["2020-01-01"] == pytest.approx(100 * (2 * A2 + 3 * A5) / held_all)
    days = 5 * A1 + (6 + 5) * A2 + 5 * A3 + 11 * A4
    assert band["yearly_mean"]["2020"] == pytest.approx(100 * days / (20 * held_band))
    worst = made[0]["tables"]["F"]["largest_difference"]
    assert worst["day"] == "2020-01-10"
    assert worst["points"] == pytest.approx(
        100 * ((4 * A0 + 3 * A5 + A4) / held_all - A4 / held_band)
    )


def test_g_how_far_back(made):
    long, late = made[0]["tables"]["G"]["rows"]
    assert long == {
        "detect_from": "2019-12-20",
        "alive": 2,
        "differ": 0,
        "differ_at_second_floor": 0,
        "all_differ": 0,
        "earliest_start": "2019-12-26",
    }
    assert (late["alive"], late["differ"], late["differ_at_second_floor"]) == (2, 1, 1)
    assert (late["all_differ"], late["earliest_start"]) == (1, "2019-12-28")


def test_the_files_say_the_same_and_a_second_run_computes_nothing(made):
    result, out = made
    assert json.loads((out / "table.json").read_text())["tables"].keys() == result["tables"].keys()
    text = (out / "table.md").read_text()
    for letter in "ABCDEFG":
        assert f"\n## Table {letter}" in text

    again = _Source()
    second = measure.measure(again, out, "ABCDEFG", OPTIONS, PLACES)
    assert again.asked == []
    assert second["tables"] == result["tables"]
    assert not list(out.glob("*.npy"))


def test_a_run_folder_of_other_arguments_is_refused(made):
    _, out = made
    other = measure.Options(**{**OPTIONS.__dict__, "through": THROUGH - timedelta(days=1)})
    with pytest.raises(ValueError, match="other arguments"):
        measure.measure(_Source(), out, "A", other, PLACES)


def test_one_table_alone(tmp_path):
    result = measure.measure(_Source(), tmp_path, "E", OPTIONS, PLACES)
    assert list(result["tables"]) == ["E"]


def test_the_opening_wraps_the_seam_and_cuts_a_thin_bridge():
    mask = np.zeros((7, 12), dtype=bool)
    mask[1:4, 11] = mask[1:4, 0:2] = True
    mask[2, 2:6] = True
    opened = measure.opened(mask)
    assert opened[1:4, 11].all() and opened[1:4, 0:2].all()
    assert not opened[2, 3:6].any()


def test_the_command_defaults():
    ns = measure.parse(["--baseline", "1982-2011"])
    assert (ns.first, ns.through, ns.tables) == (date(2019, 7, 1), date(2026, 12, 24), "ABCDEFG")
    assert measure.parse(["--baseline", "1991-2020", "--tables", "g,a"]).tables == "AG"
    with pytest.raises(SystemExit):
        measure.parse(["--baseline", "1982-2011", "--tables", "Z"])


def test_c_leaves_out_events_that_split_off_another():
    base = {
        "started": np.array([FIRST.toordinal() + 15] * 2),
        "last": np.array([SHOW.toordinal()] * 2),
        "peak": np.array([1.0, 1.0]),
        "split_off": np.array([False, True]),
    }
    lead = {"above": np.array([[False, True]] * 2), "under": np.array([[True, False]] * 2)}
    fresh = measure.table_c(base, lead, OPTIONS)[2]["rows"][0]
    assert (fresh["events"], fresh["above_threshold_percent"]) == (1, 0)
    assert fresh["crosses_normal_percent"] == 100
