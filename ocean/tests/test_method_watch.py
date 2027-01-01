"""The method guard of ``test_method_version`` for the products that answer "What we watch" and for
the comparison record: built from made-up grids, their bytes held to what was recorded."""

from __future__ import annotations

import gzip
import hashlib
from datetime import date, datetime, timezone
from pathlib import Path
from types import SimpleNamespace

import numpy as np
import pytest
import test_places_floats
from test_comparison import BAND_SEA, field, LAND, made_up, read

from bathys_ocean import (
    cells,
    comparison,
    el_nino,
    interactive_build as built,
    marine_heatwaves as heat,
    ocean_floats,
    places_today,
    pulse_build,
    seas,
    series,
    temperature,
    watch,
)

FIRST, LAST = date(2019, 11, 2), date(2021, 3, 1)
MEAN = np.where(LAND, np.nan, 18.0).astype("f4")

RECORDED = {
    "ocean-temperature": "74795c5ab86dfab8e82ac2c18d57f9d1fbabb772fc0a8a50cf3b299467c20995",
    "marine-heatwaves": "d5733bd0e1994694f38be9428017ec6bf11511159b1b00e4ac0220dcf1d03917",
    "el-nino": "c6ca0d9835e101199371d3407e988d0224ce9d9405e4dd164cfcecb07adc3f61",
    "seas": "e7df71726b8d7735bfd977a4546b04180df2dc2e4bb113226820127e91894a78",
    "places-today": "e0d1c8f4c1406ecb052a4f29690067be21995710786dcf46fdb1d9a5e1d36a5d",
    "ocean-floats": "fb498f65451bdf83b6a37d08304c94f97d71fab64708b0ff8880fc0adc038ef3",
    "comparison": "afa703d71cabc8724d3fea8b0025fe244c80ca5db42d90818cc1dba8c8bf9a96",
}


def digest(folder: Path) -> str:
    out = hashlib.sha256((folder / "data.json").read_bytes())
    for path in sorted(folder.glob("*.bin.gz")):
        out.update(path.name.encode() + gzip.decompress(path.read_bytes()))
    return out.hexdigest()


def item_read(item: built.Input, variable: str) -> np.ndarray:
    return field(item.day, variable)


@pytest.fixture
def made_up_sea(monkeypatch: pytest.MonkeyPatch) -> None:
    at = datetime(2026, 1, 2, tzinfo=timezone.utc)
    monkeypatch.setattr(watch, "now", lambda: at)
    monkeypatch.setattr(series, "SEA_CELLS", BAND_SEA)
    flagged = np.arange(int((~LAND).sum())) % 3 == 0
    monkeypatch.setattr(cells, "flags", lambda inp, thr: np.tile(flagged, (len(inp.days), 1)))
    monkeypatch.setattr(
        cells,
        "thresholds",
        lambda root, baseline: SimpleNamespace(
            evidence_name=baseline, day=lambda day: (MEAN, MEAN + 1)
        ),
    )
    share = round(100 / 3, 4)
    for module in (heat, pulse_build):
        monkeypatch.setattr(
            module,
            "year_shares",
            lambda root, by_day, year, thr: {
                d.isoformat(): share for d in by_day if d.year == year
            },
        )


def test_the_same_revision_names_the_same_bytes(made_up_sea, tmp_path: Path, monkeypatch) -> None:
    held = made_up(date(2020, 1, 1), LAST)
    of_temperature = temperature.build(held, tmp_path, read=read)
    built.point(tmp_path, of_temperature, 1)
    known = temperature.values(tmp_path, held)
    # The share of the made-up year is not the share of the made-up day: neither is under test.
    monkeypatch.setattr(
        heat,
        "of_day",
        lambda *a: (
            {"share": {"all": 33.3333, "1": 1, "2": 2, "3": 3, "4": 4}, "oceans": []},
            np.zeros((480, 1440), np.uint8),
            np.zeros(LAND.shape, np.uint8),
        ),
    )
    of_heat = heat.build(made_up(FIRST, LAST), tmp_path, tmp_path, read=item_read)
    of_nino = el_nino.build(held, tmp_path, tmp_path, known, read=item_read)
    of_seas = seas.build(held, tmp_path, known)
    of_places = places_today.build(
        held,
        tmp_path,
        test_places_floats.OURS,
        test_places_floats.detected(),
        test_places_floats.SEA,
    )
    of_floats = ocean_floats.build(
        tmp_path, [test_places_floats.index(tmp_path)], test_places_floats.FETCHED, ~LAND
    )
    monkeypatch.setattr(comparison, "FIRST", date(1997, 12, 1))
    monkeypatch.setattr(comparison, "LAST", date(1998, 1, 31))
    monkeypatch.setattr(comparison, "READ_TO", date(1998, 2, 10))
    monkeypatch.setattr(built, "inputs", lambda *a: made_up(date(1997, 12, 1), date(1998, 2, 10)))
    monkeypatch.setattr(comparison.climatology, "verify_inputs", lambda *a: [])
    of_record = comparison.build(tmp_path, tmp_path, read=read)

    found = {
        made.id: digest(made.folder)
        for made in (of_temperature, of_heat, of_nino, of_seas, of_places, of_floats, of_record)
    }
    assert found == RECORDED
