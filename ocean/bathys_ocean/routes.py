"""The extension's read routes on the app plane, under ``/api/app/ocean``."""

from __future__ import annotations

from fastapi import APIRouter

from . import (
    areas,
    datasets_routes,
    days,
    event_list,
    events,
    floats_routes,
    interactive_routes,
    maps,
    place_today,
    series_routes,
    timeline,
    watch,
)

router = APIRouter(prefix="/ocean", tags=["ocean"])
router.include_router(maps.router)
router.include_router(timeline.router)
router.include_router(areas.router)
router.include_router(event_list.router)
router.include_router(events.router)
router.include_router(datasets_routes.router)
router.include_router(series_routes.router)
router.include_router(watch.router)
router.include_router(days.router)
router.include_router(place_today.router)
router.include_router(floats_routes.router)
router.include_router(interactive_routes.router)
