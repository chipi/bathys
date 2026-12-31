"""The product ``marine-heatwaves`` (RFC-023) on made-up grids: no daily file is read."""

from __future__ import annotations

import gzip
import json
from dataclasses import replace
from datetime import date, timedelta
from pathlib import Path
from types import SimpleNamespace

import numpy as np
import pytest
from test_comparison import BAND_SEA, field, LAND, made_up

from bathys_ocean import (
    cells,
    interactive_build as built,
    marine_heatwaves as heat,
    pulse_build as pulse,
    series,
)

FIRST, LAST = date(2019, 11, 2), date(2020, 3, 1)
SHOWN = LAST - timedelta(days=7)
MEAN = np.where(LAND, np.nan, 18.0).astype("f4")
FLAGGED = np.arange(int((~LAND).sum())) % 3 == 0


def read(item: built.Input, variable: str) -> np.ndarray:
    return field(item.day, variable)


def share() -> float:
    """The share the made-up flags give: the same on every day, so worked out from the flags."""
    grid = np.zeros(LAND.shape, bool)
    grid[~LAND] = FLAGGED
    return heat.share_of(grid, ~LAND, heat.BAND)


@pytest.fixture(autouse=True)
def made_up_heat(monkeypatch: pytest.MonkeyPatch) -> list[int]:
    """Flags, thresholds and yearly shares, all made up; the years asked for are listed."""
    asked: list[int] = []
    monkeypatch.setattr(series, "SEA_CELLS", BAND_SEA)
    monkeypatch.setattr(cells, "flags", lambda inp, thr: np.tile(FLAGGED, (len(inp.days), 1)))
    monkeypatch.setattr(
        cells,
        "thresholds",
        lambda root, baseline: SimpleNamespace(
            evidence_name=f"made-up-{baseline}", day=lambda day: (MEAN, MEAN + 1)
        ),
    )

    def year_shares(root, by_day, year, thr):
        if thr.evidence_name.endswith("1982-2011"):
            asked.append(year)
        return {d.isoformat(): round(share(), 4) for d in by_day if d.year == year}

    monkeypatch.setattr(heat, "year_shares", year_shares)
    return asked


def publish(held: list[built.Input], out: Path) -> built.Bundle:
    made = heat.build(held, out, out, read=read)
    built.point(out, made, 1)
    return made


def test_it_holds_the_shown_days_map_and_the_shares_from_2020(tmp_path: Path) -> None:
    held = made_up(date(2019, 10, 1), LAST)

    made = publish(held, tmp_path)

    data = json.loads((made.folder / "data.json").read_bytes())
    assert (data["first"], data["last"], data["shown"]) == (
        "2020-01-01",
        LAST.isoformat(),
        SHOWN.isoformat(),
    )
    shares = data["shares-1982-2011"]
    assert data["dates"][0] == "2020-01-01" and len(data["dates"]) == len(shares)
    assert data["share"]["all"] == pytest.approx(
        shares[data["dates"].index(data["shown"])], abs=1e-3
    )
    assert len(data["shares-1991-2020"]) == len(shares)
    assert set(data["share"]) == {"all", "1", "2", "3", "4"}
    assert [o["key"] for o in data["oceans"]] == list(heat.OCEANS)
    said = json.loads(made.manifest)
    assert said["method"]["thresholds"] == "made-up-1982-2011"
    assert said["method"]["thresholds-1991-2020"] == "made-up-1991-2020"
    assert said["inputs"][0]["day"] == FIRST.isoformat()


def test_pulse_shows_what_the_product_holds(tmp_path: Path, monkeypatch) -> None:
    held = made_up(FIRST, LAST)
    by_day = {i.day: i for i in held}
    made = publish(held, tmp_path)
    daily = {i.day.isoformat(): 1.0 for i in held}
    sst = {i.day.isoformat(): 20.0 for i in held}
    thr = cells.thresholds(tmp_path, "1982-2011")
    alone, grid_alone = pulse.facts(held, [], daily, sst, thr, tmp_path, read)

    known = heat.values(tmp_path, tmp_path, held)
    data, grid = pulse.facts(held, [], daily, sst, thr, tmp_path, read, {"heat": known.day})

    for key in ("share", "oceans", "map"):
        assert data[key] == alone[key], key
    assert np.array_equal(grid, grid_alone)
    frames = gzip.decompress((made.folder / f"frames-{SHOWN.year}.bin.gz").read_bytes())
    assert frames == grid.tobytes()
    assert known.shares[SHOWN.isoformat()] == round(share(), 4)
    assert by_day and known.rev == made.rev

    monkeypatch.setattr(pulse, "year_shares", lambda *a: {"2019-11-02": 3.0})
    monkeypatch.setattr(pulse, "year_sst", lambda by, year, r: {f"{year}-01-01": 20.0})
    monkeypatch.setattr(pulse, "facts", lambda *a, **k: ({**alone, "events": []}, grid))
    monkeypatch.setattr(pulse, "check_published", lambda data, published: None)
    page = pulse.build(
        held, tmp_path, tmp_path, [], pulse.Published(SHOWN, SHOWN, None), heatwaves=known
    )
    kept = json.loads((tmp_path / "pulse" / "shares.json").read_bytes())["days"]
    assert kept["2020-02-01"] == known.shares["2020-02-01"]
    assert json.loads(page.manifest)["products"] == {"marine-heatwaves": made.rev}


def test_a_year_is_found_again_only_when_its_files_change(
    tmp_path: Path, made_up_heat: list[int]
) -> None:
    held = made_up(FIRST, date(2022, 3, 1))
    first = publish(held, tmp_path)
    assert made_up_heat == [2020, 2021, 2022]
    made_up_heat.clear()

    assert publish(held, tmp_path).rev == first.rev
    assert made_up_heat == []
    held = [replace(i, sha256="1" * 64) if i.day == date(2022, 2, 1) else i for i in held]
    assert publish(held, tmp_path).rev != first.rev
    # 2022's own files; 2021's margin ends in January.
    assert made_up_heat == [2022]


@pytest.mark.parametrize(
    "spoil, said",
    [
        (lambda held, patch: held.pop(5), "days are not all held"),
        (lambda held, patch: patch.setattr(series, "SEA_CELLS", 1), "sea cells"),
        (
            lambda held, patch: patch.setattr(
                heat,
                "year_shares",
                lambda root, by_day, year, thr: {d.isoformat(): 99.0 for d in by_day},
            ),
            "share of the shown day",
        ),
    ],
)
def test_a_product_that_fails_a_check_is_not_written(tmp_path, monkeypatch, spoil, said) -> None:
    held = made_up(FIRST, LAST)
    spoil(held, monkeypatch)

    with pytest.raises(heat.CheckFailed, match=said):
        heat.build(held, tmp_path, tmp_path, read=read)

    assert not list(tmp_path.rglob("*"))


def test_a_reader_of_another_newest_day_is_refused(tmp_path: Path) -> None:
    publish(made_up(FIRST, LAST), tmp_path)

    with pytest.raises(LookupError, match="run marine-heatwaves"):
        heat.values(tmp_path, tmp_path, made_up(FIRST, LAST - timedelta(days=1)))
