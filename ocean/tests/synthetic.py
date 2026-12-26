"""TEST DATA, no part of the site: the synthetic event of step 6 and the invented area of step 11 of
RFC-017 with what they stand on, and made-up daily files and stacks on a tiny grid.

    python ocean/tests/synthetic.py insert|area|remove
"""

from __future__ import annotations

import gzip
import hashlib
import json
import sys
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any, Sequence

import numpy as np
from sqlalchemy import select
from sqlalchemy.engine import Connection

from bathys_ocean import climatology, dayfile, oisst
from bathys_ocean.tables import (
    ocean_dataset,
    ocean_detection_day,
    ocean_event,
    ocean_event_day,
    ocean_event_place,
    ocean_evidence,
    ocean_protected_area,
)

PROVIDER = "spike-test"
DATASET = "spike-test-synthetic"
EVENT_ID = "test-synthetic-heatwave"
REGION = "test-region"
AREA_ID = "test-area"
AREA_NAME = "TEST DATA: an invented area"
AREA_CATEGORY = "test-category"
# Drawn by hand in the open South Pacific, with a notch on the east side; no provider's outline.
AREA_RING = [
    [-130, -40],
    [-124, -41],
    [-120, -37],
    [-123, -36],
    [-121, -32],
    [-130, -32],
    [-130, -40],
]


# Rows from the south, columns east from 0 degrees, as in the source. False is land.
TINY_MASK = np.array(
    [
        [True, True, True, True, True, True],
        [True, False, False, True, True, True],
        [True, False, False, True, True, True],
        [True, True, True, True, True, False],
    ]
)
FULL_GRID = (720, 1440)


def on_full_grid(tiny: np.ndarray) -> np.ndarray:
    """``tiny`` in the south-west corner of the source's grid, the rest land, for the readers that
    refuse any other size."""
    full = np.full(FULL_GRID, np.nan)
    full[: tiny.shape[0], : tiny.shape[1]] = tiny
    return full


def ranked_stack(
    days: int, mask: np.ndarray = TINY_MASK, *, seed: int = 0
) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """``(stack, mean, p90)``: ``days`` values for each ocean cell, the hundredths from the cell's
    own base upward in a shuffled order, so that both statistics are known without computing them
    from the values. Land is NaN in all three."""
    rng = np.random.default_rng(seed)
    base = np.where(mask, 10 + np.arange(mask.size).reshape(mask.shape) / 100, np.nan)
    ranks = np.stack([rng.permutation(days) for _ in range(mask.size)], axis=1)
    stack = base + ranks.reshape(days, *mask.shape) / 100
    return stack, base + (days - 1) / 200, base + 0.9 * (days - 1) / 100


def source_name(day: date, state: str = "final") -> str:
    suffix = "_preliminary" if state == "preliminary" else ""
    return f"oisst-avhrr-v02r01.{day:%Y%m%d}{suffix}.nc"


def source_file(
    path: Path,
    day: date,
    sst: np.ndarray,
    *,
    anom: np.ndarray | None = None,
    err: np.ndarray | None = None,
    ice: np.ndarray | None = None,
) -> Path:
    """A daily file in the source's form on a grid of any size: int16 hundredths, fill -999,
    ``(time, zlev, lat, lon)``, cell centres from 89.875 S and 0.125 E. NaN in ``sst`` is land.
    Left out, ``anom`` is ``sst - 15``, ``err`` 0.25 on the sea and ``ice`` none."""
    import xarray as xr

    sea = np.isfinite(sst)
    planes = {
        "sst": sst,
        "anom": sst - 15 if anom is None else anom,
        "err": np.where(sea, 0.25, np.nan) if err is None else err,
        "ice": np.full(sst.shape, np.nan) if ice is None else ice,
    }
    dims = ("time", "zlev", "lat", "lon")
    data = xr.Dataset(
        {name: (dims, plane[None, None]) for name, plane in planes.items()},
        coords={
            "time": [np.datetime64(f"{day.isoformat()}T12:00")],
            "zlev": [0.0],
            "lat": -89.875 + 0.25 * np.arange(sst.shape[0]),
            "lon": 0.125 + 0.25 * np.arange(sst.shape[1]),
        },
    )
    packed = {"dtype": "int16", "scale_factor": 0.01, "_FillValue": -999}
    data.to_netcdf(path, encoding={name: packed for name in planes})
    return path


def raw_days(root: Path, days: Sequence[date], stack: np.ndarray, state: str = "final") -> Path:
    """One ``source_file`` for each day of ``stack`` under ``root/raw/oisst/YYYYMM/``, and a
    manifest line for each in the form the baseline's fetch writes; returns the manifest."""
    manifest = root / "raw" / "oisst" / "baseline-manifest.jsonl"
    for day, sst in zip(days, stack, strict=True):
        folder = root / "raw" / "oisst" / f"{day:%Y%m}"
        folder.mkdir(parents=True, exist_ok=True)
        path = source_file(folder / source_name(day, state), day, sst)
        line = {
            "day": day.isoformat(),
            "file": path.name,
            "url": f"https://example.org/test-data/{path.name}",
            "state": state,
            "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
            "bytes": path.stat().st_size,
            "retrieved_at": "2000-01-01T00:00:00+00:00",
        }
        with manifest.open("a", encoding="utf-8") as out:
            out.write(json.dumps(line) + "\n")
    return manifest


def threshold_set(root: Path, baseline: str, mean: np.ndarray, p90: np.ndarray) -> Path:
    """A made-up threshold set in the build's layout: ``mean`` and ``p90`` for the 366 days of
    year, first axis, or one grid for all of them. Returns the set's folder."""
    folder = climatology.method_dir(root, baseline)
    target = folder / "sets" / "test-set"
    (target / "clim").mkdir(parents=True, exist_ok=True)
    shape = (366, *np.shape(p90)[-2:])
    means, p90s = (np.broadcast_to(values, shape).astype(np.float32) for values in (mean, p90))
    files = {}
    for doy in range(1, 367):
        name = f"clim/{doy:03d}.npz"
        np.savez_compressed(target / name, mean=means[doy - 1], p90=p90s[doy - 1])
        files[name] = hashlib.sha256((target / name).read_bytes()).hexdigest()
    document = json.dumps({"set": target.name, "climatology": baseline, "files": files})
    for manifest in (target / "manifest.json", folder / "manifest.json"):
        manifest.write_text(document)
    return target


def argo_line(
    platform: int,
    when: datetime | str,
    lat: float | str,
    lon: float | str,
    cycle: int = 1,
) -> str:
    """One made-up line of the Argo profile index, in the columns the user's manual gives."""
    stamp = when if isinstance(when, str) else f"{when:%Y%m%d%H%M%S}"
    path = f"test/{platform}/profiles/R{platform}_{cycle:03d}.nc"
    return f"{path},{stamp},{lat},{lon},A,000,ZZ,20000101000000"


def argo_index(
    path: Path, lines: Sequence[str], *, updated: datetime, compress: bool = False
) -> Path:
    """A made-up profile index: the documented header, the column line and ``lines``."""
    header = [
        "# Title : TEST DATA, no part of the Argo index",
        "# Format version : 2.0",
        f"# Date of update : {updated:%Y%m%d%H%M%S}",
        "file,date,latitude,longitude,ocean,profiler_type,institution,date_update",
    ]
    body = "".join(f"{line}\n" for line in [*header, *lines]).encode()
    path.write_bytes(gzip.compress(body, mtime=0) if compress else body)
    return path


def band_grid(cells: dict[tuple[int, int], float]) -> np.ndarray:
    """The source's full grid with ``{(row, column): value}``, the rest land."""
    full = np.full(FULL_GRID, np.nan)
    for (row, column), value in cells.items():
        full[row, column] = value
    return full


def daily_evidence(
    conn: Connection, day: date, state: str = "final", *, show: str = "yes", mark: str = ""
) -> int:
    """The evidence of one day of the source's dataset, whose row is made or set to ``show``."""
    if conn.execute(
        select(ocean_dataset).where(ocean_dataset.c.dataset_id == oisst.DATASET_ID)
    ).first():
        conn.execute(
            ocean_dataset.update()
            .where(ocean_dataset.c.dataset_id == oisst.DATASET_ID)
            .values(show=show)
        )
    else:
        conn.execute(
            ocean_dataset.insert().values(
                provider=PROVIDER,
                dataset_id=oisst.DATASET_ID,
                short_name="TEST DATA",
                licence="none: test data",
                credit_text="TEST DATA: made up for a test, not an observation",
                show=show,
            )
        )
    name = source_name(day, state)
    return conn.execute(
        ocean_evidence.insert()
        .values(
            dataset_id=oisst.DATASET_ID,
            dataset_version="test",
            variables="sst,anom,err",
            obs_date=day,
            file_name=name,
            source_url=f"https://example.org/test-data/{name}",
            product_state=state,
            retrieved_at=datetime(2000, 1, 1, tzinfo=timezone.utc),
            size_bytes=0,
            sha256=hashlib.sha256(f"{name}{mark}".encode()).hexdigest(),
        )
        .returning(ocean_evidence.c.id)
    ).scalar_one()


def day_file(
    data_root: Path,
    day: date,
    sst: np.ndarray,
    evidence_id: int,
    *,
    anom: np.ndarray | None = None,
    err: np.ndarray | None = None,
) -> Path:
    """A day file of the full grid under ``data_root``, with the ``current.json`` that names it."""
    scratch = data_root / "test-source"
    scratch.mkdir(parents=True, exist_ok=True)
    source = source_file(scratch / source_name(day), day, sst, anom=anom, err=err)
    maps = dayfile.maps_dir(data_root)
    done = dayfile.write_file(source, maps, day)
    pointer = {"rev": done.rev, "evidence_id": evidence_id}
    (dayfile.day_dir(maps, day) / "current.json").write_text(json.dumps(pointer))
    return done.path


def _record_evidence(conn: Connection, name: str, show: str) -> int:
    if conn.execute(select(ocean_dataset).where(ocean_dataset.c.dataset_id == DATASET)).first():
        conn.execute(
            ocean_dataset.update().where(ocean_dataset.c.dataset_id == DATASET).values(show=show)
        )
    else:
        conn.execute(
            ocean_dataset.insert().values(
                provider=PROVIDER,
                dataset_id=DATASET,
                title="TEST DATA of the spike",
                short_name="TEST DATA",
                licence="none: test data",
                credit_text="TEST DATA: made up for a test, not an observation",
                show=show,
            )
        )
    evidence_id = conn.execute(
        ocean_evidence.insert()
        .values(
            kind="record",
            dataset_id=DATASET,
            dataset_version="test",
            file_name=f"{name}.test",
            source_url="https://example.org/test-data",
            retrieved_at=datetime(2000, 1, 1, tzinfo=timezone.utc),
            size_bytes=0,
            sha256="0" * 64,
        )
        .returning(ocean_evidence.c.id)
    ).scalar_one()
    return evidence_id


def insert(conn: Connection, *, event_id: str = EVENT_ID, show: str = "yes", **event: Any) -> int:
    """Insert one event row with record evidence; returns the evidence id."""
    evidence_id = _record_evidence(conn, event_id, show)
    conn.execute(
        ocean_event.insert().values(
            **{
                "baseline": "1982-2011",
                "event_id": event_id,
                "kind": "marine_heatwave",
                "region_id": REGION,
                "started_on": date(2000, 7, 1),
                "status": "detected",
                "method_version": "test",
                "evidence_id": evidence_id,
                **event,
            }
        )
    )
    return evidence_id


def insert_area(conn: Connection, *, area_id: str = AREA_ID, show: str = "yes") -> int:
    """Insert the invented area with record evidence; returns the evidence id."""
    evidence_id = _record_evidence(conn, area_id, show)
    lons, lats = zip(*AREA_RING)
    conn.execute(
        ocean_protected_area.insert().values(
            id=area_id,
            name=AREA_NAME,
            iucn_category=AREA_CATEGORY,
            geometry={"type": "Polygon", "coordinates": [AREA_RING]},
            min_lon=min(lons),
            min_lat=min(lats),
            max_lon=max(lons),
            max_lat=max(lats),
            evidence_id=evidence_id,
        )
    )
    return evidence_id


def _detection_evidence(
    conn: Connection,
    name: str,
    first: date,
    last: date,
    baseline: str,
    method_version: str,
    show: str,
) -> int:
    """The evidence of a made-up file of detection, credited to the source's dataset, whose row is
    made or set to ``show``. It has no observed day, so no reader takes it for a day's raw file."""
    of_source = ocean_dataset.c.dataset_id == oisst.DATASET_ID
    if conn.execute(select(ocean_dataset).where(of_source)).first():
        conn.execute(ocean_dataset.update().where(of_source).values(show=show))
    else:
        conn.execute(
            ocean_dataset.insert().values(
                provider=PROVIDER,
                dataset_id=oisst.DATASET_ID,
                short_name="TEST DATA",
                licence="none: test data",
                credit_text="TEST DATA: made up for a test, not an observation",
                show=show,
            )
        )
    return conn.execute(
        ocean_evidence.insert()
        .values(
            dataset_id=oisst.DATASET_ID,
            dataset_version="test",
            file_name=name,
            source_url="https://example.org/test-data",
            retrieved_at=datetime(2000, 1, 1, tzinfo=timezone.utc),
            size_bytes=0,
            sha256=hashlib.sha256(name.encode()).hexdigest(),
            period_start=first,
            period_end=last,
            method_version=method_version,
            climatology=baseline,
        )
        .returning(ocean_evidence.c.id)
    ).scalar_one()


def insert_detection_day(
    conn: Connection,
    day: date,
    *,
    baseline: str = "1982-2011",
    method_version: str = "test",
    show: str = "yes",
    **values: Any,
) -> int:
    """Insert one detected day with its evidence; returns the evidence id."""
    name = f"test-detection-{method_version}-{baseline}-{day:%Y%m%d}.npz"
    evidence_id = _detection_evidence(conn, name, day, day, baseline, method_version, show)
    conn.execute(
        ocean_detection_day.insert().values(
            **{
                "method_version": method_version,
                "baseline": baseline,
                "day": day,
                "product_state": "final",
                "file_name": name,
                "sha256": hashlib.sha256(name.encode()).hexdigest(),
                "area_km2": 1000.0,
                "share_percent": 10.0,
                "events_open": 1,
                "evidence_id": evidence_id,
                **values,
            }
        )
    )
    return evidence_id


def insert_detected_event(
    conn: Connection,
    event_id: str,
    days: Sequence[date],
    *,
    baseline: str = "1982-2011",
    method_version: str = "test",
    show: str = "yes",
    **event: Any,
) -> int:
    """Insert one event and a row for each of ``days``, in order; returns the evidence id. The days
    before ``started_on``, the first day when it is left out, are the lead-in: not in the event and
    without an area."""
    started = event.setdefault("started_on", days[0])
    name = f"test-event-{method_version}-{baseline}-{event_id}.json"
    evidence_id = _detection_evidence(conn, name, days[0], days[-1], baseline, method_version, show)
    conn.execute(
        ocean_event.insert().values(
            **{
                "baseline": baseline,
                "event_id": event_id,
                "kind": "marine_heatwave",
                "status": "detected",
                "method_version": method_version,
                "evidence_id": evidence_id,
                **event,
            }
        )
    )
    conn.execute(
        ocean_event_day.insert(),
        [
            {
                "event_id": event_id,
                "day": day,
                "anomaly": 2.0,
                "threshold": 1.5,
                "in_event": day >= started,
                "area_km2": 1000.0 if day >= started else None,
                "err_mean": 0.2,
                "evidence_id": evidence_id,
            }
            for day in days
        ],
    )
    return evidence_id


def insert_event_place(
    conn: Connection, event_id: str, place_id: str, first_day: date, last_day: date
) -> None:
    """The event must exist: insert it first."""
    conn.execute(
        ocean_event_place.insert().values(
            event_id=event_id, place_id=place_id, first_day=first_day, last_day=last_day
        )
    )


def remove(conn: Connection) -> None:
    ours = select(ocean_evidence.c.id).where(ocean_evidence.c.dataset_id == DATASET)
    conn.execute(ocean_event.delete().where(ocean_event.c.evidence_id.in_(ours)))
    conn.execute(ocean_protected_area.delete().where(ocean_protected_area.c.evidence_id.in_(ours)))
    conn.execute(ocean_evidence.delete().where(ocean_evidence.c.dataset_id == DATASET))
    conn.execute(ocean_dataset.delete().where(ocean_dataset.c.dataset_id == DATASET))


if __name__ == "__main__":
    from podcast_scraper.db.engines import rw_engine

    action = {"insert": insert, "area": insert_area, "remove": remove}[sys.argv[1]]
    with rw_engine().begin() as connection:
        action(connection)
    print(f"synthetic test data: {sys.argv[1]} done")
