"""The slow records as their providers write them."""

import numpy as np
import pytest

from bathys_ocean import products, slow_records

HEAT = "     YEAR      WO    WOse\n" + "".join(
    f"   {year}.500  {year - 1960:.3f}   0.1\n" for year in range(1955, 1975)
)


def test_a_heat_file_is_read_year_by_year():
    heat = slow_records.read_heat(HEAT)
    said = slow_records.heat_said({"heat-700": heat, "heat-2000": heat})

    assert said["upper-700"][0] == [1955, -5.0]
    assert said["upper-700"][-1] == [1974, 14.0]


def test_a_heat_file_with_a_gap_is_not_published():
    gap = HEAT.replace("   1960.500", "   1990.500")

    with pytest.raises(products.CheckFailed):
        slow_records.heat_said({"heat-700": slow_records.read_heat(gap)})


def series(first: float, last: float) -> str:
    times = np.linspace(first, last, 900)
    return "# a header\n" + "".join(f"{t}  {i / 10 - 20}\n" for i, t in enumerate(times))


@pytest.mark.parametrize("last", [2027.0027, 2027.005, 2027.08])
def test_in_january_the_newest_year_of_sea_level_is_the_last_whole_one(last):
    said = slow_records.sea_level_said(
        slow_records.read_sea_level(series(1992.96, last)), "2027_rel1"
    )

    assert [said["years"][0][0], said["years"][-1][0]] == [1993, 2026]
    assert said["to"].startswith("2027-01")


ALOHA = "HOT\ncruise\tdays\tdate\tpHcalc_insitu\tnotes\n" + "".join(
    f"{i}\t{i}\t{1 + i % 8}-Jan-{(89 + i // 8) % 100:02d}\t{8.12 - i * 0.0002:.4f}\tc\n"
    for i in range(240)
)


def test_the_acidity_is_each_voyage_and_the_line_through_them():
    said = slow_records.acidity_said(
        slow_records.read_acidity(ALOHA + "241\t1\t2-Feb-20\t-999\tk\n")
    )

    assert len(said["voyages"]) == 240
    assert said["voyages"][0][0] == pytest.approx(1989.0, abs=0.01)
    assert said["line"][0][1] > said["line"][1][1]


def test_the_quarters_are_put_in_order_and_a_gap_stops_them():
    def quarter(middle: float) -> str:
        return "".join(f"   {year + middle}  {year - 1990}.0 0.1\n" for year in range(1960, 1990))

    texts = [quarter(m) for m in (0.875, 0.125, 0.625, 0.375)]

    read = [slow_records.read_heat(text) for text in texts]

    out = slow_records.heat_quarters(read[0] | read[1] | read[2] | read[3])

    assert [t for t, _ in out[:4]] == [1960.125, 1960.375, 1960.625, 1960.875]
    with pytest.raises(products.CheckFailed):
        slow_records.heat_quarters(read[0] | read[1] | read[2])


def test_each_record_alone_runs_under_a_lock_of_its_own(monkeypatch):
    names = []
    monkeypatch.setattr(products, "run", lambda name, *rest: names.append(name) or 0)

    for argv in ([], ["--only", "sea-level"], ["--only", "sea-heat"]):
        assert slow_records.run_cli(slow_records.parse(argv), None) == 0

    assert names == ["slow-records", "sea-level", "sea-heat"]
