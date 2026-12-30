"""The one form of the answer a data product publishes (RFC-023, "The answer a product
publishes") and the routes that serve it to the pages of "What we watch".

A product writes its ``Page`` into its bundle's ``data.json`` under ``watch``. A route adds what
only the server knows: the state, the revision and the evidence.
"""

from __future__ import annotations

import json
from datetime import date, datetime, timezone
from typing import Literal, Sequence

import numpy as np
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
#: Where a product whose ``data.json`` another page reads keeps what it says to this one.
PAGE_FILE = "watch.json"
#: The name of the file of a small map in a bundle.
MAP_FILE = "watch-map.bin.gz"
#: What a citation holds where the page puts its own address.
ADDRESS = "{address}"
READ = "{read}"
#: Who measures the sea surface, and how many days their file usually comes after its day.
PROVIDER, DELAY_DAYS = "NOAA", 2


class _Form(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Fact(_Form):
    key: str
    value: float | str | None
    unit: str | None = None
    day: date | None = None
    subject: str | None = None
    #: Where a number is not the product's own.
    source: str | None = None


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
    provider: str = PROVIDER
    provider_delay_days: int = DELAY_DAYS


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
    #: A half-width: the value lies within it on each side.
    error: list[float | None] | None = None
    #: Where a series is not the product's own.
    source: str | None = None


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


class Point(_Form):
    lon: float
    lat: float
    code: int
    name: str


class SmallMap(_Form):
    columns: int
    rows: int
    west: float
    north: float
    south: float
    day: date
    classes: list[MapClass]
    sentence: str
    points: list[Point] = []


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


class Line(_Form):
    """A line of a drawing, one value a month from ``first`` (``YYYY-MM``)."""

    key: str
    name: str
    first: str
    values: list[float | None]


class LineDrawing(_Form):
    kind: Literal["line"] = "line"
    lines: list[Line]


class MapDrawing(_Form):
    kind: Literal["map"] = "map"
    info: SmallMap


class Stored(_Form):
    """What a bundle holds under ``watch``."""

    today: Said
    history: History
    map: SmallMap | None
    citation: Citation
    method: Method
    drawing: LineDrawing | MapDrawing | None


class Page(_Form):
    today: Today
    history: History
    map: SmallMap | None
    citation: Citation
    method: Method


class Listed(Today):
    drawing: LineDrawing | MapDrawing | None


class Watch(BaseModel):
    answers: list[Listed]


def stored(page: Stored) -> dict:
    return page.model_dump(mode="json", by_alias=True)


CREDITED = (
    f"{dayfile.SHORT_NAME}, a NOAA Climate Data Record (Huang and others 2020, "
    "doi:10.25921/RE9P-PT57)."
)
#: The temperature maps' own citation, and what is worked from them for the heatwaves.
MAP_SOURCE = dayfile.CREDIT.removeprefix("Sea surface temperature: ")
HEATWAVE_SOURCE = (
    f"Temperature map: {MAP_SOURCE.rstrip('.')}. Heatwaves: Hobday and others (2016), "
    "doi:10.1016/j.pocean.2015.12.014; (2018), doi:10.5670/oceanog.2018.205."
)
NCEI = Source(
    name="NOAA National Centers for Environmental Information, Optimum Interpolation SST",
    url="https://www.ncei.noaa.gov/products/optimum-interpolation-sst",
    says=dayfile.LICENCE,
)
ATBD = Source(
    name="NOAA\u2019s algorithm description, of version 2 (2013)",
    url=(
        "https://www.ncei.noaa.gov/pub/data/sds/cdr/CDRs/"
        "Sea_Surface_Temperature_Optimum_Interpolation/AlgorithmDescription_01B-09.pdf"
    ),
    says="",
)
HOBDAY_2016 = Source(
    name="Hobday and others (2016), the definition",
    url="https://doi.org/10.1016/j.pocean.2015.12.014",
    says="",
)
HOBDAY_2018 = Source(
    name="Hobday and others (2018), the four strengths",
    url="https://doi.org/10.5670/oceanog.2018.205",
    says="",
)
CPC = Source(
    name="NOAA Climate Prediction Center, ENSO Alert System definitions",
    url=(
        "https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso_advisory/"
        "enso-alert-readme.shtml"
    ),
    says="",
)


def long_day(day: date) -> str:
    return f"{day.day} {day:%B %Y}"


def loaded(held: Sequence[built.Input]) -> datetime:
    """When the newest of the inputs was fetched."""
    return max(datetime.fromisoformat(i.retrieved_at) for i in held if i.retrieved_at)


def now() -> datetime:
    return datetime.now(timezone.utc).replace(microsecond=0)


def beside_usual(value: float) -> str:
    """An anomaly in the words a citation quotes it in."""
    side = "from" if round(value, 2) == 0 else "above" if value > 0 else "below"
    return f"{abs(value):.2f} °C {side} usual"


def citation(
    title: str,
    area: str,
    version: str,
    day: date,
    retrieved_at: datetime,
    said: str,
    *,
    source: str = MAP_SOURCE,
    credited: str = CREDITED,
    url: str = NCEI.url,
    licence: str = dayfile.LICENCE,
) -> Citation:
    """How to quote a product's value ``said`` of ``day``; the data is the sea surface's where none
    other is named. The page fills ``{read}`` with the day it is read and ``{address}``."""
    return Citation(
        text=(
            f"Bathys. {title}, {area}, method {version}: {said} for {long_day(day)}; "
            f"read {READ}. {ADDRESS}. {source}"
        ),
        credit_line=f"Bathys, method {version}. {credited}",
        provider_url=url,
        licence=licence,
        retrieved_at=retrieved_at,
    )


#: The small map's edges: from 20 E round the globe, 78 N to 78 S, in quarter degrees.
MAP_WEST, MAP_NORTH = 20.0, 78.0
#: The byte of a land cell in a small map.
LAND = 255


def small_grid(codes: np.ndarray, sea: np.ndarray) -> np.ndarray:
    """A grid of the daily files' cells (rows from the south, columns from 0) as a small map's:
    rows from the north, columns from ``MAP_WEST``, land marked."""
    out = np.where(sea, codes, LAND).astype(np.uint8)
    latitude = -89.875 + 0.25 * np.arange(out.shape[0])
    rows = np.abs(latitude) < MAP_NORTH
    return np.roll(out[rows][::-1], -int(MAP_WEST * 4), axis=1)


def small_map(
    grid: np.ndarray,
    day: date,
    classes: Sequence[str],
    sentence: str,
    points: Sequence[Point] = (),
) -> SmallMap:
    return SmallMap(
        columns=grid.shape[1],
        rows=grid.shape[0],
        west=MAP_WEST,
        north=MAP_NORTH,
        south=-MAP_NORTH,
        day=day,
        classes=[MapClass(code=code, word=word) for code, word in enumerate(classes, 1)],
        sentence=sentence,
        points=list(points),
    )


def method(
    version: str,
    history_from: date,
    sources: Sequence[Source],
    changes: Sequence[Change] = (),
) -> Method:
    return Method(
        version=version,
        history_from=history_from,
        sources=list(sources),
        changes=list(changes),
    )


def monthly(key: str, name: str, held: dict[date, float]) -> Line:
    """The mean of each month that ``held`` has a day of, months without one left ``None``."""
    found: dict[tuple[int, int], list[float]] = {}
    for day, value in held.items():
        found.setdefault((day.year, day.month), []).append(value)
    (year, month), last = min(found), max(found)
    first, values = f"{year}-{month:02d}", []
    while (year, month) <= last:
        of = found.get((year, month))
        values.append(round(sum(of) / len(of), 3) if of else None)
        year, month = year + month // 12, month % 12 + 1
    return Line(key=key, name=name, first=first, values=values)


def a_year_before(day: date) -> date:
    return day.replace(year=day.year - 1, day=min(day.day, 28) if day.month == 2 else day.day)


def extreme(key: str, series: str, held: dict[date, float], pick=max) -> Mark:
    day = pick(held, key=held.__getitem__)
    return Mark(key=key, series=series, value=held[day], day=day)


# -- routes ------------------------------------------------------------------------------------

router = APIRouter()


def _today() -> date:
    return datetime.now(timezone.utc).date()


def _current(product: str) -> tuple[Page, LineDrawing | MapDrawing | None, str] | None:
    """A product's page, its drawing for the list and its revision, ``None`` where it is not built
    or its dataset is not cleared to show (rights-never-inferred)."""
    folder = built.bundles_dir() / product
    try:
        pointer = json.loads((folder / "current.json").read_bytes())
        own = folder / pointer["rev"] / PAGE_FILE
        if own.is_file():
            said = json.loads(own.read_bytes())
        else:
            said = json.loads((folder / pointer["rev"] / "data.json").read_bytes()).get("watch")
    except FileNotFoundError:
        return None
    except (OSError, ValueError) as exc:
        raise HTTPException(503, "the product's data cannot be read", NO_STORE) from exc
    if said is None:
        return None
    held = Stored.model_validate(said)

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
    return page, held.drawing, pointer["rev"]


def _page(product: str) -> tuple[Page, LineDrawing | MapDrawing | None, str]:
    found = _current(product) if product in ORDER else None
    if found is None:
        raise HTTPException(404, f"no product {product}", NO_STORE)
    return found


@router.get("/watch", response_model=Watch)
def watch(request: Request) -> Response:
    found = [_current(product) for product in ORDER]
    listed = [
        Listed(**page.today.model_dump(), drawing=drawing)
        for page, drawing, _ in filter(None, found)
    ]
    return answer(request, Watch(answers=listed))


@router.get("/watch/{product}", response_model=Page)
def watch_page(request: Request, product: str) -> Response:
    page, _, _ = _page(product)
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
    page, _, current = _page(product)
    if page.map is None or rev != current:
        raise gone
    content = (built.bundles_dir() / product / current / MAP_FILE).read_bytes()
    etag = f'"{rev}-map"'
    headers = {"Cache-Control": IMMUTABLE, "ETag": etag}
    if etag in request.headers.get("if-none-match", ""):
        return Response(status_code=304, headers=headers)
    headers["Content-Encoding"] = "gzip"
    return Response(content, media_type="application/octet-stream", headers=headers)
