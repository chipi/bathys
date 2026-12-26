"""Tables H, I and J of ``heatwave-measure``: events built from the stronger cells only, the places
of the content beside the whole ocean, and our share beside published figures.

All three read one category cube: each day's sea cells, 0 outside a heatwave and 1 to 4 inside.
"""

from __future__ import annotations

from datetime import date, timedelta
from pathlib import Path

import numpy as np

from . import cells, heatwave_method as hm, patches

#: ``(name, least category, opened before labelling)``.
LEVELS = (
    ("I and up", 1, False),
    ("II and up", 2, False),
    ("III and up", 3, False),
    ("II and up, opening", 2, True),
)
BAND_LAT = 60
BAND, ALL = "60S-60N", "all ocean"
#: The categories table I and table J count from.
SHARE_LEVELS = (1, 2)


def categories(
    flags: np.ndarray, sst: np.ndarray, mean: np.ndarray, p90: np.ndarray, before: np.ndarray
) -> np.ndarray:
    """The category of each flagged cell, 0 elsewhere. A gap day inside a spell has none of its
    own: it keeps ``before``, the day before's."""
    own = hm.category(sst, mean, p90)
    return np.where(flags, np.where(own == 0, before, own), 0).astype(np.uint8)


def categories_path(out: Path, start: date) -> Path:
    return out / f"cats-{start:%Y%m%d}.npy"


def make_categories(source, flags_path: Path, path: Path, start: date, through: date, say) -> None:
    if path.is_file():
        return
    flag = np.load(flags_path, mmap_mode="r")
    days = cells.day_list(start, through)
    inp = source.inputs(days)
    thr = source.thresholds()
    sea = np.flatnonzero(inp.sea)
    temp = path.with_name(f".{path.name}.tmp")
    cube = np.lib.format.open_memmap(temp, mode="w+", dtype=np.uint8, shape=flag.shape)
    before = np.zeros(sea.size, dtype=np.uint8)
    for i, day in enumerate(days):
        at = np.flatnonzero(flag[i])
        sst = inp.sst(day).ravel()[sea[at]]
        mean, p90 = (v.ravel()[sea[at]] for v in thr.day(day))
        now = np.zeros(sea.size, dtype=np.uint8)
        now[at] = categories(np.True_, sst, mean, p90, before[at])
        cube[i] = before = now
        if (i + 1) % 200 == 0 or i + 1 == len(days):
            say(f"categories: day {i + 1}/{len(days)}")
    cube.flush()
    del cube
    temp.replace(path)


def series_run(source, cube_path: Path, options, places: dict) -> dict:
    """What tables H, I and J read besides the events: each day's share, each place's category on
    every day, and which cells were in a heatwave in each month."""
    cube = np.load(cube_path, mmap_mode="r")
    days = cells.day_list(options.first, options.through)
    grid = source.inputs(days[:1]).sea
    shape = grid.shape
    sea = np.flatnonzero(grid)
    area = patches.cell_area_km2(shape)[sea // shape[1]]
    lat = -90 + (sea // shape[1] + 0.5) * 180 / shape[0]
    in_band = np.abs(lat) < BAND_LAT
    parts = {BAND: in_band, ALL: np.ones(sea.size, dtype=bool)}

    at, on_land = {}, []
    for key, place in places.items():
        cell = np.ravel_multi_index(patches.cell_of(place["lon"], place["lat"], shape), shape)
        if grid.ravel()[cell]:
            at[key] = int(np.searchsorted(sea, cell))
        else:
            on_land.append(key)

    held = {key: np.zeros(len(days), dtype=np.uint8) for key in at}
    share = {(level, part): [] for level in SHARE_LEVELS for part in parts}
    months: dict[tuple, np.ndarray] = {}
    shown, cell_days = [], 0
    for i, day in enumerate(days):
        row = np.asarray(cube[i])
        for key, cell in at.items():
            held[key][i] = row[cell]
        if day < options.show_from:
            continue
        shown.append(day.toordinal())
        cell_days += int(np.count_nonzero(row))
        for level in SHARE_LEVELS:
            hot = row >= level
            for part, keep in parts.items():
                share[level, part].append(100 * area[hot & keep].sum() / area[keep].sum())
            key = (level, f"{day:%Y-%m}")
            months[key] = hot if key not in months else months[key] | hot
    return {
        "shown": np.array(shown, dtype=np.int32),
        "share": {key: np.array(value) for key, value in share.items()},
        "months": {key: np.packbits(value) for key, value in months.items()},
        "area": area,
        "in_band": in_band,
        "places": held,
        "on_land": on_land,
        "held_days": cell_days,
    }


def _percent(part, whole) -> float:
    return float(100 * part / whole) if whole else 0.0


def _years(shown: np.ndarray) -> dict[str, np.ndarray]:
    """For each year of the shown days, which of them are its own."""
    years = np.array([date.fromordinal(int(d)).year for d in shown])
    return {str(year): years == year for year in np.unique(years).tolist()}


def h_row(row: dict, run: dict, series: dict, options) -> dict:
    """``row`` is table B's of the same run."""
    large = (run["last"] >= options.show_from.toordinal()) & (run["peak"] >= options.second_floor)
    for event in row["ten_largest"]:
        event["sea"] = sea_of(*event["centre"]) if event["centre"] else None
    return row | {
        "share_by_year": {
            year: float(run["band_percent"][own].mean())
            for year, own in _years(series["shown"]).items()
        },
        "areas_per_day": float(np.median(run["areas_by_day"])),
        "held_by_large_percent": _percent(run["cell_days"][large].sum(), series["held_days"]),
    }


def spells_of(series: np.ndarray, shown: int) -> list[tuple[int, int]]:
    """``(first, last)`` index of each run of days in a heatwave that reaches index ``shown``."""
    hot = np.concatenate([[False], series > 0, [False]])
    edges = np.flatnonzero(hot[1:] != hot[:-1])
    return [(a, b - 1) for a, b in edges.reshape(-1, 2).tolist() if b - 1 >= shown]


def table_i(series: dict, options) -> dict:
    shown = series["shown"]
    before = (options.show_from - options.first).days
    held = series["places"]
    stack = np.array([row[before:] for row in held.values()])
    years = _years(shown)
    newest = np.zeros(shown.size, dtype=bool)
    newest[-1] = True

    def row(when: str, own: np.ndarray) -> dict:
        mine = stack[:, own]
        return {
            "when": when,
            "places_percent": _percent((mine >= 1).sum(), mine.size),
            "ocean_percent": float(series["share"][1, BAND][own].mean()),
            "places_strong_percent": _percent((mine >= 2).sum(), mine.size),
            "ocean_strong_percent": float(series["share"][2, BAND][own].mean()),
        }

    by_place = []
    for key, cat in held.items():
        spells = spells_of(cat, before)
        by_place.append(
            {
                "place": key,
                "days_by_year": {
                    year: int((cat[before:][own] > 0).sum()) for year, own in years.items()
                },
                "heatwaves": len(spells),
                "longest_days": max((b - a + 1 for a, b in spells), default=0),
                "highest": int(cat[before:].max()),
                "now": bool(cat[-1] > 0),
            }
        )
    rows = [row(year, own) for year, own in years.items()]
    rows.append(row(date.fromordinal(int(shown[-1])).isoformat(), newest))
    return {"places": len(held), "on_land": series["on_land"], "rows": rows, "by_place": by_place}


def _ours(entry: dict, series: dict, options) -> dict:
    first, last = date.fromisoformat(entry["from"]), date.fromisoformat(entry["to"])
    if first < options.show_from or last > options.through:
        return {BAND: None, ALL: None}
    level = entry["level"]
    if entry["kind"] in ("mean", "peak"):
        own = (series["shown"] >= first.toordinal()) & (series["shown"] <= last.toordinal())
        fold = np.mean if entry["kind"] == "mean" else np.max
        return {part: float(fold(series["share"][level, part][own])) for part in (BAND, ALL)}
    if entry["kind"] != "ever":
        raise ValueError(f"a figure is a mean, a peak or ever, not {entry['kind']}")
    whole_start = first.day == 1
    whole_end = (last + timedelta(days=1)).day == 1 or last == options.through
    if not (whole_start and whole_end):
        raise ValueError(f"'ever' takes whole months, not {first} to {last}")
    months = {f"{d:%Y-%m}" for d in cells.day_list(first, last)}
    hot = np.zeros(series["area"].size, dtype=bool)
    for month in months:
        hot |= np.unpackbits(series["months"][level, month], count=hot.size).astype(bool)
    area, in_band = series["area"], series["in_band"]
    return {
        BAND: _percent(area[hot & in_band].sum(), area[in_band].sum()),
        ALL: _percent(area[hot].sum(), area.sum()),
    }


def table_j(published: list, runs: dict, options) -> dict:
    """``runs`` is each baseline's series, this run's first."""
    return {
        "baselines": list(runs),
        "rows": [
            entry | {"ours": {name: _ours(entry, s, options) for name, s in runs.items()}}
            for entry in published
        ],
    }


#: ``(name, south, north, west, east)``, the first that holds the point wins. Coarse on purpose.
_SEAS = (
    ("Arctic", 66, 90, -180, 180),
    ("Southern Ocean", -90, -50, -180, 180),
    ("Black Sea", 41, 47, 27, 42),
    ("Mediterranean Sea", 30, 46, -5.6, 36),
    ("Baltic Sea", 53, 66, 10, 30),
    ("Red Sea", 12, 30, 32, 44),
    ("Persian Gulf", 23, 31, 47, 57),
    ("Gulf of Mexico", 18, 31, -98, -81),
    ("Caribbean Sea", 9, 22, -88, -60),
    ("Hudson Bay", 51, 66, -95, -77),
    ("Arabian Sea", 5, 30, 44, 78),
    ("Bay of Bengal", 5, 23, 78, 99),
    ("South China Sea", 0, 23, 105, 121),
)


def sea_of(lon: float, lat: float) -> str:
    """A rough name for the water around a point, from boxes."""
    for name, south, north, west, east in _SEAS:
        if south <= lat <= north and west <= lon <= east:
            return name
    if 20 <= lon < 100 and lat < 30 or 100 <= lon < 120 and lat < -10:
        return "Indian Ocean"
    # Roughly where the Americas part the Pacific from the Atlantic.
    americas = -100 if lat >= 18 else -84 if lat >= 9 else -70
    if lon >= 100 or lon < americas:
        if abs(lat) <= 23:
            return "Tropical Pacific"
        if lat < 0:
            return "South Pacific"
        return "Northwest Pacific" if lon >= 100 else "Northeast Pacific"
    if abs(lat) <= 23:
        return "Tropical Atlantic"
    return "North Atlantic" if lat > 0 else "South Atlantic"


def markdown_table(head: list, rows: list) -> str:
    lines = ["| " + " | ".join(head) + " |", "|" + "---|" * len(head)]
    lines += ["| " + " | ".join(str(v) for v in row) + " |" for row in rows]
    return "\n".join(lines) + "\n"


def number(value, digits: int = 1) -> str:
    return "-" if value is None else f"{value:,.{digits}f}"


def _markdown_h(table: dict, args: dict) -> list[str]:
    rows = table["rows"]
    years = list(rows[0]["share_by_year"])
    floor = f"{args['second_floor']:,.0f}"
    head = ["cells used, category", *[f"% of 60S-60N, {y}" for y in years],
            "areas per day, median", "events", f"events of {floor} km2 or more",
            "largest, % of ocean", "largest, km2", "longest, days", "events over 1%",
            "events over 5%", f"% of all heatwave cell-days in events of {floor} km2",
            "merges", "splits"]  # fmt: skip
    body = [
        [r["rule"], *[number(r["share_by_year"][y]) for y in years],
         number(r["areas_per_day"]), f"{r['events']:,}", f"{r['events_at_second_floor']:,}",
         number(r["largest_percent"], 2), number(r["largest_km2"], 0), f"{r['longest_days']:,}",
         f"{r['over_1_percent']:,}", f"{r['over_5_percent']:,}",
         number(r["held_by_large_percent"]), f"{r['merges']:,}", f"{r['splits']:,}"]
        for r in rows
    ]  # fmt: skip
    out = [
        "## Table H. Events from the stronger cells\n",
        "Each row builds a day's areas only from cells of at least that category (8 neighbours, "
        "any shared cell joins two days). A gap day inside a heatwave keeps the category of the "
        "day before. A heatwave cell-day is one cell on one day, of any category; it counts as "
        "held when the cell is inside an event of that size on that day.\n",
        markdown_table(head, body),
    ]
    for r in rows:
        out.append(f"\n### The ten largest events, category {r['rule']}\n")
        out.append(
            "Peak area and place are of the event's largest day. The sea is a coarse name, read "
            "from rough boxes at the centre point alone: a large area reaches beyond it.\n"
        )
        out.append(
            markdown_table(
                ["start", "end", "days", "peak, million km2", "sea of the centre", "centre",
                 "box"],  # fmt: skip
                [
                    [e["start"], e["end"], e["days"], number(e["peak_km2"] / 1e6, 2),
                     e["sea"] or "-",
                     ", ".join(number(v) for v in e["centre"] or []) or "-",
                     ", ".join(number(v) for v in e["box"] or []) or "-"]
                    for e in r["ten_largest"]
                ],
            )
        )  # fmt: skip
    return out


def _markdown_i(table: dict) -> list[str]:
    years = list(table["by_place"][0]["days_by_year"]) if table["by_place"] else []
    left_out = ", ".join(table["on_land"]) or "none"
    return [
        "## Table I. Our places against the whole ocean\n",
        f"{table['places']} places have a sea cell. Left out, on a land cell: {left_out}. A year's "
        "figure is the share of days, over places or over the ocean's area (60S-60N).\n",
        markdown_table(
            ["year or day", "% of places in a heatwave", "% of ocean", "% of places, II and up",
             "% of ocean, II and up"],  # fmt: skip
            [
                [r["when"], number(r["places_percent"]), number(r["ocean_percent"]),
                 number(r["places_strong_percent"]), number(r["ocean_strong_percent"])]
                for r in table["rows"]
            ],
        ),  # fmt: skip
        "\nPer place: days in a heatwave in each year, then the heatwaves alive since the first "
        "shown day.\n",
        markdown_table(
            ["place", *[f"days {y}" for y in years], "heatwaves", "longest, days",
             "highest category", "in one on the newest day"],  # fmt: skip
            [
                [r["place"], *r["days_by_year"].values(), r["heatwaves"], r["longest_days"],
                 r["highest"], "yes" if r["now"] else "no"]
                for r in table["by_place"]
            ],
        ),  # fmt: skip
    ]


_KINDS = {"mean": "mean of daily shares", "peak": "highest day", "ever": "at least once"}


def _markdown_j(table: dict) -> list[str]:
    names = table["baselines"]
    head = ["#", "period", "what is counted", "category", "published",
            *[f"ours, {n}, {part}" for n in names for part in (BAND, ALL)]]  # fmt: skip
    rows, notes = [], []
    for k, r in enumerate(table["rows"], 1):
        period = r["from"] if r["from"] == r["to"] else f"{r['from']} to {r['to']}"
        rows.append(
            [k, period, _KINDS[r["kind"]], "any" if r["level"] == 1 else "II and up", r["value"],
             *[number(r["ours"][n][part]) for n in names for part in (BAND, ALL)]]
        )  # fmt: skip
        notes.append(
            f"{k}. {r['source']}, {r['url']}, read {r['read']}. \"{r['quote']}\" "
            f"Baseline: {r['baseline']}. Dataset: {r['dataset']}."
        )
    return [
        "## Table J. Our share beside published figures\n",
        "Each row is a published figure and our own share, in percent of the area, for the same "
        "date or period.\n",
        markdown_table(head, rows),
        "\n".join(notes) + "\n",
    ]


def markdown(tables: dict, args: dict) -> list[str]:
    out = []
    if "H" in tables:
        out += _markdown_h(tables["H"], args)
    if "I" in tables:
        out += _markdown_i(tables["I"])
    if "J" in tables:
        out += _markdown_j(tables["J"])
    return out
