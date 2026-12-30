"""The one form of the answer a data product publishes (RFC-023, "The answer a product
publishes") and the routes that serve it to the pages of "What we watch".

A product writes its ``Page`` into its bundle's ``data.json`` under ``watch``. A route adds what
only the server knows: the state, the revision and the evidence.
"""

from __future__ import annotations

import json
from datetime import date, datetime, timezone
from typing import Literal, Sequence

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select

from . import dayfile, interactive_build as built
from .common import answer, as_evidence, Evidence, NO_STORE, read
from .maps import IMMUTABLE
from .state import state_for
from .tables import ocean_dataset as dataset, ocean_evidence as evidence

#: The catalogue's order.
ORDER = (
    "ocean-temperature",
    "marine-heatwaves",
    "el-nino",
    "seas",
    "places-today",
    "reef-heat",
    "ocean-floats",
)
#: The name of the file of a small map in a bundle.
MAP_FILE = "watch-map.bin.gz"
#: What a citation holds where the page puts its own address.
ADDRESS = "{address}"


class _Form(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Fact(_Form):
    key: str
    value: float | str | None
    unit: str | None = None
    day: date | None = None
    subject: str | None = None


class Said(_Form):
    """What a product states of its newest day; the route adds the rest of ``Today``."""

    id: str
    question: str
    value: float
    unit: str
    of: int | None = None
    subject: str
    day: date
    newest_input_day: date
    last_loaded: date
    lag_days: int
    preliminary: bool
    facts: list[Fact]
    method_version: str
    published_at: datetime


class Today(Said):
    state: Literal["current", "late"]
    revision: str
    evidence: list[Evidence]


class Series(_Form):
    key: str
    name: str
    choice: str
    unit: str
    step: Literal["day", "year"] = "day"
    first: date
    values: list[float | None]
    usual: list[float | None] | None = None
    error: list[float | None] | None = None


class Mark(_Form):
    key: str
    series: str
    value: float
    day: date


class History(_Form):
    series: list[Series]
    preliminary: list[date]
    marks: list[Mark]


class MapClass(_Form):
    code: int
    word: str


class SmallMap(_Form):
    columns: int
    rows: int
    west: float
    north: float
    south: float
    day: date
    classes: list[MapClass]
    sentence: str


class Citation(_Form):
    text: str
    credit_line: str
    provider_url: str
    licence: str
    retrieved_at: datetime


class Source(_Form):
    name: str
    url: str
    says: str


class Change(_Form):
    model_config = ConfigDict(extra="forbid", serialize_by_alias=True)

    day: date = Field(alias="date")
    from_version: str
    to_version: str
    what: str


class Method(_Form):
    version: str
    history_from: date
    sources: list[Source]
    changes: list[Change]


class Stored(_Form):
    """What a bundle holds under ``watch``."""

    today: Said
    history: History
    map: SmallMap | None
    citation: Citation
    method: Method


class Page(Stored):
    today: Today


class Watch(BaseModel):
    answers: list[Today]


def stored(page: Stored) -> dict:
    return page.model_dump(mode="json", by_alias=True)


def long_day(day: date) -> str:
    return f"{day.day} {day:%B %Y}"


def loaded(held: Sequence[built.Input]) -> datetime:
    """When the newest of the inputs was fetched."""
    return max(datetime.fromisoformat(i.retrieved_at) for i in held if i.retrieved_at)


def now() -> datetime:
    return datetime.now(timezone.utc).replace(microsecond=0)


def citation(title: str, area: str, version: str, day: date, retrieved_at: datetime) -> Citation:
    source = dayfile.CREDIT.removeprefix("Sea surface temperature: ")
    return Citation(
        text=(
            f"Bathys. {title}, {area}, method {version}: value for {long_day(day)}. {ADDRESS}. "
            f"From {source}"
        ),
        credit_line=f"Data: {dayfile.SHORT_NAME}. Chart: Bathys.",
        provider_url="https://www.ncei.noaa.gov/products/optimum-interpolation-sst",
        licence=dayfile.LICENCE,
        retrieved_at=retrieved_at,
    )


def method(version: str, history_from: date, changes: Sequence[Change] = ()) -> Method:
    return Method(
        version=version,
        history_from=history_from,
        sources=[
            Source(
                name=dayfile.SHORT_NAME,
                url="https://doi.org/10.25921/RE9P-PT57",
                says=dayfile.LICENCE,
            )
        ],
        changes=list(changes),
    )


def a_year_before(day: date) -> date:
    return day.replace(year=day.year - 1, day=min(day.day, 28) if day.month == 2 else day.day)


def extreme(key: str, series: str, held: dict[date, float], pick=max) -> Mark:
    day = pick(held, key=held.__getitem__)
    return Mark(key=key, series=series, value=held[day], day=day)


# -- routes ------------------------------------------------------------------------------------

router = APIRouter()


def _today() -> date:
    return datetime.now(timezone.utc).date()


def _current(product: str) -> tuple[Page, str] | None:
    """A product's page and its bundle's revision, ``None`` where it is not built or its dataset
    is not cleared to show (rights-never-inferred)."""
    folder = built.bundles_dir() / product
    try:
        pointer = json.loads((folder / "current.json").read_bytes())
        data = json.loads((folder / pointer["rev"] / "data.json").read_bytes())
    except FileNotFoundError:
        return None
    except (OSError, ValueError) as exc:
        raise HTTPException(503, "the product's data cannot be read", NO_STORE) from exc
    held = Stored.model_validate(data["watch"])

    def query(conn):
        stmt = (
            select(evidence, dataset.c.short_name, dataset.c.credit_text, dataset.c.licence)
            .join(dataset, dataset.c.dataset_id == evidence.c.dataset_id)
            .where(evidence.c.id == pointer["evidence_id"], dataset.c.show == "yes")
        )
        row = conn.execute(stmt).mappings().first()
        if row is None:
            return None
        state = state_for(conn, product, held.today.newest_input_day, today=_today())
        return row, state

    found = read(query)
    if found is None:
        return None
    row, state = found
    today = Today(
        **held.today.model_dump(),
        state=state,
        revision=pointer["rev"],
        evidence=[as_evidence(row)],
    )
    page = Page(
        today=today,
        history=held.history,
        map=held.map,
        citation=held.citation,
        method=held.method,
    )
    return page, pointer["rev"]


def _page(product: str) -> tuple[Page, str]:
    found = _current(product) if product in ORDER else None
    if found is None:
        raise HTTPException(404, f"no product {product}", NO_STORE)
    return found


@router.get("/watch", response_model=Watch)
def watch(request: Request) -> Response:
    found = [_current(product) for product in ORDER]
    return answer(request, Watch(answers=[page.today for page, _ in filter(None, found)]))


@router.get("/watch/{product}", response_model=Page)
def watch_page(request: Request, product: str) -> Response:
    page, _ = _page(product)
    return answer(request, page)


@router.get(
    "/watch/{product}/map",
    response_class=Response,
    responses={
        200: {"content": {"application/octet-stream": {}}},
        404: {"description": "No such product, map or revision"},
    },
)
def watch_map(request: Request, product: str, rev: str) -> Response:
    """The grid of a product's small map under its revision, to be kept for good."""
    gone = HTTPException(404, f"no map for {product}", NO_STORE)
    page, current = _page(product)
    if page.map is None or rev != current:
        raise gone
    content = (built.bundles_dir() / product / current / MAP_FILE).read_bytes()
    etag = f'"{rev}-map"'
    headers = {"Cache-Control": IMMUTABLE, "ETag": etag}
    if etag in request.headers.get("if-none-match", ""):
        return Response(status_code=304, headers=headers)
    headers["Content-Encoding"] = "gzip"
    return Response(content, media_type="application/octet-stream", headers=headers)
