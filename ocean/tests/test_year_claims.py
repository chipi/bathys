"""The sentences of the sea's years: what they name, of whole years only, and that the check works
it out again. Made-up series; no file is read."""

from __future__ import annotations

from datetime import date, timedelta

import pytest

from bathys_ocean import interactive_build as built

CLAIMS = [
    {"kind": "warmest-years", "series": "ocean", "count": 4},
    {"kind": "latest-mostly-above", "series": "ocean", "base": [2020, 2020]},
    {"kind": "warmest-two-level", "series": "coral", "within": 0.05},
]
#: Each year's level. 2022 and 2025 stand level at the head of the coral box's.
OCEAN = {2020: 10.0, 2021: 11.0, 2022: 12.0, 2023: 13.0, 2024: 14.0, 2025: 13.5, 2026: 15.0}
CORAL = {2020: 10.0, 2021: 11.0, 2022: 14.0, 2023: 12.0, 2024: 13.0, 2025: 14.01, 2026: 12.5}


def record(last: date, coral: dict[int, float] = CORAL) -> tuple[list[date], dict[str, list]]:
    """Every day from 2020, a year's value its level; 2027 and 2028 go on from 2026."""
    first = date(2020, 1, 1)
    dates = [first + timedelta(days=k) for k in range((last - first).days + 1)]
    return dates, {
        "ocean": [OCEAN.get(d.year, 15.5) for d in dates],
        "coral": [coral.get(d.year, 12.0) for d in dates],
    }


def values(named: list[dict]) -> list:
    return [entry.get("years", entry.get("year")) for entry in named]


@pytest.mark.parametrize(
    "last, warmest, year",
    [
        # 2026 is not whole: it names nothing among the warmest, and holds more than 30 days.
        (date(2026, 12, 25), [2022, 2023, 2024, 2025], 2026),
        (date(2026, 12, 31), [2023, 2024, 2025, 2026], 2026),
        (date(2027, 1, 1), [2023, 2024, 2025, 2026], 2026),
        (date(2027, 1, 2), [2023, 2024, 2025, 2026], 2026),
        (date(2027, 1, 31), [2023, 2024, 2025, 2026], 2027),
        (date(2027, 6, 30), [2023, 2024, 2025, 2026], 2027),
        (date(2028, 1, 1), [2024, 2025, 2026, 2027], 2027),
    ],
)
def test_the_sentences_name_whole_years(last: date, warmest: list[int], year: int) -> None:
    dates, series = record(last)

    named = built.name_claims(CLAIMS, dates, series)

    assert values(named) == [warmest, year, [2022, 2025]]
    built.check_claims(CLAIMS, dates, series, named)


def test_a_year_with_a_day_missing_is_not_whole() -> None:
    dates, series = record(date(2026, 12, 31))
    series["ocean"][dates.index(date(2026, 6, 1))] = None

    named = built.name_claims(CLAIMS, dates, series)

    assert values(named)[0] == [2022, 2023, 2024, 2025]


@pytest.mark.parametrize(
    "at, wrong",
    [
        (0, {"years": [2023, 2024, 2025, 2026]}),  # 2026 is not whole yet
        (0, {"years": [2021, 2023, 2024, 2025]}),  # 2022 is warmer than 2021
        (0, {"years": [2023, 2024, 2025]}),
        (1, {"year": 2025}),
        (2, {"years": [2025]}),  # 2022 is level with it
        (2, {"years": [2022, 2024, 2025]}),
    ],
)
def test_a_name_the_series_do_not_bear_out_is_refused(at: int, wrong: dict) -> None:
    dates, series = record(date(2026, 12, 25))
    named = built.name_claims(CLAIMS, dates, series)
    named[at] = {**named[at], **wrong}

    with pytest.raises(built.ClaimFailed):
        built.check_claims(CLAIMS, dates, series, named)


def test_a_claim_with_nothing_named_is_refused() -> None:
    dates, series = record(date(2026, 12, 25))

    with pytest.raises(built.ClaimFailed):
        built.check_claims(CLAIMS, dates, series, [])


def test_a_year_mostly_below_the_base_is_refused_whatever_it_is_named() -> None:
    dates, series = record(date(2026, 12, 25))
    series["ocean"] = [9.0 if d.year == 2026 else v for d, v in zip(dates, series["ocean"])]
    named = built.name_claims(CLAIMS, dates, series)

    with pytest.raises(built.ClaimFailed):
        built.check_claims(CLAIMS, dates, series, named)


def test_a_year_that_overtakes_the_level_pair_changes_the_sentence() -> None:
    coral = {**CORAL, 2026: 16.0}
    dates, series = record(date(2026, 12, 25), coral)
    assert values(built.name_claims(CLAIMS, dates, series))[2] == [2022, 2025]

    dates, series = record(date(2026, 12, 31), coral)
    named = built.name_claims(CLAIMS, dates, series)

    assert values(named)[2] == [2026]
    built.check_claims(CLAIMS, dates, series, named)


def test_the_bundle_holds_what_its_sentences_name(monkeypatch, tmp_path) -> None:
    held = [
        built.Input(d, built.Path(f"{d}.nc"), "0" * 64, "final", "")
        for d in record(date(2027, 1, 2))[0]
    ]
    # The fields stand for their own means: no grid is averaged.
    monkeypatch.setattr(built, "areas", lambda sea, names: {name: None for name in names})
    monkeypatch.setattr(built, "mean_over", lambda field, area: float(field))

    def read(path, variable):
        return built.np.float64(OCEAN.get(int(path.name[:4]), 15.5))

    claim = {"kind": "warmest-years", "series": "ocean", "count": 2, "years": [2024, 2025]}
    made = built.build("sea-surface-years", held, tmp_path, [claim], read, stated_to="2025-12-31")

    data = built.json.loads((made.folder / "data.json").read_bytes())
    assert data["named"] == [{"series": "ocean", "kind": "warmest-years", "years": [2024, 2026]}]
    # What the content states of the day it was written for is checked against that day.
    with pytest.raises(built.ClaimFailed):
        wrong = {**claim, "years": [2023, 2024]}
        built.build("sea-surface-years", held, tmp_path, [wrong], read, stated_to="2025-12-31")
