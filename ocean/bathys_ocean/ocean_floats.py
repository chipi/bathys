"""The product ``ocean-floats`` (RFC-023) and its command: how many Argo floats sent a profile in
the
30 days to each day from 2020, and where each last surfaced. "What we watch" reads it.

It reads the newest profile index that ``argo-index`` kept, which holds every dated profile, with
that command's own reading and window. The newest day's number is the one that command stores.
Profiles that arrive late raise past days' numbers, so the history follows the index.
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import logging
from datetime import date, datetime, timedelta
from pathlib import Path

import numpy as np

from . import argo, interactive_build as built, products, watch
from .products import CheckFailed

ID = "ocean-floats"
METHOD_VERSION = "ocean-floats-v1"
#: The first day of the product's history.
FIRST = date(2020, 1, 1)
#: Who measures, and how many days a profile usually takes to reach the index.
PROVIDER, DELAY_DAYS = "Argo", 1
ARGO = watch.Source(name="The Argo programme", url="https://argo.ucsd.edu", says=argo.LICENCE)


def method() -> dict:
    return {"version": METHOD_VERSION, "window-days": argo.WINDOW_DAYS, "page": 2}


def counts(days: dict[str, set[date]], first: date, last: date) -> list[int]:
    """The floats with a dated profile in the window that ends on each day from ``first`` to
    ``last``."""
    length = (last - first).days + 1
    change = np.zeros(length + 1, np.int64)
    window = argo.WINDOW_DAYS
    for held in days.values():
        covered = -1
        for day in sorted(held):
            start = (day - first).days
            # From the day of the profile, or from where the float is already counted.
            low, high = max(start, covered + 1, 0), min(start + window - 1, length - 1)
            if low <= high:
                change[low] += 1
                change[high + 1] -= 1
                covered = high
    return np.cumsum(change[:length]).tolist()


def build(
    out: Path,
    index_file: Path,
    retrieved_at: datetime,
    sea: np.ndarray,
) -> built.Bundle:
    """The bundle of the profile index in ``index_file``. ``sea`` is the sea cells of a daily
    file, under the small map's dots."""
    with index_file.open("rb") as content:
        sha = hashlib.file_digest(content, "sha256").hexdigest()
    before = products.current(out, ID)
    if before and before.said()["method"] == products.method_of(method()):
        if before.said()["index"]["sha256"] == sha:
            return built.Bundle(ID, before.rev, before.folder, before.manifest, [])
    index = argo.read_index(index_file, history=True)
    last = index.count.last
    if before and before.data["last"] > last.isoformat():
        raise CheckFailed(f"the newest day would go back from {before.data['last']}")
    found = counts(index.days, FIRST, last)
    if found[-1] != index.count.floats:
        raise CheckFailed(f"{found[-1]} floats counted on {last}, not {index.count.floats}")

    # The floats of the counted days that have a position: ``argo-index`` keeps positions from one
    # day further back.
    placed = {k: p for k, p in index.floats.items() if p.profiled_at.date() >= index.count.first}
    if len(placed) + index.count.without_position != found[-1]:
        raise CheckFailed(f"{len(placed)} floats placed and {index.count.without_position} not")
    dots = np.zeros(sea.shape, np.uint8)
    for position in placed.values():
        row = min(int((position.lat + 90) * 4), sea.shape[0] - 1)
        column = int((position.lon % 360) * 4) % sea.shape[1]
        dots[max(row - 1, 0) : row + 2, max(column - 1, 0) : column + 2] = 1
    grid = watch.small_grid(dots, sea | (dots == 1))
    dates = [FIRST + timedelta(days=k) for k in range(len(found))]
    data = {
        "first": FIRST.isoformat(),
        "last": last.isoformat(),
        "dates": [d.isoformat() for d in dates],
        "counts": found,
    }
    page = _page(dict(zip(dates, found)), index, placed, retrieved_at, grid)
    data["watch"] = watch.stored(page)
    files = {watch.MAP_FILE: gzip.compress(grid.tobytes(), compresslevel=9, mtime=0)}
    extra = {"index": {"file": index_file.name, "sha256": sha}}
    return products.write_days(out, ID, method(), [], data, files, extra)


def _page(
    held: dict[date, int],
    index: argo.Index,
    placed: dict[str, argo.Position],
    retrieved_at: datetime,
    grid: np.ndarray,
) -> watch.Stored:
    """What "What we watch" says of the product (``watch``)."""
    day = index.count.last
    # A dot is the last position known: these floats' newest report gave none.
    older = sum(index.latest[name] > at.profiled_at for name, at in placed.items())
    sentence = f"Where each float that reported in the 30 days to {watch.long_day(day)} surfaced."
    classes = ("where a float last surfaced",)
    points = [
        watch.Point(lon=round(p.lon, 2), lat=round(p.lat, 2), code=1, name=platform)
        for platform, p in sorted(placed.items())
    ]
    marks = [watch.extreme("highest", "floats", held)]
    before = watch.a_year_before(day)
    if before in held:
        marks.append(watch.Mark(key="year-before", series="floats", value=held[before], day=before))
    days = sorted(held)
    return watch.Stored(
        today=watch.Said(
            id=ID,
            question="Where are the floats that reported lately?",
            value=held[day],
            unit="count",
            subject="Argo floats of the last 30 days",
            day=day,
            newest_input_day=day,
            last_loaded=retrieved_at.date(),
            lag_days=0,
            preliminary=True,
            facts=[
                watch.Fact(
                    key="without-position",
                    value=index.count.without_position,
                    unit="count",
                    day=day,
                ),
                watch.Fact(key="older-position", value=older, unit="count", day=day),
            ],
            method_version=METHOD_VERSION,
            published_at=watch.now(),
            provider=PROVIDER,
            provider_delay_days=DELAY_DAYS,
        ),
        history=watch.History(
            series=[
                watch.Series(
                    key="floats",
                    name="Floats with a profile in the 30 days",
                    choice="count",
                    unit="count",
                    first=days[0],
                    values=[held[d] for d in days],
                )
            ],
            preliminary=[],
            marks=marks,
        ),
        map=watch.small_map(grid, day, classes, sentence, points),
        citation=watch.citation(
            "Ocean floats",
            "floats with a profile in 30 days",
            METHOD_VERSION,
            day,
            retrieved_at,
            f"{held[day]:,} floats",
            source=argo.CREDIT,
            credited=f"Argo (2000), SEANOE, https://doi.org/{argo.DOI}",
            url=argo.LANDING_URL,
            licence=argo.LICENCE,
        ),
        method=watch.method(METHOD_VERSION, FIRST, (ARGO,)),
        # The list draws the grid alone: thousands of points would weigh more than the rest of it.
        drawing=watch.MapDrawing(info=watch.small_map(grid, day, classes, sentence)),
    )


def newest_index(root: Path) -> tuple[Path, datetime]:
    """The newest profile index kept, and when it was fetched."""
    folder = root / "raw" / "argo"
    try:
        lines = (folder / argo.MANIFEST).read_text(encoding="utf-8").splitlines()
    except FileNotFoundError as exc:
        raise LookupError("no profile index is held; run argo-index") from exc
    newest = max((json.loads(line) for line in lines), key=lambda line: line["retrieved_at"])
    return folder / newest["file"], datetime.fromisoformat(newest["retrieved_at"])


def _sea(root: Path, day: date) -> np.ndarray:
    """The sea cells of the newest daily file, for the map's land; all sea where none is held."""
    held = built.inputs(root, day, 1)
    if not held:
        return np.ones((built.LAT.size, built.LON.size), bool)
    return np.isfinite(built.read_field(held[-1].path, "sst"))


def record(conn, bundle: built.Bundle) -> int:
    """The bundle's evidence record, its manifest, under the Argo index's dataset."""
    from sqlalchemy import select
    from sqlalchemy.dialects.postgresql import insert

    from .tables import ocean_evidence

    digest = hashlib.sha256(bundle.manifest).hexdigest()
    name = f"{bundle.id}.{bundle.rev[:12]}.json"
    said = json.loads((bundle.folder / "data.json").read_bytes())
    conn.execute(
        insert(ocean_evidence)
        .values(
            kind="record",
            dataset_id=argo.DATASET_ID,
            dataset_version=said["last"].replace("-", ""),
            dataset_doi=argo.DOI,
            variables="date,latitude,longitude",
            file_name=name,
            source_url=argo.URL,
            retrieved_at=datetime.fromisoformat(said["watch"]["citation"]["retrieved_at"]),
            size_bytes=len(bundle.manifest),
            sha256=digest,
            period_start=date.fromisoformat(said["first"]),
            period_end=date.fromisoformat(said["last"]),
            method_version=METHOD_VERSION,
        )
        .on_conflict_do_nothing(constraint="ocean_evidence_file_sha")
    )
    return conn.execute(
        select(ocean_evidence.c.id).where(
            ocean_evidence.c.file_name == name, ocean_evidence.c.sha256 == digest
        )
    ).scalar_one()


parse = products.parser(ID)


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    def made(root: Path, day: date) -> built.Bundle:
        index_file, retrieved_at = newest_index(root)
        return build(built.bundles_dir(root), index_file, retrieved_at, _sea(root, day))

    return products.run_held(ID, log, made, record_of=record, dataset_id=argo.DATASET_ID)
