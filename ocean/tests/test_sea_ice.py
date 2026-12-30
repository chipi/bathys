"""The sea ice product on made-up maps and tables: its sums, its checks, its revision, and that
nothing of it is served before the dataset's terms are cleared."""

from __future__ import annotations

import functools
import io
import json
import struct
import zipfile
from datetime import date, timedelta

import numpy as np
import pytest

from bathys_ocean import interactive_build as built, sea_ice, sea_ice_data as data

DAY = date(2026, 3, 10)
NOW, USUAL = 1400.0, 1500.0


def tiff(cells: np.ndarray) -> bytes:
    rows, columns = cells.shape
    tags = [(256, 3, 1, columns), (257, 3, 1, rows), (258, 3, 1, 16), (259, 3, 1, 1)]
    start = 8 + 2 + 12 * 6 + 4
    tags += [(273, 4, 1, start), (279, 4, 1, rows * columns * 2)]
    out = b"II*\0" + struct.pack("<IH", 8, len(tags))
    out += b"".join(struct.pack("<HHII", *tag) for tag in tags) + struct.pack("<I", 0)
    return out + cells.astype("<u2").tobytes()


def disc(hemisphere: str, radius: float) -> np.ndarray:
    """Full ice within ``radius`` km of the pole."""
    grid = data.GRIDS[hemisphere]
    x = grid.x0 + (np.arange(grid.columns) + 0.5) * grid.cell
    y = grid.y0 - (np.arange(grid.rows) + 0.5) * grid.cell
    return np.where(np.hypot(*np.meshgrid(x, y)) <= radius, 1000, 0)


@functools.cache
def extent(hemisphere: str, radius: float) -> float:
    return data.extent_of(disc(hemisphere, radius), data.cell_areas(data.GRIDS[hemisphere]))


def column(number: int) -> str:
    letters = ""
    while number:
        number, rest = divmod(number - 1, 26)
        letters = chr(65 + rest) + letters
    return letters


@functools.cache
def workbook(sheets: tuple[str, ...], last: date) -> bytes:
    years = list(range(1979, last.year + 1))
    days = [date(2024, 1, 1) + timedelta(days=k) for k in range(366)]

    def sheet() -> str:
        rows = [
            "".join(f'<c r="{column(3 + i)}1"><v>{year}</v></c>' for i, year in enumerate(years))
        ]
        for number, day in enumerate(days, 2):
            cells = ""
            for i, year in enumerate(years):
                if year == last.year and (day.month, day.day) > (last.month, last.day):
                    continue
                value = 400000 if year == last.year else 500000
                cells += f'<c r="{column(3 + i)}{number}"><v>{value}</v></c>'
            rows.append(cells)
        body = "".join(f"<row>{row}</row>" for row in rows)
        space = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
        return f'<worksheet xmlns="{space}"><sheetData>{body}</sheetData></worksheet>'

    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as book:
        names = "".join(f'<sheet name="{name}-Extent-km^2"/>' for name in sheets)
        space = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
        book.writestr(
            "xl/workbook.xml", f'<workbook xmlns="{space}"><sheets>{names}</sheets></workbook>'
        )
        for number in range(1, len(sheets) + 1):
            book.writestr(f"xl/worksheets/sheet{number}.xml", sheet())
    return out.getvalue()


@functools.cache
def daily(hemisphere: str, last: date) -> str:
    rows = ["Year, Month, Day, Extent, Missing", "YYYY, MM, DD, 10^6 sq km, 10^6 sq km"]
    day = date(1979, 1, 1)
    while day <= last:
        value = extent(hemisphere, NOW if day.year == last.year else USUAL)
        rows.append(f"{day.year}, {day.month}, {day.day}, {value:.3f}, 0.000")
        day += timedelta(days=1)
    return "\n".join(rows)


def climatology(hemisphere: str) -> str:
    v = extent(hemisphere, USUAL)
    rows = ["std Years = 1981-2010", "DOY, Average, Std, 10th, 25th, 50th, 75th, 90th"]
    rows += [f"{d:03d}, {v}, 0.1, {v - 0.2}, {v - 0.1}, {v}, {v + 0.1}, {v + 0.2}" for d in DOYS]
    return "\n".join(rows)


DOYS = range(1, 367)


class Provider:
    """The provider as a mapping of addresses, with every request it was asked."""

    def __init__(self, last: date = DAY, radius: float = NOW):
        self.asked: list[str] = []
        self.files: dict[str, bytes] = {}
        self.radius = radius
        for h in data.GRIDS:
            urls = sea_ice.table_urls(h)
            self.files[urls["daily"]] = daily(h, last).encode()
            self.files[urls["climatology"]] = climatology(h).encode()
            sheets = tuple(sheet for side, sheet in data.SEAS.values() if side == h)
            self.files[urls["regions"]] = workbook(sheets, last)
            self.files[sea_ice.map_url(h, last)] = tiff(disc(h, radius))
        self.usual = {h: tiff(disc(h, USUAL)) for h in data.GRIDS}

    def __call__(self, url: str) -> bytes | None:
        self.asked.append(url)
        if url in self.files:
            return self.files[url]
        name = url.rsplit("/", 1)[1]
        year = int(name[2:6])
        if name.endswith(".tif") and data.BASE_FIRST <= year <= data.BASE_LAST:
            # Before mid 1987 the satellite gave one day in two.
            if year < 1988 and int(name[8:10]) % 2 == 0:
                return None
            return self.usual[name[0]]
        return None


def test_the_cells_have_the_areas_the_user_guide_states():
    for grid in data.GRIDS.values():
        areas = data.cell_areas(grid) * 1e6
        assert 660 < areas.max() < 665
    assert 380 < data.cell_areas(data.GRIDS["N"]).min() * 1e6 < 385
    assert 440 < data.cell_areas(data.GRIDS["S"]).min() * 1e6 < 446


def test_a_map_counts_ice_from_fifteen_per_cent_and_the_hole_at_the_pole():
    grid = data.GRIDS["N"]
    cells = np.zeros((grid.rows, grid.columns), int)
    cells[0, :5] = [149, 150, 1000, data.POLE_HOLE, data.LAND]
    read = data.read_map(tiff(cells), grid)
    assert data.icy(read)[0, :5].tolist() == [False, True, True, True, False]
    with pytest.raises(ValueError, match="not the S grid"):
        data.read_map(tiff(cells), data.GRIDS["S"])


def test_a_day_before_the_satellite_went_daily_is_the_mean_of_its_neighbours():
    held = {date(1980, 3, 9): 1.0, date(1980, 3, 11): 3.0, date(1981, 3, 10): 5.0}
    assert data.same_day(held, 1980, 3, 10) == 2.0
    assert data.same_day(held, 1981, 3, 10) == 5.0
    assert data.same_day(held, 1981, 3, 12) is None


def test_the_rank_says_where_the_day_stands_and_whether_it_is_tied():
    held = {date(y, 3, 10): v for y, v in ((2023, 4.0), (2024, 3.0), (2025, 5.0), (2026, 3.001))}
    rank = data.rank_of(held, DAY)
    assert (rank["of"], rank["from-least"], rank["from-most"], rank["tied"]) == (4, 1, 3, True)
    assert rank["least"][0][0] == 2024


def test_a_summer_counts_only_once_it_is_over():
    held = {date(2025, 2, 1): 2.0, date(2026, 2, 1): 1.0}
    assert data.minima(held, "S", DAY) == [[2025, 2.0]]
    assert data.minima(held, "S", date(2026, 6, 1)) == [[2025, 2.0], [2026, 1.0]]
    assert data.minima(held, "N", DAY) == []


def test_a_run_publishes_once_and_counts_the_usual_once(tmp_path):
    provider = Provider()
    out = built.bundles_dir(tmp_path)
    bundle, held = sea_ice.build(tmp_path, out, provider)
    said = json.loads((bundle.folder / "data.json").read_bytes())
    north = said["poles"]["N"]
    assert said["shown"] == "2026-03-10"
    assert north["extent"] == pytest.approx(extent("N", NOW), abs=1e-3)
    assert north["usual-from-maps"] == pytest.approx(extent("N", USUAL), abs=1e-3)
    assert north["rank"]["from-least"] == 1 and north["rank"]["of"] == 48
    assert north["history"]["under-since"] is None
    assert (bundle.folder / "frames-2026.bin.gz").is_file()
    assert (tmp_path / "nsidc" / "usual" / "0310.npz").is_file()
    assert not (tmp_path / "nsidc" / "usual" / "0310.fetching").exists()
    assert not (out / "sea-ice" / "current.json").exists()
    kept = sorted(p.name for p in (tmp_path / "raw" / "nsidc").iterdir())

    built.point(out, bundle, 1)
    again = Provider()
    second, _ = sea_ice.build(tmp_path, out, again)
    assert second.rev == bundle.rev
    # The tables and the two maps of the day, and no map of the usual.
    assert len(again.asked) == 8
    assert sorted(p.name for p in (tmp_path / "raw" / "nsidc").iterdir()) == kept


def test_a_run_stopped_in_the_usual_takes_up_the_maps_it_holds(tmp_path):
    class Stops(Provider):
        def __call__(self, url):
            if "_1990" in url:
                raise OSError("stopped")
            return super().__call__(url)

    out = built.bundles_dir(tmp_path)
    with pytest.raises(OSError):
        sea_ice.build(tmp_path, out, Stops())
    again = Provider()
    sea_ice.build(tmp_path, out, again)
    # A map already staged is not asked for again.
    assert sea_ice.map_url("N", date(1981, 3, 11)) not in again.asked
    assert any("_1990" in url for url in again.asked)


def test_a_map_that_disagrees_with_the_table_publishes_nothing(tmp_path):
    provider = Provider()
    provider.files[sea_ice.map_url("N", DAY)] = tiff(disc("N", NOW - 100))
    with pytest.raises(sea_ice.CheckFailed, match="the table"):
        sea_ice.build(tmp_path, built.bundles_dir(tmp_path), provider)
    assert not (built.bundles_dir(tmp_path) / "sea-ice").exists()


def test_the_newest_day_does_not_go_back(tmp_path):
    out = built.bundles_dir(tmp_path)
    bundle, _ = sea_ice.build(tmp_path, out, Provider())
    built.point(out, bundle, 1)
    with pytest.raises(sea_ice.CheckFailed, match="go back"):
        sea_ice.build(tmp_path, out, Provider(last=DAY - timedelta(days=2)))


def test_the_routes_serve_it_only_once_its_terms_are_cleared(http, tmp_path, monkeypatch):
    from podcast_scraper.db.engines import rw_engine

    from bathys_ocean.tables import ocean_dataset

    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path))
    assert sea_ice.publish(tmp_path, Provider()) == 1
    assert sea_ice.publish(tmp_path, Provider()) == 0
    assert http.get("/api/app/ocean/interactive/sea-ice").status_code == 404
    with rw_engine().begin() as conn:
        conn.execute(
            ocean_dataset.update()
            .where(ocean_dataset.c.dataset_id == sea_ice.DATASET_ID)
            .values(show="yes")
        )
    answer = http.get("/api/app/ocean/interactive/sea-ice").json()
    assert answer["evidence"][0]["credit_text"] == sea_ice.CREDIT
    frames = http.get(
        f"/api/app/ocean/interactive/sea-ice/frames/2026?rev={answer['rev']}",
    )
    cells = sum(g.columns * g.rows for g in data.GRIDS.values())
    assert frames.status_code == 200 and len(frames.content) == 4 * cells


def test_the_first_day_of_a_year_is_a_year_of_one_day(tmp_path):
    first = date(2026, 1, 1)
    bundle, _ = sea_ice.build(tmp_path, built.bundles_dir(tmp_path), Provider(last=first))
    north = json.loads((bundle.folder / "data.json").read_bytes())["poles"]["N"]
    assert north["years"]["end"][0] == 1
    # The seas run over the twelve months to the day, not over a year of one day.
    assert north["seas"]["barents"]["first"] == "2025-01-02"
    assert [year for year, _ in north["minima"]][-1] == 2025


def test_the_usual_is_of_the_same_calendar_day_as_the_value_beside_it():
    # The provider's file counts days of the year, on which a leap year is a day behind.
    daily = {date(y, 12, 29): 7.0 for y in range(1981, 2011)}
    daily |= {date(y, 12, 28): 9.0 for y in range(1981, 2011)}
    assert data.usual_on(daily, date(2026, 12, 29)) == 7.0
    assert data.usual_on({date(1984, 2, 28): 1.0, date(1984, 3, 1): 3.0}, date(2028, 2, 29)) == 2.0


def test_a_new_database_is_given_the_evidence_of_the_bundle_that_stands(
    http, tmp_path, monkeypatch
):
    from podcast_scraper.db.engines import rw_engine

    from bathys_ocean.tables import ocean_dataset, ocean_evidence

    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path))
    sea_ice.publish(tmp_path, Provider())
    with rw_engine().begin() as conn:
        conn.execute(ocean_evidence.delete())
        conn.execute(ocean_dataset.delete())
    assert sea_ice.publish(tmp_path, Provider()) == 0
    with rw_engine().begin() as conn:
        conn.execute(
            ocean_dataset.update()
            .where(ocean_dataset.c.dataset_id == sea_ice.DATASET_ID)
            .values(show="yes")
        )
    assert http.get("/api/app/ocean/interactive/sea-ice").status_code == 200


def test_the_season_band_is_of_the_same_dates_as_the_figure():
    daily = {date(y, 12, 29): 7.0 for y in range(1981, 2011)}
    daily |= {date(y, 12, 28): 9.0 for y in range(1981, 2011)}
    line = data.usual_line({**{date(y, 1, 1): 1.0 for y in range(1981, 2011)}, **daily})
    at = {row[0]: row[1:] for row in line}
    assert at[data.leap_doy(date(2026, 12, 29))] == [7.0, 7.0, 7.0]


def test_a_date_whose_maps_cannot_be_fetched_leaves_the_day_before_standing(tmp_path):
    class NoBaseline(Provider):
        def __call__(self, url):
            if url.endswith(".tif") and any(f"_{year}" in url for year in range(1981, 2011)):
                return None
            return super().__call__(url)

    out = built.bundles_dir(tmp_path)
    before, _ = sea_ice.build(tmp_path, out, Provider())
    built.point(out, before, 1)
    with pytest.raises(sea_ice.CheckFailed, match="only 0 maps of 0311"):
        sea_ice.build(tmp_path, out, NoBaseline(last=DAY + timedelta(days=1)))
    assert sea_ice.published_day(out) == DAY


@pytest.mark.parametrize(
    "day", [date(2026, 1, 1), date(2026, 1, 2), date(2026, 1, 31), date(2026, 3, 1)]
)
def test_a_sea_is_drawn_over_the_twelve_months_to_the_day(day):
    table = {
        year: [float(year - 1978)] * 366 if year < 2026 else [None] * 366
        for year in range(1979, 2027)
    }
    for row in range(data.leap_doy(day)):
        table[2026][row] = 9.0
    sea = data.sea_year(table, day)
    assert date.fromisoformat(sea["first"]) == day - timedelta(days=364)
    assert sea["days"][0] == 0 and sea["days"][-1] == 364
    assert len(sea["days"]) > 180
    # The newest year's values stand at the end, those of the year before ahead of them.
    assert sea["now"][-1] == 9.0 and sea["now"][0] == 47.0


def test_a_29_february_is_ranked_with_28_february_of_the_years_without_one():
    held = {date(2027, 2, 28): 1.0, date(2028, 2, 29): 2.0}
    assert data.rank_of(held, date(2028, 2, 29))["from-least"] == 2
    assert data.same_day(held, 2027, 2, 29) == 1.0


def test_ice_where_there_is_usually_none_is_counted_apart():
    grid = data.GRIDS["N"]
    areas = data.cell_areas(grid)
    today, usual = disc("N", 1500), disc("N", 1400) / 1000
    beyond = data.beyond_usual(usual, today, areas)
    assert beyond == pytest.approx(extent("N", 1500) - extent("N", 1400))
    assert data.beyond_usual(disc("N", 1600) / 1000, today, areas) == 0
