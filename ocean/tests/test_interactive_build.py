"""The data of the interactive figures: areas, classes, claims, the bundle and its two routes."""

from __future__ import annotations

import gzip
import hashlib
import json
from datetime import date, timedelta
from pathlib import Path

import numpy as np
import pytest

from bathys_ocean import interactive_build as built

LAT, LON = built.LAT, built.LON


def field(value: float, peru: float | None = None) -> np.ndarray:
    """A made-up day: ``value`` everywhere, but ``peru`` in the box of Peru where one is given."""
    out = np.full((720, 1440), value, np.float32)
    if peru is not None:
        out[built.areas(np.ones_like(out, bool), ["peru"])["peru"]] = peru
    return out


def held(days: list[date], states: dict[date, str] | None = None) -> list[built.Input]:
    return [
        built.Input(
            day=day,
            path=Path(f"made-up-{day:%Y%m%d}.nc"),
            sha256=hashlib.sha256(day.isoformat().encode()).hexdigest(),
            state=(states or {}).get(day, "final"),
            retrieved_at="2026-01-01T00:00:00+00:00",
        )
        for day in days
    ]


def reader(fields: dict[str, np.ndarray]):
    return lambda path, variable: fields[path.stem[-8:]]


def test_a_mean_weighs_cells_by_their_area_and_skips_the_empty_ones() -> None:
    day = field(10.0)
    day[LAT > 0] = 20.0
    area = built.areas(np.ones_like(day, bool), ["ocean"])["ocean"]

    assert built.mean_over(day, area) == 15.0
    day[LAT > 0] = np.nan
    assert built.mean_over(day, area) == 10.0
    assert built.mean_over(np.full_like(day, np.nan), area) is None


def test_the_mediterranean_is_one_sea_without_the_black_sea_or_biscay() -> None:
    signed = (LON + 180) % 360 - 180

    def box(south: float, north: float, west: float, east: float):
        return np.ix_((LAT > south) & (LAT < north), (signed > west) & (signed < east))

    sea = np.zeros((720, 1440), bool)
    sea[box(33, 38, -5, 30)] = True
    sea[box(42, 45, 30, 36)] = True
    sea[box(43, 45, -4, -1)] = True
    med = built.areas(sea, ["med"])["med"]

    # The Alboran Sea lies west of Greenwich, where the files' columns begin again.
    alboran = np.argmin(abs(LAT - 36.1)), np.argmin(abs(signed + 4.1))
    assert med[alboran]
    assert med.sum() == sea[box(33, 38, -5, 30)].size


def test_a_frame_is_classed_and_drawn_from_the_north() -> None:
    day = field(0.0)
    day[(LAT > 0) & (LAT < 12)] = 3.5
    day[LAT < -10] = -2.5
    box = built.FIGURES["el-nino-peru"].map
    assert box is not None
    frame = built.classes(day, box)

    # Two cells of a frame across each cell of the source.
    assert frame.shape == (272, 576)
    assert (frame[0, 200], frame[-1, 200], frame[120, 200]) == (6, 2, 0)


def test_a_bundle_holds_the_series_the_frames_and_the_evidence_of_its_inputs(
    tmp_path: Path,
) -> None:
    days = [date(2023, 1, 1), date(2023, 1, 8), date(2024, 1, 7)]
    fields = {f"{day:%Y%m%d}": field(0.0, peru=float(k)) for k, day in enumerate(days)}
    inputs = held(days, {days[-1]: "preliminary"})

    made = built.build("el-nino-peru", inputs, tmp_path, read=reader(fields))
    data = json.loads((made.folder / "data.json").read_text())

    assert data["series"]["peru"] == [0.0, 1.0, 2.0]
    assert data["preliminary"] == ["2024-01-07"]
    assert data["map"]["frames"] == {"2023": ["2023-01-01", "2023-01-08"], "2024": ["2024-01-07"]}
    stack = gzip.decompress((made.folder / "frames-2023.bin.gz").read_bytes())
    assert len(stack) == 2 * data["map"]["rows"] * data["map"]["columns"]
    listed = json.loads(made.manifest)["inputs"]
    assert [line["sha256"] for line in listed] == [item.sha256 for item in inputs]
    assert made.rev == hashlib.sha256(made.manifest).hexdigest()[:16]
    again = built.build("el-nino-peru", inputs, tmp_path, read=reader(fields))
    assert again.rev == made.rev


def daily(year: int, days: int) -> list[date]:
    return [date(year, 1, 1) + timedelta(days=k) for k in range(days)]


def test_a_claim_that_the_series_do_not_bear_out_is_refused() -> None:
    dates = [*daily(2024, 366), *daily(2025, 365)]
    series = {"ocean": [1.0] * 366 + [2.0] * 365}
    warmest = {"kind": "warmest-years", "series": "ocean", "count": 1}
    above = {"kind": "latest-mostly-above", "series": "ocean", "base": [2024, 2024]}
    level = {"kind": "warmest-two-level", "series": "ocean", "within": 0.05}
    named = [
        {"series": "ocean", "kind": "warmest-years", "years": [2025]},
        {"series": "ocean", "kind": "latest-mostly-above", "year": 2025},
        {"series": "ocean", "kind": "warmest-two-level", "years": [2024, 2025]},
    ]
    built.check_claims(
        [warmest, above, {"kind": "highest-to-date", "series": "ocean", "date": "2025-01-01"}],
        dates,
        series,
        named,
    )

    peak = {"kind": "highest-to-date", "series": "ocean", "date": "2025-01-01"}
    built.check_claims([{**peak, "value": 2.0}], dates, series)
    for claim in (
        {**peak, "value": 2.1},
        level,
        {"kind": "highest-to-date", "series": "ocean", "date": "2025-01-02"},
        {"kind": "warmest-years", "series": "med", "count": 1},
        {"kind": "no-such-kind", "series": "ocean"},
    ):
        with pytest.raises(built.ClaimFailed):
            built.check_claims([claim], dates, series, named)
    with pytest.raises(built.ClaimFailed):
        built.check_claims([warmest], dates, {"ocean": [2.0] * 366 + [1.0] * 365}, named)


def test_claims_are_read_from_a_list_or_from_a_figures_content_file() -> None:
    claim = {"kind": "warmest-years-are-last", "series": "ocean", "count": 4}

    assert built.claims_of([claim]) == [claim]
    assert built.claims_of({"seas": [{"says": [{"text": "x", "claim": claim}]}]}) == [claim]
    assert built.claims_of({"type": "column"}) == []
    editions = {"editions": [{"says": [{"text": "x"}, {"text": "y", "claim": claim}]}]}
    assert built.claims_of(editions) == [claim]


def test_no_bundle_is_made_of_nothing(tmp_path: Path) -> None:
    with pytest.raises(LookupError):
        built.build("sea-surface-years", [], tmp_path)


def test_the_inputs_are_those_the_manifests_record_and_are_only_read(tmp_path: Path) -> None:
    folder = tmp_path / "raw" / "oisst"
    lines = []
    for k in range(9):
        day = built.FIRST_DAY + timedelta(days=k)
        name = f"oisst-avhrr-v02r01.{day:%Y%m%d}.nc"
        (folder / f"{day:%Y%m}").mkdir(parents=True, exist_ok=True)
        (folder / f"{day:%Y%m}" / name).write_bytes(b"made up")
        lines.append(
            {
                "day": day.isoformat(),
                "file": name,
                "url": "https://example.org/x",
                "state": "final",
                "sha256": "0" * 64,
                "bytes": 7,
                "retrieved_at": "2026-01-01T00:00:00+00:00",
            }
        )
    manifest = folder / "days-manifest.jsonl"
    manifest.write_text("".join(json.dumps(line) + "\n" for line in lines))
    before = {path: path.stat().st_mtime_ns for path in folder.rglob("*")}

    found = built.inputs(tmp_path, built.FIRST_DAY + timedelta(days=8), 7)

    assert [item.day.day for item in found] == [1, 8]
    assert all(item.path.is_file() for item in found)
    assert {path: path.stat().st_mtime_ns for path in folder.rglob("*")} == before


def test_the_routes_serve_a_cleared_revision_and_nothing_else(
    http, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy import update
    from synthetic import daily_evidence

    from bathys_ocean.tables import ocean_dataset

    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path))
    url = "/api/app/ocean/interactive/el-nino-peru"
    assert http.get(url).status_code == 404

    out = built.bundles_dir(tmp_path)
    fields = {"20230101": field(0.0, peru=1.0)}
    made = built.build("el-nino-peru", held([date(2023, 1, 1)]), out, read=reader(fields))
    with rw_engine().begin() as conn:
        # Loading a day makes the dataset's row; its terms are what a route asks about.
        daily_evidence(conn, date(2023, 1, 1))
        built.point(out, made, built.record(conn, made))

    body = http.get(url).json()
    assert body["rev"] == made.rev and body["data"]["series"]["peru"] == [1.0]
    assert body["evidence"][0]["sha256"] == hashlib.sha256(made.manifest).hexdigest()
    one = http.get(f"{url}/frames/2023", params={"rev": made.rev})
    assert one.status_code == 200 and "immutable" in one.headers["cache-control"]
    assert http.get(f"{url}/frames/2001", params={"rev": made.rev}).status_code == 404
    assert http.get(f"{url}/frames/2023", params={"rev": "../x"}).status_code == 404

    with rw_engine().begin() as conn:
        conn.execute(update(ocean_dataset).values(show="no"))
    assert http.get(url).status_code == 404
