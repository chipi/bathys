"""Route 7 of TA §contracts/route-table: the sea surface at a place on the newest day held.

The value is one cell's, read from that day's day file, so that the panel and the cursor agree. A
place whose own cell is land takes the nearest sea cell within ``REACH_KM``.

The place's marine heatwave state is that of the newest detected day, as the detection wrote it for
the place's own cell (``ocean_place_heatwave``); it is absent while the baseline has no detected day
or the dataset may not be shown.
"""

from __future__ import annotations

from datetime import date, datetime, timezone
from functools import lru_cache
from pathlib import Path
from typing import Any, Literal

import numpy as np
from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel, model_serializer
from sqlalchemy import select
from sqlalchemy.engine import Connection

from . import dayfile, days, method_params, oisst, patches, series
from .common import answer, as_evidence, Evidence, NO_STORE, read
from .events import cleared_evidence, detected_state, newest_detected
from .state import state_for
from .tables import (
    ocean_curated_record as record,
    ocean_dataset as dataset,
    ocean_evidence as evidence,
    ocean_place_heatwave as place_state,
)

REACH_KM = 30.0

router = APIRouter()


class Cell(BaseModel):
    lon: float
    lat: float


class Heatwave(BaseModel):
    state: Literal["current", "late", "unavailable"]
    baseline: str
    as_of: date | None
    in_heatwave: bool | None
    since: date | None
    days: int | None
    category: int | None
    highest_category: int | None
    # Null for the place's own cell, as ``surface_offset_km``.
    offset_km: float | None
    evidence_id: int | None
    # Why there is no state: no sea cell within reach, or none worked out for the place yet.
    reason: Literal["no_sea_cell", "not_computed"] | None


class PlaceToday(BaseModel):
    """A field that was never set is not sent: a place with no position, or a dataset that may not
    be shown, has no surface group at all (D19)."""

    baseline: str
    as_of: date | None = None
    surface_temperature: float | None = None
    surface_anomaly: float | None = None
    surface_climatology: str | None = None
    surface_err: float | None = None
    surface_state: Literal["current", "late", "unavailable"] | None = None
    surface_dataset_id: str | None = None
    surface_evidence_id: int | None = None
    surface_cell: Cell | None = None
    surface_offset_km: float | None = None
    surface_reason: Literal["inland"] | None = None
    heatwave: Heatwave | None = None
    evidence: list[Evidence]

    @model_serializer(mode="wrap")
    def _only_what_was_set(self, handler: Any) -> dict[str, Any]:
        return {k: v for k, v in handler(self).items() if k in self.model_fields_set}


def _today() -> date:
    return datetime.now(timezone.utc).date()


# A revision's name is the hash of its content, so a path never changes what it holds.
@lru_cache(maxsize=2)
def _decoded(path: Path) -> dayfile.Day:
    return dayfile.read_valid(path.read_bytes())


def _nearest_sea(mask: np.ndarray, lon: float, lat: float) -> tuple[int, int, float | None] | None:
    """``(row, column, offset_km)``: the place's own cell with no offset, else the sea cell whose
    centre is nearest, or ``None`` when none is within reach."""
    row, col = patches.cell_of(lon, lat)
    if mask[row, col] != dayfile.LAND:
        return row, col, None
    size = 180 / dayfile.ROWS
    band = int(REACH_KM / (np.radians(size) * patches.EARTH_RADIUS_KM)) + 1
    low = max(row - band, 0)
    rows, cols = np.nonzero(mask[low : row + band + 1] != dayfile.LAND)
    if not rows.size:
        return None
    rows = rows + low
    phi = np.radians(-90 + (rows + 0.5) * size)
    here = np.radians(lat)
    half = (
        np.sin((phi - here) / 2) ** 2
        + np.cos(phi) * np.cos(here) * np.sin(np.radians((cols + 0.5) * size - lon) / 2) ** 2
    )
    km = 2 * patches.EARTH_RADIUS_KM * np.arcsin(np.sqrt(half))
    best = int(np.argmin(km))
    if km[best] > REACH_KM:
        return None
    return int(rows[best]), int(cols[best]), float(km[best])


def _value(plane: np.ndarray, row: int, col: int) -> float | None:
    held = int(plane[row, col])
    return None if held == dayfile.MISSING else held / dayfile.SCALE


def _centre(row: int, col: int) -> Cell:
    size = 180 / dayfile.ROWS
    lon = (col + 0.5) * size
    return Cell(lon=lon - 360 if lon >= 180 else lon, lat=-90 + (row + 0.5) * size)


def _surface(conn: Connection, root: Path, lon: float, lat: float) -> dict[str, Any]:
    group: dict[str, Any] = {
        "as_of": None,
        "surface_temperature": None,
        "surface_anomaly": None,
        "surface_climatology": series.CLIMATOLOGY,
        "surface_err": None,
        "surface_state": "unavailable",
        "surface_dataset_id": oisst.DATASET_ID,
        "surface_evidence_id": None,
        "surface_cell": None,
        "surface_offset_km": None,
        "surface_reason": None,
    }
    newest = days._newest(conn, root, days._folders(root))
    if newest is None:
        return group
    # One read of ``current.json``, so that the file and its evidence cannot disagree.
    pointer = days._pointer(root, newest)
    row = None if pointer is None else days._records(conn, {newest: pointer}).get(newest)
    if row is None:
        return group
    try:
        held = _decoded(dayfile.day_dir(root, newest) / f"{pointer.rev}.bin.gz")
    except (OSError, ValueError) as exc:
        raise HTTPException(503, "the day files cannot be read", NO_STORE) from exc
    found = _nearest_sea(held.mask, lon, lat)
    if found is None:
        group["surface_reason"] = "inland"
        return group
    at_row, at_col, offset = found
    group.update(
        as_of=newest,
        surface_temperature=_value(held.sst, at_row, at_col),
        surface_anomaly=_value(held.anom, at_row, at_col),
        surface_err=_value(held.err, at_row, at_col),
        surface_state=state_for(conn, days._WRITERS, newest, today=_today()),
        surface_evidence_id=pointer.evidence_id,
        surface_cell=_centre(at_row, at_col),
        surface_offset_km=None if offset is None else round(offset, 1),
        evidence=[as_evidence(row)],
    )
    return group


def _heatwave(
    conn: Connection, place_id: str, baseline: str, inland: bool
) -> tuple[Heatwave, Evidence | None] | None:
    detected, newest = newest_detected(conn, baseline)
    # ``newest`` is None where the dataset may not be shown.
    if not detected or newest is None:
        return None
    stmt = (
        cleared_evidence()
        .add_columns(
            place_state.c.as_of,
            place_state.c.started_on,
            place_state.c.days,
            place_state.c.category,
            place_state.c.highest_category,
            place_state.c.offset_km,
        )
        .join(place_state, place_state.c.evidence_id == evidence.c.id)
        .where(
            place_state.c.place_id == place_id,
            place_state.c.baseline == baseline,
            place_state.c.method_version == method_params.CURRENT.method_version,
        )
    )
    row = conn.execute(stmt).mappings().first()
    if row is None:
        nothing = dict.fromkeys(Heatwave.model_fields)
        reason = "no_sea_cell" if inland else "not_computed"
        nothing.update(state="unavailable", baseline=baseline, reason=reason)
        return Heatwave(**nothing), None
    offset = row["offset_km"]
    return (
        Heatwave(
            state=detected_state(conn, baseline),
            baseline=baseline,
            as_of=row["as_of"],
            in_heatwave=row["started_on"] is not None,
            since=row["started_on"],
            days=row["days"],
            category=row["category"],
            highest_category=row["highest_category"],
            offset_km=round(offset, 1) if offset else None,
            evidence_id=row["id"],
            reason=None,
        ),
        as_evidence(row),
    )


@router.get(
    "/places/{place_id}/today",
    response_model=PlaceToday,
    description=(
        "The sea surface at a place on the newest day held, and whether its cell is in a marine "
        "heatwave on the newest detected day, against the baseline asked for (1982-2011 without "
        "one)."
    ),
)
def place_today(
    request: Request,
    place_id: str,
    baseline: Literal["1982-2011", "1991-2020"] = "1982-2011",
) -> Response:
    root = dayfile.maps_dir()

    def query(conn: Connection) -> PlaceToday | None:
        place = conn.execute(
            select(record.c.lon, record.c.lat).where(
                record.c.kind == "place", record.c.id == place_id
            )
        ).first()
        if place is None:
            return None
        group: dict[str, Any] = {}
        # A dataset with no row, or one not cleared, is never returned (rights-never-inferred).
        cleared = select(dataset.c.dataset_id).where(
            dataset.c.dataset_id == oisst.DATASET_ID, dataset.c.show == "yes"
        )
        if place.lon is not None and place.lat is not None and conn.execute(cleared).first():
            group = _surface(conn, root, place.lon, place.lat)
            inland = group["surface_reason"] == "inland"
            if heatwave := _heatwave(conn, place_id, baseline, inland):
                group["heatwave"] = heatwave[0]
                if heatwave[1] is not None:
                    group["evidence"] = [*group.get("evidence", []), heatwave[1]]
        return PlaceToday(baseline=baseline, **{"evidence": [], **group})

    body = read(query)
    if body is None:
        raise HTTPException(404, f"no place {place_id}", NO_STORE)
    return answer(request, body)
