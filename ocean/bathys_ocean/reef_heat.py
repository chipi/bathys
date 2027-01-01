"""The reef heat product (RFC-023) and its job, the command ``reef-heat``.

A run reads NOAA Coral Reef Watch's degree heating weeks at our reefs: the yearly maxima since
1986, the monthly maxima of the current year, each day of the current month, and the newest day's
alert level and map. It publishes one bundle, ``interactive/reef-heat/{rev}/``, served by the two
routes of RFC-022. The revision is the digest of a manifest of every input's SHA-256 and of the
reefs, so a run that finds nothing new publishes nothing.

A file of a year, a month or an earlier day is fetched once, read and removed; what is kept of it
is its digest and its value at each reef (``crw/values/``). So a run takes up where it stopped,
and a reef that is new to the content has the old files fetched again. The newest day's two files
are kept unchanged under ``raw/crw/``.
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import logging
import time
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Callable, Sequence

import httpx

from . import (
    dayfile,
    interactive_build as built,
    products,
    reef_heat_data as data,
    roots,
    values,
    watch,
)

ID = "reef-heat"
JOB = "reef-heat"
METHOD_VERSION = "reef-heat-v1"
BASE = "https://www.star.nesdis.noaa.gov/pub/socd/mecb/crw/data/5km/v3.1_op/nc/v1.0"
USER_AGENT = "bathys-data/1.0"
#: Seconds between two requests to the provider.
PAUSE = 0.5
#: How many days back the newest day is looked for.
LOOK_BACK = 14

PROVIDER = "NOAA Coral Reef Watch"
DATASET_ID = "noaa-crw-5km-v3.1"
VERSION = "3.1"
TITLE = "Daily Global 5km Satellite Coral Bleaching Heat Stress Products, Version 3.1"
SHORT_NAME = "NOAA Coral Reef Watch"
LANDING_URL = "https://coralreefwatch.noaa.gov/product/5km/index.php"
LICENCE = "Public domain; may be distributed freely, with credit"
METHOD_URL = "https://coralreefwatch.noaa.gov/product/5km/methodology.php"
LICENCE_URL = "https://coralreefwatch.noaa.gov/satellite/docs/recommendations_crw_citation.php"
CREDIT = (
    "NOAA Coral Reef Watch. 2018, updated daily. NOAA Coral Reef Watch Version 3.1 Daily Global "
    "5km Satellite Coral Bleaching Degree Heating Week Product. College Park, Maryland, USA: "
    f"NOAA Coral Reef Watch. {LANDING_URL}"
)

DATASET = products.Dataset(
    provider=PROVIDER,
    dataset_id=DATASET_ID,
    version=VERSION,
    title=TITLE,
    short_name=SHORT_NAME,
    landing_url=LANDING_URL,
    licence=LICENCE,
    licence_url=LICENCE_URL,
    credit_text=CREDIT,
    cadence="daily",
    doi=None,
)

#: ``url`` written to ``path``; False where the provider has no such file.
Fetch = Callable[[str, Path], bool]


CheckFailed = products.CheckFailed


def daily_url(kind: str, day: date) -> str:
    folder, name = {"dhw": ("dhw", "dhw"), "alert": ("baa-max-7d", "baa-max-7d")}[kind]
    return f"{BASE}/daily/{folder}/{day.year}/ct5km_{name}_v3.1_{day:%Y%m%d}.nc"


def month_url(year: int, month: int) -> str:
    return f"{BASE}/monthly/{year}/ct5km_dhw-max_v3.1_{year}{month:02d}.nc"


def year_url(year: int) -> str:
    return f"{BASE}/annual/ct5km_dhw-max_v3.1_{year}.nc"


def web_fetch(http: httpx.Client, pause: float = PAUSE, attempts: int = 4) -> Fetch:
    def fetch(url: str, path: Path) -> bool:
        time.sleep(pause)
        part = path.with_name(path.name + ".part")
        for attempt in range(1, attempts + 1):
            try:
                with http.stream("GET", url, follow_redirects=True) as answer:
                    if answer.status_code == 404:
                        return False
                    answer.raise_for_status()
                    with part.open("wb") as out:
                        for chunk in answer.iter_bytes():
                            out.write(chunk)
                part.replace(path)
                return True
            except (httpx.TransportError, httpx.HTTPStatusError):
                part.unlink(missing_ok=True)
                if attempt == attempts:
                    raise
                time.sleep(5 * attempt)
        raise AssertionError("unreachable")

    return fetch


def _sha(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as file:
        for block in iter(lambda: file.read(1 << 20), b""):
            digest.update(block)
    return digest.hexdigest()


@dataclass(frozen=True)
class Read:
    """What is kept of a file of the provider's."""

    name: str
    sha256: str
    retrieved_at: str
    values: dict[str, float]

    def input(self) -> dict:
        return {"file": self.name, "sha256": self.sha256}


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _complete(values: dict, reefs: Sequence[data.Reef], name: str) -> None:
    empty = [r.id for r in reefs if values.get(r.key) is None]
    if empty:
        raise CheckFailed(f"{name} holds no sea at {', '.join(empty)}")


def values_of(
    root: Path, url: str, reefs: Sequence[data.Reef], fetch: Fetch, day: date | None = None
) -> Read | None:
    """A file's values at the reefs: the kept ones, else fetched, read, kept and the file removed.
    None where the provider has no such file."""
    name = url.rsplit("/", 1)[1]
    folder = root / "crw" / "values"
    kept = folder / f"{name}.json"
    if kept.is_file():
        found = json.loads(kept.read_bytes())
        if found["method"] == METHOD_VERSION and all(r.key in found["values"] for r in reefs):
            return Read(name, found["sha256"], found["retrieved_at"], found["values"])
    staging = root / "crw" / "fetching"
    staging.mkdir(parents=True, exist_ok=True)
    path = staging / name
    if not path.is_file() and not fetch(url, path):
        return None
    try:
        if day is not None and data.day_of(path) != day:
            raise CheckFailed(f"{name} is of {data.day_of(path)}")
        values = data.at_reefs(path, data.DHW, reefs)
    except (OSError, ValueError):
        # A file that cannot be read is fetched again by the next run.
        path.unlink(missing_ok=True)
        raise
    _complete(values, reefs, name)
    found = {
        "method": METHOD_VERSION,
        "url": url,
        "sha256": _sha(path),
        "bytes": path.stat().st_size,
        "retrieved_at": _now(),
        "values": values,
    }
    folder.mkdir(parents=True, exist_ok=True)
    dayfile._publish(folder, kept.name, json.dumps(found, indent=1).encode("utf-8"))
    path.unlink()
    return Read(name, found["sha256"], found["retrieved_at"], values)


def _newest(root: Path, fetch: Fetch, today: date) -> tuple[date, dict[str, Path]]:
    """The newest day of which the provider holds the heat and the alert, its two files kept."""
    raw = root / "raw" / "crw"
    raw.mkdir(parents=True, exist_ok=True)
    for back in range(1, LOOK_BACK + 1):
        day = today - timedelta(days=back)
        paths = {}
        for kind in ("dhw", "alert"):
            url = daily_url(kind, day)
            path = raw / url.rsplit("/", 1)[1]
            if not path.is_file() and not fetch(url, path):
                break
            try:
                if data.day_of(path) != day:
                    raise CheckFailed(f"{path.name} is of {data.day_of(path)}")
            except (OSError, ValueError):
                path.unlink(missing_ok=True)
                raise
            paths[kind] = path
        if len(paths) == 2:
            return day, paths
    raise LookupError(f"the provider holds no day of the {LOOK_BACK} before {today}")


def published_day(out: Path) -> date | None:
    """The day of the bundle that stands."""
    try:
        rev = json.loads((out / ID / "current.json").read_bytes())["rev"]
        return date.fromisoformat(json.loads((out / ID / rev / "data.json").read_bytes())["shown"])
    except FileNotFoundError:
        return None


def _required(found: Read | None, url: str) -> Read:
    if found is None:
        raise LookupError(f"the provider has no {url.rsplit('/', 1)[1]}")
    return found


def _page(day: date, reefs: list[dict], share: float, grid, fetched: datetime) -> watch.Stored:
    """What "What we watch" says of the product (``watch``)."""
    hot = sorted((r for r in reefs if r["now"] >= data.DYING), key=lambda r: (-r["now"], r["id"]))
    facts = [
        watch.Fact(key="reef-at-eight", value=r["now"], unit="weeks", day=day, subject=r["id"])
        for r in hot
    ]
    facts.append(watch.Fact(key="share-tropics", value=share, unit="%", day=day))
    first = date(data.FIRST_YEAR, 1, 1)

    def series(key: str, name: str, choice: str, unit: str, values: list) -> watch.Series:
        return watch.Series(
            key=key, name=name, choice=choice, unit=unit, step="year", first=first, values=values
        )

    def counted(level: float) -> list[int]:
        return [sum(year >= level for year in of) for of in zip(*(r["years"] for r in reefs))]

    history = [
        series("at-four", "Reefs at 4 heat weeks or more", "all", "count", counted(data.BLEACHING)),
        series("at-eight", "Reefs at 8 heat weeks or more", "all", "count", counted(data.DYING)),
        *(series(r["id"], r["short"], "reef", "weeks", r["years"]) for r in reefs),
    ]
    points = [
        watch.Point(lon=r["lon"], lat=r["lat"], name=r["short"], code=data.class_of(r["now"]))
        for r in reefs
    ]
    of_map = watch.small_map(
        grid,
        day,
        ("4 heat weeks or more", "8 or more", "12 or more"),
        f"The heat of {watch.long_day(day)} in heat weeks, with our reefs.",
        points,
    )
    return watch.Stored(
        today=watch.Said(
            id=ID,
            question="How long have our reefs been too warm?",
            value=len(hot),
            of=len(reefs),
            unit="count",
            subject="our reefs",
            day=day,
            newest_input_day=day,
            last_loaded=fetched.date(),
            lag_days=0,
            preliminary=True,
            facts=facts,
            method_version=METHOD_VERSION,
            published_at=watch.now(),
            provider=SHORT_NAME,
            provider_delay_days=1,
        ),
        history=watch.History(series=history, preliminary=[], marks=[]),
        map=of_map,
        citation=watch.citation(
            "Reef heat",
            "our reefs, degree heating weeks",
            METHOD_VERSION,
            day,
            fetched,
            f"{len(hot)} of {len(reefs)} reefs at 8 heat weeks or more",
            source=CREDIT,
            credited=f"{SHORT_NAME}, version {VERSION}.",
            url=LANDING_URL,
            licence=LICENCE,
        ),
        method=watch.method(
            METHOD_VERSION,
            first,
            (
                watch.Source(name=TITLE, url=LANDING_URL, says=LICENCE),
                watch.Source(
                    name="Coral Reef Watch, how the heat stress is worked out",
                    url=METHOD_URL,
                    says="",
                ),
            ),
        ),
        drawing=watch.MapDrawing(info=of_map),
    )


def build(
    root: Path, out: Path, fetch: Fetch, reefs: Sequence[data.Reef], today: date
) -> tuple[built.Bundle, str]:
    """The bundle of the newest day, written under its revision, and when its newest input was
    retrieved. Nothing is named as current here."""
    if not reefs:
        raise CheckFailed("the content holds no reef with a position")
    if len({r.id for r in reefs}) != len(reefs):
        raise CheckFailed("two reefs share an id")
    day, newest = _newest(root, fetch, today)
    before = published_day(out)
    if before and day < before:
        raise CheckFailed(f"the newest day would go back from {before} to {day}")

    held: list[Read] = []

    def read(url: str, of: date | None = None) -> Read | None:
        found = values_of(root, url, reefs, fetch, of)
        if found:
            held.append(found)
        return found

    def days(year: int, month: int, last: int) -> list[Read]:
        return [
            _required(read(daily_url("dhw", at), at), daily_url("dhw", at))
            for at in (date(year, month, k) for k in range(1, last + 1))
        ]

    def months(year: int, through: int) -> list[tuple[int, list[Read]]]:
        """Each month's files: the month's own maxima, else, for a month just ended whose file is
        not yet out, its days."""
        found = []
        for month in range(1, through + 1):
            whole = read(month_url(year, month))
            if whole:
                found.append((month, [whole]))
            else:
                end = date(year + month // 12, month % 12 + 1, 1) - timedelta(days=1)
                found.append((month, days(year, month, end.day)))
        return found

    years: list[list[Read]] = []
    for year in range(data.FIRST_YEAR, day.year):
        whole = read(year_url(year))
        # A year just ended may not have its own file yet.
        years.append([whole] if whole else [f for _, files in months(year, 12) for f in files])
    current = months(day.year, day.month - 1) + [(day.month, days(day.year, day.month, day.day))]

    now = data.at_reefs(newest["dhw"], data.DHW, reefs)
    alert = data.at_reefs(newest["alert"], data.ALERT, reefs)
    _complete(now, reefs, newest["dhw"].name)
    _complete(alert, reefs, newest["alert"].name)
    share, grid, described = data.field_of(newest["dhw"])
    day_inputs = [{"file": p.name, "sha256": _sha(p)} for p in newest.values()]

    said_reefs = []
    for reef in reefs:
        k = reef.key
        yearly = [max(f.values[k] for f in files) for files in years]
        by_month = [(max(f.values[k] for f in files), m) for m, files in current]
        # The first month that reached the year's most.
        peak, month = max(by_month, key=lambda item: (item[0], -item[1]))
        if now[k] > peak:
            raise CheckFailed(f"{reef.id}: the day's {now[k]} is over the year's {peak}")
        sea, ocean = data.sea_of(reef.lon, reef.lat)
        said_reefs.append(
            {
                "id": reef.id,
                "name": reef.name,
                "short": reef.short,
                "lon": reef.lon,
                "lat": reef.lat,
                "sea": sea,
                "ocean": ocean,
                "now": now[k],
                "alert": int(alert[k]),
                "peak-month": month,
                "years": [*yearly, peak],
            }
        )

    places = json.dumps([[r.id, r.name, r.short, r.lon, r.lat] for r in reefs]).encode("utf-8")
    listed = [f.input() for f in held] + day_inputs
    listed.append({"file": "places", "sha256": hashlib.sha256(places).hexdigest()})
    record_of = {"product": ID, "method": {"version": METHOD_VERSION}, "inputs": listed}
    manifest, _ = products.manifest_bytes(record_of)
    said = {
        "id": ID,
        "shown": day.isoformat(),
        "first": data.FIRST_YEAR,
        "share": share,
        "events": data.EVENTS,
        "map": described,
        "reefs": said_reefs,
    }
    body = gzip.compress(grid.tobytes(), compresslevel=9, mtime=0)
    text = json.dumps(said, separators=(",", ":"), ensure_ascii=False)
    small = data.classes_of(newest["dhw"])
    fetched = datetime.fromisoformat(max(f.retrieved_at for f in held))
    page = _page(day, said_reefs, share, small, fetched)
    files = {
        f"frames-{day.year}.bin.gz": body,
        watch.MAP_FILE: gzip.compress(small.tobytes(), compresslevel=9, mtime=0),
        watch.PAGE_FILE: json.dumps(watch.stored(page), separators=(",", ":")).encode("utf-8"),
    }
    made = products.publish_files(out, ID, manifest, text.encode("utf-8"), files)
    # Older days' files are not needed again: their digests stand in the manifests.
    for old in (root / "raw" / "crw").iterdir():
        if old not in newest.values():
            old.unlink()
    retrieved = max([f.retrieved_at for f in held])
    return made, retrieved


def publish(
    root: Path, fetch: Fetch, reefs: Sequence[data.Reef] | None = None, today: date | None = None
) -> int:
    """One run: builds, records and names the revision, the pointer last. Returns 1 when a new
    revision stands and 0 when the inputs are those of the one that does, which is named again: a
    database made anew holds other ids than the pointer."""
    out = built.bundles_dir(root)
    before = products.current_rev(out, ID)
    bundle, retrieved = build(
        root,
        out,
        fetch,
        data.reefs_of(roots.content_dir()) if reefs is None else reefs,
        today or datetime.now(timezone.utc).date(),
    )
    said = json.loads((bundle.folder / "data.json").read_bytes())
    shown = date.fromisoformat(said["shown"])
    values.kept(
        {
            f"reef-heat-year:{reef['id']}": {
                str(said["first"] + i): weeks for i, weeks in enumerate(reef["years"])
            }
            for reef in said["reefs"]
        }
    )
    peaks = {f"reef-heat-peak-month:{reef['id']}": reef["peak-month"] for reef in said["reefs"]}
    values.add(peaks, str(shown.year))
    products.stand(
        out,
        bundle,
        DATASET,
        date(data.FIRST_YEAR, 1, 1),
        shown,
        product_state="preliminary",
        retrieved_at=datetime.fromisoformat(retrieved),
        variables="degree_heating_week,bleaching_alert_area",
        source_url=BASE,
    )
    return int(bundle.rev != before)


parse = products.parser(ID)


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    return products.run(ID, DATASET_ID, log, lambda root, http: publish(root, web_fetch(http)))
