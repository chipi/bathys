"""The numbers held, the sentences computed from them, and the items the platform is given."""

from __future__ import annotations

import os
from datetime import date, datetime, timedelta, timezone
from types import SimpleNamespace
from typing import Iterator

import pytest

from bathys_ocean import item_types, record_forms, records, sources_report, values
from bathys_ocean.tables import (
    ocean_dataset,
    ocean_detection_day,
    ocean_event,
    ocean_evidence,
    ocean_record,
    ocean_series_value,
)

NOW = datetime(2027, 1, 5, 12, 0, tzinfo=timezone.utc)
SEA = records.rules()["sea-level"]

needs_database = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)


def level(first: int, last: float, step: float = 4.0) -> dict[str, float]:
    """A made-up series: 20 measures a year, each year ``step`` mm above the one before."""
    times = [first + i / 20 + 0.01 for i in range(int((last - first) * 20))]
    return {f"{t:.4f}": step * (int(t) - first) for t in times}


def told_years(series: dict[str, float]) -> list[int]:
    return sorted(record_forms.year_means(series))


def test_a_year_is_told_once_the_series_goes_on_into_the_next() -> None:
    assert told_years(level(2020, 2023.0)) == [2020, 2021]
    assert told_years(level(2020, 2023.2)) == [2020, 2021, 2022]


def test_a_year_that_began_late_is_no_year() -> None:
    late = {p: v for p, v in level(2020, 2023.2).items() if float(p) > 2020.3}

    assert told_years(late) == [2021, 2022]


@pytest.mark.parametrize(
    ("change", "said"),
    [
        (4.04, "stood 4.0 mm higher on average in 2025 than in 2024."),
        (-1.26, "stood 1.3 mm lower on average in 2025 than in 2024."),
        (0.04, "stood as high on average in 2025 as in 2024."),
    ],
)
def test_the_sentence_says_which_way_and_whose_numbers(change: float, said: str) -> None:
    (told,) = record_forms._years({2024: 100.0, 2025: 100 + change}, 1)
    title, text = records.told(SEA, told)

    assert title == "Sea level in 2025"
    assert text == f"The world's sea level {said}\n\n{SEA.credit}"
    assert (told.first, told.last) == (date(2025, 1, 1), date(2025, 12, 31))


@pytest.mark.parametrize(
    ("earlier", "value", "say"), [(4.596, 4.604, "same"), (4.604, 4.606, "up"), (4.61, 4.6, "down")]
)
def test_two_figures_that_read_the_same_are_told_as_the_same(earlier, value, say) -> None:
    (told,) = record_forms._years({2025: earlier, 2026: value}, 2)

    assert told.say == say


def figure(period: str, since: str = "") -> record_forms.Figure:
    return record_forms.Figure(period, "up", {}, {}, since)


def test_what_was_known_long_before_is_not_told_as_new() -> None:
    years = [figure("2024", "2024"), figure("2025", "2025"), figure("2026", "2026")]

    assert records.untold(years, set(), "") == years[-1:]
    assert records.untold(years, {"2025"}, "2025") == years[-1:]
    assert records.untold(years, {"2026"}, "2026") == []


def test_two_reefs_of_one_year_are_told_and_an_event_once() -> None:
    reefs = [figure("2025-a", "2025"), figure("2026-a", "2026"), figure("2026-b", "2026")]

    assert records.untold(reefs, {"2026-a"}, "2026") == reefs[-1:]
    assert records.untold([figure("x-began")], set(), "") == [figure("x-began")]
    assert records.untold([figure("x-began")], {"x-began"}, "") == []


def test_every_rule_names_a_type_and_a_form_there_is() -> None:
    names = {t.name for t in item_types.TYPES}
    for rule in records.rules().values():
        assert rule.type in names
        assert rule.form in record_forms.FORMS


def test_no_type_runs_a_stage_of_the_platform_s() -> None:
    for ctype in item_types.TYPES:
        assert ctype.stage_profile.stages == frozenset()


@pytest.fixture
def conn(database: None) -> Iterator:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().begin() as c:
        for table in (ocean_record, ocean_series_value, ocean_dataset):
            c.execute(table.delete())
        c.execute(
            ocean_dataset.insert().values(
                provider="made up",
                dataset_id=SEA.dataset,
                short_name="made up",
                licence="made up",
                credit_text="made up",
                landing_url="https://example.com/sea",
            )
        )
        yield c


@needs_database
def test_a_series_is_held_as_the_provider_last_stated_it(conn) -> None:
    values.replace(conn, "s", {"1": 1.0, "2": 2.0})
    values.replace(conn, "s", {"2": 2.5, "3": 3.0})

    assert values.held(conn, "s") == {"2": 2.5, "3": 3.0}


@needs_database
def test_an_answer_cut_short_replaces_nothing(conn) -> None:
    whole = {str(i): float(i) for i in range(20)}
    values.replace(conn, "s", whole)
    values.replace(conn, "s", {p: v for p, v in whole.items() if v > 1})
    for short in ({}, {p: v for p, v in whole.items() if v > 6}):
        with pytest.raises(values.Shrunk, match="periods where 18 are held"):
            values.replace(conn, "s", short)

    assert len(values.held(conn, "s")) == 18


@needs_database
def test_a_shorter_answer_is_taken_once_it_has_come_for_a_week(conn, monkeypatch) -> None:
    whole = {str(i): float(i) for i in range(20)}
    short = {p: v for p, v in whole.items() if v > 9}
    values.replace(conn, "s", whole)
    for day in range(1, 7):
        values.note_shorter(conn, "s", 10, date(2027, 1, day))
        values.note_shorter(conn, "s", 10, date(2027, 1, day))
    with pytest.raises(values.Shrunk):
        values.replace(conn, "s", short)
    values.note_shorter(conn, "s", 9, date(2027, 1, 7))
    assert values.held(conn, "s:shorter") == {"2027-01-07": 9.0}
    for day in range(7, 14):
        values.note_shorter(conn, "s", 10, date(2027, 1, day))

    values.replace(conn, "s", short)

    assert (values.held(conn, "s"), values.held(conn, "s:shorter")) == (short, {})


@needs_database
def test_the_first_run_tells_the_newest_year_and_a_later_one_each_new_year(conn) -> None:
    values.replace(conn, SEA.series, level(2020, 2024.2))
    assert records.write(conn, SEA, NOW) == ["Sea level in 2023"]
    assert records.write(conn, SEA, NOW) == []

    values.replace(conn, SEA.series, level(2020, 2025.2))
    assert records.write(conn, SEA, NOW) == ["Sea level in 2024"]
    row = records.stored(conn, "sea-level")[-1]
    assert row["natural_id"] == "item:ocean_measurement:sea-level:2024"
    assert row["figures"] == {"2024": 16.0, "2023": 12.0}
    assert row["url"] == "https://example.com/sea"


@needs_database
def test_a_source_whose_numbers_never_came_fails(conn) -> None:
    with pytest.raises(LookupError, match="no numbers of sea-level are held"):
        records.write(conn, SEA, NOW)


@needs_database
def test_the_transport_lists_what_is_new_since_its_cursor(conn) -> None:
    values.replace(conn, SEA.series, level(2020, 2024.2))
    records.write(conn, SEA, NOW)
    conn.commit()
    source = SimpleNamespace(url=item_types.address("sea-level"))

    items, cursor = item_types.list_items(source, None)

    assert [i.item_id for i in items] == ["sea-level:2023"]
    assert items[0].text.startswith("The world's sea level stood 4.0 mm higher")
    assert items[0].metadata["period_end"] == "2023-12-31T00:00:00Z"
    assert cursor.endswith("Z|2023") and "." in cursor
    assert item_types.list_items(source, cursor) == ([], cursor)
    with pytest.raises(ValueError, match="no source has the address"):
        item_types.list_items(SimpleNamespace(url="https://example.com"), None)


def test_the_largest_difference_is_told_to_either_side(monkeypatch) -> None:
    held = {
        "equator-warmest": {"2026-11": 1.2},
        "equator-warmest-depth": {"2026-11": 50.0},
        "equator-coolest": {"2026-11": -4.0},
        "equator-coolest-depth": {"2026-11": 130.0},
    }
    monkeypatch.setattr(values, "held", lambda conn, series: held[series])

    (told,) = record_forms.under_equator(None, "equator", ())

    assert records.told(records.rules()["under-the-equator"], told)[1].startswith(
        "Along the Equator in the Pacific, the water under the surface differed most from usual "
        "130 m down in November 2026: it was 4.0 °C cooler."
    )


def test_a_reef_warm_in_two_summers_running_is_told_of_in_both(monkeypatch) -> None:
    reef = SimpleNamespace(id="south", short="A southern reef")
    held = {"y:south": {"2015": 3.0, "2016": 9.0, "2017": 8.5}}
    monkeypatch.setattr(values, "held", lambda conn, series: held[series])
    monkeypatch.setattr(record_forms.reef_heat_data, "reefs_of", lambda content: [reef])

    told = record_forms.reefs_at_eight(None, "y", ())

    assert [f.period for f in told] == ["2016-south", "2017-south"]
    assert records.told(records.rules()["reef-heat"], told[1])[1].startswith(
        "A southern reef stood at 8 heat weeks or more in 2017."
    )


@pytest.mark.parametrize(
    ("warm_days", "known", "said"),
    [
        (60, set(), []),
        (200, set(), ["began"]),
        (200, {"2020-02-01-began"}, []),
        (0, {"2020-02-01-began"}, ["ended"]),
        (0, {"2020-02-01-began", "2020-02-01-ended"}, []),
        (0, set(), []),
    ],
)
def test_el_nino_is_told_when_it_has_held_for_weeks(monkeypatch, warm_days, known, said) -> None:
    days = [date(2020, 1, 1) + timedelta(days=i) for i in range(400)]
    daily = [1.0 if i >= 400 - warm_days else 0.0 for i in range(400)]
    began = record_forms.el_nino_product.nino_began(days, days[-1], dict(zip(days, daily)).get)
    data = {
        "dates": [d.isoformat() for d in days],
        "series": {"nino34": daily},
        "began": began.isoformat() if began else None,
    }
    monkeypatch.setattr(
        record_forms.products, "current", lambda out, product: SimpleNamespace(data=data)
    )

    monkeypatch.setattr(record_forms, "_began", lambda conn, source, period: date(2020, 1, 25))

    told = record_forms.el_nino(None, "el-nino", known)

    assert [f.say for f in told] == said
    for f in told:
        title, text = records.told(records.rules()["el-nino"], f)
        assert title == "The central Pacific and El Niño"
        assert f.say == "began" or "It had been since 25 January 2020." in text


@needs_database
def test_a_heatwave_is_told_as_it_begins_and_as_it_ends(conn) -> None:
    rule = records.rules()["marine-heatwaves"]
    conn.execute(ocean_event.delete())
    conn.execute(ocean_detection_day.delete())
    conn.execute(
        ocean_dataset.insert().values(
            provider="made up",
            dataset_id=rule.dataset,
            short_name="made up",
            licence="made up",
            credit_text="made up",
            doi="10.1/made-up",
        )
    )
    evidence = conn.execute(
        ocean_evidence.insert()
        .values(
            dataset_id=rule.dataset,
            dataset_version="1",
            file_name="made-up",
            source_url="https://example.com",
            retrieved_at=NOW,
            size_bytes=1,
            sha256="0",
        )
        .returning(ocean_evidence.c.id)
    ).scalar_one()

    def event(name: str, **more) -> None:
        row = {
            "baseline": rule.series,
            "event_id": name,
            "kind": "marine_heatwave",
            "started_on": date(2026, 11, 1),
            "severity_level": 3,
            "status": "detected",
            "area_km2": 2e6,
            "lon": -108.0,
            "lat": -9.0,
            "method_version": "made up",
            "evidence_id": evidence,
        }
        conn.execute(ocean_event.insert().values(row | more))

    def change(name: str, **more) -> None:
        conn.execute(ocean_event.update().where(ocean_event.c.event_id == name).values(more))

    def say() -> list[str]:
        records.write(conn, rule, NOW)
        rows = conn.execute(ocean_record.select().order_by(ocean_record.c.period))
        return [f"{r.period}: {r.title}" for r in rows]

    conn.execute(
        ocean_detection_day.insert().values(
            method_version="made up",
            baseline=rule.series,
            day=date(2026, 12, 20),
            file_name="made-up",
            sha256="0",
            area_km2=1.0,
            share_percent=1.0,
            events_open=1,
            evidence_id=evidence,
        )
    )
    for name in ("a", "b", "c", "d", "small"):
        event(name, **({"area_km2": 1e5} if name == "small" else {}))
    event("new", started_on=date(2026, 12, 18))
    event("before", ended_on=date(2026, 11, 20))
    near = "9° S, 108° W"
    began = [f"{n}-began: A severe marine heatwave near {near}" for n in "abcd"]
    assert say() == began

    change("a", ended_on=date(2026, 12, 16))
    assert say() == began
    change("a", ended_on=date(2026, 12, 10))
    change("b", ended_on=date(2026, 12, 10), merged_into="a")
    change("c", status="retracted", area_km2=1e5)
    change("d", ended_on=date(2026, 12, 10), severity_level=2)
    assert sorted(set(say()) - set(began)) == [
        f"a-ended: The marine heatwave near {near} has ended",
        f"b-ended: The marine heatwave near {near} has joined another",
        f"c-ended: No severe marine heatwave near {near} after all",
        f"d-ended: No severe marine heatwave near {near} after all",
    ]
    assert len(say()) == 8
    assert conn.execute(ocean_record.select()).first().url == "https://doi.org/10.1/made-up"


@needs_database
def test_a_record_whose_numbers_were_corrected_is_counted(conn) -> None:
    values.replace(conn, SEA.series, level(2020, 2024.2))
    records.write(conn, SEA, NOW)
    assert sources_report._told(conn, "feed.sea-level") == "sea-level 2023"

    values.replace(conn, SEA.series, level(2020, 2024.2, step=5.0))

    assert sources_report._told(conn, "feed.sea-level") == "sea-level 2023 (1 since corrected)"
