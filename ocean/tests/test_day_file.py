"""The day file (D95): one file of values per day, written from a synthetic OISST file, and from a
real one where a developer holds it."""

from __future__ import annotations

import gzip
import logging
import os
from datetime import date
from pathlib import Path

import numpy as np
import pytest
import xarray as xr
from fastapi.testclient import TestClient
from test_oisst import client_serving

from bathys_ocean import datasets, dayfile, oisst

needs_db = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)

DAY = date(1999, 3, 4)
REAL = sorted((Path(__file__).parents[1] / ".data" / "raw" / "oisst").glob("*/*.nc"))
# The corners of the source grid: both poles, both sides of 0 degrees and of the antimeridian.
MARKS = {
    (0, 0): 1.01,
    (0, 1439): 1.02,
    (719, 0): 1.03,
    (719, 1439): 1.04,
    (360, 719): 1.05,
    (360, 720): 1.06,
}


def source(path: Path, offset: float = 0.0) -> Path:
    lat = np.arange(-89.875, 90, 0.25, dtype="float32")
    lon = np.arange(0.125, 360, 0.25, dtype="float32")
    ramp = np.linspace(-1.8, 33.0, 720)[:, None] + np.linspace(0, 1, 1440)[None, :]
    sst = (np.round(ramp + offset, 2)).astype("float32")
    for cell, value in MARKS.items():
        sst[cell] = value
    sst[100:180, 200:300] = np.nan  # land
    anom = sst - 15
    err = np.where(np.isfinite(sst), 0.25, np.nan).astype("float32")
    ice = np.full(sst.shape, np.nan, dtype="float32")
    ice[700:, :] = 0.57
    # A sea cell without an error estimate is not land.
    err[400, 500] = np.nan
    dims = ("time", "zlev", "lat", "lon")
    xr.Dataset(
        {name: (dims, v[None, None]) for name, v in zip(dayfile.LAYERS, (sst, anom, err, ice))},
        coords={"time": [np.datetime64("1999-03-04T12:00")], "zlev": [0.0], "lat": lat, "lon": lon},
    ).to_netcdf(path)
    return path


def truth(path: Path, name: str) -> np.ndarray:
    with xr.open_dataset(path) as ds:
        return np.asarray(ds[name].values[0, 0], dtype="float64")


def assert_round_trip(nc: Path, day: dayfile.Day) -> None:
    for name in ("sst", "anom", "err"):
        want = truth(nc, name)
        held = getattr(day, name)
        assert np.array_equal(held == dayfile.MISSING, ~np.isfinite(want)), name
        both = np.isfinite(want)
        assert np.abs(held[both] / dayfile.SCALE - want[both]).max() < 0.001, name


def test_round_trip_of_values_land_poles_and_antimeridian(tmp_path: Path) -> None:
    nc = source(tmp_path / "a.nc")
    day = dayfile.decode(dayfile.encode(nc, DAY))
    assert day.day == DAY and day.sst.shape == (720, 1440)
    assert_round_trip(nc, day)
    for cell, value in MARKS.items():
        assert day.sst[cell] == round(value * 100), cell
    assert day.sst[150, 250] == day.anom[150, 250] == day.err[150, 250] == dayfile.MISSING
    assert day.mask[150, 250] == dayfile.LAND
    assert (day.mask[710, 0], day.mask[300, 0]) == (57, 0)
    assert day.err[400, 500] == dayfile.MISSING and day.sst[400, 500] != dayfile.MISSING
    assert day.mask[400, 500] != dayfile.LAND


def test_header_states_version_and_grid(tmp_path: Path) -> None:
    body = gzip.decompress(dayfile.encode(source(tmp_path / "a.nc"), DAY))
    assert body[:4] == b"BSST" and body[4:6] == b"\x01\x00"
    assert len(body) == 32 + 7 * 1440 * 720


@pytest.mark.skipif(not REAL, reason="no real day under ocean/.data")
def test_round_trip_of_a_real_day() -> None:
    assert_round_trip(REAL[-1], dayfile.decode(dayfile.encode(REAL[-1], DAY)))


def test_same_input_same_bytes_and_name(tmp_path: Path) -> None:
    first = dayfile.write_file(source(tmp_path / "a.nc"), tmp_path / "one", DAY)
    again = dayfile.write_file(tmp_path / "a.nc", tmp_path / "one", DAY)
    elsewhere = dayfile.write_file(tmp_path / "a.nc", tmp_path / "two", DAY)
    assert (again.rev, again.unchanged) == (first.rev, True)
    assert elsewhere.path.read_bytes() == first.path.read_bytes()
    assert first.path == tmp_path / "one" / "day" / DAY.isoformat() / f"{first.rev}.bin.gz"
    changed = dayfile.write_file(source(tmp_path / "b.nc", 1.0), tmp_path / "one", DAY)
    assert changed.rev != first.rev and first.path.exists()


def test_a_revision_on_disk_is_never_overwritten(tmp_path: Path) -> None:
    done = dayfile.write_file(source(tmp_path / "a.nc"), tmp_path / "maps", DAY)
    done.path.write_bytes(b"other")
    with pytest.raises(RuntimeError):
        dayfile.write_file(tmp_path / "a.nc", tmp_path / "maps", DAY)
    assert done.path.read_bytes() == b"other"
    assert sorted(p.name for p in done.path.parent.iterdir()) == [done.path.name]


@pytest.fixture
def stored(database: None, tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    from podcast_scraper.db.engines import rw_engine

    from bathys_ocean.tables import ocean_dataset, ocean_evidence, ocean_observation, ocean_run

    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path / "data"))

    def wipe() -> None:
        with rw_engine().begin() as c:
            for table in (ocean_run, ocean_observation, ocean_evidence, ocean_dataset):
                c.execute(table.delete())

    def store(offset: float = 0.0, state: str = "final") -> str:
        body = source(tmp_path / "src.nc", offset).read_bytes()
        oisst.fetch_and_store(DAY, tmp_path / "data", client_serving(body, state))
        args = dayfile.parse(["--day", DAY.isoformat()])
        assert dayfile.run_cli(args, logging.getLogger("test")) == 0
        return dayfile.current(dayfile.maps_dir(), DAY)["rev"]

    wipe()
    yield store
    wipe()


def clear() -> None:
    args = datasets.parse(["--dataset", oisst.DATASET_ID, "--show", "yes", "--basis", "test"])
    assert datasets.run_cli(args, logging.getLogger("test")) == 0


URL = f"/api/app/ocean/day-files/{DAY}"


@needs_db
def test_the_command_records_its_run(stored) -> None:
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy import select

    from bathys_ocean.tables import ocean_run

    stored()
    with rw_engine().connect() as c:
        (run,) = c.execute(select(ocean_run).where(ocean_run.c.job == dayfile.JOB)).all()
    assert (run.status, run.source_period, run.records_written) == ("succeeded", str(DAY), 1)


@needs_db
def test_a_day_that_is_not_stored_fails_and_records_why(stored) -> None:
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy import select

    from bathys_ocean.tables import ocean_run

    args = dayfile.parse(["--day", "1999-03-05"])
    assert dayfile.run_cli(args, logging.getLogger("test")) == 1
    with rw_engine().connect() as c:
        (run,) = c.execute(select(ocean_run)).all()
    assert (run.status, run.records_written) == ("failed", 0)
    assert run.finished_at and run.error.startswith("LookupError: no day 1999-03-05")


@needs_db
def test_a_day_is_served_only_once_cleared(stored, http: TestClient) -> None:
    rev = stored()
    for params in ({}, {"rev": rev}):
        refused = http.get(URL, params=params)
        assert refused.status_code == 404 and refused.headers["cache-control"] == "no-store"
    clear()
    assert http.get(URL).status_code == 200


@needs_db
def test_headers_revisions_and_the_404s(stored, http: TestClient) -> None:
    old = stored(state="preliminary")
    new = stored(offset=1.0)
    clear()
    assert new != old

    latest = http.get(URL)
    assert latest.headers["etag"] == f'"{new}"'
    assert latest.headers["cache-control"] == "public, max-age=300, s-maxage=900"
    assert latest.headers["content-encoding"] == "gzip"
    assert latest.headers["content-type"] == "application/octet-stream"
    assert http.get(URL, headers={"If-None-Match": f'"{new}"'}).status_code == 304

    for rev in (old, new):
        fixed = http.get(URL, params={"rev": rev})
        assert "immutable" in fixed.headers["cache-control"]
        # The client has already undone the content encoding.
        assert fixed.content[:4] == b"BSST"
    assert http.get(URL, params={"rev": new}).content == latest.content

    for url, params in (
        (URL, {"rev": "0" * 16}),
        (URL, {"rev": "../current"}),
        ("/api/app/ocean/day-files/1999-03-05", {}),
    ):
        missing = http.get(url, params=params)
        assert missing.status_code == 404, params
        assert missing.headers["cache-control"] == "no-store", params


@needs_db
def test_a_day_removed_from_the_record_is_not_served(stored, http: TestClient) -> None:
    from podcast_scraper.db.engines import rw_engine

    from bathys_ocean.tables import ocean_evidence, ocean_observation

    rev = stored()
    clear()
    with rw_engine().begin() as c:
        c.execute(ocean_observation.delete())
        c.execute(ocean_evidence.delete())
    assert http.get(URL, params={"rev": rev}).status_code == 404


@needs_db
def test_the_datasets_row_takes_the_declared_short_name(stored) -> None:
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy import select

    from bathys_ocean.tables import ocean_dataset

    stored()
    with rw_engine().begin() as c:
        c.execute(ocean_dataset.update().values(short_name="stale"))
    stored(offset=1.0)
    with rw_engine().connect() as c:
        held = c.execute(select(ocean_dataset.c.short_name)).scalar_one()
    assert held == dayfile.SHORT_NAME


def test_the_credit_cites_the_version_that_is_loaded() -> None:
    from bathys_ocean import oisst

    assert oisst.DATASET_DOI.lower() in dayfile.CREDIT.lower()
    assert "V5SQ8XB5" not in dayfile.CREDIT


@needs_db
def test_the_datasets_row_takes_the_declared_credit(stored) -> None:
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy import select

    from bathys_ocean.tables import ocean_dataset

    stored()
    with rw_engine().begin() as c:
        c.execute(ocean_dataset.update().values(credit_text="stale"))
    stored(offset=1.0)
    with rw_engine().connect() as c:
        held = c.execute(select(ocean_dataset.c.credit_text)).scalar_one()
    assert held == dayfile.CREDIT
