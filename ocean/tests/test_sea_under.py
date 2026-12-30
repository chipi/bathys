"""The cut along the Equator, on a made-up record of a few cells."""

import json
from dataclasses import fields
from datetime import date

import numpy as np
import pytest

from bathys_ocean import interactive_build as built, products, sea_month, sea_under

PRESSURE = np.array([10.0, 100.0, 200.0, 400.0, 1000.0], "f4")
LAT = np.array([-2.5, -1.5, 1.5, 2.5], "f4")
#: As ``sea_month`` holds them: eastwards from 180 W.
LON = np.array([-170.5, -100.5, -70.5, 125.5, 135.5, 175.5], "f4")
#: The usual at each level, the same everywhere: 20 C lies half way between 100 and 200 dbar.
USUAL = np.array([28.0, 24.0, 16.0, 10.0, 5.0], "f4")


def month(year=2026, number=11, added=0.0, warm=None) -> sea_month.Month:
    usual = USUAL[:, None, None] * np.ones((5, 4, 6), "f4")
    temperature = usual + added
    if warm is not None:
        temperature[1, 1:3, 1] += warm
    held = dict(
        year=year,
        month=number,
        pressure=PRESSURE,
        lat=LAT,
        lon=LON,
        temperature=temperature,
        usual=usual,
        inputs=[{"file": f"{year}{number:02d}", "sha256": f"{added}"}],
        trimmed=0,
    )
    # The reading may say more of a month than the cut takes.
    return sea_month.Month(**{f.name: held[f.name] for f in fields(sea_month.Month)})


def test_twelve_months_end_with_the_newest_across_a_new_year():
    months = sea_under.months_to(2027, 1)

    assert months[0] == (2026, 2) and months[-1] == (2027, 1) and len(months) == 12


def test_a_month_says_its_coolest_water_and_the_middle_of_the_ocean():
    cold = month()
    # 4 C under usual from the surface to 100 m, in the middle of the ocean.
    cold.temperature[:2, 1:3, 0] -= 4.0

    said, _, _ = sea_under.cut_month(cold)

    assert said["cool"] == [189.5, 10.0, -4.0]
    assert said["peak"][2] == 0.0
    assert said["middle"] < -0.5


def test_the_box_runs_eastwards_from_130_e_and_keeps_two_degrees_either_side():
    levels, rows, columns = sea_under.box(PRESSURE, LAT, LON)

    assert PRESSURE[levels].tolist() == [10, 100, 200, 400]
    assert LAT[rows].tolist() == [-1.5, 1.5]
    assert (LON % 360)[columns].tolist() == [135.5, 175.5, 189.5, 259.5]


def test_a_month_names_its_warmest_water_and_the_depth_of_its_edge():
    said, frame, grid = sea_under.cut_month(month(warm=3.0))

    assert said["month"] == "2026-11"
    assert said["peak"] == [259.5, 100.0, 3.0]
    assert said["usual"][0] == [135.5, 150.0]
    assert frame.shape == (len(grid["depth"]), len(grid["lon"]))
    assert frame[1, 3] == sea_under.ZERO + 3 * sea_under.PER_DEGREE
    assert frame[0, 0] == sea_under.ZERO


def test_a_cell_with_no_value_is_zero_and_an_extreme_is_held_in_a_byte():
    assert sea_under.cells(np.array([np.nan, -40.0, 0.0, 40.0])).tolist() == [0, 1, 128, 255]


def test_a_month_with_a_bare_surface_is_not_published():
    bare = month()
    bare.temperature[:, :, :3] = np.nan

    with pytest.raises(products.CheckFailed, match="surface"):
        sea_under.cut_month(bare)


@pytest.fixture
def maps(monkeypatch):
    """``sea_month`` answering from made-up months; ``asked["newest"]`` is the newest mapped."""
    held = {"newest": (2026, 11), "added": 0.0}
    monkeypatch.setattr(sea_month, "read_usual", lambda root, download: None)
    monkeypatch.setattr(sea_month, "newest_month", lambda today, root, download: held["newest"])
    monkeypatch.setattr(
        sea_month,
        "read_month",
        lambda root, year, number, usual, download: month(year, number, held["added"]),
    )
    return held


def test_the_bundle_holds_a_frame_for_each_month_under_the_newest_year(tmp_path, maps):
    out = built.bundles_dir(tmp_path)
    bundle = sea_under.build(tmp_path, out, date(2026, 12, 30), None)
    data = json.loads((bundle.folder / "data.json").read_bytes())

    assert [one["month"] for one in data["months"]][::11] == ["2025-12", "2026-11"]
    assert (bundle.folder / "frames-2026.bin.gz").is_file()
    assert not (out / "sea-under" / "current.json").exists()
    assert sea_under.build(tmp_path, out, date(2026, 12, 31), None).rev == bundle.rev
    maps["added"] = 0.5
    assert sea_under.build(tmp_path, out, date(2026, 12, 31), None).rev != bundle.rev


def test_the_newest_month_does_not_go_back(tmp_path, maps):
    out = built.bundles_dir(tmp_path)
    built.point(out, sea_under.build(tmp_path, out, date(2026, 12, 30), None), 1)
    maps["newest"] = (2026, 10)

    with pytest.raises(products.CheckFailed, match="go back"):
        sea_under.build(tmp_path, out, date(2026, 12, 30), None)


def test_the_routes_serve_it_only_once_its_terms_are_cleared(http, tmp_path, monkeypatch, maps):
    from podcast_scraper.db.engines import rw_engine

    from bathys_ocean.tables import ocean_dataset

    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path))
    assert sea_under.publish(tmp_path, date(2026, 12, 30), None) == 1
    assert sea_under.publish(tmp_path, date(2026, 12, 30), None) == 0
    assert http.get("/api/app/ocean/interactive/sea-under").status_code == 404
    with rw_engine().begin() as conn:
        conn.execute(
            ocean_dataset.update()
            .where(ocean_dataset.c.dataset_id == sea_under.DATASET.dataset_id)
            .values(show="yes")
        )
    answer = http.get("/api/app/ocean/interactive/sea-under").json()
    assert answer["evidence"][0]["credit_text"] == sea_under.DATASET.credit_text
    frames = http.get(f"/api/app/ocean/interactive/sea-under/frames/2026?rev={answer['rev']}")
    grid = answer["data"]["grid"]
    assert frames.status_code == 200
    assert len(frames.content) == 12 * len(grid["depth"]) * len(grid["lon"])


def test_a_new_database_is_given_the_evidence_of_the_bundle_that_stands(
    http, tmp_path, monkeypatch, maps
):
    from podcast_scraper.db.engines import rw_engine

    from bathys_ocean.tables import ocean_dataset, ocean_evidence

    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path))
    sea_under.publish(tmp_path, date(2026, 12, 30), None)
    with rw_engine().begin() as conn:
        conn.execute(ocean_evidence.delete())
        conn.execute(ocean_dataset.delete())
    assert sea_under.publish(tmp_path, date(2026, 12, 30), None) == 0
    with rw_engine().begin() as conn:
        conn.execute(
            ocean_dataset.update()
            .where(ocean_dataset.c.dataset_id == sea_under.DATASET.dataset_id)
            .values(show="yes")
        )
    assert http.get("/api/app/ocean/interactive/sea-under").status_code == 200


def test_the_pulse_bundle_says_the_cut_is_there_only_while_it_is_served(
    http, tmp_path, monkeypatch, maps
):
    from podcast_scraper.db.engines import rw_engine
    from synthetic import daily_evidence
    from test_interactive_build import held

    from bathys_ocean.tables import ocean_dataset

    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path))
    out = built.bundles_dir(tmp_path)
    folder = out / "pulse" / ("0" * 16)
    folder.mkdir(parents=True)
    (folder / "data.json").write_bytes(b"{}")
    pulse = built.Bundle("pulse", "0" * 16, folder, b"made up", held([date(2023, 1, 1)]))
    with rw_engine().begin() as conn:
        daily_evidence(conn, date(2023, 1, 1))
        conn.execute(ocean_dataset.update().values(show="yes"))
        built.point(out, pulse, built.record(conn, pulse))

    def said() -> dict:
        return http.get("/api/app/ocean/interactive/pulse").json()["data"]

    def show(value: str) -> None:
        # The module shares one database, so the row is put in the state the test speaks of.
        with rw_engine().begin() as conn:
            row = ocean_dataset.c.dataset_id == sea_under.DATASET.dataset_id
            conn.execute(ocean_dataset.update().where(row).values(show=value))

    assert said() == {}
    sea_under.publish(tmp_path, date(2026, 12, 30), None)
    show("to_verify")
    assert said() == {}
    show("yes")
    assert said() == {"sea-under": True}
