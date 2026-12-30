"""The sea ice product (RFC-023) and its job, the command ``sea-ice``.

A run fetches the provider's tables and the two concentration maps of the newest day, keeps each
file unchanged under ``raw/nsidc/``, checks them against each other and publishes one bundle,
``interactive/sea-ice/{rev}/``, served by the two routes of RFC-022. The revision is the digest
of a manifest of every input's SHA-256, so a run that finds nothing new publishes nothing.

The usual ice of a day of the year is counted from the maps of that day in 1981 to 2010: fetched
once, when the day is first shown, and kept in ``nsidc/usual/`` with the names and digests of the
maps it was counted from. A run stopped part way takes up the maps it already holds.
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import io
import json
import logging
import shutil
import time
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Callable

import httpx
import numpy as np
from sqlalchemy import select

from . import dayfile, interactive_build as built, oisst, runs, sea_ice_data as data
from .tables import ocean_dataset, ocean_evidence

ID = "sea-ice"
JOB = "sea-ice"
METHOD_VERSION = "sea-ice-v1"
BASE = "https://noaadata.apps.nsidc.org/NOAA/G02135"
USER_AGENT = "bathys-data/1.0"
#: Seconds between two requests to the provider.
PAUSE = 0.5

PROVIDER = "NSIDC"
DATASET_ID = "nsidc-g02135-v4"
VERSION = "4"
DOI = "10.7265/a98x-0f50"
TITLE = "Sea Ice Index, Version 4 (G02135)"
SHORT_NAME = "NSIDC Sea Ice Index"
LANDING_URL = "https://nsidc.org/data/g02135/versions/4"
#: What the provider's pages say of terms; no licence is named on them (RFC-014).
LICENCE = "No named licence; the provider requires citation"
LICENCE_URL = "https://nsidc.org/about/data-use-and-copyright"
CREDIT = (
    "Fetterer, F., Knowles, K., Meier, W. N., Savoie, M., Windnagel, A. K. & Stafford, T. (2025). "
    "Sea Ice Index. (G02135, Version 4). [Data Set]. Boulder, Colorado USA. National Snow and "
    f"Ice Data Center. https://doi.org/{DOI}"
)
_MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()

#: A map's extent and the provider's published extent of the same day, millions of km2.
EXTENT_TOLERANCE = 0.005
#: The area usually ice as counted from the maps beside the provider's median extent: two ways of
#: saying the same, which part where the coast is.
USUAL_TOLERANCE = 0.3
#: A day of the baseline with fewer maps than this is not yet a usual.
USUAL_MAPS = 25

#: ``url`` to its bytes, or None where the provider has no such file.
Fetch = Callable[[str], "bytes | None"]


class CheckFailed(ValueError):
    """An input or a result that must not be published."""


def table_urls(hemisphere: str) -> dict[str, str]:
    folder = data.GRIDS[hemisphere].folder
    return {
        "daily": f"{BASE}/{folder}/daily/data/{hemisphere}_seaice_extent_daily_v4.0.csv",
        "climatology": (
            f"{BASE}/{folder}/daily/data/"
            f"{hemisphere}_seaice_extent_climatology_1981-2010_v4.0.csv"
        ),
        "regions": (
            f"{BASE}/seaice_analysis/"
            f"{hemisphere}_Sea_Ice_Index_Regional_Daily_Data_G02135_v4.0.xlsx"
        ),
    }


def map_url(hemisphere: str, day: date) -> str:
    folder = data.GRIDS[hemisphere].folder
    name = f"{hemisphere}_{day:%Y%m%d}_concentration_v4.0.tif"
    month = f"{day.month:02d}_{_MONTHS[day.month - 1]}"
    return f"{BASE}/{folder}/daily/geotiff/{day.year}/{month}/{name}"


def web_fetch(http: httpx.Client, pause: float = PAUSE, attempts: int = 4) -> Fetch:
    def fetch(url: str) -> bytes | None:
        time.sleep(pause)
        for attempt in range(1, attempts + 1):
            try:
                answer = http.get(url, follow_redirects=True)
                if answer.status_code == 404:
                    return None
                answer.raise_for_status()
                return answer.content
            except (httpx.TransportError, httpx.HTTPStatusError):
                if attempt == attempts:
                    raise
                time.sleep(5 * attempt)
        raise AssertionError("unreachable")

    return fetch


@dataclass(frozen=True)
class Held:
    """A file of the provider's as it was retrieved."""

    name: str
    url: str
    sha256: str
    retrieved_at: str
    size: int
    body: bytes

    def input(self) -> dict:
        return {"file": self.name, "sha256": self.sha256}


def keep(folder: Path, url: str, body: bytes) -> Held:
    """The file, unchanged, under its name and digest, with a line of the manifest."""
    name = url.rsplit("/", 1)[1]
    digest = hashlib.sha256(body).hexdigest()
    stem, suffix = name.rsplit(".", 1)
    retrieved = datetime.now(timezone.utc).isoformat()
    folder.mkdir(parents=True, exist_ok=True)
    stored = folder / f"{stem}.{digest[:12]}.{suffix}"
    if not stored.exists() or stored.stat().st_size != len(body):
        dayfile._publish(folder, stored.name, body)
        line = {
            "file": stored.name,
            "url": url,
            "sha256": digest,
            "bytes": len(body),
            "retrieved_at": retrieved,
        }
        with (folder / "manifest.jsonl").open("a", encoding="utf-8") as out:
            out.write(json.dumps(line) + "\n")
    return Held(name, url, digest, retrieved, len(body), body)


def _required(fetch: Fetch, url: str) -> bytes:
    body = fetch(url)
    if body is None:
        raise LookupError(f"the provider has no {url.rsplit('/', 1)[1]}")
    return body


def _baseline_days(month: int, day: int) -> list[list[date]]:
    """For each year of the baseline, the days that may stand for this one: itself, the next and
    the one before, as the satellite gave one day in two before mid 1987."""
    out = []
    for year in range(data.BASE_FIRST, data.BASE_LAST + 1):
        try:
            at = date(year, month, day)
        except ValueError:
            at = date(year, month, day - 1)
        out.append([at, at + timedelta(days=1), at - timedelta(days=1)])
    return out


def usual_of(root: Path, month: int, day: int, fetch: Fetch) -> tuple[dict, list[dict]]:
    """``(shares, inputs)``: for each hemisphere, in how many of the baseline's years each cell
    held ice on this day of the year. Counted once, then read."""
    folder = root / "nsidc" / "usual"
    stem = f"{month:02d}{day:02d}"
    marker, held = folder / f"{stem}.json", folder / f"{stem}.npz"
    if marker.is_file() and held.is_file():
        found = json.loads(marker.read_bytes())
        if found["method"] == METHOD_VERSION:
            with np.load(held) as arrays:
                return {h: arrays[h] for h in data.GRIDS}, found["inputs"]
    staging = folder / f"{stem}.fetching"
    staging.mkdir(parents=True, exist_ok=True)
    shares, inputs = {}, []
    for hemisphere, grid in data.GRIDS.items():
        maps = []
        for candidates in _baseline_days(month, day):
            for at in candidates:
                url = map_url(hemisphere, at)
                staged = staging / url.rsplit("/", 1)[1]
                body = staged.read_bytes() if staged.is_file() else fetch(url)
                if body is None:
                    continue
                cells = data.read_map(body, grid)
                if not staged.is_file():
                    dayfile._publish(staging, staged.name, body)
                maps.append(cells)
                inputs.append({"file": staged.name, "sha256": hashlib.sha256(body).hexdigest()})
                break
        if len(maps) < USUAL_MAPS:
            raise CheckFailed(f"only {len(maps)} maps of {stem} in {hemisphere}")
        shares[hemisphere] = data.usual_share(maps)
    buffer = io.BytesIO()
    np.savez_compressed(buffer, **shares)
    dayfile._publish(folder, held.name, buffer.getvalue())
    found = {"method": METHOD_VERSION, "inputs": inputs}
    dayfile._publish(folder, marker.name, json.dumps(found, indent=1).encode("utf-8"))
    shutil.rmtree(staging)
    return shares, inputs


def published_day(out: Path) -> date | None:
    """The day of the bundle that stands."""
    try:
        rev = json.loads((out / ID / "current.json").read_bytes())["rev"]
        return date.fromisoformat(json.loads((out / ID / rev / "data.json").read_bytes())["shown"])
    except FileNotFoundError:
        return None


def build(root: Path, out: Path, fetch: Fetch) -> tuple[built.Bundle, list[Held]]:
    """The bundle of the newest day the provider's tables all reach, written under its revision.
    Nothing is named as current here."""
    raw = root / "raw" / "nsidc"
    tables: dict[str, dict[str, Held]] = {}
    for h in data.GRIDS:
        tables[h] = {k: keep(raw, u, _required(fetch, u)) for k, u in table_urls(h).items()}
    daily = {h: data.read_daily(t["daily"].body.decode("utf-8")) for h, t in tables.items()}
    climatology = {
        h: data.read_climatology(t["climatology"].body.decode("utf-8")) for h, t in tables.items()
    }
    regions = {
        h: data.read_regions(
            t["regions"].body, [sheet for side, sheet in data.SEAS.values() if side == h]
        )
        for h, t in tables.items()
    }
    day = min(
        [max(v) for v in daily.values()]
        + [data.newest_in(sheet) for book in regions.values() for sheet in book.values()]
    )
    before = published_day(out)
    if before and day < before:
        raise CheckFailed(f"the newest day would go back from {before} to {day}")
    for h in data.GRIDS:
        if day not in daily[h] or day.timetuple().tm_yday not in climatology[h]:
            raise CheckFailed(f"{h}: the tables hold no value or no usual for {day}")

    maps = {h: keep(raw, map_url(h, day), _required(fetch, map_url(h, day))) for h in data.GRIDS}
    shares, usual_inputs = usual_of(root, day.month, day.day, fetch)

    poles, fields, grids = {}, [], {}
    for h, grid in data.GRIDS.items():
        areas = data.cell_areas(grid)
        cells = data.read_map(maps[h].body, grid)
        extent, published = data.extent_of(cells, areas), daily[h][day]
        if abs(extent - published) > EXTENT_TOLERANCE:
            raise CheckFailed(
                f"{h}: the map of {day} holds {extent:.3f} million km2, the table {published:.3f}"
            )
        if not 1 <= published <= 25:
            raise CheckFailed(f"{h}: an extent of {published} million km2")
        usual = data.usual_extent(shares[h], cells, areas)
        median = climatology[h][day.timetuple().tm_yday]["p50"]
        if abs(usual - median) > USUAL_TOLERANCE:
            raise CheckFailed(
                f"{h}: {usual:.2f} million km2 usually ice by the maps, {median:.2f} by the table"
            )
        poles[h] = data.pole(h, daily[h], regions[h], day)
        poles[h]["usual-from-maps"] = round(usual, 3)
        poles[h]["beyond"] = round(data.beyond_usual(shares[h], cells, areas), 3)
        fields += data.map_fields(cells, shares[h], shelves=h == "S")
        grids[h] = {
            "columns": grid.columns,
            "rows": grid.rows,
            "x0": grid.x0,
            "y0": grid.y0,
            "cell": grid.cell,
        }

    listed = [t.input() for h in tables for t in tables[h].values()]
    listed += [m.input() for m in maps.values()] + usual_inputs
    record_of = {"product": ID, "method": {"version": METHOD_VERSION}, "inputs": listed}
    manifest = (json.dumps(record_of, indent=1) + "\n").encode("utf-8")
    rev = hashlib.sha256(manifest).hexdigest()[:16]
    said = {
        "id": ID,
        "shown": day.isoformat(),
        "baseline": [data.BASE_FIRST, data.BASE_LAST],
        "poles": poles,
        "map": grids,
    }
    folder = out / ID / rev
    folder.mkdir(parents=True, exist_ok=True)
    body = gzip.compress(b"".join(f.tobytes() for f in fields), compresslevel=9, mtime=0)
    dayfile._publish(folder, f"frames-{day.year}.bin.gz", body)
    dayfile._publish(folder, "data.json", json.dumps(said, separators=(",", ":")).encode("utf-8"))
    dayfile._publish(folder, "manifest.json", manifest)
    held = [t for h in tables for t in tables[h].values()] + list(maps.values())
    return built.Bundle(ID, rev, folder, manifest, []), held


def record(conn, bundle: built.Bundle, held: list[Held]) -> int:
    """The dataset's row and the bundle's evidence record, its manifest. What the row says of
    showing is changed only by ``dataset-show``."""
    from sqlalchemy.dialects.postgresql import insert

    described = {
        "title": TITLE,
        "short_name": SHORT_NAME,
        "doi": DOI,
        "landing_url": LANDING_URL,
        "licence": LICENCE,
        "licence_url": LICENCE_URL,
        "credit_text": CREDIT,
        "cadence": "daily",
    }
    conn.execute(
        insert(ocean_dataset)
        .values(provider=PROVIDER, dataset_id=DATASET_ID, **described)
        .on_conflict_do_update(index_elements=["provider", "dataset_id"], set_=described)
    )
    shown = date.fromisoformat(json.loads((bundle.folder / "data.json").read_bytes())["shown"])
    digest = hashlib.sha256(bundle.manifest).hexdigest()
    name = f"{bundle.id}.{bundle.rev[:12]}.json"
    conn.execute(
        insert(ocean_evidence)
        .values(
            kind="observation",
            dataset_id=DATASET_ID,
            dataset_version=VERSION,
            dataset_doi=DOI,
            variables="extent,concentration",
            file_name=name,
            source_url=BASE,
            # The provider may still change its newest days.
            product_state="preliminary",
            retrieved_at=max(datetime.fromisoformat(item.retrieved_at) for item in held),
            size_bytes=len(bundle.manifest),
            sha256=digest,
            period_start=date(1978, 10, 26),
            period_end=shown,
            method_version=METHOD_VERSION,
            climatology=f"{data.BASE_FIRST}-{data.BASE_LAST}",
        )
        .on_conflict_do_nothing(constraint="ocean_evidence_file_sha")
    )
    return conn.execute(
        select(ocean_evidence.c.id).where(
            ocean_evidence.c.file_name == name, ocean_evidence.c.sha256 == digest
        )
    ).scalar_one()


def publish(root: Path, fetch: Fetch) -> int:
    """One run: builds, records and names the revision, the pointer last. Returns 1 when a new
    revision stands and 0 when the inputs are those of the one that does."""
    from podcast_scraper.db.engines import rw_engine

    out = built.bundles_dir(root)
    try:
        current = json.loads((out / ID / "current.json").read_bytes())["rev"]
    except FileNotFoundError:
        current = None
    bundle, held = build(root, out, fetch)
    with rw_engine().begin() as conn:
        evidence_id = record(conn, bundle, held)
    # Named again where nothing is new: a database made anew holds other ids than the pointer.
    built.point(out, bundle, evidence_id)
    built.prune(out / ID, bundle.rev)
    return int(bundle.rev != current)


def parse(argv) -> argparse.Namespace:
    ns = argparse.ArgumentParser(prog="podcast_scraper sea-ice").parse_args(list(argv))
    ns.command = "sea-ice"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    root = oisst.data_dir()
    changed: list[int] = []

    def work(_: date) -> int:
        with httpx.Client(headers={"User-Agent": USER_AGENT}, timeout=120) as http:
            changed.append(publish(root, web_fetch(http)))
        return changed[-1]

    job = runs.Job(name=JOB, dataset_id=DATASET_ID, work=work, max_attempts=2)
    try:
        ran = runs.run(job, [datetime.now(timezone.utc).date()])
    except (LookupError, ValueError, OSError, httpx.HTTPError) as exc:
        log.error("sea-ice: %s", exc)
        return 1
    if ran is None:
        log.info("sea-ice: another process is running it")
    else:
        log.info("sea-ice: %s", "published" if changed[-1] else "nothing new")
    return 0
