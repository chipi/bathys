"""The slow records of Pulse's Slow changes view (RFC-023) and their job, ``slow-records``: the
heat held in the upper ocean (NOAA NCEI), the global mean sea level from space (University of
Colorado) and the acidity of the surface water at station ALOHA (Hawaii Ocean Time-series).

Each is a bundle of its own, so that each is shown only where its own provider's terms allow."""

from __future__ import annotations

import argparse
import functools
import logging
import re
from dataclasses import dataclass
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Callable, Mapping, Sequence

import httpx
import numpy as np

from . import interactive_build as built, products, values

METHOD_VERSION = "slow-records-v2"

HEAT_BASE = "https://www.ncei.noaa.gov/data/oceans/woa/DATA_ANALYSIS/3M_HEAT_CONTENT/DATA/basin"
HEAT_FILES = {
    "700": "yearly/h22-w0-700m.dat",
    "2000": "yearly/h22-w0-2000m.dat",
    "2000-pentad": "pentad/pent_h22-w0-2000m.dat",
}
#: The upper 700 m quarter by quarter, one file for each quarter of the year.
QUARTERS = tuple(f"3month/h22-w0-700m{q}.dat" for q in ("1-3", "4-6", "7-9", "10-12"))
SEA_HOME = "https://sealevel.colorado.edu/"
_SEA_FILE = re.compile(
    r"(https://sealevel\.colorado\.edu/files/(\d{4}_rel\d+)/gmsl_\w+_seasons_rmvd\.txt)"
)
ALOHA = "https://hahana.soest.hawaii.edu/hot/hotco2/HOT_surface_CO2.txt"

HEAT = products.Dataset(
    provider="NOAA NCEI",
    dataset_id="noaa-ncei-ocean-heat",
    version="yearly",
    title="Global Ocean Heat Content",
    short_name="NOAA NCEI ocean heat content",
    landing_url="https://www.ncei.noaa.gov/access/global-ocean-heat-content/",
    licence="No licence named on the product's pages",
    licence_url="https://www.ncei.noaa.gov/access/global-ocean-heat-content/",
    credit_text=(
        "Levitus, S. et al. (2012), World ocean heat content and thermosteric sea level change "
        "(0-2000 m), 1955-2010. Geophysical Research Letters 39, L10603; series extended by NOAA "
        "National Centers for Environmental Information."
    ),
    cadence="quarterly",
)
SEA = products.Dataset(
    provider="University of Colorado",
    dataset_id="cu-gmsl",
    version="latest release",
    title="Global Mean Sea Level, seasonal signals removed",
    short_name="University of Colorado sea level",
    landing_url=SEA_HOME,
    licence="No licence named on the provider's pages",
    licence_url=SEA_HOME,
    credit_text=(
        "CU Sea Level Research Group, University of Colorado. Nerem, R. S. et al. (2018), "
        "Climate-change-driven accelerated sea-level rise detected in the altimeter era. PNAS "
        "115, 2022-2025."
    ),
    cadence="a few times a year",
)
ACIDITY = products.Dataset(
    provider="Hawaii Ocean Time-series",
    dataset_id="hot-surface-co2",
    version="yearly",
    title="Hawaii Ocean Time-series surface CO2 system data product",
    short_name="Hawaii Ocean Time-series",
    landing_url="https://hahana.soest.hawaii.edu/hot/hotco2/hotco2.html",
    licence="No licence named; the provider asks to be cited",
    licence_url="https://hahana.soest.hawaii.edu/hot/hotco2/HOT_surface_CO2_readme.pdf",
    credit_text=(
        "Adapted from: Dore, J. E., R. Lukas, D. W. Sadler, M. J. Church and D. M. Karl (2009), "
        "Physical and biogeochemical modulation of ocean acidification in the central North "
        "Pacific. PNAS 106, 12235-12240."
    ),
    cadence="yearly",
)


def read_heat(text: str) -> dict[str, float]:
    """The heat by period of a basin file: the world's column, 10^22 joules against the long-term
    average. A year is dated by its middle, a five-year mean by its middle year's, a quarter by
    its own."""
    out = {}
    for line in text.splitlines():
        cells = line.split()
        if len(cells) > 1 and re.fullmatch(r"\d{4}\.\d+", cells[0]):
            out[cells[0]] = float(cells[1])
    return out


def in_time(series: Mapping[str, float]) -> list[tuple[float, float]]:
    """The numbers of a series whose periods are years and fractions, in time's order."""
    return sorted((float(period), value) for period, value in series.items())


def heat_said(series: Mapping[str, Mapping[str, float]]) -> dict:
    """The page's yearly heat from the series ``heat-700``, ``heat-2000`` and
    ``heat-2000-pentad``."""
    by_year = {name: [[int(t), v] for t, v in in_time(rows)] for name, rows in series.items()}
    for name, rows in by_year.items():
        years = [y for y, _ in rows]
        if len(rows) < 15 or years != list(range(years[0], years[0] + len(years))):
            raise products.CheckFailed(f"{name}: the years do not run on")
        if not all(-60 < v < 120 for _, v in rows):
            raise products.CheckFailed(f"{name}: a value out of range")
    return {"upper-700": by_year["heat-700"], "upper-2000": by_year["heat-2000"]}


def heat_quarters(series: Mapping[str, float]) -> list[list[float]]:
    """``[[year and fraction, heat]]`` of the quarters, in time's order; the provider dates a
    quarter by its middle."""
    out = [[t, v] for t, v in in_time(series)]
    if len(out) < 100 or np.any(np.diff([t for t, _ in out]) > 0.3):
        raise products.CheckFailed("heat by quarter: the quarters do not run on")
    return out


def read_sea_level(text: str) -> dict[str, float]:
    out = {}
    for line in text.splitlines():
        cells = line.split()
        if len(cells) == 2 and not line.startswith("#"):
            out[cells[0]] = float(cells[1])
    return out


def sea_level_said(series: Mapping[str, float], release: str) -> dict:
    """Each year that reaches its December, with its mean in mm, and the last day measured."""
    rows = in_time(series)
    times = [t for t, _ in rows]
    if len(rows) < 500 or not all(-200 < v < 400 for _, v in rows):
        raise products.CheckFailed("sea level: the file is not the series")
    last = times[-1]
    years = []
    for year in range(int(times[0]), int(last) + 1):
        values = [v for t, v in rows if int(t) == year]
        within = [t for t in times if int(t) == year]
        if values and min(within) < year + 1 / 12 and max(within) >= year + 11 / 12:
            years.append([year, round(float(np.mean(values)), 2)])
    day = date(int(last), 1, 1) + timedelta(days=int((last % 1) * 365.25))
    return {"release": release, "years": years, "to": day.isoformat()}


def read_acidity(text: str) -> dict[str, float]:
    """Each voyage's pH by its day, in the sea's own temperature, calculated from its carbon and
    alkalinity."""
    out, columns = {}, None
    for line in text.splitlines():
        cells = [c.strip() for c in line.split("\t")]
        if cells and cells[0] == "cruise":
            columns = cells
        elif columns and len(cells) >= len(columns) - 1:
            found = dict(zip(columns, cells))
            value = float(found.get("pHcalc_insitu") or -999)
            if value > 7:
                out[datetime.strptime(found["date"], "%d-%b-%y").date().isoformat()] = value
    return out


def acidity_said(series: Mapping[str, float]) -> dict:
    rows = []
    for period, value in sorted(series.items()):
        day = date.fromisoformat(period)
        rows.append((day.year + (day - date(day.year, 1, 1)).days / 365.25, value))
    if len(rows) < 200 or not all(7.5 < v < 8.5 for _, v in rows):
        raise products.CheckFailed("acidity: the file is not the series")
    t, v = np.array(rows).T
    slope, at_zero = np.polyfit(t, v, 1)
    return {
        "voyages": [[round(float(a), 3), round(float(b), 4)] for a, b in rows],
        "line": [
            [round(float(t[0]), 3), round(float(at_zero + slope * t[0]), 4)],
            [round(float(t[-1]), 3), round(float(at_zero + slope * t[-1]), 4)],
        ],
    }


@dataclass(frozen=True)
class Fetched:
    """What one source gave: its numbers by series, the files they were read from, and how its
    page is made of the numbers once they are held: ``(said, detail, first year, last year)``."""

    series: dict[str, dict[str, float]]
    inputs: list[dict]
    said: Callable[[Mapping[str, Mapping[str, float]]], tuple[dict, dict | None, int, int]]


def _heat(http: httpx.Client, raw: Path) -> Fetched:
    texts, inputs = {}, []
    for name, path in [*HEAT_FILES.items(), *((q, q) for q in QUARTERS)]:
        url = f"{HEAT_BASE}/{path}"
        body = products.fetch_bytes(http, url)
        inputs.append(products.kept(raw / "ncei-heat", url, path.rsplit("/", 1)[1], body))
        texts[name] = body.decode("ascii", "replace")
    series = {f"heat-{name}": read_heat(texts[name]) for name in HEAT_FILES}
    series["heat-700-quarter"] = {}
    for path in QUARTERS:
        series["heat-700-quarter"] |= read_heat(texts[path])

    def said(held) -> tuple:
        yearly = heat_said({name: held[name] for name in held if name != "heat-700-quarter"})
        first, last = yearly["upper-700"][0][0], yearly["upper-700"][-1][0]
        return yearly, {"quarters": heat_quarters(held["heat-700-quarter"])}, first, last

    return Fetched(series, inputs, said)


def _sea(http: httpx.Client, raw: Path) -> Fetched:
    home = products.fetch_bytes(http, SEA_HOME).decode("utf-8", "replace")
    found = _SEA_FILE.search(home)
    if not found:
        raise LookupError("the sea level page names no file")
    url, release = found.groups()
    body = products.fetch_bytes(http, url)
    inputs = [products.kept(raw / "cu-gmsl", url, url.rsplit("/", 1)[1], body)]

    def said(held) -> tuple:
        page = sea_level_said(held["sea-level"], release)
        points = [[round(t, 4), v] for t, v in in_time(held["sea-level"])]
        return page, {"points": points}, page["years"][0][0], int(page["to"][:4])

    return Fetched({"sea-level": read_sea_level(body.decode("ascii", "replace"))}, inputs, said)


def _acidity(http: httpx.Client, raw: Path) -> Fetched:
    body = products.fetch_bytes(http, ALOHA)
    inputs = [products.kept(raw / "hot", ALOHA, "HOT_surface_CO2.txt", body)]

    def said(held) -> tuple:
        page = acidity_said(held["aloha-ph"])
        return page, None, int(page["voyages"][0][0]), int(page["voyages"][-1][0])

    return Fetched({"aloha-ph": read_acidity(body.decode("latin-1"))}, inputs, said)


#: Each source by the product its page reads.
SOURCES: dict[str, tuple[products.Dataset, Callable[[httpx.Client, Path], Fetched]]] = {
    "sea-heat": (HEAT, _heat),
    "sea-level": (SEA, _sea),
    "sea-acidity": (ACIDITY, _acidity),
}


def publish(
    root: Path,
    http: httpx.Client,
    stand: Callable = products.stand,
    only: str | None = None,
    keep: Callable = values.kept,
    held: Callable = values.all_held,
) -> int:
    """One run over the three records, or the one named; a record that fails does not hold back
    another, and the run then fails. The numbers are held first and the page's bundle is made of
    what is held. Returns how many new revisions stand."""
    out = built.bundles_dir(root)
    changed, failed = 0, []
    for product, (dataset, fetch) in SOURCES.items():
        if only not in (None, product):
            continue
        try:
            got = fetch(http, root / "raw")
            rev = products.manifest_of(product, METHOD_VERSION, got.inputs)[1]
            stands = rev == products.current_rev(out, product)
            if stands and held(got.series):
                continue
            # Read before it is held: a file that is not the series never replaces its numbers.
            got.said(got.series)
            said, detail, first, last = got.said(keep(got.series))
            if stands:
                continue
            bundle = products.write(out, product, METHOD_VERSION, got.inputs, said, detail=detail)
            stand(out, bundle, dataset, date(first, 1, 1), date(last, 12, 31))
            changed += 1
        except (LookupError, ValueError, OSError, httpx.HTTPError) as exc:
            failed.append(f"{product}: {exc}")
    if failed:
        raise products.CheckFailed("; ".join(failed))
    return changed


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper slow-records")
    p.add_argument("--only", choices=tuple(SOURCES), help="one of the three records")
    ns = p.parse_args(list(argv))
    ns.command = "slow-records"
    return ns


def run_cli(args, log: logging.Logger) -> int:
    # Each record alone has a lock of its own, so that three feeds can run at one time.
    name, dataset = (args.only, SOURCES[args.only][0]) if args.only else ("slow-records", HEAT)
    return products.run(name, dataset.dataset_id, log, functools.partial(publish, only=args.only))
