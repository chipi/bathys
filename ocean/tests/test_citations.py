"""How a product of What we watch is quoted (RFC-023): the value, its day, a place for the day it
was read and one for the address, and no word before a source that is a sentence."""

from __future__ import annotations

from datetime import date, datetime, timezone

from bathys_ocean import watch

AT = datetime(2026, 1, 2, tzinfo=timezone.utc)
DAY = date(2026, 12, 25)


def test_the_text_gives_the_value_the_day_and_the_places_the_page_fills() -> None:
    said = watch.citation("Ocean floats", "30 days", "v1", DAY, AT, "3 floats", source="These.")

    assert said.text == (
        "Bathys. Ocean floats, 30 days, method v1: 3 floats for 25 December 2026; "
        "read {read}. {address}. These."
    )


def test_the_heatwaves_are_quoted_with_their_own_method_beside_the_temperature_maps() -> None:
    said = watch.citation(
        "Marine heatwaves", "the ocean", "v1", DAY, AT, "1%", source=watch.HEATWAVE_SOURCE
    )

    text = said.text
    assert "{address}. Temperature map: NOAA OISST v2.1" in text
    assert "Huang, B. and others (2021)" in text
    assert text.endswith(
        "Heatwaves: Hobday and others (2016), doi:10.1016/j.pocean.2015.12.014; "
        "(2018), doi:10.5670/oceanog.2018.205."
    )


def test_a_value_beside_the_usual_says_which_side() -> None:
    assert watch.beside_usual(0.927) == "0.93 °C above usual"
    assert watch.beside_usual(-0.142) == "0.14 °C below usual"
    assert watch.beside_usual(0.001) == "0.00 °C from usual"
