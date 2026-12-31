"""The product ``ocean-temperature`` (RFC-023) on made-up grids: no daily file is read."""

from __future__ import annotations

import json
from dataclasses import replace
from datetime import date, timedelta
from pathlib import Path

import numpy as np
import pytest
from test_comparison import BAND_SEA, made_up, read

from bathys_ocean import interactive_build as built, series, temperature

FIRST, LAST = date(2020, 1, 1), date(2020, 2, 9)


@pytest.fixture(autouse=True)
def made_up_sea(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(series, "SEA_CELLS", BAND_SEA)


def publish(held: list[built.Input], out: Path, reader=read) -> built.Bundle:
    made = temperature.build(held, out, read=reader)
    built.point(out, made, 1)
    return made


def test_its_values_are_those_the_year_chart_works_out(tmp_path: Path) -> None:
    held = made_up(date(2019, 12, 20), LAST)

    made = publish(held, tmp_path)

    data = json.loads((made.folder / "data.json").read_bytes())
    assert (data["first"], data["last"]) == (FIRST.isoformat(), LAST.isoformat())
    span = [i for i in held if i.day >= FIRST]
    chart = built.build("sea-surface-years", span, tmp_path / "figures", read=read)
    shown = json.loads((chart.folder / "data.json").read_bytes())["series"]
    for name in ("ocean", "med", "coral"):
        assert data["series"][name] == shown[name], name
    anom = built.series_of(span, "anom", temperature.ANOMALIES, read)[0]
    for name in ("ocean", "peru", "med", "nino34", "carib"):
        assert data["series"][f"{name}-anomaly"] == anom[name], name
    said = json.loads(made.manifest)
    assert said["product"] == "ocean-temperature"
    assert said["method"]["version"] == series.METHOD_VERSION
    assert [i["sha256"] for i in said["inputs"]] == [i.sha256 for i in span]


def test_only_the_days_whose_files_changed_are_read_again(tmp_path: Path) -> None:
    held = made_up(FIRST, LAST)
    first = publish(held, tmp_path)
    seen: list[str] = []

    def counted(path: Path, variable: str) -> np.ndarray:
        seen.append(path.stem)
        return read(path, variable)

    assert publish(held, tmp_path, counted).rev == first.rev
    assert seen == []
    held[3] = replace(held[3], sha256="1" * 64)
    assert publish(held, tmp_path, counted).rev != first.rev
    # The newest day besides, which gives the sea's mask.
    assert set(seen) == {held[3].day.isoformat(), LAST.isoformat()}


@pytest.mark.parametrize(
    "spoil, said",
    [
        (lambda held, patch: held.pop(5), "days are not all held"),
        (lambda held, patch: patch.setattr(series, "SEA_CELLS", 1), "sea cells"),
        (lambda held, patch: patch.setitem(temperature.RANGES, "med", (0, 1)), "med .* outside"),
    ],
)
def test_a_product_that_fails_a_check_is_not_written(tmp_path, monkeypatch, spoil, said) -> None:
    held = made_up(FIRST, LAST)
    spoil(held, monkeypatch)

    with pytest.raises(temperature.CheckFailed, match=said):
        temperature.build(held, tmp_path, read=read)

    assert not list(tmp_path.rglob("*"))


def test_the_newest_day_does_not_go_back(tmp_path: Path) -> None:
    publish(made_up(FIRST, LAST), tmp_path)

    with pytest.raises(temperature.CheckFailed, match="go back"):
        temperature.build(made_up(FIRST, LAST - timedelta(days=1)), tmp_path, read=read)


def test_the_year_chart_takes_its_days_from_the_product(tmp_path: Path) -> None:
    held = made_up(date(2019, 12, 25), LAST)
    made = publish(held, tmp_path)
    known = temperature.values(tmp_path, held)
    seen: list[str] = []

    def counted(path: Path, variable: str) -> np.ndarray:
        seen.append(path.stem)
        return read(path, variable)

    chart = built.build("sea-surface-years", held, tmp_path / "with", read=counted, known=known)
    alone = built.build("sea-surface-years", held, tmp_path / "alone", read=read)

    assert (chart.folder / "data.json").read_bytes() == (alone.folder / "data.json").read_bytes()
    assert set(seen) == {i.day.isoformat() for i in held if i.day < FIRST} | {LAST.isoformat()}
    assert json.loads(chart.manifest)["products"] == {"ocean-temperature": made.rev}
    assert "products" not in json.loads(alone.manifest)


def test_a_reader_refuses_a_product_of_other_files_or_another_method(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    held = made_up(FIRST, LAST)
    with pytest.raises(LookupError, match="run ocean-temperature"):
        temperature.values(tmp_path, held)
    publish(held, tmp_path)

    newer = made_up(FIRST, LAST + timedelta(days=1))
    with pytest.raises(LookupError, match="run ocean-temperature"):
        temperature.values(tmp_path, newer)
    with pytest.raises(LookupError, match="run ocean-temperature"):
        temperature.values(tmp_path, [replace(held[0], sha256="1" * 64), *held[1:]])
    monkeypatch.setattr(built, "METHOD_VERSION", "interactive-v4")
    with pytest.raises(LookupError, match="run ocean-temperature"):
        temperature.values(tmp_path, held)
