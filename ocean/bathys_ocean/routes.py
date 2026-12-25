"""The extension's read routes on the app plane, under ``/api/app/ocean``."""

from __future__ import annotations

from datetime import date

from fastapi import APIRouter, HTTPException, Query

from . import areas, events, maps, timeline

router = APIRouter(prefix="/ocean", tags=["ocean"])
router.include_router(maps.router)
router.include_router(timeline.router)
router.include_router(areas.router)
router.include_router(events.router)


@router.get("/oisst/{day}")
def oisst_day(
    day: date,
    cell: str | None = Query(None, description="One 5 degree cell id, e.g. +10-030"),
    lat_min: int | None = Query(None, ge=-90, le=90),
    lat_max: int | None = Query(None, ge=-90, le=90),
    lon_min: int | None = Query(None, ge=-180, le=180),
    lon_max: int | None = Query(None, ge=-180, le=180),
) -> dict:
    from sqlalchemy import select

    from podcast_scraper.db.engines import read_connection, read_with_retry

    from .tables import ocean_evidence as ev, ocean_observation as ob

    stmt = (
        select(ob, ev)
        .join(ev, ev.c.id == ob.c.evidence_id)
        .where(ob.c.obs_date == day)
        .order_by(ob.c.cell_id)
    )
    if cell:
        stmt = stmt.where(ob.c.cell_id == cell)
    if lat_min is not None:
        stmt = stmt.where(ob.c.lat0 >= lat_min)
    if lat_max is not None:
        stmt = stmt.where(ob.c.lat0 < lat_max)
    if lon_min is not None:
        stmt = stmt.where(ob.c.lon0 >= lon_min)
    if lon_max is not None:
        stmt = stmt.where(ob.c.lon0 < lon_max)

    def read(engine):  # type: ignore[no-untyped-def]
        with read_connection(engine) as conn:
            return conn.execute(stmt).mappings().all()

    rows = read_with_retry(read)
    if not rows:
        raise HTTPException(404, f"no OISST values stored for {day}")

    evidence: dict[int, dict] = {}
    cells = []
    for r in rows:
        eid = r["evidence_id"]
        if eid not in evidence:
            evidence[eid] = {
                "id": eid,
                "dataset_id": r["dataset_id"],
                "dataset_version": r["dataset_version"],
                "dataset_doi": r["dataset_doi"],
                "variables": r["variables"].split(","),
                "date": r["obs_date"].isoformat(),
                "file_name": r["file_name"],
                "source_url": r["source_url"],
                "product_state": r["product_state"],
                "retrieved_at": r["retrieved_at"].isoformat(),
                "size_bytes": r["size_bytes"],
                "sha256": r["sha256"],
            }
        cells.append(
            {
                "cell_id": r["cell_id"],
                "lat0": r["lat0"],
                "lon0": r["lon0"],
                "sst_mean": round(r["sst_mean"], 3),
                "anom_mean": None if r["anom_mean"] is None else round(r["anom_mean"], 3),
                "n_valid": r["n_valid"],
                "coverage": round(r["coverage"], 3),
                "evidence_id": eid,
            }
        )
    return {"date": day.isoformat(), "cell_deg": 5, "count": len(cells),
            "cells": cells, "evidence": list(evidence.values())}
