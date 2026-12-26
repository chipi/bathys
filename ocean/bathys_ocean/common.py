"""What the route modules share: the evidence record of TA §contracts/evidence-record, the
database read, the cached answer and the cache headers."""

from __future__ import annotations

import hashlib
from datetime import date, datetime
from typing import Callable, Literal, TypeVar

from fastapi import HTTPException, Request, Response
from pydantic import BaseModel
from sqlalchemy.engine import Connection, RowMapping
from sqlalchemy.exc import InterfaceError, OperationalError

DAILY = "public, max-age=300, s-maxage=900"
NO_STORE = {"Cache-Control": "no-store"}
T = TypeVar("T")


class Evidence(BaseModel):
    id: int
    kind: Literal["observation", "record"]
    dataset_id: str
    short_name: str
    dataset_version: str
    dataset_doi: str | None
    credit_text: str
    licence: str
    variables: list[str]
    period_start: date | None
    period_end: date | None
    bbox: str | None
    provider_record_id: str | None
    file_name: str
    source_url: str
    product_state: str | None
    retrieved_at: datetime
    size_bytes: int
    sha256: str


def read(query: Callable[[Connection], T]) -> T:
    from podcast_scraper.db.engines import read_connection, read_with_retry

    def run(engine):  # type: ignore[no-untyped-def]
        with read_connection(engine) as conn:
            return query(conn)

    try:
        return read_with_retry(run)
    except (OperationalError, InterfaceError) as exc:
        raise HTTPException(503, "the database is not reachable", NO_STORE) from exc


def as_evidence(row: RowMapping) -> Evidence:
    """A row of ``ocean_evidence`` joined to its dataset's name, credit and licence."""
    values = {name: row[name] for name in Evidence.model_fields}
    values["variables"] = row["variables"].split(",") if row["variables"] else []
    return Evidence(**values)


def answer(request: Request, body: BaseModel, cache: str = DAILY) -> Response:
    content = body.model_dump_json()
    etag = f'"{hashlib.sha256(content.encode("utf-8")).hexdigest()[:32]}"'
    headers = {"Cache-Control": cache, "ETag": etag}
    if etag in request.headers.get("if-none-match", ""):
        return Response(status_code=304, headers=headers)
    return Response(content, media_type="application/json", headers=headers)
