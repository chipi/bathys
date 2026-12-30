"""The products ``el-nino`` and ``seas`` (RFC-023) and what the temperature and El Niño take from
the comparison record, on made-up grids."""

from __future__ import annotations

import gzip
import json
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
    pulse_build as pulse,
    seas,
    series,
    temperature,
    watch,
)

FIRST, LAST = date(2020, 1, 1), date(2021, 3, 1)
MEAN = np.where(LAND, np.nan, 18.0).astype("f4")
WARM_FROM = date(2020, 6, 1)


def grid(day: date, variable: str) -> np.ndarray:
    warm = 2.5 if variable == "anom" and day >= WARM_FROM else 0
    return (field(day, variable) + warm).astype("f4")


def read(path: Path, variable: str) -> np.ndarray:
    return grid(date.fromisoformat(path.stem), variable)


def read_item(item: built.Input, variable: str) -> np.ndarray:
    return grid(item.day, variable)


@pytest.fixture(autouse=True)
def made_up_sea(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(series, "SEA_CELLS", BAND_SEA)
    monkeypatch.setattr(
        cells,
        "thresholds",
        lambda root, baseline: SimpleNamespace(
            evidence_name=baseline, day=lambda day: (MEAN, MEAN + 1)
        ),
    )


def record_of(ocean: float) -> comparison.Record:
    """A record that holds 25 December of no year but the days asked for here."""
    dates = [date(year, LAST.month, LAST.day) for year in (1998, 1999)] + [date(1997, 2, 26)]
    data = {
        "dates": [d.isoformat() for d in dates],
        "series": {
            **{name: [ocean, ocean, ocean] for name in comparison.TEMPERATURES},
            "peru": [0.1, 0.2, 3.2],
        },
        "share": [1.0, 1.0, 1.0],
    }
    return comparison.Record("made-up", data, Path())


def temperatures(held: list[built.Input], out: Path, record=None) -> temperature.Known:
    made = temperature.build(held, out, record=record, read=read)
    built.point(out, made, 1)
    return temperature.values(out, held)


def facts_of(made: built.Bundle) -> dict[str, watch.Fact]:
    said = json.loads((made.folder / "data.json").read_bytes())["watch"]
    return {f.key: f for f in watch.Stored.model_validate(said).today.facts}


def test_the_record_is_read_where_it_is_held_and_left_out_where_not(tmp_path: Path) -> None:
    assert comparison.reading(tmp_path) is None
    (tmp_path / "comparison").mkdir()
    (tmp_path / "comparison" / "current.json").write_text('{"rev": "gone"}')
    assert comparison.reading(tmp_path) is None


@pytest.mark.parametrize("earlier, rank", [(0.0, 1), (99.0, 3)])
def test_the_temperature_ranks_the_day_since_1982_with_the_record(
    tmp_path: Path, earlier: float, rank: int
) -> None:
    held = made_up(FIRST, LAST)
    alone = temperature.build(held, tmp_path, read=read)
    built.point(tmp_path, alone, 1)
    assert "rank-since-1982" not in facts_of(alone)

    made = temperature.build(held, tmp_path, record=record_of(earlier), read=read)

    fact = facts_of(made)["rank-since-1982"]
    since_2020 = facts_of(made)["rank-since-2020"].value
    assert fact.value == since_2020 + rank - 1
    assert fact.source == comparison.SOURCE
    assert made.rev != alone.rev and json.loads(made.manifest)["comparison"] == "made-up"


def nino(held, out: Path, record=None) -> built.Bundle:
    made = el_nino.build(held, out, out, temperatures(held, out), record=record, read=read_item)
    built.point(out, made, 1)
    return made


def test_el_nino_and_the_seas_hold_what_the_pulse_builder_works_out(tmp_path: Path) -> None:
    held = made_up(FIRST, LAST)
    days = {i.day.isoformat(): 20.0 for i in held}
    heat = ({"share": {}, "oceans": []}, np.zeros((2, 2), "u1"))
    alone, _ = pulse.facts(
        held, [], days, days, cells.thresholds(tmp_path, "x"), tmp_path, read_item, {"heat": heat}
    )
    made = nino(held, tmp_path)
    of_seas = seas.build(held, tmp_path, temperature.values(tmp_path, held))
    built.point(tmp_path, of_seas, 1)
    known = el_nino.values(tmp_path, tmp_path, held)
    sea = seas.values(tmp_path, held)

    shown, _ = pulse.facts(
        held,
        [],
        days,
        days,
        cells.thresholds(tmp_path, "x"),
        tmp_path,
        read_item,
        {"heat": heat, "el-nino": known.data, "seas": sea.series},
    )

    assert alone["el-nino"]["under-way"] is True
    for key in ("el-nino", "first-warm", "peru", "pacific", "seas"):
        assert json.loads(json.dumps(shown[key])) == json.loads(json.dumps(alone[key])), key
    assert known.rev == made.rev and sea.rev == of_seas.rev


def test_el_ninos_page_says_the_same_week_of_1997_only_with_the_record(tmp_path: Path) -> None:
    held = made_up(FIRST, LAST)

    assert "same-week-1997" not in facts_of(nino(held, tmp_path))
    fact = facts_of(nino(held, tmp_path, record_of(0.0)))["same-week-1997"]

    assert (fact.value, fact.day, fact.source) == (3.2, date(1997, 2, 26), comparison.SOURCE)
    assert el_nino.same_week(date(2026, 12, 25), 1997) == date(1997, 12, 24)
    assert el_nino.same_week(date(2028, 2, 29), 1997) == date(1997, 2, 26)


def test_el_nino_draws_the_line_of_1997_from_the_record_alone(tmp_path: Path) -> None:
    held = made_up(FIRST, LAST)
    dates = [date(1997, 1, 1) + timedelta(days=k) for k in range(730)]
    data = {
        "dates": [d.isoformat() for d in dates],
        "series": {"peru": [1.5] * 730, "ocean": [20.0] * 730},
        "share": [1.0] * 730,
    }

    def page(made: built.Bundle) -> watch.Stored:
        return watch.Stored.model_validate(
            json.loads((made.folder / "data.json").read_bytes())["watch"]
        )

    alone = page(nino(held, tmp_path))
    with_record = page(nino(held, tmp_path, comparison.Record("made-up", data, Path())))

    assert [s.key for s in alone.history.series] == ["peru", "nino34"]
    assert [line.key for line in alone.drawing.lines] == ["peru"]
    then = with_record.history.series[-1]
    assert (then.key, then.first, len(then.values), then.source) == (
        "peru-1997",
        date(1997, 1, 1),
        730,
        comparison.SOURCE,
    )
    assert [(line.key, line.first, len(line.values)) for line in with_record.drawing.lines] == [
        ("peru", "2021-01", 3),
        ("peru-1997", "1997-01", 12),
    ]


def test_the_figure_takes_its_days_and_frames_from_el_nino(tmp_path: Path) -> None:
    held = made_up(FIRST, date(2023, 3, 1))
    nino(held, tmp_path)
    weekly = [i for i in held if (i.day - built.FIRST_DAY).days % 7 == 0]
    known = el_nino.values(tmp_path, tmp_path, weekly)
    seen: list[str] = []

    def counted(path: Path, variable: str) -> np.ndarray:
        seen.append(path.stem)
        return read(path, variable)

    made = built.build("el-nino-peru", weekly, tmp_path / "with", read=counted, known=known)
    alone = built.build("el-nino-peru", weekly, tmp_path / "alone", read=read)

    assert (made.folder / "data.json").read_bytes() == (alone.folder / "data.json").read_bytes()
    name = "frames-2023.bin.gz"
    assert gzip.decompress((made.folder / name).read_bytes()) == gzip.decompress(
        (alone.folder / name).read_bytes()
    )
    # The newest day alone, which gives the sea's mask.
    assert set(seen) == {weekly[-1].day.isoformat()}
    assert json.loads(made.manifest)["products"] == {"el-nino": known.rev}


def test_the_seas_number_is_of_the_named_sea_furthest_from_its_usual(tmp_path: Path) -> None:
    held = made_up(FIRST, LAST)
    of = temperatures(held, tmp_path)

    made = seas.build(held, tmp_path, of)

    page = json.loads((made.folder / "data.json").read_bytes())["watch"]
    newest = {name: of.series[f"{name}-anomaly"][LAST] for name in ("carib", "med")}
    furthest = max(newest, key=lambda name: abs(newest[name]))
    assert page["today"]["value"] == newest[furthest]
    assert page["today"]["subject"] == seas.SEAS[furthest]
    assert [s["key"] for s in page["history"]["series"]] == list(seas.SEAS)
    assert all(s["usual"] is None for s in page["history"]["series"])
    assert seas.build(held, tmp_path, of).rev == made.rev
    with pytest.raises(seas.CheckFailed, match="does not hold every day"):
        seas.build(made_up(FIRST, LAST + timedelta(days=1)), tmp_path, of)
