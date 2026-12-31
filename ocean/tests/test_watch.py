"""The one form of a product's answer and its routes (RFC-023), on made-up grids."""

from __future__ import annotations

import gzip
import json
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from types import SimpleNamespace

import numpy as np
import pytest
from sqlalchemy import update
from synthetic import daily_evidence
from test_comparison import BAND_SEA, field, LAND, made_up, read

from bathys_ocean import (
    cells,
    interactive_build as built,
    marine_heatwaves as heat,
    series,
    temperature,
    watch,
)

FIRST, LAST = date(2019, 11, 2), date(2021, 3, 1)
MEAN = np.where(LAND, np.nan, 18.0).astype("f4")
FLAGGED = np.arange(int((~LAND).sum())) % 3 == 0


@pytest.fixture
def made_up_heat(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(series, "SEA_CELLS", BAND_SEA)
    monkeypatch.setattr(cells, "flags", lambda inp, thr: np.tile(FLAGGED, (len(inp.days), 1)))
    monkeypatch.setattr(
        cells,
        "thresholds",
        lambda root, baseline: SimpleNamespace(
            evidence_name=baseline, day=lambda day: (MEAN, MEAN + 1)
        ),
    )
    grid = np.zeros(LAND.shape, bool)
    grid[~LAND] = FLAGGED
    share = round(heat.share_of(grid, ~LAND, heat.BAND), 4)
    monkeypatch.setattr(
        heat,
        "year_shares",
        lambda root, by_day, year, thr: {d.isoformat(): share for d in by_day if d.year == year},
    )


def publish(out: Path) -> dict[str, built.Bundle]:
    held = made_up(FIRST, LAST)
    bundles = {
        "ocean-temperature": temperature.build(held, out, read=read),
        "marine-heatwaves": heat.build(
            held, out, out, strong_areas=7, read=lambda item, name: field(item.day, name)
        ),
    }
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().begin() as conn:
        daily_evidence(conn, date(2023, 1, 1))
        for made in bundles.values():
            built.point(out, made, built.record(conn, made))
    return bundles


def test_the_temperature_states_its_day_and_every_number_of_its_sentences(
    made_up_heat: None, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(series, "SEA_CELLS", BAND_SEA)
    made = temperature.build(made_up(date(2020, 1, 1), LAST), tmp_path, read=read)

    said = json.loads((made.folder / "data.json").read_bytes())["watch"]
    page = watch.Stored.model_validate(said)

    today = page.today
    sst = page.history.series[0]
    assert (today.day, today.newest_input_day, today.lag_days) == (LAST, LAST, 0)
    assert today.value == sst.values[-1] and sst.first == date(2020, 1, 1)
    assert len(sst.values) == len(sst.usual) == len(sst.error) == (LAST - sst.first).days + 1
    facts = {f.key: f.value for f in today.facts}
    assert facts["usual"] == round(today.value - facts["anomaly"], 3)
    assert facts["rank-of"] == 2 and facts["rank-since-2020"] in (1, 2)
    assert {m.key for m in page.history.marks} == {
        "highest",
        "furthest-above-usual",
        "year-before",
        "next-warmest-same-day",
    }
    assert "{address}" in page.citation.text and series.METHOD_VERSION in page.citation.text
    assert page.method.changes[-1].to_version == series.METHOD_VERSION


def test_the_heatwaves_are_a_week_behind_by_design(made_up_heat: None, tmp_path: Path) -> None:
    held = made_up(FIRST, LAST)

    made = heat.build(
        held, tmp_path, tmp_path, strong_areas=7, read=lambda item, name: field(item.day, name)
    )

    page = watch.Stored.model_validate(
        json.loads((made.folder / "data.json").read_bytes())["watch"]
    )
    shown = LAST - timedelta(days=7)
    assert (page.today.day, page.today.newest_input_day, page.today.lag_days) == (shown, LAST, 7)
    assert {f.key for f in page.today.facts} == {
        "moderate",
        "strong",
        "severe",
        "extreme",
        "share-1991-2020",
        "strong-areas",
    }
    assert [s.choice for s in page.history.series] == ["1982-2011", "1991-2020"]
    assert len(page.history.series[0].values) == (shown - date(2020, 1, 1)).days + 1
    assert (page.map.columns, page.map.rows, page.map.west) == (1440, 624, 20)
    cells_of = gzip.decompress((made.folder / watch.MAP_FILE).read_bytes())
    assert len(cells_of) == 1440 * 624 and set(cells_of) <= {0, 1, 2, 3, 4, 255}


def test_the_routes_answer_what_is_built_and_cleared(
    made_up_heat: None, http, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    from podcast_scraper.db.engines import rw_engine

    from bathys_ocean.tables import ocean_dataset, ocean_run

    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path))
    assert http.get("/api/app/ocean/watch").json() == {"answers": []}
    out = built.bundles_dir(tmp_path)
    made = publish(out)
    with rw_engine().begin() as conn:
        conn.execute(update(ocean_dataset).values(show="yes"))
        at = datetime.now(timezone.utc)
        conn.execute(
            ocean_run.insert().values(
                job="marine-heatwaves",
                scheduled_for=at,
                attempt=1,
                started_at=at,
                finished_at=at,
                status="succeeded",
                source_period=at.date().isoformat(),
            )
        )
    # A week after the newest input day the shown day is older still, and that is no lateness.
    monkeypatch.setattr(watch, "_today", lambda: LAST + timedelta(days=1))

    answers = http.get("/api/app/ocean/watch").json()["answers"]

    assert [a["id"] for a in answers] == ["ocean-temperature", "marine-heatwaves"]
    temperature_now, heatwaves_now = answers
    assert heatwaves_now["state"] == "current" and heatwaves_now["lag_days"] == 7
    # No run of the temperature's has succeeded.
    assert temperature_now["state"] == "late"
    assert heatwaves_now["revision"] == made["marine-heatwaves"].rev
    assert [e["file_name"] for e in heatwaves_now["evidence"]] == [
        f"marine-heatwaves.{made['marine-heatwaves'].rev[:12]}.json"
    ]

    page = http.get("/api/app/ocean/watch/marine-heatwaves").json()
    drawing = heatwaves_now.pop("drawing")
    assert page["today"] == heatwaves_now
    assert drawing == {"kind": "map", "info": page["map"]} and page["map"]["points"] == []
    line = temperature_now["drawing"]["lines"][0]
    assert temperature_now["drawing"]["kind"] == "line" and line["first"] == "2020-01"
    assert len(line["values"]) == 15
    assert (heatwaves_now["provider"], heatwaves_now["provider_delay_days"]) == ("NOAA", 2)
    assert page["citation"]["credit_line"].startswith("Bathys, method hobday2016-v1-draft. ")
    assert [s["name"].split(",")[0] for s in page["method"]["sources"]][:2] == [
        "Hobday and others (2016)",
        "Hobday and others (2018)",
    ]
    assert set(page) == {"today", "history", "map", "citation", "method"}
    rev = made["marine-heatwaves"].rev
    grid = http.get(f"/api/app/ocean/watch/marine-heatwaves/map?rev={rev}")
    assert grid.status_code == 200 and len(grid.content) == 1440 * 624
    assert http.get("/api/app/ocean/watch/marine-heatwaves/map?rev=0").status_code == 404
    assert http.get(f"/api/app/ocean/watch/ocean-temperature/map?rev={rev}").status_code == 404
    assert http.get("/api/app/ocean/watch/seas").status_code == 404
    assert http.get("/api/app/ocean/watch/nothing").status_code == 404

    with rw_engine().begin() as conn:
        conn.execute(update(ocean_dataset).values(show="to_verify"))
    assert http.get("/api/app/ocean/watch").json() == {"answers": []}
    assert http.get("/api/app/ocean/watch/marine-heatwaves").status_code == 404
