"""The numbers held, the sentences computed from them, and the items the platform is given."""

from __future__ import annotations

import os
from datetime import datetime, timezone
from types import SimpleNamespace
from typing import Iterator

import pytest

from bathys_ocean import item_types, record_forms, records, values
from bathys_ocean.tables import ocean_dataset, ocean_record, ocean_series_value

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
    title, text = records.told(SEA, record_forms._beside("2025", 100 + change, "2024", 100, 1))

    assert title == "Sea level in 2025"
    assert text == f"The world's sea level {said}\n\n{SEA.credit}"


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
    assert values.replace(conn, "s", {"1": 1.0, "2": 2.0}) == 2
    assert values.replace(conn, "s", {"1": 1.0, "2": 2.0}) == 0
    assert values.replace(conn, "s", {"2": 2.5, "3": 3.0}) == 3
    assert values.held(conn, "s") == {"2": 2.5, "3": 3.0}
    with pytest.raises(ValueError, match="no values"):
        values.replace(conn, "s", {})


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
    assert item_types.list_items(source, cursor) == ([], cursor)
    with pytest.raises(ValueError, match="no source has the address"):
        item_types.list_items(SimpleNamespace(url="https://example.com"), None)
