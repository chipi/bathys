"""The daily maps, offline: a synthetic small-valued OISST file stands in for the download. Step 9
of RFC-017."""

from __future__ import annotations

import io
import logging
import os
from datetime import date, timedelta
from pathlib import Path

import numpy as np
import pytest
import xarray as xr
from fastapi.testclient import TestClient
from PIL import Image
from test_oisst import client_serving

from bathys_ocean import datasets, oisst, tiles

pytestmark = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)

DAY = date(1999, 3, 4)
# North Atlantic cell 10.125 N, 29.875 W: a value of its own, so that a mirrored or shifted map
# shows.
MARK = (400, 1320)


def source(path: Path, offset: float = 0.0) -> Path:
    """Warm in the north and cold in the south, land in the south-west corner of the source."""
    lat = np.arange(-89.875, 90, 0.25, dtype="float32")
    lon = np.arange(0.125, 360, 0.25, dtype="float32")
    sst = np.repeat(np.linspace(2, 28, 720, dtype="float32")[:, None], 1440, axis=1) + offset
    sst = sst[None, None].copy()
    sst[0, 0, :80, :80] = np.nan
    sst[0, 0, MARK[0], MARK[1]] = 29.5
    err = np.where(np.isfinite(sst), 0.25, np.nan).astype("float32")
    dims = ("time", "zlev", "lat", "lon")
    xr.Dataset(
        {"sst": (dims, sst), "anom": (dims, sst - 15), "err": (dims, err)},
        coords={"time": [np.datetime64("1999-03-04T12:00")], "zlev": [0.0], "lat": lat, "lon": lon},
    ).to_netcdf(path)
    return path


def files(folder: Path) -> dict[str, bytes]:
    return {p.relative_to(folder).as_posix(): p.read_bytes() for p in folder.rglob("*.*")}


def test_revision_and_bytes_are_stable_and_change_with_the_source(tmp_path: Path) -> None:
    first = tiles.render_files(source(tmp_path / "a.nc"), tmp_path / "one", DAY)
    again = tiles.render_files(tmp_path / "a.nc", tmp_path / "one", DAY)
    elsewhere = tiles.render_files(tmp_path / "a.nc", tmp_path / "two", DAY)
    assert (again.rev, again.unchanged) == (first.rev, True)
    assert elsewhere.rev == first.rev and files(elsewhere.path) == files(first.path)
    assert first.files == 44  # 2 + 8 + 32 tiles and two grids

    changed = tiles.render_files(source(tmp_path / "b.nc", offset=1.0), tmp_path / "one", DAY)
    assert changed.rev != first.rev and not changed.unchanged
    assert (first.path / "value.i16").read_bytes() != (changed.path / "value.i16").read_bytes()


def test_a_revision_on_disk_is_never_overwritten(tmp_path: Path) -> None:
    done = tiles.render_files(source(tmp_path / "a.nc"), tmp_path / "maps", DAY)
    (done.path / "0" / "0" / "0.png").write_bytes(b"other")
    with pytest.raises(RuntimeError):
        tiles.render_files(tmp_path / "a.nc", tmp_path / "maps", DAY)
    assert (done.path / "0" / "0" / "0.png").read_bytes() == b"other"
    assert sorted(p.name for p in done.path.parent.iterdir()) == [done.rev]


def test_tile_pixels_are_north_up_from_the_antimeridian_with_land_transparent(
    tmp_path: Path,
) -> None:
    done = tiles.render_files(source(tmp_path / "a.nc"), tmp_path / "maps", DAY)
    colours = tiles.palette()

    def pixel(z: int, lon: float, lat: float) -> tuple[int, ...]:
        width, height = 512 * 2**z, 256 * 2**z
        px = int((lon + 180) / 360 * width)
        py = int((90 - lat) / 180 * height)
        tile = Image.open(done.path / str(z) / str(px // 256) / f"{py // 256}.png")
        assert (tile.size, tile.mode) == ((256, 256), "P")
        return tile.convert("RGBA").getpixel((px % 256, py % 256))

    marked = int(tiles.colour_indexes(np.array([2950]))[0])
    assert pixel(2, -29.875, 10.125) == (*colours[marked * 3 : marked * 3 + 3], 255)
    assert pixel(2, -29.875, -10.125) != pixel(2, -29.875, 10.125)
    north, south = pixel(0, -100, 80), pixel(0, -100, -80)
    assert north[0] > north[2] and south[2] > south[0]  # warm red north, cold blue south
    # The source's first columns are east of 0 degrees.
    assert pixel(2, 5, -80)[3] == 0 and pixel(2, -175, -80)[3] == 255


@pytest.fixture
def stored(database: None, tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    from podcast_scraper.db.engines import rw_engine

    from bathys_ocean.tables import ocean_dataset, ocean_evidence, ocean_map_day, ocean_observation

    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path / "data"))

    def wipe() -> None:
        with rw_engine().begin() as c:
            for table in (ocean_map_day, ocean_observation, ocean_evidence, ocean_dataset):
                c.execute(table.delete())

    def store(day: date, offset: float = 0.0, state: str = "final") -> tiles.Rendered:
        body = source(tmp_path / "src.nc", offset).read_bytes()
        oisst.fetch_and_store(day, tmp_path / "data", client_serving(body, state))
        return tiles.render_day(day, tmp_path / "data")

    wipe()
    yield store
    wipe()


def clear(show: str = "yes") -> None:
    args = datasets.parse(["--dataset", oisst.DATASET_ID, "--show", show, "--basis", "test"])
    assert datasets.run_cli(args, logging.getLogger("test")) == 0


def test_nothing_of_a_dataset_not_cleared_is_returned(stored, http: TestClient) -> None:
    rev = stored(DAY).rev
    base = f"/api/app/ocean/maps/sst/{DAY}"
    for path in (base, f"{base}/value?lat=0&lon=0", f"{base}/{rev}/0/0/0.png"):
        assert http.get(path).status_code == 404
    assert http.get("/api/app/ocean/maps/sst").json()["state"] == "unavailable"
    clear()
    assert http.get(base).status_code == 200


def test_frame_tiles_and_the_404s(stored, http: TestClient) -> None:
    done = stored(DAY)
    clear()
    base = f"/api/app/ocean/maps/sst/{DAY}"
    response = http.get(base)
    frame = response.json()
    assert (frame["rev"], frame["max_zoom"], frame["unit"]) == (done.rev, 2, "°C")
    assert frame["product_state"] == "final" and frame["climatology"] is None
    assert frame["evidence"][0]["id"] == frame["evidence_id"]
    assert frame["evidence"][0]["sha256"] and frame["evidence"][0]["credit_text"]
    assert frame["scale"][0] == {"value": 0.0, "colour": "#34146e"}
    assert response.headers["cache-control"] == "public, max-age=86400, s-maxage=604800"
    assert http.get(base, headers={"If-None-Match": response.headers["etag"]}).status_code == 304

    template = frame["tile_url_template"]
    seen = 0
    for z in range(3):
        for x in range(2 ** (z + 1)):
            for y in range(2**z):
                tile = http.get(template.format(z=z, x=x, y=y))
                assert tile.status_code == 200 and tile.headers["content-type"] == "image/png"
                assert tile.content == (done.path / str(z) / str(x) / f"{y}.png").read_bytes()
                assert "immutable" in tile.headers["cache-control"]
                assert Image.open(io.BytesIO(tile.content)).size == (256, 256)
                seen += 1
    assert seen == 42

    for path in (
        f"{base}/{done.rev}/3/0/0.png",
        f"{base}/{done.rev}/0/2/0.png",
        f"{base}/{done.rev}/0/0/1.png",
        f"{base}/{done.rev}/0/-1/0.png",
        f"{base}/{'0' * 16}/0/0/0.png",
        f"/api/app/ocean/maps/anom/{DAY}",
        "/api/app/ocean/maps/sst/1999-03-05",
    ):
        missing = http.get(path)
        assert missing.status_code == 404, path
        assert missing.headers["cache-control"] == "no-store", path


def test_a_new_source_gives_a_new_revision_and_the_old_tiles_stay(stored, http: TestClient) -> None:
    old = stored(DAY, state="preliminary")
    new = stored(DAY, offset=1.0)
    clear()
    frame = http.get(f"/api/app/ocean/maps/sst/{DAY}").json()
    assert frame["rev"] == new.rev != old.rev and frame["product_state"] == "final"
    assert http.get(f"/api/app/ocean/maps/sst/{DAY}/{old.rev}/0/0/0.png").status_code == 200


def test_value_is_the_grids_value_of_the_cell(stored, http: TestClient, tmp_path: Path) -> None:
    done = stored(DAY)
    clear()
    path = f"/api/app/ocean/maps/sst/{DAY}/value"
    got = http.get(path, params={"lat": 10.2, "lon": -29.9}).json()
    assert (got["cell_lat"], got["cell_lon"]) == (10.125, -29.875)
    assert (got["value"], got["err"]) == (29.5, 0.25)
    assert got["evidence"][0]["id"] == got["evidence_id"]
    grid = np.frombuffer((done.path / "value.i16").read_bytes(), "<i2").reshape(720, 1440)
    assert grid[MARK] == 2950
    with xr.open_dataset(tmp_path / "src.nc") as ds:
        read = float(ds["sst"].sel(lat=10.125, lon=330.125).values[0, 0])
    assert got["value"] == pytest.approx(read, abs=0.005)

    land = http.get(path, params={"lat": -80, "lon": 5}).json()
    assert land["value"] is None and land["err"] is None
    for lat, lon, cell in ((90, 180, (89.875, -179.875)), (-90, -180, (-89.875, -179.875))):
        edge = http.get(path, params={"lat": lat, "lon": lon}).json()
        assert (edge["cell_lat"], edge["cell_lon"]) == cell
    assert http.get(path, params={"lat": 91, "lon": 0}).status_code == 422


def test_days_list_with_a_day_removed(stored, http: TestClient) -> None:
    from podcast_scraper.db.engines import rw_engine

    from bathys_ocean.tables import ocean_map_day

    days = [DAY + timedelta(days=n) for n in range(3)]
    for n, day in enumerate(days):
        stored(day, offset=n / 10)
    clear()
    url = "/api/app/ocean/maps/sst"
    whole = {"state": "current", "first_day": str(days[0]), "last_day": str(days[2])}
    assert http.get(url).json() == {**whole, "missing": []}
    with rw_engine().begin() as c:
        c.execute(ocean_map_day.delete().where(ocean_map_day.c.day == days[1]))
    assert http.get(url).json() == {**whole, "missing": [str(days[1])]}
    assert http.get(url, params={"from": str(days[2])}).json()["missing"] == []
    assert http.get(url, params={"to": str(days[1])}).json()["missing"] == [str(days[1])]
    assert http.get(url, params={"to": "0001-01-01"}).json()["missing"] == []
    assert http.get(url, params={"from": "9999-12-31"}).json()["missing"] == []
    assert http.get(url, params={"from": "1999-01-01", "to": "2000-01-02"}).status_code == 422
    assert http.get(url, params={"from": "1999-03-05", "to": "1999-03-04"}).status_code == 422
    assert http.get("/api/app/ocean/maps/anom").json()["state"] == "unavailable"


def test_tiles_render_records_its_run(stored) -> None:
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy import select

    from bathys_ocean.tables import ocean_run

    stored(DAY)
    with rw_engine().begin() as c:
        c.execute(ocean_run.delete())
    log = logging.getLogger("test")
    assert tiles.run_cli(tiles.parse(["--day", str(DAY)]), log) == 0
    assert tiles.run_cli(tiles.parse(["--day", "1999-03-05"]), log) == 1

    with rw_engine().connect() as c:
        rows = c.execute(select(ocean_run).order_by(ocean_run.c.id)).all()
    got = [
        (r.job, r.dataset_id, r.source_period, r.attempt, r.status, r.records_written) for r in rows
    ]
    assert got == [
        ("tiles.render", oisst.DATASET_ID, str(DAY), 1, "succeeded", 1),
        ("tiles.render", oisst.DATASET_ID, "1999-03-05", 1, "failed", 0),
    ]
    assert all(r.finished_at for r in rows)
    assert rows[1].error.startswith("LookupError: no day 1999-03-05")
