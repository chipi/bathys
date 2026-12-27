"""Routes 8 and 17 through the platform's real app, on test data only."""

from __future__ import annotations

import json
import os
import shutil
import subprocess
from datetime import date
from pathlib import Path
from typing import Iterator

import pytest
import synthetic
from body import CONTENT, OTHER, RUN, SHIP
from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError

from bathys_ocean import curated, roots, timeline
from bathys_ocean.tables import ocean_curated_record, ocean_curated_relation, ocean_import

pytestmark = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)

SHIP_ID, RUN_ID, OTHER_ID = SHIP["id"], RUN["id"], OTHER["id"]
PLACE = "test-place"
TIMELINE = f"/api/app/ocean/places/{PLACE}/timeline"
RELEASE = "/api/app/ocean/release"


def link(path: Path, **relation: str) -> None:
    document = json.loads(path.read_text())
    document["relations"].append(relation)
    path.write_text(json.dumps(document))


def commit(root: Path) -> str:
    git = ["git", "-C", str(root), "-c", "user.name=test", "-c", "user.email=test@example.invalid"]
    for step in (["init", "-q"], ["add", "-A"], ["commit", "-q", "--no-verify", "-m", "test data"]):
        subprocess.run([*git, *step], check=True, capture_output=True)
    head = subprocess.run([*git, "rev-parse", "HEAD"], check=True, capture_output=True, text=True)
    return head.stdout.strip()


@pytest.fixture
def clean(database: None) -> Iterator[None]:
    from podcast_scraper.db.engines import rw_engine

    def wipe() -> None:
        with rw_engine().begin() as c:
            synthetic.remove(c)
            for table in (ocean_curated_relation, ocean_curated_record, ocean_import):
                c.execute(table.delete())

    wipe()
    yield
    wipe()


@pytest.fixture
def content(clean: None, tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    root = tmp_path / "content"
    for name in (
        f"asset/{SHIP_ID}.json",
        f"mission/{RUN_ID}.json",
        f"mission/{OTHER_ID}.json",
    ):
        (root / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(CONTENT / name, root / name)
        # The real files gain years as they are sourced; each test states the years it needs.
        document = json.loads((root / name).read_text())
        for field in ("start_year", "end_year"):
            document.pop(field, None)
        (root / name).write_text(json.dumps(document))
    schemas = tmp_path / "schema"
    shutil.copytree(roots.schema_dir(), schemas)
    monkeypatch.setenv("BATHYS_SCHEMA_DIR", str(schemas))
    vocabulary = schemas / "relations.json"
    vocabulary.write_text(
        json.dumps(
            json.loads(vocabulary.read_text())
            + [{"name": "in_region", "from": ["place"], "to": ["region"], "imported": True}]
        )
    )
    (root / "place").mkdir()
    place = {"id": PLACE, "kind": "seamount", "relations": []}
    (root / "place" / f"{PLACE}.json").write_text(json.dumps(place))
    link(
        root / "place" / f"{PLACE}.json",
        relation="in_region",
        to_kind="region",
        to_id=synthetic.REGION,
    )
    link(
        root / "mission" / f"{RUN_ID}.json",
        relation="visited",
        to_kind="place",
        to_id=PLACE,
        on="1985-09-01",
    )
    # No day, on the relation or on the record: not a line of a timeline.
    link(root / "mission" / f"{OTHER_ID}.json", relation="visited", to_kind="place", to_id=PLACE)
    return root


def insert(**kwargs: object) -> int:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().begin() as c:
        return synthetic.insert(c, **kwargs)


def test_timeline_joins_curated_links_and_events(content: Path, http: TestClient) -> None:
    curated.import_content(content)
    evidence_id = insert()
    answer = http.get(TIMELINE)

    assert answer.status_code == 200
    body = answer.json()
    assert (body["baseline"], body["state"]) == ("1982-2011", "current")
    assert body["entries"] == [
        {"day": "1985-09-01", "kind": "mission", "ref_id": RUN_ID, "evidence_id": None},
        {
            "day": "2000-07-01",
            "kind": "event",
            "ref_id": synthetic.EVENT_ID,
            "evidence_id": evidence_id,
            "severity_level": None,
            "day_count": None,
            "until": None,
            "peak_anomaly": None,
            "reached_on": None,
        },
    ]
    [record] = body["evidence"]
    assert (record["id"], record["kind"], record["variables"]) == (evidence_id, "record", [])
    assert record["credit_text"].startswith("TEST DATA")
    assert record["short_name"] == "TEST DATA"
    assert record["product_state"] is None
    assert answer.headers["cache-control"] == timeline.DAILY
    again = http.get(TIMELINE, headers={"If-None-Match": answer.headers["etag"]})
    assert (again.status_code, again.content) == (304, b"")


def test_timeline_leaves_out_what_it_may_not_or_need_not_show(
    content: Path, http: TestClient
) -> None:
    curated.import_content(content)
    insert(event_id="elsewhere", region_id="another-region")
    insert(event_id="withdrawn", status="retracted")
    insert(event_id="other-baseline", baseline="1991-2020", started_on=date(2001, 1, 1))
    insert(event_id="no-baseline", baseline="", kind="tropical_cyclone")

    def events(query: str = "") -> list[str]:
        entries = http.get(TIMELINE + query).json()["entries"]
        return [e["ref_id"] for e in entries if e["kind"] == "event"]

    assert events() == ["no-baseline"]
    assert events("?baseline=1991-2020") == ["no-baseline", "other-baseline"]
    insert(event_id="unread-terms", show="to_verify")
    body = http.get(TIMELINE).json()
    assert [e["kind"] for e in body["entries"]] == ["mission"]
    assert body["evidence"] == []


def test_timeline_errors_and_cap(
    content: Path, http: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    curated.import_content(content)
    insert()
    missing = http.get("/api/app/ocean/places/nowhere/timeline")
    assert (missing.status_code, missing.headers["cache-control"]) == (404, "no-store")
    assert http.get(TIMELINE + "?baseline=1971-2000").status_code == 422

    monkeypatch.setattr(timeline, "MAX_ENTRIES", 1)
    assert [e["kind"] for e in http.get(TIMELINE).json()["entries"]] == ["event"]

    def unreachable(*_: object, **__: object) -> None:
        raise OperationalError("select", {}, Exception("down"))

    monkeypatch.setattr("podcast_scraper.db.engines.read_with_retry", unreachable)
    for address in (TIMELINE, RELEASE):
        assert http.get(address).status_code == 503


def test_release_reports_the_last_succeeded_import(content: Path, http: TestClient) -> None:
    assert http.get(RELEASE).status_code == 404
    head = commit(content)
    curated.import_content(content)
    (content / "asset" / f"{SHIP_ID}.json").write_text("{")
    with pytest.raises(curated.ContentError):
        curated.import_content(content)

    answer = http.get(RELEASE)
    assert (answer.status_code, answer.headers["cache-control"]) == (200, "no-store")
    body = answer.json()
    assert body["commit"] == head and body["imported_at"]
    assert body["counts"] == [
        {"kind": "asset", "records": 1},
        {"kind": "mission", "records": 2},
        {"kind": "place", "records": 1},
    ]


def test_a_line_from_a_year_says_it_is_a_year(content: Path, http: TestClient) -> None:
    path = content / "mission" / f"{OTHER_ID}.json"
    document = json.loads(path.read_text())
    document["start_year"] = {"year": 1990, "sources": []}
    path.write_text(json.dumps(document))
    curated.import_content(content)

    entries = http.get(TIMELINE).json()["entries"]
    by_ref = {entry["ref_id"]: entry for entry in entries}
    assert by_ref[OTHER_ID] == {
        "day": "1990-01-01",
        "kind": "mission",
        "ref_id": OTHER_ID,
        "evidence_id": None,
        "precision": "year",
    }
    assert "precision" not in by_ref[RUN_ID]
