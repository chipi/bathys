"""Route 14 (the protected areas at a point) of TA §contracts/route-table."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Query, Request, Response
from pydantic import BaseModel
from sqlalchemy import and_, Select, select
from sqlalchemy.engine import Connection

from . import geometry
from .tables import (
    ocean_dataset as dataset,
    ocean_evidence as evidence,
    ocean_protected_area as area,
)
from .timeline import answer, as_evidence, Evidence, read

# No route returns everything (D13).
MAX_AREAS = 50
# The "monthly" class of RFC-002 §6.
MONTHLY = "public, max-age=3600, s-maxage=86400"

router = APIRouter()


class Area(BaseModel):
    id: str
    name: str
    iucn_category: str | None
    evidence_id: int


class AreasAt(BaseModel):
    state: Literal["current", "late", "unavailable"]
    areas: list[Area]
    evidence: list[Evidence]


def _cleared(stmt: Select) -> Select:
    # A dataset with no row, or one not cleared, is never returned (rights-never-inferred).
    return stmt.join(evidence, evidence.c.id == area.c.evidence_id).join(
        dataset, and_(dataset.c.dataset_id == evidence.c.dataset_id, dataset.c.show == "yes")
    )


def areas_at(conn: Connection, lat: float, lon: float) -> AreasAt:
    stmt = _cleared(
        select(
            area.c.id.label("area_id"),
            area.c.name,
            area.c.iucn_category,
            area.c.geometry,
            evidence,
            dataset.c.short_name,
            dataset.c.credit_text,
            dataset.c.licence,
        )
    ).where(
        area.c.min_lon <= lon,
        area.c.max_lon >= lon,
        area.c.min_lat <= lat,
        area.c.max_lat >= lat,
    )
    found: list[Area] = []
    used: dict[int, Evidence] = {}
    for row in conn.execute(stmt.order_by(area.c.id)).mappings():
        if len(found) == MAX_AREAS or not geometry.contains(row["geometry"], lon, lat):
            continue
        found.append(
            Area(
                id=row["area_id"],
                name=row["name"],
                iucn_category=row["iucn_category"],
                evidence_id=row["id"],
            )
        )
        used[row["id"]] = as_evidence(row)
    # An empty list means "no area here" only where there are areas to look in.
    held = found or conn.execute(_cleared(select(area.c.id)).limit(1)).first()
    # "late" needs the run record of RFC-001.
    return AreasAt(
        state="current" if held else "unavailable", areas=found, evidence=list(used.values())
    )


@router.get("/protected-areas/at", response_model=AreasAt)
def protected_areas_at(
    request: Request,
    lat: float = Query(..., ge=-90, le=90),
    lon: float = Query(..., ge=-180, le=180),
) -> Response:
    return answer(request, read(lambda conn: areas_at(conn, lat, lon)), MONTHLY)
