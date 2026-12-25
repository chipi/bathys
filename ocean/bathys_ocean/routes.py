"""The extension's read routes on the app plane, under ``/api/app/ocean``."""

from __future__ import annotations

from fastapi import APIRouter

from . import areas, datasets_routes, events, maps, timeline

router = APIRouter(prefix="/ocean", tags=["ocean"])
router.include_router(maps.router)
router.include_router(timeline.router)
router.include_router(areas.router)
router.include_router(events.router)
router.include_router(datasets_routes.router)
