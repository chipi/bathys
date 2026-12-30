"""Pulse and the two figures read the products from 2020 and the comparison record before
(RFC-023, step 8), on made-up grids: what they show is what they showed, and they work it out from
no daily file."""

from __future__ import annotations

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
    comparison,
    el_nino,
    interactive_build as built,
    marine_heatwaves as heat,
    pulse_build as pulse,
    seas,
    series,
    temperature,
)

LAST = date(2021, 3, 1)
MEAN = np.where(LAND, np.nan, 18.0).astype("f4")
FLAGGED = np.arange(int((~LAND).sum())) % 3 == 0


def read(path: Path, variable: str) -> np.ndarray:
    return field(date.fromisoformat(path.stem), variable)


def read_item(item: built.Input, variable: str) -> np.ndarray:
    return field(item.day, variable)


HELD = made_up(date(1997, 1, 1), date(1998, 12, 31)) + made_up(date(2019, 11, 2), LAST)


@pytest.fixture
def world(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    """The products and a record over two stretches of made-up days."""
    monkeypatch.setattr(series, "SEA_CELLS", BAND_SEA)
    monkeypatch.setattr(cells, "flags", lambda inp, thr: np.tile(FLAGGED, (len(inp.days), 1)))
    monkeypatch.setattr(
        cells,
        "thresholds",
        lambda root, baseline: SimpleNamespace(
            evidence_name=baseline, day=lambda day: (MEAN, MEAN + 1)
        ),
    )
    share = np.zeros(LAND.shape, bool)
    share[~LAND] = FLAGGED
    of_day = round(heat.share_of(share, ~LAND, heat.BAND), 4)
    monkeypatch.setattr(
        heat,
        "year_shares",
        lambda root, by_day, year, thr: {d.isoformat(): of_day for d in by_day if d.year == year},
    )
    recent = [i for i in HELD if i.day >= date(2019, 11, 2)]
    out = tmp_path
    earlier = [i for i in HELD if i.day < date(2020, 1, 1)]
    weeks = [i for i in earlier if (i.day - built.FIRST_DAY).days % 7 == 0 and i.day.year < 1999]
    shown = built.build("el-nino-peru", weeks, out / "record", read=read)
    data = json.loads((shown.folder / "data.json").read_bytes())
    found, _, _ = built.series_of(earlier, "sst", comparison.TEMPERATURES, read)
    peru, _, _ = built.series_of(earlier, "anom", ("peru",), read)
    record = comparison.Record(
        "made-up",
        {
            "dates": [i.day.isoformat() for i in earlier],
            "series": found | peru,
            "share": [of_day] * len(earlier),
            "map": data["map"],
        },
        shown.folder,
    )
    made = temperature.build(recent, out, read=read, record=record)
    built.point(out, made, 1)
    of_temperature = temperature.values(out, recent)
    for made in (
        heat.build(recent, out, out, read=read_item, record=record),
        el_nino.build(recent, out, out, of_temperature, read=read_item, record=record),
        seas.build(recent, out, of_temperature),
    ):
        built.point(out, made, 1)
    return SimpleNamespace(
        out=out,
        record=record,
        temperature=of_temperature,
        heat=heat.values(out, out, recent),
        nino=el_nino.values(out, out, recent),
        seas=seas.values(out, recent),
    )


def never(*args, **kwargs):
    pytest.fail("worked out outside a product")


def build_page(world, held, out: Path, reader, **more) -> dict:
    shown = LAST - timedelta(days=7)
    made = pulse.build(
        held,
        out,
        world.out,
        [],
        pulse.Published(shown, shown, world.heat.day[0]["share"]["all"]),
        read=reader,
        **more,
    )
    return json.loads((made.folder / "data.json").read_bytes()), json.loads(made.manifest)


def test_the_builder_opens_no_daily_file_and_detects_nothing(world, monkeypatch) -> None:
    monkeypatch.setattr(cells, "flags", never)
    monkeypatch.setattr(pulse, "year_shares", never)
    monkeypatch.setattr(pulse, "year_sst", never)
    for worked_out in ("stripes", "same_day", "yearly"):
        monkeypatch.setattr(pulse, worked_out, never)
    monkeypatch.setattr(climatology_of(pulse), "read_sst", never)

    data, manifest = build_page(
        world,
        HELD,
        world.out / "page",
        never,
        temperature=world.temperature,
        heatwaves=world.heat,
        el_nino=world.nino,
        seas=world.seas,
        record=world.record,
    )

    assert manifest["comparison"] == "made-up" and "caches" not in manifest
    assert set(manifest["products"]) == {
        "ocean-temperature",
        "marine-heatwaves",
        "el-nino",
        "seas",
    }
    assert [p["first"] for p in data["peru"]] == [1997, 2020]
    assert [row[0] for row in data["stripes"]][:2] == [1997, 1998]


def climatology_of(module):
    from bathys_ocean import climatology

    return climatology


def test_the_page_says_what_it_said_when_it_worked_them_out(world, monkeypatch) -> None:
    monkeypatch.setattr(
        pulse,
        "shares",
        lambda by_day, cache, stamp, of_year, *reads: {
            d: v for y in sorted({d.year for d in by_day}) for d, v in of_year(y).items()
        },
    )
    monkeypatch.setattr(
        pulse,
        "year_shares",
        lambda root, by_day, year, thr: heat.year_shares(root, by_day, year, thr),
    )
    monkeypatch.setattr(
        pulse,
        "year_sst",
        lambda by_day, year, reader: {
            d.isoformat(): round(built.mean_over(field(d, "sst"), BAND), 4)
            for d in sorted(by_day)
            if d.year == year
        },
    )
    held = [i for i in HELD if i.day.year < 1999 or i.day >= date(2020, 1, 1)]
    spell = made_up(date(2019, 11, 2), date(2019, 12, 31))

    before, _ = build_page(world, held + spell, world.out / "before", read_item)
    after, _ = build_page(
        world,
        held + spell,
        world.out / "after",
        read_item,
        temperature=world.temperature,
        heatwaves=world.heat,
        el_nino=world.nino,
        seas=world.seas,
        record=world.record,
    )

    for key in ("peru", "years", "stripes", "today", "zonal", "yearly", "seas", "first-warm"):
        was = before[key]
        if key == "stripes":
            # The made-up gap leaves 2019 no day up to 1 March; real days have no gap.
            was = [pair for pair in was if np.isfinite(pair[1])]
        assert after[key] == was, key


BAND = built.areas(np.ones(LAND.shape, bool), ["ocean"])["ocean"]


@pytest.mark.parametrize(
    "figure, product",
    [("sea-surface-years", "temperature"), ("el-nino-peru", "nino")],
)
def test_a_figure_reads_only_the_newest_days_mask(world, tmp_path, figure, product) -> None:
    held = HELD
    if figure == "el-nino-peru":
        held = [i for i in HELD if (i.day - built.FIRST_DAY).days % 7 == 0]
    seen: list[str] = []

    def counted(path: Path, variable: str) -> np.ndarray:
        seen.append(path.stem)
        return read(path, variable)

    known = comparison.beside(
        world.record,
        getattr(world, product),
        built.FIGURES[figure].series,
        figure == "el-nino-peru",
    )
    with_both = built.build(figure, held, tmp_path / "with", read=counted, known=known)
    alone = built.build(figure, held, tmp_path / "alone", read=read)

    assert set(seen) == {held[-1].day.isoformat()}
    found = json.loads((with_both.folder / "data.json").read_bytes())
    means = found.pop("means", None)
    assert found == json.loads((alone.folder / "data.json").read_bytes())
    if figure == "sea-surface-years":
        assert [year for year, _ in means["ocean"]] == [1997, 1998, 2019, 2020, 2021]
    else:
        assert means is None
    assert json.loads(with_both.manifest)["comparison"] == "made-up"


def test_a_product_built_before_the_record_is_named_with_the_commands(world) -> None:
    before_the_record = replace(world.temperature, years=None)

    with pytest.raises(LookupError, match="run comparison-record, then ocean-temperature"):
        build_page(
            world,
            HELD,
            world.out / "page",
            never,
            temperature=before_the_record,
            heatwaves=world.heat,
            el_nino=world.nino,
            seas=world.seas,
            record=world.record,
        )
