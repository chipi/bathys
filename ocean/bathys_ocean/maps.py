"""The day file (D95): one day's map as one file of values.

The files are opened for reading only; ``dayfile.py`` writes them.
"""

from __future__ import annotations

import re
from datetime import date

from fastapi import APIRouter, HTTPException, Request, Response
from sqlalchemy import select

from . import dayfile
from .tables import ocean_dataset as dataset, ocean_evidence as evidence
from .timeline import DAILY, NO_STORE, read

# RFC-002 §6: a file under its revision.
IMMUTABLE = "public, max-age=31536000, immutable"
_REV = re.compile(r"[0-9a-f]{16}")

router = APIRouter()


@router.get(
    "/day-files/{day}",
    response_class=Response,
    responses={
        200: {"content": {"application/octet-stream": {}}},
        404: {"description": "No such day or revision"},
    },
)
def day_file(request: Request, day: date, rev: str | None = None) -> Response:
    """Without ``rev``, the day's newest file, to be revalidated; with it, that file for good."""
    gone = HTTPException(404, f"no day file for {day}", NO_STORE)
    if rev is not None and not _REV.fullmatch(rev):
        raise gone
    root = dayfile.maps_dir()
    try:
        held = dayfile.current(root, day)
        if held is None:
            raise gone
        # A dataset with no row, or one not cleared, is never returned (rights-never-inferred).
        stmt = (
            select(evidence.c.id)
            .join(dataset, dataset.c.dataset_id == evidence.c.dataset_id)
            .where(
                evidence.c.id == held["evidence_id"],
                evidence.c.obs_date == day,
                dataset.c.show == "yes",
            )
        )
        if read(lambda conn: conn.execute(stmt).first()) is None:
            raise gone
        content = (dayfile.day_dir(root, day) / f"{rev or held['rev']}.bin.gz").read_bytes()
    except FileNotFoundError as exc:
        raise gone from exc
    except OSError as exc:
        raise HTTPException(503, "the day file cannot be read", NO_STORE) from exc
    etag = f'"{rev or held['rev']}"'
    headers = {"Cache-Control": IMMUTABLE if rev else DAILY, "ETag": etag}
    if etag in request.headers.get("if-none-match", ""):
        return Response(status_code=304, headers=headers)
    headers["Content-Encoding"] = "gzip"
    return Response(content, media_type="application/octet-stream", headers=headers)
