"""The bundles of the interactive figures (RFC-022). The files are opened for reading only;
``interactive_build.py`` writes them."""

from __future__ import annotations

import json
import re
from typing import Any

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel
from sqlalchemy import select

from . import interactive_build as built, reef_heat, sea_ice, sea_under
from .common import answer, as_evidence, Evidence, NO_STORE, read
from .maps import IMMUTABLE
from .tables import ocean_dataset as dataset, ocean_evidence as evidence

_REV = re.compile(r"[0-9a-f]{16}")
_LAYER = re.compile(r"[a-z0-9-]{1,32}")
#: The data products of RFC-023 whose bundles these routes carry as a figure's are.
PRODUCTS = (
    sea_ice.ID,
    reef_heat.ID,
    sea_under.ID,
    "sea-slices",
    "sea-this-month",
    "sea-heat",
    "sea-level",
    "sea-acidity",
)

router = APIRouter()


class Bundle(BaseModel):
    rev: str
    data: dict[str, Any]
    evidence: list[Evidence]


def _current(figure_id: str) -> tuple[str, list[Evidence]]:
    """The revision that stands and its evidence; a figure whose dataset is not cleared has none."""
    gone = HTTPException(404, f"no data for {figure_id}", NO_STORE)
    if figure_id not in built.FIGURES and figure_id not in PRODUCTS:
        raise gone
    try:
        pointer = json.loads((built.bundles_dir() / figure_id / "current.json").read_bytes())
    except FileNotFoundError as exc:
        raise gone from exc
    except (OSError, ValueError) as exc:
        raise HTTPException(503, "the figure's data cannot be read", NO_STORE) from exc
    stmt = (
        select(evidence, dataset.c.short_name, dataset.c.credit_text, dataset.c.licence).join(
            dataset, dataset.c.dataset_id == evidence.c.dataset_id
        )
        # A dataset with no row, or one not cleared, is never returned (rights-never-inferred).
        .where(evidence.c.id == pointer["evidence_id"], dataset.c.show == "yes")
    )
    row = read(lambda conn: conn.execute(stmt).mappings().first())
    if row is None:
        raise gone
    return pointer["rev"], [as_evidence(row)]


def _served(figure_id: str) -> bool:
    try:
        _current(figure_id)
    except HTTPException:
        return False
    return True


@router.get("/interactive/{figure_id}", response_model=Bundle)
def figure_data(request: Request, figure_id: str) -> Response:
    """The series of a figure's current revision, with the revision to ask its frames by."""
    rev, held = _current(figure_id)
    try:
        data = json.loads((built.bundles_dir() / figure_id / rev / "data.json").read_bytes())
    except (OSError, ValueError) as exc:
        raise HTTPException(503, "the figure's data cannot be read", NO_STORE) from exc
    # The Pulse page offers the cut along the Equator only while it is served, without asking.
    if figure_id == "pulse" and _served(sea_under.ID):
        data[sea_under.ID] = True
    return answer(request, Bundle(rev=rev, data=data, evidence=held))


@router.get(
    "/interactive/{figure_id}/frames/{year}",
    response_class=Response,
    responses={
        200: {"content": {"application/octet-stream": {}}},
        404: {"description": "No such figure, year or revision"},
    },
)
def frames(request: Request, figure_id: str, year: int, rev: str) -> Response:
    """A year of a figure's map frames under its revision, to be kept for good."""
    gone = HTTPException(404, f"no frames of {year} for {figure_id}", NO_STORE)
    if not _REV.fullmatch(rev):
        raise gone
    # Cleared as the series are: the current revision's evidence says whether anything is served.
    _current(figure_id)
    try:
        content = (built.bundles_dir() / figure_id / rev / f"frames-{year}.bin.gz").read_bytes()
    except FileNotFoundError as exc:
        raise gone from exc
    except OSError as exc:
        raise HTTPException(503, "the frames cannot be read", NO_STORE) from exc
    etag = f'"{rev}-{year}"'
    headers = {"Cache-Control": IMMUTABLE, "ETag": etag}
    if etag in request.headers.get("if-none-match", ""):
        return Response(status_code=304, headers=headers)
    headers["Content-Encoding"] = "gzip"
    return Response(content, media_type="application/octet-stream", headers=headers)


@router.get(
    "/interactive/{figure_id}/layers/{name}",
    responses={
        200: {"content": {"application/octet-stream": {}}},
        404: {"description": "No such product, layer or revision"},
    },
)
def layer(request: Request, figure_id: str, name: str, rev: str) -> Response:
    """A layer of a product's map or slices under its revision, to be kept for good."""
    gone = HTTPException(404, f"no layer {name} for {figure_id}", NO_STORE)
    if not _REV.fullmatch(rev) or not _LAYER.fullmatch(name):
        raise gone
    _current(figure_id)
    try:
        content = (built.bundles_dir() / figure_id / rev / f"layer-{name}.bin.gz").read_bytes()
    except FileNotFoundError as exc:
        raise gone from exc
    except OSError as exc:
        raise HTTPException(503, "the layer cannot be read", NO_STORE) from exc
    etag = f'"{rev}-{name}"'
    headers = {"Cache-Control": IMMUTABLE, "ETag": etag}
    if etag in request.headers.get("if-none-match", ""):
        return Response(status_code=304, headers=headers)
    headers["Content-Encoding"] = "gzip"
    return Response(content, media_type="application/octet-stream", headers=headers)
