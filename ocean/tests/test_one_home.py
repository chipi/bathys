"""A year's mean, the order of the same day and the heatwaves' share by year are worked out by the
product that holds them (RFC-023, step 8): the builders and the pages take them."""

from __future__ import annotations

import ast
import re
from pathlib import Path

REPO = Path(__file__).parents[2]
BUILDER = REPO / "ocean/bathys_ocean/pulse_build.py"
#: What a builder does not call: it would be working a number out over days or years.
SUMMING = {"mean", "nanmean", "average", "median", "percentile", "nanpercentile", "sum", "nansum"}


def test_the_pulse_builder_averages_adds_and_ranks_nothing() -> None:
    found = []
    for node in ast.walk(ast.parse(BUILDER.read_text())):
        if not isinstance(node, ast.Call):
            continue
        called = getattr(node.func, "attr", getattr(node.func, "id", None))
        ranks = called == "sorted" and any(word.arg == "key" for word in node.keywords)
        if called in SUMMING or ranks:
            found.append((called, node.lineno))

    assert found == []


def test_the_year_chart_is_given_each_years_mean() -> None:
    calls = []
    for path in (REPO / "web/src").rglob("*.svelte"):
        text = path.read_text()
        # Another view's own helper of the same name is not the year chart's.
        if re.search(r"import \{[^}]*\byearsOf\b[^}]*\} from '[^']*years\.ts'", text):
            calls += re.findall(r"yearsOf\(([^()]*)\)", text)

    assert calls and all("means" in call for call in calls), calls


def test_no_page_reads_the_daily_files() -> None:
    package = (REPO / "web/package.json").read_text()

    assert not re.search(r"netcdf|hdf5|h5wasm", package, re.I)
