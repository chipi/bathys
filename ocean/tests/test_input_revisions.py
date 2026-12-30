"""What a published bundle says it was built from, and when the Pulse builder's kept years are
worked out again (RFC-023)."""

from __future__ import annotations

import hashlib
import json
import os
from dataclasses import replace
from datetime import date, timedelta
from pathlib import Path
from types import SimpleNamespace

import numpy as np
import pytest
import test_event_list as listed
from sqlalchemy.engine import Connection
from test_event_list import detected_day, event, NEWEST, START
from test_pulse_build import inputs

from bathys_ocean import cells, interactive_build as built, pulse_build as pulse

conn = listed.conn

needs_database = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)


def changed(held: dict[date, built.Input], day: date) -> dict[date, built.Input]:
    return {**held, day: replace(held[day], sha256="1" * 64)}


def asked_of(held: dict[date, built.Input], cache: Path, reads=None) -> list[int]:
    asked: list[int] = []

    def of_year(year: int) -> dict[str, float]:
        asked.append(year)
        return {d.isoformat(): 1.0 for d in held if d.year == year}

    pulse.shares(held, cache, "one", of_year, reads)
    return asked


def test_a_changed_file_of_a_settled_year_has_that_year_found_again(tmp_path: Path) -> None:
    held = {i.day: i for i in inputs(date(2021, 1, 1), date(2025, 6, 1))}
    cache = tmp_path / "shares.json"
    asked_of(held, cache)

    assert asked_of(held, cache) == [2024, 2025]
    later = changed(held, date(2022, 7, 4))
    assert asked_of(later, cache) == [2022, 2024, 2025]
    assert asked_of(later, cache) == [2024, 2025]


def test_a_share_is_found_again_when_a_day_beside_its_year_changes(tmp_path: Path) -> None:
    held = {i.day: i for i in inputs(date(2021, 1, 1), date(2025, 6, 1))}
    cache = tmp_path / "shares.json"

    def reads(year: int) -> list[date]:
        return pulse.share_days(held, year)

    asked_of(held, cache, reads)
    # The margin of 2023 reaches into November 2022 and into January 2024.
    later = changed(held, date(2022, 11, 30))
    assert asked_of(later, cache, reads) == [2022, 2023, 2024, 2025]


def test_the_days_a_years_share_is_read_from() -> None:
    held = {i.day: i for i in inputs(date(2021, 1, 1), date(2025, 6, 1))}

    days = pulse.share_days(held, 2022)

    assert (days[0], days[-1]) == (date(2021, 11, 2), date(2023, 1, 30))
    assert pulse.share_days(held, 2021)[0] == date(2021, 1, 1)
    assert pulse.share_days(held, 2025)[-1] == date(2025, 6, 1)


def test_a_cache_without_its_inputs_is_not_trusted(tmp_path: Path) -> None:
    held = {i.day: i for i in inputs(date(2021, 1, 1), date(2025, 6, 1))}
    cache = tmp_path / "shares.json"
    days = {d.isoformat(): 9.0 for d in held}
    cache.write_text(json.dumps({"stamp": "one", "days": days}))

    assert asked_of(held, cache) == [2021, 2022, 2023, 2024, 2025]


DAY = date(2025, 5, 25)


def bundle(monkeypatch, out: Path, published: pulse.Published, events=()) -> built.Bundle:
    data = {"shown": DAY.isoformat(), "share": {"all": 47.8}, "events": list(events)}
    monkeypatch.setattr(
        cells, "thresholds", lambda root, baseline: SimpleNamespace(evidence_name="set/one")
    )
    monkeypatch.setattr(pulse, "year_shares", lambda *a: {"2025-05-01": 1.0})
    monkeypatch.setattr(pulse, "year_sst", lambda *a: {"2025-05-01": 20.0})
    monkeypatch.setattr(
        pulse, "facts", lambda *a, **k: (dict(data, map={}), np.zeros((2, 2), "u1"))
    )
    held = inputs(date(2025, 5, 1), date(2025, 6, 1))
    return pulse.build(held, out, out, list(events), published)


def published(*evidence: tuple[str, str]) -> pulse.Published:
    return pulse.Published(DAY, DAY, 47.8, evidence)


def test_the_pulse_manifest_names_everything_the_bundle_was_read_from(
    monkeypatch, tmp_path: Path
) -> None:
    events = [{"id": "mhw-a"}]
    made = bundle(monkeypatch, tmp_path, published(("run-a.npz", "a" * 64)), events)

    said = json.loads(made.manifest)
    assert said["method"]["thresholds"] == "set/one"
    assert said["method"]["areas"]["peru"]["name"] == "The sea off Peru"
    assert said["method"]["areas"]["equator-pacific"]["east"] == 282
    assert len(said["method"]["areas"]["naming-seas"]) == 19
    assert said["detection"] == {
        "open-on": "2025-05-25",
        "share-on": "2025-05-25",
        "evidence": [{"file": "run-a.npz", "sha256": "a" * 64}],
    }
    kept = json.loads((tmp_path / "pulse" / "shares.json").read_bytes())["days"]
    assert (
        said["caches"]["shares.json"]
        == hashlib.sha256(json.dumps(kept, sort_keys=True).encode()).hexdigest()
    )
    assert set(said["caches"]) == {"shares.json", "sst.json"}
    listed_events = json.loads((made.folder / "data.json").read_bytes())["events"]
    assert (
        said["events"]
        == hashlib.sha256(json.dumps(listed_events, sort_keys=True).encode()).hexdigest()
    )
    assert made.rev == hashlib.sha256(made.manifest).hexdigest()[:16]


def test_another_detection_gives_another_revision(monkeypatch, tmp_path: Path) -> None:
    one = bundle(monkeypatch, tmp_path, published(("run-a.npz", "a" * 64)))
    again = bundle(monkeypatch, tmp_path, published(("run-a.npz", "a" * 64)))
    other = bundle(monkeypatch, tmp_path, published(("run-b.npz", "b" * 64)))

    assert one.rev == again.rev != other.rev


def test_a_figures_manifest_names_its_areas(tmp_path: Path) -> None:
    item = built.Input(DAY, Path("made-up.nc"), "0" * 64, "final", "")
    field = np.zeros((720, 1440), np.float32)

    made = built.build("sea-surface-years", [item], tmp_path, read=lambda path, name: field)

    areas = json.loads(made.manifest)["method"]["areas"]
    assert list(areas) == ["ocean", "med", "coral"]
    assert areas["coral"]["name"] == "The Coral Sea box"


@needs_database
def test_the_published_detection_is_named_by_the_evidence_read(
    conn: Connection,
) -> None:
    detected_day(conn, NEWEST - timedelta(days=7), share_percent=12.5)
    detected_day(conn, NEWEST)
    event(conn, "mhw-a", days=[START, NEWEST])

    _, found = pulse.open_events(conn)

    day = f"{NEWEST - timedelta(days=7):%Y%m%d}"
    names = [name for name, _ in found.evidence]
    assert names == sorted(names) and len(names) == 2
    assert names[0].startswith("test-detection-") and names[0].endswith(f"-{day}.npz")
    assert names[1].endswith("-mhw-a.json")
    assert all(sha == hashlib.sha256(name.encode()).hexdigest() for name, sha in found.evidence)
