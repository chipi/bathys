"""Offline tests: a synthetic OISST file served through a mock transport and a real Postgres."""

from __future__ import annotations

import os
from datetime import date
from pathlib import Path

import httpx
import numpy as np
import pytest
import xarray as xr
from synthetic import FULL_GRID, source_file

from bathys_ocean import oisst

pytestmark = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)

DAY = date(1999, 3, 4)


def synthetic_nc(path: Path, sst_value: float) -> bytes:
    lat = np.arange(-89.875, 90, 0.25, dtype="float32")
    lon = np.arange(0.125, 360, 0.25, dtype="float32")
    sst = np.full((1, 1, 720, 1440), sst_value, dtype="float32")
    anom = np.full_like(sst, 1.5)
    sst[0, 0, :20, :20] = np.nan  # the cell at lat0=-90, lon0=0 is all land
    anom[0, 0, :20, :20] = np.nan
    sst[0, 0, 20:40, :10] = np.nan  # half of cell lat0=-85, lon0=0 is land
    ds = xr.Dataset(
        {
            "sst": (("time", "zlev", "lat", "lon"), sst),
            "anom": (("time", "zlev", "lat", "lon"), anom),
        },
        coords={"time": [np.datetime64("1999-03-04T12:00")], "zlev": [0.0], "lat": lat, "lon": lon},
    )
    ds.to_netcdf(path)
    return path.read_bytes()


def client_serving(body: bytes, state: str) -> httpx.Client:
    want = "_preliminary.nc" if state == "preliminary" else ".nc"

    def handler(request: httpx.Request) -> httpx.Response:
        name = request.url.path.rsplit("/", 1)[-1]
        is_prelim = name.endswith("_preliminary.nc")
        if is_prelim == (want == "_preliminary.nc"):
            return httpx.Response(200, content=body)
        return httpx.Response(404)

    return httpx.Client(transport=httpx.MockTransport(handler))


def test_platform_discovers_the_extension_and_its_seams() -> None:
    from podcast_scraper.db import migrate
    from podcast_scraper.extensions import cli_command, job_runner, load_extensions

    names = [e.name for e in load_extensions()]
    assert "ocean" in names
    assert job_runner("oisst.daily") is not None
    assert cli_command("oisst-fetch") is not None
    ocean = next(e for e in load_extensions() if e.name == "ocean")
    migrate.validate_module(ocean.database)


def test_aggregate_skips_land_and_averages_ocean(tmp_path: Path) -> None:
    f = tmp_path / "x.nc"
    synthetic_nc(f, 10.0)
    cells = {c["cell_id"]: c for c in oisst.aggregate_cells(f)}
    assert "-90+000" not in cells  # all land
    half = cells["-85+000"]
    assert half["n_valid"] == 200 and half["coverage"] == 0.5
    assert half["sst_mean"] == pytest.approx(10.0) and half["anom_mean"] == pytest.approx(1.5)
    assert cells["+10-030"]["n_valid"] == 400
    assert "+10+175" in cells and "+10-180" in cells  # lon 175..180 and 180..185 -> -180


def test_fetch_stores_evidence_and_final_supersedes_preliminary(
    tmp_path: Path, database: None
) -> None:
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy import select

    from bathys_ocean.tables import ocean_evidence as ev, ocean_observation as ob

    def stored_cell():
        stmt = (
            select(ob.c.sst_mean, ev)
            .join(ev, ev.c.id == ob.c.evidence_id)
            .where(ob.c.obs_date == DAY, ob.c.cell_id == "+10-030")
        )
        with rw_engine().connect() as c:
            (row,) = c.execute(stmt).all()
        return row

    nc = tmp_path / "s.nc"
    body = synthetic_nc(nc, 10.0)
    r1 = oisst.fetch_and_store(DAY, tmp_path, client_serving(body, "preliminary"))
    assert r1["product_state"] == "preliminary"
    row = stored_cell()
    assert row.dataset_id == "noaa-oisst-v2.1-avhrr" and row.dataset_version == "v02r01"
    assert row.product_state == "preliminary"
    assert row.file_name == "oisst-avhrr-v02r01.19990304_preliminary.nc"
    assert row.sha256 == r1["sha256"] and row.retrieved_at
    assert row.sst_mean == pytest.approx(10.0)

    body2 = synthetic_nc(nc, 11.0)
    r2 = oisst.fetch_and_store(DAY, tmp_path, client_serving(body2, "final"))
    assert r2["product_state"] == "final"
    row = stored_cell()
    assert row.sst_mean == pytest.approx(11.0)
    assert row.product_state == "final"
    assert row.sha256 == r2["sha256"] != r1["sha256"]

    raw = sorted(p.name for p in (tmp_path / "raw" / "oisst" / "199903").iterdir())
    assert raw == [
        "oisst-avhrr-v02r01.19990304.nc",
        "oisst-avhrr-v02r01.19990304_preliminary.nc",
    ]


def test_aggregate_averages_the_error_over_the_points_of_the_temperature(tmp_path: Path) -> None:
    sst = np.full(FULL_GRID, np.nan)
    err = np.full(FULL_GRID, np.nan)
    sst[360:380, 0:10] = 10.0  # the west half of one cell is sea
    err[360:380, 0:5] = 0.2
    err[360:380, 5:10] = 0.6
    err[360:380, 10:20] = 9.0  # on land: no point of the temperature, so none of the error
    sst[360:380, 20:40] = 10.0  # a cell with no error estimate at all
    f = source_file(tmp_path / "e.nc", DAY, sst, err=err)

    cells = {c["cell_id"]: c for c in oisst.aggregate_cells(f)}

    assert cells["+00+000"]["err_mean"] == pytest.approx(0.4)
    assert cells["+00+005"]["err_mean"] is None


def test_aggregate_gives_no_error_for_a_file_without_one(tmp_path: Path) -> None:
    f = tmp_path / "x.nc"
    synthetic_nc(f, 10.0)

    assert {c["err_mean"] for c in oisst.aggregate_cells(f)} == {None}


def test_a_download_never_writes_over_a_file_and_leaves_no_part_file(tmp_path: Path) -> None:
    folder = tmp_path / "raw" / "oisst" / "199903"
    folder.mkdir(parents=True)
    held = folder / "oisst-avhrr-v02r01.19990304.nc"
    held.write_bytes(b"another writer's file")

    raw = oisst.download(DAY, tmp_path, client_serving(b"the provider's bytes", "final"))

    assert held.read_bytes() == b"another writer's file"
    assert raw.path != held and raw.path.read_bytes() == b"the provider's bytes"
    assert sorted(p.name for p in folder.iterdir()) == sorted([held.name, raw.path.name])
    assert raw.path.stat().st_mode & 0o777 == 0o644
