"""The slow records of Pulse's Slow changes view (RFC-023) and their job, ``slow-records``: the
heat held in the upper ocean (NOAA NCEI), the global mean sea level from space (University of
Colorado) and the acidity of the surface water at station ALOHA (Hawaii Ocean Time-series).

Each is a bundle of its own, so that each is shown only where its own provider's terms allow."""

from __future__ import annotations

import logging
import re
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Callable

import httpx
import numpy as np

from . import interactive_build as built, products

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


def read_heat(text: str) -> list[list[float]]:
    """``[[year, heat]]`` of a basin file: the world's column, 10^22 joules against the long-term
    average. A five-year mean is dated by its middle year."""
    out = []
    for line in text.splitlines():
        cells = line.split()
        if len(cells) > 1 and re.fullmatch(r"\d{4}\.\d+", cells[0]):
            out.append([int(float(cells[0])), float(cells[1])])
    return out


def heat_said(files: dict[str, str]) -> dict:
    series = {name: read_heat(text) for name, text in files.items()}
    for name, rows in series.items():
        years = [y for y, _ in rows]
        if len(rows) < 15 or years != list(range(years[0], years[0] + len(years))):
            raise products.CheckFailed(f"heat {name}: the years do not run on")
        if not all(-60 < v < 120 for _, v in rows):
            raise products.CheckFailed(f"heat {name}: a value out of range")
    return {"upper-700": series["700"], "upper-2000": series["2000"]}


def heat_quarters(texts: list[str]) -> list[list[float]]:
    """``[[year and fraction, heat]]`` of the four files of quarters, in time's order; the
    provider dates a quarter by its middle."""
    out = []
    for text in texts:
        for line in text.splitlines():
            cells = line.split()
            if len(cells) > 1 and re.fullmatch(r"\d{4}\.\d+", cells[0]):
                out.append([float(cells[0]), float(cells[1])])
    out.sort()
    if len(out) < 100 or np.any(np.diff([t for t, _ in out]) > 0.3):
        raise products.CheckFailed("heat by quarter: the quarters do not run on")
    return out


def read_sea_level(text: str) -> list[tuple[float, float]]:
    out = []
    for line in text.splitlines():
        cells = line.split()
        if len(cells) == 2 and not line.startswith("#"):
            out.append((float(cells[0]), float(cells[1])))
    return out


def sea_level_said(text: str, release: str) -> dict:
    """Each year that reaches its December, with its mean in mm, and the last day measured."""
    rows = read_sea_level(text)
    times = [t for t, _ in rows]
    if len(rows) < 500 or times != sorted(times) or not all(-200 < v < 400 for _, v in rows):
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


def read_acidity(text: str) -> list[tuple[float, float]]:
    """``[(year and fraction, pH)]``: each voyage's pH in the sea's own temperature, calculated
    from its carbon and alkalinity."""
    out, columns = [], None
    for line in text.splitlines():
        cells = [c.strip() for c in line.split("\t")]
        if cells and cells[0] == "cruise":
            columns = cells
        elif columns and len(cells) >= len(columns) - 1:
            found = dict(zip(columns, cells))
            value = float(found.get("pHcalc_insitu") or -999)
            if value > 7:
                day = datetime.strptime(found["date"], "%d-%b-%y").date()
                start = date(day.year, 1, 1)
                out.append((day.year + (day - start).days / 365.25, value))
    return out


def acidity_said(text: str) -> dict:
    rows = read_acidity(text)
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


def publish(root: Path, http: httpx.Client, stand: Callable = products.stand) -> int:
    """One run over the three records; a record that fails does not hold back another, and the
    run then fails. Returns how many new revisions stand."""
    out = built.bundles_dir(root)
    raw = root / "raw"
    changed, failed = 0, []

    def heat() -> tuple:
        files, inputs = {}, []
        for name, path in HEAT_FILES.items():
            url = f"{HEAT_BASE}/{path}"
            body = products.fetch_bytes(http, url)
            inputs.append(products.kept(raw / "ncei-heat", url, path.rsplit("/", 1)[1], body))
            files[name] = body.decode("ascii", "replace")
        said = heat_said(files)
        texts = []
        for path in QUARTERS:
            url = f"{HEAT_BASE}/{path}"
            body = products.fetch_bytes(http, url)
            inputs.append(products.kept(raw / "ncei-heat", url, path.rsplit("/", 1)[1], body))
            texts.append(body.decode("ascii", "replace"))
        detail = {"quarters": heat_quarters(texts)}
        return said, detail, inputs, said["upper-700"][0][0], said["upper-700"][-1][0]

    def sea() -> tuple:
        home = products.fetch_bytes(http, SEA_HOME).decode("utf-8", "replace")
        found = _SEA_FILE.search(home)
        if not found:
            raise LookupError("the sea level page names no file")
        url, release = found.groups()
        body = products.fetch_bytes(http, url)
        inputs = [products.kept(raw / "cu-gmsl", url, url.rsplit("/", 1)[1], body)]
        text = body.decode("ascii", "replace")
        said = sea_level_said(text, release)
        rows = [[round(t, 4), v] for t, v in read_sea_level(text)]
        return said, {"points": rows}, inputs, said["years"][0][0], int(said["to"][:4])

    def acidity() -> tuple:
        body = products.fetch_bytes(http, ALOHA)
        inputs = [products.kept(raw / "hot", ALOHA, "HOT_surface_CO2.txt", body)]
        said = acidity_said(body.decode("latin-1"))
        return said, None, inputs, int(said["voyages"][0][0]), int(said["voyages"][-1][0])

    for product, dataset, read in (
        ("sea-heat", HEAT, heat),
        ("sea-level", SEA, sea),
        ("sea-acidity", ACIDITY, acidity),
    ):
        try:
            said, detail, inputs, first, last = read()
            if products.manifest_of(product, METHOD_VERSION, inputs)[1] == products.current_rev(
                out, product
            ):
                continue
            bundle = products.write(out, product, METHOD_VERSION, inputs, said, detail=detail)
            stand(out, bundle, dataset, date(first, 1, 1), date(last, 12, 31))
            changed += 1
        except (LookupError, ValueError, OSError, httpx.HTTPError) as exc:
            failed.append(f"{product}: {exc}")
    if failed:
        raise products.CheckFailed("; ".join(failed))
    return changed


parse = products.parser("slow-records")


def run_cli(args, log: logging.Logger) -> int:
    return products.run("slow-records", HEAT.dataset_id, log, publish)
