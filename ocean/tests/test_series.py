"""The global band's figures and the command ``series-build``, on synthetic day files."""

from __future__ import annotations

import json
import logging
import math
import subprocess
import sys
from datetime import date
from pathlib import Path
from typing import Any, Iterator

import numpy as np
import pytest
from sqlalchemy import select
from synthetic import band_grid, daily_evidence, day_file

from bathys_ocean import dayfile, runs, series
from bathys_ocean.tables import (
    ocean_dataset,
    ocean_evidence as ev,
    ocean_region_value as rv,
    ocean_run,
)

DAY = date(1999, 3, 4)
NEXT = date(1999, 3, 5)
# Rows of the source's grid: centres at 0.125, 59.875, 60.125 N and 60.125 S.
EQUATOR, EDGE, NORTH_OUT, SOUTH_OUT = 360, 599, 600, 119
log = logging.getLogger("test_series")


def weight(row: int) -> float:
    return math.cos(math.radians(-89.875 + 0.25 * row))


def a_day(cells: dict, anom: dict | None = None, err: dict | None = None) -> dayfile.Day:
    """A decoded day with ``{(row, column): degrees}``, the rest land."""

    def plane(values: dict) -> np.ndarray:
        out = np.full((dayfile.ROWS, dayfile.COLS), dayfile.MISSING, dtype=np.int16)
        for at, value in values.items():
            out[at] = dayfile.MISSING if value is None else round(value * 100)
        return out

    mask = np.full((dayfile.ROWS, dayfile.COLS), dayfile.LAND, dtype=np.uint8)
    for at in cells:
        mask[at] = 0
    anom = anom if anom is not None else {at: v - 15 for at, v in cells.items()}
    err = err if err is not None else {at: 0.25 for at in cells}
    return dayfile.Day(DAY, plane(cells), plane(anom), plane(err), mask)


def test_the_mean_is_weighted_by_the_cosine_of_latitude() -> None:
    day = a_day(
        {(EQUATOR, 0): 20.0, (EDGE, 0): 4.0},
        anom={(EQUATOR, 0): 1.0, (EDGE, 0): -1.0},
        err={(EQUATOR, 0): 0.1, (EDGE, 0): 0.5},
    )

    got = series.band_figures(day, sea_cells=2)

    near, far = weight(EQUATOR), weight(EDGE)
    assert got["sst"].mean == pytest.approx((20 * near + 4 * far) / (near + far))
    assert got["anom"].mean == pytest.approx((near - far) / (near + far))
    # The mean of the cells' errors with the same weights: a bound, not the mean's error.
    assert got["sst"].err_mean == pytest.approx((0.1 * near + 0.5 * far) / (near + far))
    assert got["anom"].err_mean == got["sst"].err_mean
    assert (got["sst"].min, got["sst"].max) == pytest.approx((4.0, 20.0))
    assert (got["anom"].min, got["anom"].max) == pytest.approx((-1.0, 1.0))


def test_land_and_cells_outside_the_band_do_not_count() -> None:
    day = a_day({(EQUATOR, 0): 10.0, (NORTH_OUT, 0): 30.0, (SOUTH_OUT, 0): -30.0})

    got = series.band_figures(day, sea_cells=1)

    assert got["sst"].mean == pytest.approx(10.0)
    assert (got["sst"].min, got["sst"].max, got["sst"].coverage) == pytest.approx((10, 10, 1))


def test_coverage_is_the_share_of_the_band_s_sea_cells_with_a_value() -> None:
    cells = {(EQUATOR, column): 10.0 for column in range(3)}
    day = a_day(cells, anom={(EQUATOR, 0): 1.0, (EQUATOR, 1): None, (EQUATOR, 2): None})

    got = series.band_figures(day, sea_cells=4)

    assert got["sst"].coverage == pytest.approx(3 / 4)
    assert got["anom"].coverage == pytest.approx(1 / 4)
    assert got["anom"].mean == pytest.approx(1.0)


def test_a_variable_with_no_value_has_no_figures_and_no_error() -> None:
    day = a_day({(EQUATOR, 0): 10.0}, anom={(EQUATOR, 0): None}, err={(EQUATOR, 0): None})

    got = series.band_figures(day, sea_cells=1)

    assert got["sst"].err_mean is None
    assert got["anom"] == series.Figures(None, None, None, None, 0.0)


def test_a_day_with_no_sea_in_the_band_is_refused() -> None:
    with pytest.raises(ValueError):
        series.band_figures(a_day({(NORTH_OUT, 0): 1.0}))


@pytest.fixture
def root(database: None, tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[Path]:
    from podcast_scraper.db.engines import reset_engines, rw_engine

    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path / "data"))
    monkeypatch.setattr(series, "SEA_CELLS", 2)
    reset_engines()
    with rw_engine().begin() as c:
        for table in (ocean_run, rv, ev, ocean_dataset):
            c.execute(table.delete())
    yield tmp_path / "data"
    reset_engines()


def put(root: Path, day: date, state: str, warm: float, **more: Any) -> int:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().begin() as c:
        evidence_id = daily_evidence(c, day, state)
    sst = band_grid({(EQUATOR, 0): warm, (EQUATOR, 1): warm + 2})
    anom = band_grid({(EQUATOR, 0): 0.5, (EQUATOR, 1): 1.5})
    day_file(root, day, sst, evidence_id, anom=anom, **more)
    return evidence_id


def select_all(statement: Any) -> list:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect() as c:
        return c.execute(statement).all()


def held(step: str, variable: str = "sst") -> list:
    return select_all(
        rv.select().where(rv.c.step == step, rv.c.variable == variable).order_by(rv.c.day)
    )


def build(capsys: pytest.CaptureFixture, *argv: str) -> tuple[int, dict]:
    code = series.run_cli(series.parse(argv), log)
    return code, json.loads(capsys.readouterr().out.splitlines()[-1])


def test_a_build_writes_each_day_and_its_month(root: Path, capsys: pytest.CaptureFixture) -> None:
    first, second = put(root, DAY, "final", 10), put(root, NEXT, "preliminary", 20)

    code, said = build(capsys)

    assert (code, said["days_written"], said["months_written"], said["records"]) == (0, 2, 1, 6)
    days = held("day")
    assert [(r.day, r.mean, r.evidence_id, r.product_state) for r in days] == [
        (DAY, 11.0, first, "final"),
        (NEXT, 21.0, second, "preliminary"),
    ]
    assert [r.mean for r in held("day", "anom")] == [1.0, 1.0]
    (month,) = held("month")
    assert (month.day, month.mean, month.min, month.max, month.days) == (
        date(1999, 3, 1),
        16.0,
        10.0,
        22.0,
        2,
    )
    # A month is not one file's: its evidence names the days it was made from.
    (record,) = select_all(ev.select().where(ev.c.id == month.evidence_id))
    assert record.id not in (first, second)
    assert (record.period_start, record.period_end, record.product_state) == (
        DAY,
        NEXT,
        "preliminary",
    )
    manifest = json.loads((root / "series" / "global-60" / record.file_name).read_bytes())
    assert [line["day"] for line in manifest["inputs"]] == ["1999-03-04", "1999-03-05"]
    (run,) = select_all(ocean_run.select())
    assert (run.job, run.status, run.records_written, run.newest_value_day) == (
        series.JOB,
        "succeeded",
        6,
        NEXT,
    )


def test_a_second_run_writes_nothing(root: Path, capsys: pytest.CaptureFixture) -> None:
    put(root, DAY, "final", 10)
    build(capsys)
    before = (select_all(rv.select()), select_all(ev.select()), select_all(ocean_run.select()))

    code, said = build(capsys)

    assert (code, said["days_written"], said["months_written"], said["records"]) == (0, 0, 0, 0)
    after = (select_all(rv.select()), select_all(ev.select()), select_all(ocean_run.select()))
    assert after == before


def test_a_preliminary_day_made_final_is_redone_with_its_month(
    root: Path, capsys: pytest.CaptureFixture
) -> None:
    put(root, DAY, "preliminary", 10)
    put(root, NEXT, "final", 20)
    build(capsys)
    (old_month,) = held("month")
    final = put(root, DAY, "final", 12)

    code, said = build(capsys)

    assert (code, said["days_written"], said["months_written"]) == (0, 1, 1)
    first = held("day")[0]
    assert (first.mean, first.evidence_id, first.product_state) == (13.0, final, "final")
    (month,) = held("month")
    assert (month.mean, month.product_state) == (17.0, "final")
    assert month.evidence_id != old_month.evidence_id
    # The superseded record stays.
    assert select_all(ev.select().where(ev.c.id == old_month.evidence_id))


def test_a_range_redoes_only_its_days_and_the_month_keeps_the_others(
    root: Path, capsys: pytest.CaptureFixture
) -> None:
    put(root, DAY, "final", 10)
    build(capsys)
    put(root, NEXT, "final", 20)

    code, said = build(capsys, "--from", "1999-03-05", "--to", "1999-03-05")

    assert (code, said["days_written"]) == (0, 1)
    assert [(r.days, r.mean) for r in held("month")] == [(2, 16.0)]


def test_a_month_left_behind_is_built_on_the_next_run(
    root: Path, capsys: pytest.CaptureFixture
) -> None:
    from podcast_scraper.db.engines import rw_engine

    put(root, DAY, "final", 10)
    build(capsys)
    with rw_engine().begin() as c:
        c.execute(rv.delete().where(rv.c.step == "month"))

    code, said = build(capsys)

    assert (code, said["days_written"], said["months_written"]) == (0, 0, 1)
    assert [r.mean for r in held("month")] == [11.0]


def test_an_unreadable_day_file_fails_the_run(root: Path, capsys: pytest.CaptureFixture) -> None:
    put(root, DAY, "final", 10)
    pointer = dayfile.current(dayfile.maps_dir(root), DAY)
    (dayfile.day_dir(dayfile.maps_dir(root), DAY) / f"{pointer['rev']}.bin.gz").write_bytes(b"x")

    code, said = build(capsys)

    assert (code, said["failed"], said["records"]) == (1, "1999-03-01", 0)
    assert held("day") == []


def test_a_held_lock_is_exit_1(root: Path, capsys: pytest.CaptureFixture) -> None:
    put(root, DAY, "final", 10)

    with runs.job_lock(series.JOB) as got:
        assert got
        code, said = build(capsys)

    assert (code, said["held"]) == (1, True)


def test_the_command_exits_0_with_nothing_to_do_and_2_on_bad_arguments(root: Path) -> None:
    def command(*argv: str) -> subprocess.CompletedProcess:
        return subprocess.run(
            [sys.executable, "-m", "podcast_scraper.cli", "series-build", *argv],
            capture_output=True,
            text=True,
        )

    nothing = command()
    backwards = command("--from", "1999-03-05", "--to", "1999-03-04")
    bad = command("--from", "yesterday")

    assert nothing.returncode == 0, nothing.stderr
    assert json.loads(nothing.stdout.splitlines()[-1])["records"] == 0
    assert (backwards.returncode, bad.returncode) == (2, 2)


def test_the_global_band_is_the_one_region_of_a_new_database(database: None) -> None:
    from bathys_ocean.tables import ocean_region

    rows = select_all(
        select(ocean_region.c.region_id, ocean_region.c.min_lat, ocean_region.c.max_lat)
    )

    assert rows == [("global-60", -60.0, 60.0)]


@pytest.mark.parametrize(
    "name,value", [("METHOD_VERSION", "region-mean-v2"), ("SEA_CELLS", 4), ("NORTH", 59.0)]
)
def test_another_definition_of_the_band_redoes_the_days_of_its_months(
    root: Path,
    capsys: pytest.CaptureFixture,
    monkeypatch: pytest.MonkeyPatch,
    name: str,
    value: object,
) -> None:
    put(root, DAY, "final", 10)
    put(root, NEXT, "final", 20)
    build(capsys)
    monkeypatch.setattr(series, name, value)

    code, said = build(capsys, "--from", NEXT.isoformat(), "--to", NEXT.isoformat())

    # Both days of the month, not the one asked for: a month is never made of two definitions.
    assert (code, said["days_written"], said["months_written"]) == (0, 2, 1)
    assert {r.coverage for r in held("day")} == {2 / series.SEA_CELLS}
    assert build(capsys)[1]["records"] == 0
