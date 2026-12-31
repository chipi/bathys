"""The comparison record (RFC-023), on made-up grids over a short span: no daily file is read."""

from __future__ import annotations

import gzip
import hashlib
import json
import logging
import os
from dataclasses import replace
from datetime import date, timedelta
from pathlib import Path
from types import SimpleNamespace

import numpy as np
import pytest
from sqlalchemy import func, select

from bathys_ocean import (
    cells,
    climatology,
    comparison,
    interactive_build as built,
    pulse_build,
    series,
)

FIRST, LAST, READ_TO = date(1997, 12, 1), date(1998, 1, 31), date(1998, 2, 10)
ROWS = np.arange(720)[:, None] // 16
COLUMNS = np.arange(1440)[None, :] // 24
LAND = np.zeros((720, 1440), bool)
LAND[:, :40] = True
BAND_SEA = int((~LAND[np.abs(built.LAT) < 60]).sum())


def field(day: date, variable: str) -> np.ndarray:
    step = ((ROWS + COLUMNS + day.toordinal() // 9) % 11).astype("f4")
    out = 18.07 + 0.3 * step if variable == "sst" else 0.07 + 0.7 * (step - 5)
    return np.where(LAND, np.nan, out).astype("f4")


def read(path: Path, variable: str) -> np.ndarray:
    return field(date.fromisoformat(path.stem), variable)


def made_up(first: date, last: date) -> list[built.Input]:
    return [
        built.Input(
            day=day,
            path=Path(f"{day}.nc"),
            sha256=hashlib.sha256(day.isoformat().encode()).hexdigest(),
            state="final",
            retrieved_at="2026-01-01T00:00:00+00:00",
        )
        for day in (first + timedelta(days=k) for k in range((last - first).days + 1))
    ]


@pytest.fixture
def held(monkeypatch: pytest.MonkeyPatch) -> list[built.Input]:
    """The span, its files, thresholds and shares, all made up; a test may change the list."""
    days = made_up(FIRST, READ_TO)
    monkeypatch.setattr(comparison, "FIRST", FIRST)
    monkeypatch.setattr(comparison, "LAST", LAST)
    monkeypatch.setattr(comparison, "READ_TO", READ_TO)
    monkeypatch.setattr(series, "SEA_CELLS", BAND_SEA)
    monkeypatch.setattr(built, "inputs", lambda root, last, step: list(days))
    monkeypatch.setattr(climatology, "verify_inputs", lambda root, wanted: [])
    monkeypatch.setattr(
        cells,
        "thresholds",
        lambda root, baseline: SimpleNamespace(evidence_name=f"made-up/{baseline}"),
    )
    monkeypatch.setattr(
        pulse_build,
        "year_shares",
        lambda root, by_day, year, thr: {
            d.isoformat(): round(10 + d.day / 7, 4) for d in by_day if d.year == year
        },
    )
    return days


def build(out: Path) -> built.Bundle:
    return comparison.build(out, out, read=read)


def test_the_record_holds_what_the_figures_and_pulse_work_out(
    held: list[built.Input], tmp_path: Path
) -> None:
    made = build(tmp_path)

    data = json.loads((made.folder / "data.json").read_bytes())
    span = [i for i in held if i.day <= LAST]
    assert (data["first"], data["last"]) == (FIRST.isoformat(), LAST.isoformat())
    assert data["dates"] == [i.day.isoformat() for i in span]

    years = built.build("sea-surface-years", span, tmp_path / "figures", read=read)
    shown = json.loads((years.folder / "data.json").read_bytes())["series"]
    for name in ("ocean", "med", "coral"):
        assert data["series"][name] == shown[name], name
    # The year lines and stripes of Pulse are the same band.
    sst = pulse_build.year_sst(
        {i.day: i for i in span}, 1998, lambda item, name: field(item.day, name)
    )
    assert list(sst.values()) == data["series"]["ocean"][31:]

    weeks = [i for i in span if (i.day - built.FIRST_DAY).days % 7 == 0]
    peru = built.build("el-nino-peru", weeks, tmp_path / "figures", read=read)
    shown = json.loads((peru.folder / "data.json").read_bytes())
    at = [data["dates"].index(day) for day in shown["dates"]]
    assert [data["series"]["peru"][k] for k in at] == shown["series"]["peru"]
    for year in ("1997", "1998"):
        name = f"frames-{year}.bin.gz"
        assert gzip.decompress((made.folder / name).read_bytes()) == gzip.decompress(
            (peru.folder / name).read_bytes()
        )
    assert data["map"] == shown["map"]
    assert data["share"] == [round(10 + i.day.day / 7, 4) for i in span]


def test_its_revision_is_the_digest_of_all_it_was_built_from(
    held: list[built.Input], tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    made = build(tmp_path)

    said = json.loads(made.manifest)
    assert made.rev == hashlib.sha256(made.manifest).hexdigest()[:16]
    assert said["product"] == "comparison"
    assert said["method"]["version"] == built.METHOD_VERSION
    assert said["method"]["heatwaves"] == climatology.METHOD_VERSION
    assert said["method"]["thresholds"] == "made-up/1982-2011"
    assert list(said["method"]["areas"]) == ["ocean", "med", "coral", "peru"]
    assert [i["sha256"] for i in said["inputs"]] == [i.sha256 for i in held]

    built.point(tmp_path, made, 1)
    monkeypatch.setattr(climatology, "verify_inputs", lambda *a: pytest.fail("built again"))
    assert build(tmp_path).rev == made.rev
    held[5] = replace(held[5], sha256="1" * 64)
    monkeypatch.setattr(climatology, "verify_inputs", lambda root, wanted: [])
    assert build(tmp_path).rev != made.rev


def missing(held: list[built.Input], monkeypatch) -> None:
    del held[10]


def preliminary(held: list[built.Input], monkeypatch) -> None:
    held[-1] = replace(held[-1], state="preliminary")


def other_sea(held: list[built.Input], monkeypatch) -> None:
    monkeypatch.setattr(series, "SEA_CELLS", BAND_SEA + 1)


def wild(held: list[built.Input], monkeypatch) -> None:
    monkeypatch.setattr(
        pulse_build,
        "year_shares",
        lambda root, by_day, year, thr: {d.isoformat(): 101.0 for d in by_day},
    )


def no_share(held: list[built.Input], monkeypatch) -> None:
    monkeypatch.setattr(pulse_build, "year_shares", lambda *a: {})


@pytest.mark.parametrize(
    "spoil, said",
    [
        (missing, "days are not all held"),
        (preliminary, "preliminary"),
        (other_sea, "sea cells"),
        (wild, "share .* outside"),
        (no_share, "share holds no value"),
    ],
)
def test_a_record_that_fails_a_check_is_not_written(
    held: list[built.Input], tmp_path: Path, monkeypatch, spoil, said
) -> None:
    spoil(held, monkeypatch)

    with pytest.raises(comparison.CheckFailed, match=said):
        build(tmp_path)

    assert not list(tmp_path.rglob("*"))


def test_a_reader_takes_the_record_of_its_own_method_only(
    held: list[built.Input], tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    with pytest.raises(LookupError, match="no comparison record"):
        comparison.load(tmp_path)
    made = build(tmp_path)
    built.point(comparison.folder(tmp_path).parent, made, 1)
    assert comparison.folder(tmp_path) == made.folder.parent

    record = comparison.load(tmp_path)
    assert record.rev == made.rev and record.data["last"] == LAST.isoformat()

    with monkeypatch.context() as moved:
        moved.setattr(built, "METHOD_VERSION", "interactive-v4")
        with pytest.raises(comparison.Moved, match="version"):
            comparison.load(tmp_path)

    (made.folder / "data.json").write_text("{}")
    with pytest.raises(comparison.CheckFailed, match="data.json"):
        comparison.load(tmp_path)


def test_a_check_names_the_days_whose_files_are_no_longer_those(
    held: list[built.Input], tmp_path: Path
) -> None:
    made = build(tmp_path)
    built.point(tmp_path, made, 1)
    assert comparison.check(tmp_path) == {"rev": made.rev, "changed": []}

    held[3] = replace(held[3], sha256="1" * 64)

    assert comparison.check(tmp_path)["changed"] == [held[3].day.isoformat()]


@pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)
def test_the_command_records_the_evidence_and_names_the_record_last(
    held: list[built.Input],
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    database: None,
) -> None:
    from podcast_scraper.db.engines import rw_engine

    from bathys_ocean.tables import ocean_evidence, ocean_run

    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path))
    monkeypatch.setattr(built, "read_field", read)
    log = logging.getLogger("test")

    assert comparison.run_cli(comparison.parse([]), log) == 0

    pointer = json.loads((tmp_path / "comparison" / "current.json").read_bytes())
    with rw_engine().begin() as conn:
        row = conn.execute(
            select(ocean_evidence).where(ocean_evidence.c.id == pointer["evidence_id"])
        ).one()
        runs = conn.execute(
            select(func.count()).select_from(ocean_run).where(ocean_run.c.job == comparison.JOB)
        )
        assert runs.scalar_one() == 1
    assert row.file_name == f"comparison.{pointer['rev'][:12]}.json"
    assert (row.period_start, row.period_end) == (FIRST, LAST)
    assert comparison.run_cli(comparison.parse(["--check"]), log) == 0
    held[0] = replace(held[0], state="preliminary")
    assert comparison.run_cli(comparison.parse([]), log) == 1
    assert json.loads((tmp_path / "comparison" / "current.json").read_bytes()) == pointer
