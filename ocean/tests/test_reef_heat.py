"""The reef heat product on made-up grids: its sums, its checks, which reefs it reads, its
revision, and that nothing of it is served before the dataset's terms are cleared."""

from __future__ import annotations

import gzip
import json
from datetime import date, timedelta
from pathlib import Path

import netCDF4
import numpy as np
import pytest

from bathys_ocean import interactive_build as built, reef_heat, reef_heat_data as data, watch

TODAY = date(2026, 2, 4)
DAY = date(2026, 2, 3)
# The made-up coast: columns of land, from 90° west to 65° west.
LAND = slice(90, 115)
# A grid of one degree: five cells each side of a point are five degrees.
LATS = np.arange(89.5, -90, -1.0)
LONS = np.arange(-179.5, 180, 1.0)
REEFS = [
    data.Reef("warm", "Warm Reef", "Warm", 150.0, -15.0),
    data.Reef("edge", "Edge Reef", "Edge", 179.8, -16.0),
]


def write(path: Path, name: str, values: np.ndarray, day: date | None = None) -> None:
    with netCDF4.Dataset(path, "w") as ds:
        ds.createDimension("time", 1)
        ds.createDimension("lat", LATS.size)
        ds.createDimension("lon", LONS.size)
        time = ds.createVariable("time", "i4", ("time",))
        time[0] = ((day or date(2000, 1, 1)) - date(1981, 1, 1)).days * 86400
        ds.createVariable("lat", "f4", ("lat",))[:] = LATS
        ds.createVariable("lon", "f4", ("lon",))[:] = LONS
        field = ds.createVariable(name, "i2", ("time", "lat", "lon"), fill_value=-32768)
        field.scale_factor = 0.01 if name == data.DHW else 1
        land = np.zeros((LATS.size, LONS.size), bool)
        land[:, LAND] = True
        field[0] = np.ma.array(values, mask=land)


def flat(value: float) -> np.ndarray:
    return np.full((LATS.size, LONS.size), value)


class Provider:
    """The provider as a rule for each address: the heat of a year, a month or a day."""

    def __init__(self, newest: date = DAY):
        self.newest = newest
        self.asked: list[str] = []
        self.missing: set[str] = set()
        self.now = 5.0

    def __call__(self, url: str, path: Path) -> bool:
        self.asked.append(url)
        name = url.rsplit("/", 1)[1]
        stamp = name.rsplit("_", 1)[1][:-3]
        if name in self.missing:
            return False
        if len(stamp) == 4:
            write(path, data.DHW, flat(9 if stamp == "2024" else 1))
        elif len(stamp) == 6:
            write(path, data.DHW, flat(12 if stamp == "202601" else 2))
        else:
            day = date(int(stamp[:4]), int(stamp[4:6]), int(stamp[6:]))
            if day > self.newest:
                return False
            if "baa" in name:
                write(path, data.ALERT, flat(4), day)
            else:
                write(path, data.DHW, flat(self.now), day)
        return True


def build(tmp_path, provider, today=TODAY, reefs=REEFS):
    return reef_heat.build(tmp_path, built.bundles_dir(tmp_path), provider, reefs, today)


def said(bundle) -> dict:
    return json.loads((bundle.folder / "data.json").read_bytes())


def test_the_reefs_are_the_placed_ones_that_hold_warm_water_corals(tmp_path):
    folder = tmp_path / "place"
    folder.mkdir()
    records = {
        "a": {"kind": "reef", "position": {"lon": 1, "lat": 2}, "short_name": "A"},
        "cold": {"kind": "reef", "position": {"lon": 1, "lat": 2}, "warm_water_corals": False},
        "withheld": {"kind": "reef", "no_position": "withheld to protect it"},
        "wreck": {"kind": "wreck", "position": {"lon": 1, "lat": 2}},
    }
    for name, record in records.items():
        text = json.dumps({"id": name, "name": f"The {name}", **record})
        (folder / f"{name}.json").write_text(text, encoding="utf-8")
    assert data.reefs_of(tmp_path) == [data.Reef("a", "The a", "A", 1.0, 2.0)]


def test_a_reef_takes_the_sea_of_the_first_box_it_lies_in():
    assert data.sea_of(34.3, 27.7) == ("red-sea", "indian")
    assert data.sea_of(113.8, -22.2) == ("indian", "indian")
    assert data.sea_of(119.5, -8.5) == ("coral-triangle", "pacific")
    assert data.sea_of(179.0, -16.3) == ("western-pacific", "pacific")
    assert data.sea_of(-171.7, -2.8) == ("eastern-pacific", "pacific")
    assert data.sea_of(-80.7, 24.8) == ("atlantic", "atlantic")


def test_a_value_is_the_ninetieth_percentile_of_the_sea_round_the_date_line(tmp_path):
    values = flat(0)
    # East of the line: five of the eleven columns about 179.8 degrees east.
    values[:, :5] = 8
    write(tmp_path / "x.nc", data.DHW, values)
    found = data.at_reefs(tmp_path / "x.nc", data.DHW, REEFS)
    assert found == {REEFS[0].key: 0, REEFS[1].key: 8}


def test_the_share_is_of_the_tropical_sea_by_area():
    field = np.where(LATS[:, None] > 0, 4.0, 3.9) * np.ones(LONS.size)
    ok = np.ones(field.shape, bool)
    assert data.share_of(field, ok, LATS) == 50.0


def test_the_bundle_holds_each_reefs_years_and_the_day(tmp_path):
    bundle, _ = build(tmp_path, Provider())
    out = said(bundle)
    warm = out["reefs"][0]
    assert out["shown"] == "2026-02-03" and out["first"] == 1986
    assert len(warm["years"]) == 41 and warm["years"][2024 - 1986] == 9
    # The newest year so far: January's own file, then February's days.
    assert warm["years"][-1] == 12 and warm["peak-month"] == 1
    assert (warm["now"], warm["alert"], warm["sea"]) == (5.0, 4, "western-pacific")
    assert out["share"] == 100.0
    assert (out["map"]["columns"], out["map"]["rows"]) == (360, 72)
    assert (bundle.folder / "frames-2026.bin.gz").is_file()
    assert not (built.bundles_dir(tmp_path) / "reef-heat" / "current.json").exists()
    assert not list((tmp_path / "crw" / "fetching").iterdir())


def test_a_second_run_fetches_nothing_it_has_read(tmp_path):
    first, _ = build(tmp_path, Provider())
    again = Provider()
    second, _ = build(tmp_path, again)
    assert second.rev == first.rev
    # Only the day after the newest is asked for, to see whether it is out.
    assert [url for url in again.asked if "annual" in url or "monthly" in url] == []


def test_a_new_reef_has_the_old_files_read_again(tmp_path):
    build(tmp_path, Provider(), reefs=REEFS[:1])
    again = Provider()
    build(tmp_path, again)
    assert any("annual" in url for url in again.asked)


def test_a_year_without_its_own_file_is_read_from_its_months(tmp_path):
    provider = Provider()
    provider.missing = {"ct5km_dhw-max_v3.1_2025.nc"}
    bundle, _ = build(tmp_path, provider)
    assert said(bundle)["reefs"][0]["years"][2025 - 1986] == 2
    assert any("2025" in url and "monthly" in url for url in provider.asked)


@pytest.mark.parametrize("day", [date(2027, 1, 1), date(2027, 1, 2), date(2027, 1, 31)])
def test_a_year_that_has_just_begun_is_read_from_its_days(tmp_path, day):
    provider = Provider(newest=day)
    # Neither the year just ended nor its December has a file of maxima yet.
    provider.missing = {"ct5km_dhw-max_v3.1_2026.nc", "ct5km_dhw-max_v3.1_202612.nc"}
    bundle, _ = build(tmp_path, provider, today=day + timedelta(days=1))
    out = said(bundle)
    warm = out["reefs"][0]
    assert out["shown"] == day.isoformat()
    assert len(warm["years"]) == 42 and warm["years"][-1] == 5.0 and warm["peak-month"] == 1
    # 2026 is put together from its months and December's days.
    assert warm["years"][2026 - 1986] == 12
    assert any("20261231" in url for url in provider.asked)
    assert not any("202701.nc" in url for url in provider.asked)
    assert (bundle.folder / "frames-2027.bin.gz").is_file()


def test_on_new_years_eve_the_newest_day_is_of_the_old_year(tmp_path):
    bundle, _ = build(tmp_path, Provider(newest=date(2026, 12, 31)), today=date(2027, 1, 1))
    assert said(bundle)["shown"] == "2026-12-31"
    assert len(said(bundle)["reefs"][0]["years"]) == 41


def test_a_reef_with_no_sea_about_it_publishes_nothing(tmp_path):
    ashore = data.Reef("ashore", "Ashore", "Ashore", -77.5, 0.0)
    with pytest.raises(reef_heat.CheckFailed, match="no sea at ashore"):
        build(tmp_path, Provider(), reefs=[ashore])


def test_a_day_that_says_it_is_another_publishes_nothing(tmp_path):
    provider = Provider()

    def fetch(url, path):
        found = provider(url, path)
        if found and "20260203" in url:
            with netCDF4.Dataset(path, "a") as ds:
                ds["time"][0] = 0
        return found

    with pytest.raises(reef_heat.CheckFailed, match="is of 1981-01-01"):
        reef_heat.build(tmp_path, built.bundles_dir(tmp_path), fetch, REEFS, TODAY)


def test_the_newest_day_does_not_go_back(tmp_path):
    out = built.bundles_dir(tmp_path)
    bundle, _ = build(tmp_path, Provider())
    built.point(out, bundle, 1)
    for held in (tmp_path / "raw" / "crw").iterdir():
        held.unlink()
    with pytest.raises(reef_heat.CheckFailed, match="go back"):
        build(tmp_path, Provider(newest=DAY - timedelta(days=2)))


def test_the_routes_serve_it_only_once_its_terms_are_cleared(http, tmp_path, monkeypatch):
    from podcast_scraper.db.engines import rw_engine

    from bathys_ocean.tables import ocean_dataset

    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path))
    assert reef_heat.publish(tmp_path, Provider(), REEFS, TODAY) == 1
    assert reef_heat.publish(tmp_path, Provider(), REEFS, TODAY) == 0
    assert http.get("/api/app/ocean/interactive/reef-heat").status_code == 404
    with rw_engine().begin() as conn:
        conn.execute(
            ocean_dataset.update()
            .where(ocean_dataset.c.dataset_id == reef_heat.DATASET_ID)
            .values(show="yes")
        )
    answer = http.get("/api/app/ocean/interactive/reef-heat").json()
    assert answer["evidence"][0]["credit_text"] == reef_heat.CREDIT
    # A pointer to an id the database does not hold is named again by a run with nothing new.
    pointer = built.bundles_dir(tmp_path) / "reef-heat" / "current.json"
    pointer.write_text(json.dumps({"rev": answer["rev"], "evidence_id": 0}), encoding="utf-8")
    assert http.get("/api/app/ocean/interactive/reef-heat").status_code == 404
    assert reef_heat.publish(tmp_path, Provider(), REEFS, TODAY) == 0
    assert http.get("/api/app/ocean/interactive/reef-heat").status_code == 200
    url = f"/api/app/ocean/interactive/reef-heat/frames/2026?rev={answer['rev']}"
    grid = answer["data"]["map"]
    assert len(http.get(url).content) == grid["columns"] * grid["rows"]


def test_the_answer_for_what_we_watch_stands_beside_the_views_own_files(tmp_path):
    bundle, _ = build(tmp_path, Provider())

    said = json.loads((bundle.folder / "watch.json").read_bytes())
    view = json.loads((bundle.folder / "data.json").read_bytes())

    assert "watch" not in view
    page = watch.Stored.model_validate(said)
    hot = [r for r in view["reefs"] if r["now"] >= data.DYING]
    assert (page.today.value, page.today.of) == (len(hot), len(view["reefs"]))
    assert [f.subject for f in page.today.facts if f.key == "reef-at-eight"] == sorted(
        r["id"] for r in hot
    )
    series = {s.key: s for s in page.history.series}
    assert set(series) == {"at-four", "at-eight", "warm", "edge"}
    assert series["at-eight"].first == date(1986, 1, 1) and series["at-eight"].step == "year"
    assert series["warm"].values == view["reefs"][0]["years"]
    assert [p.code for p in page.map.points] == [data.class_of(r["now"]) for r in view["reefs"]]
    grid = gzip.decompress((bundle.folder / watch.MAP_FILE).read_bytes())
    assert len(grid) == 1440 * 624 and data.LAND in grid and data.class_of(5) in grid
    assert page.drawing.info == page.map
