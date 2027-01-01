"""The sea below the surface, month by month (RFC-023, "sea-this-month"): the temperature of the
upper 2,000 m as the Argo floats measured it, mapped by Roemmich and Gilson at Scripps, and the
usual of each calendar month.

Reading it, for any view that draws the sea under the surface:

    download = web_download(http)
    usual = read_usual(root, download)                  # once a data directory
    year, number = newest_month(date.today(), root, download)
    month = read_month(root, year, number, usual, download)
    month.temperature  # degrees C, [pressure, lat, lon]
    month.usual        # the same month of 2004 to 2018
    month.temperature - month.usual

``month.temperature`` has passed ``trim_warm``, the rule for the mapping's overshoot.

``month.pressure`` is in dbar, which the sea makes nearly metres; ``month.lat`` runs south to
north and ``month.lon`` from 179.5 W eastwards. A cell with no value is NaN.

The usual is counted from the provider's record of 2004 to 2018, about 695 MB, which is fetched
once, reduced to ``argo-rg/usual.npz`` and removed. A monthly file is about 6 MB and appears about
ten days after its month ends.
"""

from __future__ import annotations

import gzip
import hashlib
import io
import json
import os
import shutil
import time
from dataclasses import dataclass
from datetime import date
from pathlib import Path
from typing import Callable

import httpx
import numpy as np

from . import dayfile

BASE = "https://sio-argo.ucsd.edu/RG"
RECORD = "RG_ArgoClim_Temperature_2019.nc.gz"
BASE_FIRST, BASE_LAST = 2004, 2018
USER_AGENT = "ocean-data-client/1.0"
METHOD_VERSION = "sea-month-v1"
#: The provider's mark for a cell with no value.
_NONE = -999.0
#: Degrees C held by one step of the kept usual.
_STEP = 0.001
_EMPTY = -32768

#: ``url`` and where to put it; False where the provider has no such file.
Download = Callable[[str, Path], bool]

#: From this surface temperature, degrees C, the water is warm: see ``trim_warm``.
WARM = 25.0


def month_name(year: int, month: int) -> str:
    return f"RG_ArgoClim_{year}{month:02d}_2019.nc.gz"


def web_download(http: httpx.Client, attempts: int = 5, pause: float = 5.0) -> Download:
    """A download that takes up a part already held, so that a long one is not begun again."""

    def download(url: str, to: Path) -> bool:
        to.parent.mkdir(parents=True, exist_ok=True)
        part = to.with_name(to.name + ".part")
        for attempt in range(1, attempts + 1):
            have = part.stat().st_size if part.is_file() else 0
            headers = {"Range": f"bytes={have}-"} if have else {}
            try:
                with http.stream("GET", url, headers=headers, follow_redirects=True) as answer:
                    if answer.status_code == 404:
                        return False
                    # 416: the part is the whole file.
                    if answer.status_code != 416:
                        answer.raise_for_status()
                        with part.open("ab" if answer.status_code == 206 else "wb") as out:
                            for piece in answer.iter_raw(1 << 20):
                                out.write(piece)
                os.replace(part, to)
                return True
            except (httpx.TransportError, httpx.HTTPStatusError):
                if attempt == attempts:
                    raise
                time.sleep(pause * attempt)
        raise AssertionError("unreachable")

    return download


def _digest(path: Path) -> str:
    found = hashlib.sha256()
    with path.open("rb") as held:
        for piece in iter(lambda: held.read(1 << 20), b""):
            found.update(piece)
    return found.hexdigest()


def _values(array) -> np.ndarray:
    out = np.array(np.ma.filled(array, np.nan), dtype="f4")
    out[out == _NONE] = np.nan
    return out


def _east_first(lon: np.ndarray) -> np.ndarray:
    """The order of the columns that runs from 180 W eastwards; the provider's begin at 20 E."""
    return np.argsort((lon + 180) % 360, kind="stable")


def _pack(field: np.ndarray) -> np.ndarray:
    held = np.isfinite(field)
    return np.where(held, np.round(np.where(held, field, 0) / _STEP), _EMPTY).astype("i2")


def _unpack(field: np.ndarray) -> np.ndarray:
    return np.where(field == _EMPTY, np.nan, field.astype("f4") * np.float32(_STEP))


@dataclass(frozen=True)
class Usual:
    pressure: np.ndarray
    lat: np.ndarray
    lon: np.ndarray
    #: The record's mean, [pressure, lat, lon].
    mean: np.ndarray
    #: What each calendar month adds to it, [month, pressure, lat, lon].
    season: np.ndarray
    #: The warmest the record maps anywhere at each pressure.
    warmest: np.ndarray
    inputs: list[dict]

    def of(self, month: int) -> np.ndarray:
        return self.mean + self.season[month - 1]


def reduce_record(source: Path, months_from: int = BASE_FIRST) -> dict[str, np.ndarray]:
    """The mean, the seasons and each level's warmest value of the record at ``source``, a netCDF
    file whose first month is January of ``months_from``. Read a month at a time: the whole record
    is larger than the memory a job should take."""
    import netCDF4

    with netCDF4.Dataset(source) as ds:
        pressure = np.array(ds["PRESSURE"][:], dtype="f4")
        lat = np.array(ds["LATITUDE"][:], dtype="f4")
        lon = np.array(ds["LONGITUDE"][:], dtype="f4")
        order = _east_first(lon)
        mean = _values(ds["ARGO_TEMPERATURE_MEAN"][:])[..., order]
        anomalies = ds["ARGO_TEMPERATURE_ANOMALY"]
        months = anomalies.shape[0]
        wanted = (BASE_LAST - months_from + 1) * 12
        if months_from != BASE_FIRST or months != wanted:
            raise ValueError(f"the record holds {months} months, not the {wanted} of the baseline")
        total = np.zeros((12,) + mean.shape, "f8")
        counted = np.zeros((12,) + mean.shape, "i2")
        warmest = np.full(pressure.size, -np.inf, "f4")
        for index in range(months):
            field = _values(anomalies[index])[..., order]
            held = np.isfinite(field)
            total[index % 12] += np.where(held, field, 0)
            counted[index % 12] += held
            there = np.where(np.isfinite(mean + field), mean + field, -np.inf)
            warmest = np.maximum(warmest, there.reshape(pressure.size, -1).max(axis=1))
    season = np.where(counted == counted.max(), total / np.maximum(counted, 1), np.nan)
    return {
        "pressure": pressure,
        "lat": lat,
        "lon": (lon[order] + 180) % 360 - 180,
        "mean": mean,
        "season": season.astype("f4"),
        "warmest": warmest,
    }


def read_usual(root: Path, download: Download) -> Usual:
    """The usual of each month: read where it is held, otherwise made from the record, once."""
    folder = root / "argo-rg"
    held, marker = folder / "usual.npz", folder / "usual.json"
    if not (held.is_file() and marker.is_file()):
        raw = root / "raw" / "argo-rg"
        packed, plain = raw / RECORD, raw / RECORD.removesuffix(".gz")
        if not packed.is_file() and not download(f"{BASE}/{RECORD}", packed):
            raise LookupError(f"the provider has no {RECORD}")
        inputs = [{"file": RECORD, "sha256": _digest(packed), "bytes": packed.stat().st_size}]
        with gzip.open(packed, "rb") as source, plain.open("wb") as out:
            shutil.copyfileobj(source, out, 1 << 20)
        found = reduce_record(plain)
        buffer = io.BytesIO()
        np.savez_compressed(
            buffer,
            pressure=found["pressure"],
            lat=found["lat"],
            lon=found["lon"],
            mean=_pack(found["mean"]),
            season=_pack(found["season"]),
            warmest=found["warmest"],
        )
        folder.mkdir(parents=True, exist_ok=True)
        dayfile._publish(folder, held.name, buffer.getvalue())
        said = {"method": METHOD_VERSION, "inputs": inputs}
        dayfile._publish(folder, marker.name, json.dumps(said, indent=1).encode("utf-8"))
        plain.unlink()
        packed.unlink()
    with np.load(held) as arrays:
        return Usual(
            pressure=arrays["pressure"],
            lat=arrays["lat"],
            lon=arrays["lon"],
            mean=_unpack(arrays["mean"]),
            season=_unpack(arrays["season"]),
            warmest=arrays["warmest"],
            inputs=json.loads(marker.read_bytes())["inputs"],
        )


def trim_warm(temperature: np.ndarray) -> tuple[np.ndarray, int]:
    """``(temperature, cells changed)``. The mapping overshoots where few floats reported: in warm
    water it can read warmer at depth than at the surface, which single profiles of the month do
    not bear out. So under a surface of ``WARM`` or more no level reads warmer than the surface.
    Colder water is left alone, where a warmer layer under a cold surface is real. The overshoot of
    a whole warm patch, surface included, stays."""
    surface = temperature[0]
    ceiling = np.where(surface >= WARM, surface, np.inf)
    over = temperature > ceiling
    return np.where(over, ceiling, temperature), int(over.sum())


@dataclass(frozen=True)
class Month:
    year: int
    month: int
    pressure: np.ndarray
    lat: np.ndarray
    lon: np.ndarray
    temperature: np.ndarray
    usual: np.ndarray
    inputs: list[dict]
    #: The cells ``trim_warm`` lowered.
    trimmed: int


def _month_file(root: Path, year: int, month: int, download: Download) -> Path | None:
    held = root / "raw" / "argo-rg" / month_name(year, month)
    if held.is_file() or download(f"{BASE}/{held.name}", held):
        return held
    return None


def newest_month(today: date, root: Path, download: Download, back: int = 8) -> tuple[int, int]:
    """The newest month the provider has mapped, looking back from the month before ``today``'s."""
    year, month = today.year, today.month
    for _ in range(back):
        year, month = (year, month - 1) if month > 1 else (year - 1, 12)
        if _month_file(root, year, month, download):
            return year, month
    raise LookupError(f"the provider has no month of the last {back}")


def read_month(root: Path, year: int, month: int, usual: Usual, download: Download) -> Month:
    import netCDF4

    held = _month_file(root, year, month, download)
    if held is None:
        raise LookupError(f"the provider has no {month_name(year, month)}")
    body = held.read_bytes()
    with netCDF4.Dataset(held.name, memory=gzip.decompress(body)) as ds:
        lon = np.array(ds["LONGITUDE"][:], dtype="f4")
        order = _east_first(lon)
        same = (
            np.array_equal(np.array(ds["PRESSURE"][:], dtype="f4"), usual.pressure)
            and np.array_equal(np.array(ds["LATITUDE"][:], dtype="f4"), usual.lat)
            and np.array_equal((lon[order] + 180) % 360 - 180, usual.lon)
        )
        if not same:
            raise ValueError(f"{held.name} is on another grid than the record")
        anomaly = _values(ds["ARGO_TEMPERATURE_ANOMALY"][0])[..., order]
    temperature, trimmed = trim_warm(usual.mean + anomaly)
    return Month(
        year=year,
        month=month,
        pressure=usual.pressure,
        lat=usual.lat,
        lon=usual.lon,
        temperature=temperature,
        trimmed=trimmed,
        usual=usual.of(month),
        inputs=usual.inputs
        + [{"file": held.name, "sha256": hashlib.sha256(body).hexdigest(), "bytes": len(body)}],
    )
