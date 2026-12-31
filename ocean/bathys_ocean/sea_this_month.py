"""The product ``sea-this-month`` (RFC-023) and its job: how the upper 2,000 m of the newest
month the floats have been mapped for differ from that month of 2004 to 2018, on the depths and
grid of ``sea-slices``. ``sea_month`` reads the provider."""

from __future__ import annotations

import logging
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Callable

import httpx
import numpy as np

from . import interactive_build as built, named_areas, products, sea_month, values
from .sea_slices import encode, ENCODE as SLICES, fill, LEVELS

ID = "sea-this-month"
ENCODE = {"off": -10.0, "step": 0.1}
#: The floats dive to 2,000 dbar and are mapped to 1,975.
BOTTOM = 2000
#: The cut along the Equator: the mean of this many degrees either side of it, between these
#: degrees east, down to this depth; the box of "Under the surface" (``sea-under``).
HALF_WIDTH = float(named_areas.EQUATOR_CUT.north)
WEST, EAST = float(named_areas.EQUATOR_CUT.west), float(named_areas.EQUATOR_CUT.east)
EQUATOR_BOTTOM = 400.0
DATASET = products.Dataset(
    provider="Scripps Institution of Oceanography",
    dataset_id="scripps-rg-argo",
    version="2019",
    doi="10.17882/42182",
    title="Roemmich-Gilson Argo Climatology and its monthly extensions",
    short_name="Argo, mapped by Roemmich and Gilson",
    landing_url="https://sio-argo.ucsd.edu/RG_Climatology.html",
    licence="Argo data are freely available without restriction; acknowledgement asked",
    licence_url="https://argo.ucsd.edu/data/acknowledging-argo/",
    credit_text=(
        "Roemmich, D. and J. Gilson (2009), Progress in Oceanography 82, 81-100. These data were "
        "collected and made freely available by the International Argo Program and the national "
        "programs that contribute to it (https://argo.ucsd.edu, https://www.ocean-ops.org). The "
        "Argo Program is part of the Global Ocean Observing System. Argo (2000), Argo float data "
        "and metadata from Global Data Assembly Centre, SEANOE, https://doi.org/10.17882/42182."
    ),
    cadence="monthly",
)


def on_levels(field: np.ndarray, pressure: np.ndarray, lat: np.ndarray) -> np.ndarray:
    """A field on the floats' pressures and latitudes, put on the slices' depths and the whole
    globe, NaN where the floats' maps have nothing. A decibar is taken for a metre."""
    out = np.full((len(LEVELS), 180, field.shape[2]), np.nan, "f4")
    first = int(round(float(lat[0]) + 89.5))
    for k, depth in enumerate(LEVELS):
        if depth > BOTTOM:
            continue
        above = int(np.clip(np.searchsorted(pressure, depth), 1, len(pressure) - 1))
        t = np.clip((depth - pressure[above - 1]) / (pressure[above] - pressure[above - 1]), 0, 1)
        out[k, first : first + field.shape[1]] = field[above - 1] * (1 - t) + field[above] * t
    return out


def equator(month: sea_month.Month) -> dict:
    """The warmest and the coolest against usual of the cut along the Equator, each the mean of
    ``HALF_WIDTH`` degrees either side, with the water's own temperature there."""
    east = month.lon % 360
    levels = np.flatnonzero(month.pressure <= EQUATOR_BOTTOM)
    rows = np.flatnonzero(np.abs(month.lat) <= HALF_WIDTH)
    columns = np.flatnonzero((east >= WEST) & (east <= EAST))
    columns = columns[np.argsort(east[columns])]
    at = np.ix_(levels, rows, columns)

    def mean(field: np.ndarray) -> np.ndarray:
        held = np.isfinite(field)
        count = held.sum(axis=1)
        total = np.where(held, field, 0).sum(axis=1)
        return np.where(count, total / np.maximum(count, 1), np.nan)

    difference = mean((month.temperature - month.usual)[at])
    temperature = mean(month.temperature[at])

    def point(index: int) -> dict:
        k, i = np.unravel_index(index, difference.shape)
        return {
            "lon": float(month.lon[columns][i]),
            "depth": float(month.pressure[levels][k]),
            "value": round(float(difference[k, i]), 1),
            "temperature": round(float(temperature[k, i]), 1),
        }

    return {
        "half-width": HALF_WIDTH,
        "warm": point(np.nanargmax(difference)),
        "cool": point(np.nanargmin(difference)),
    }


def layers_of(month: sea_month.Month) -> dict[str, dict[str, np.ndarray]]:
    difference = on_levels(month.temperature - month.usual, month.pressure, month.lat)
    held = np.isfinite(difference)
    values = np.stack([fill(level, 0.4) for level in difference])
    byte = np.clip(np.round((values - ENCODE["off"]) / ENCODE["step"]), 0, 255)
    read = on_levels(month.temperature, month.pressure, month.lat)
    return {
        "month": {
            "difference": byte.astype("u1"),
            "temperature": encode(np.stack([fill(level, 0.4) for level in read]), "temperature"),
            "measured": np.where(held, 255, 0).astype("u1"),
        }
    }


def check(month: sea_month.Month) -> None:
    low, high = np.nanmin(month.temperature), np.nanmax(month.temperature)
    if not (-3 <= low and high <= 36):
        raise products.CheckFailed(f"the month reads {low:.1f} to {high:.1f} C")
    difference = month.temperature - month.usual
    typical = float(np.nanmedian(np.abs(difference[0])))
    if typical > 3:
        raise products.CheckFailed(
            f"the surface differs from usual by {typical:.1f} C at most places"
        )


def build(out: Path, month: sea_month.Month) -> built.Bundle:
    check(month)
    said = {
        "year": month.year,
        "month": month.month,
        "usual": [sea_month.BASE_FIRST, sea_month.BASE_LAST],
        "levels": list(LEVELS),
        "bottom": BOTTOM,
        "encode": {"month": ENCODE, "temperature": SLICES["temperature"]},
        "trimmed": month.trimmed,
        "equator": equator(month),
    }
    method = f"{sea_month.METHOD_VERSION}-bundle-v3"
    return products.write(out, ID, method, month.inputs, said, layers_of(month))


def keep_month(numbers: dict[str, float], year: int, month: int) -> None:
    """The month's numbers beside those of the months before it."""
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().begin() as conn:
        for name, value in numbers.items():
            held = values.held(conn, name)
            values.replace(conn, name, held | {f"{year}-{month:02d}": value})


def publish(
    root: Path,
    http: httpx.Client,
    today: date | None = None,
    stand: Callable = products.stand,
    download: sea_month.Download | None = None,
    keep: Callable[[dict, int, int], None] = keep_month,
) -> int:
    download = download or sea_month.web_download(http)
    today = today or datetime.now(timezone.utc).date()
    out = built.bundles_dir(root)
    year, number = sea_month.newest_month(today, root, download)
    usual = sea_month.read_usual(root, download)
    month = sea_month.read_month(root, year, number, usual, download)
    method = f"{sea_month.METHOD_VERSION}-bundle-v3"
    check(month)
    warm = equator(month)["warm"]
    keep({"equator-warmest": warm["value"], "equator-warmest-depth": warm["depth"]}, year, number)
    if products.manifest_of(ID, method, month.inputs)[1] == products.current_rev(out, ID):
        return 0
    bundle = build(out, month)
    last = date(year + (number == 12), number % 12 + 1, 1).toordinal() - 1
    stand(out, bundle, DATASET, date(year, number, 1), date.fromordinal(last))
    return 1


parse = products.parser("sea-this-month")


def run_cli(args, log: logging.Logger) -> int:
    return products.run("sea-this-month", DATASET.dataset_id, log, publish)
