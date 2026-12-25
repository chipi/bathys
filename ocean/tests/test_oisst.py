"""Offline tests: a synthetic OISST file served through a mock transport, a real Postgres, the
platform's real app. The live NCEI path is exercised by demo.py."""

from __future__ import annotations

import os
from datetime import date
from pathlib import Path

import httpx
import numpy as np
import pytest
import xarray as xr
from fastapi.testclient import TestClient

from bathys_ocean import oisst

pytestmark = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)

DAY = date(1999, 3, 4)  # outside the real archive's window of interest; cleaned up after


def synthetic_nc(path: Path, sst_value: float) -> bytes:
    lat = np.arange(-89.875, 90, 0.25, dtype="float32")
    lon = np.arange(0.125, 360, 0.25, dtype="float32")
    sst = np.full((1, 1, 720, 1440), sst_value, dtype="float32")
    anom = np.full_like(sst, 1.5)
    sst[0, 0, :20, :20] = np.nan  # the cell at lat0=-90, lon0=0 is all land
    anom[0, 0, :20, :20] = np.nan
    sst[0, 0, 20:40, :10] = np.nan  # half of cell lat0=-85, lon0=0 is land
    ds = xr.Dataset(
        {"sst": (("time", "zlev", "lat", "lon"), sst), "anom": (("time", "zlev", "lat", "lon"), anom)},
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


@pytest.fixture
def clean_day():
    from podcast_scraper.db.engines import rw_engine
    from bathys_ocean.tables import ocean_evidence, ocean_observation

    def wipe() -> None:
        with rw_engine().begin() as c:
            c.execute(ocean_observation.delete().where(ocean_observation.c.obs_date == DAY))
            c.execute(ocean_evidence.delete().where(ocean_evidence.c.obs_date == DAY))

    wipe()
    yield
    wipe()


def test_platform_discovers_the_extension_and_its_seams() -> None:
    from podcast_scraper.extensions import cli_command, job_runner, load_extensions
    from podcast_scraper.db import migrate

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


def test_job_then_route_with_evidence_and_final_supersedes_preliminary(
    tmp_path: Path, clean_day: None
) -> None:
    from podcast_scraper.server.app import create_app

    nc = tmp_path / "s.nc"
    app = create_app(tmp_path)
    with TestClient(app) as http:
        body = synthetic_nc(nc, 10.0)
        r1 = oisst.fetch_and_store(DAY, tmp_path, client_serving(body, "preliminary"))
        assert r1["product_state"] == "preliminary"
        out = http.get(f"/api/app/ocean/oisst/{DAY}?cell=%2B10-030").json()
        assert out["count"] == 1
        ev = out["evidence"][0]
        assert ev["dataset_id"] == "noaa-oisst-v2.1-avhrr" and ev["dataset_version"] == "v02r01"
        assert ev["product_state"] == "preliminary"
        assert ev["file_name"] == "oisst-avhrr-v02r01.19990304_preliminary.nc"
        assert ev["sha256"] == r1["sha256"] and ev["retrieved_at"]
        assert out["cells"][0]["sst_mean"] == 10.0

        body2 = synthetic_nc(nc, 11.0)
        r2 = oisst.fetch_and_store(DAY, tmp_path, client_serving(body2, "final"))
        assert r2["product_state"] == "final"
        out2 = http.get(f"/api/app/ocean/oisst/{DAY}?cell=%2B10-030").json()
        assert out2["cells"][0]["sst_mean"] == 11.0
        assert out2["evidence"][0]["product_state"] == "final"
        assert out2["evidence"][0]["sha256"] == r2["sha256"] != r1["sha256"]

        assert http.get("/api/app/ocean/oisst/1999-03-05").status_code == 404
    raw = sorted(p.name for p in (tmp_path / "raw" / "oisst" / "199903").iterdir())
    assert raw == [
        "oisst-avhrr-v02r01.19990304.nc",
        "oisst-avhrr-v02r01.19990304_preliminary.nc",
    ]
