"""The threshold build (``heatwave-climatology``), on made-up years: two baselines of three years
that share two, on a grid of three rows and all 1,440 columns."""

from __future__ import annotations

import hashlib
import json
import logging
import shutil
from datetime import date, timedelta
from pathlib import Path
from typing import Iterator

import numpy as np
import pytest
import synthetic
from sqlalchemy import select

from bathys_ocean import climatology as clim, heatwave_method as hm

FIRST, LAST = date(2001, 1, 1), date(2004, 12, 31)
DAYS = [FIRST + timedelta(days=k) for k in range((LAST - FIRST).days + 1)]
A, B = "2001-2003", "2002-2004"
SHAPE = (3, 1440)
# Row 0 is the sea but for two cells, row 1 is land, row 2 is the sea.
SEA = np.zeros(SHAPE, dtype=bool)
SEA[0] = SEA[2] = True
SEA[0, 1:3] = False


def values(day: date) -> np.ndarray:
    """A hundredth of a degree for each day since 1 January 2001, on the column's own base."""
    out = (day - FIRST).days / 100 + np.arange(SHAPE[1]) / 100
    return np.where(SEA, np.broadcast_to(out, SHAPE), np.nan)


@pytest.fixture(autouse=True, scope="module")
def small() -> Iterator[None]:
    with pytest.MonkeyPatch.context() as patch:
        patch.setattr(clim, "BASELINES", {A: (2001, 2003), B: (2002, 2004)})
        patch.setattr(clim, "CHUNK", 1000)
        yield


@pytest.fixture(scope="module")
def raw(tmp_path_factory: pytest.TempPathFactory) -> Path:
    root = tmp_path_factory.mktemp("raw")
    synthetic.raw_days(root, DAYS, np.stack([values(d) for d in DAYS]))
    return root


@pytest.fixture(scope="module")
def built(raw: Path, small: None) -> Path:
    assert clim.build_unsmoothed(raw) == 2 * 365
    return raw


def stored(root: Path, baseline: str, stage: str, doy: int) -> tuple[np.ndarray, np.ndarray]:
    with np.load(clim.method_dir(root, baseline) / stage / f"{doy:03d}.npz") as held:
        return held["mean"], held["p90"]


def files(root: Path, baseline: str) -> dict[str, bytes]:
    folder = clim.method_dir(root, baseline) / "unsmoothed"
    return {path.name: path.read_bytes() for path in folder.iterdir()}


@pytest.mark.parametrize(
    "doy,mean,p90",
    [
        # Days since 2001-01-01: 0-5, 360-370, 725-735. Position 0.9 * 27 = 24.3.
        (1, 12060 / 28 / 100, 7.323),
        # 359-369, 724-734, 1089-1094, cut at 31 December 2003.
        (366, 18572 / 28 / 100, 10.913),
    ],
)
def test_mean_and_percentile_by_hand_at_the_baselines_edges(
    built: Path, doy: int, mean: float, p90: float
) -> None:
    got_mean, got_p90 = stored(built, A, "unsmoothed", doy)

    assert got_mean.shape == SHAPE and got_mean.dtype == got_p90.dtype == np.float32
    for row, column in ((0, 0), (0, 1439), (2, 0), (2, 1439)):
        assert got_mean[row, column] == pytest.approx(mean + column / 100, abs=1e-5)
        assert got_p90[row, column] == pytest.approx(p90 + column / 100, abs=1e-5)
    np.testing.assert_array_equal(np.isfinite(got_mean), SEA)
    np.testing.assert_array_equal(np.isfinite(got_p90), SEA)


#: The month and day of each day of year checked, written out rather than computed.
CENTRES = {1: (1, 1), 2: (1, 2), 3: (1, 3), 4: (1, 4), 5: (1, 5), 59: (2, 28), 61: (3, 1)}
CENTRES |= {362: (12, 27), 363: (12, 28), 364: (12, 29), 365: (12, 30), 366: (12, 31)}


@pytest.mark.parametrize("baseline,first,last", [(A, 2001, 2003), (B, 2002, 2004)])
@pytest.mark.parametrize("doy", sorted(CENTRES))
def test_the_days_at_the_edges_and_beside_29_february(
    built: Path, baseline: str, first: int, last: int, doy: int
) -> None:
    month, day = CENTRES[doy]
    offsets = [
        (date(year, month, day) + timedelta(days=k) - FIRST).days
        for year in range(first, last + 1)
        for k in range(-5, 6)
        if first <= (date(year, month, day) + timedelta(days=k)).year <= last
    ]
    samples = np.sort(np.array(offsets) / 100)
    position = 0.9 * (len(samples) - 1)
    low = int(position)
    p90 = samples[low] + (position - low) * (samples[low + 1] - samples[low])

    got_mean, got_p90 = stored(built, baseline, "unsmoothed", doy)

    for column in (0, 1439):
        assert got_mean[2, column] == pytest.approx(samples.mean() + column / 100, abs=1e-5)
        assert got_p90[2, column] == pytest.approx(p90 + column / 100, abs=1e-5)


def test_29_february_has_no_unsmoothed_file(built: Path) -> None:
    assert not (clim.method_dir(built, A) / "unsmoothed" / "060.npz").exists()


@pytest.mark.parametrize("baseline", [A, B])
def test_two_baselines_from_one_stack_equal_each_alone(
    built: Path, tmp_path: Path, baseline: str
) -> None:
    assert clim.build_unsmoothed(built, [baseline], out=tmp_path) == 365

    assert files(tmp_path, baseline) == files(built, baseline)


def test_a_stopped_stage_1_does_not_compute_the_written_days_again(
    built: Path, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    write, written = clim._write, []

    def stop_after_40(path: Path, content: bytes) -> None:
        if len(written) == 40:
            raise KeyboardInterrupt
        written.append(path)
        write(path, content)

    with monkeypatch.context() as patch:
        patch.setattr(clim, "_write", stop_after_40)
        with pytest.raises(KeyboardInterrupt):
            clim.build_unsmoothed(built, [A], out=tmp_path)
    before = {path: path.stat().st_mtime_ns for path in written}
    calls: list[int] = []
    statistics = hm.climatology

    def counted(samples: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        calls.append(1)
        return statistics(samples)

    monkeypatch.setattr(hm, "climatology", counted)

    assert clim.build_unsmoothed(built, [A], out=tmp_path) == 365 - 40
    # Three blocks of the 2,878 sea cells for each day computed.
    assert len(calls) == 3 * (365 - 40)
    assert {path: path.stat().st_mtime_ns for path in written} == before
    assert files(tmp_path, A) == files(built, A)

    written[0].write_bytes(written[0].read_bytes()[:100])
    assert clim.build_unsmoothed(built, [A], out=tmp_path) == 1
    assert files(tmp_path, A) == files(built, A)


def test_a_day_built_from_other_inputs_is_computed_again(built: Path, tmp_path: Path) -> None:
    root = tmp_path / "other"
    shutil.copytree(built / "raw", root / "raw")
    shutil.copytree(built / "heatwave", root / "heatwave")
    relist(root, date(2002, 7, 1), values(date(2002, 7, 1)) + 1)

    # The day lies in the window of 11 days of year, 26 June to 6 July.
    assert clim.build_unsmoothed(root, [A]) == 11


def few(tmp_path: Path) -> tuple[Path, list[date]]:
    days = DAYS[:4]
    synthetic.raw_days(tmp_path, days, np.stack([values(d) for d in days]))
    return tmp_path, days


def raw_file(root: Path, day: date) -> Path:
    return root / "raw" / "oisst" / f"{day:%Y%m}" / synthetic.source_name(day)


def relist(root: Path, day: date, sst: np.ndarray | None = None) -> None:
    """Write the day's file again, or keep its bytes, and record what is now there."""
    path = raw_file(root, day)
    if sst is not None:
        synthetic.source_file(path, day, sst)
    manifest = root / "raw" / "oisst" / "baseline-manifest.jsonl"
    lines = [json.loads(line) for line in manifest.read_text().splitlines()]
    for line in lines:
        if line["day"] == day.isoformat():
            line["bytes"] = path.stat().st_size
            line["sha256"] = hashlib.sha256(path.read_bytes()).hexdigest()
    manifest.write_text("".join(json.dumps(line) + "\n" for line in lines))


def test_verified_inputs_are_their_manifest_lines(tmp_path: Path) -> None:
    root, days = few(tmp_path)
    with (root / "raw" / "oisst" / "baseline-manifest.jsonl").open("a") as out:
        out.write('{"day": "2001-0')  # the line a running fetch has not finished

    lines = clim.verify_inputs(root, days)

    assert [line["day"] for line in lines] == [d.isoformat() for d in days]
    assert set(lines[0]) >= {"file", "url", "sha256", "bytes", "state", "retrieved_at"}


def missing(root: Path, day: date) -> None:
    raw_file(root, day).unlink()


def unlisted(root: Path, day: date) -> None:
    manifest = root / "raw" / "oisst" / "baseline-manifest.jsonl"
    kept = [t for t in manifest.read_text().splitlines() if day.isoformat() not in t]
    manifest.write_text("\n".join(kept) + "\n")


def longer(root: Path, day: date) -> None:
    with raw_file(root, day).open("ab") as out:
        out.write(b"0")


def same_size_other_bytes(root: Path, day: date) -> None:
    content = bytearray(raw_file(root, day).read_bytes())
    content[-1] ^= 1
    raw_file(root, day).write_bytes(content)


def unreadable(root: Path, day: date) -> None:
    raw_file(root, day).write_bytes(b"not a netCDF file")
    relist(root, day)


def other_mask(root: Path, day: date) -> None:
    sst = values(day)
    sst[2, 7] = np.nan
    relist(root, day, sst)


@pytest.mark.parametrize(
    "spoil,reason",
    [
        (missing, "missing"),
        (unlisted, "not listed"),
        (longer, "do not match"),
        (same_size_other_bytes, "do not match"),
        (unreadable, "unreadable"),
        (other_mask, "ocean mask"),
    ],
)
def test_a_bad_input_refuses_and_names_the_day(tmp_path: Path, spoil, reason: str) -> None:
    root, days = few(tmp_path)
    spoil(root, days[2])

    with pytest.raises(clim.InputError, match=rf"{reason}.*2001-01-03") as refused:
        clim.verify_inputs(root, days)

    assert refused.value.days == [days[2]]


def test_stage_1_writes_nothing_when_one_day_of_the_union_is_missing(
    built: Path, tmp_path: Path
) -> None:
    root = tmp_path / "root"
    shutil.copytree(built / "raw", root / "raw")
    missing(root, date(2004, 12, 31))

    with pytest.raises(clim.InputError, match="2004-12-31"):
        clim.build_unsmoothed(root)

    assert not (root / "heatwave").exists()


def test_stage_2_fills_29_february_then_smooths_round_the_year(built: Path, tmp_path: Path) -> None:
    root = tmp_path / "root"
    shutil.copytree(built / "raw", root / "raw")
    shutil.copytree(built / "heatwave", root / "heatwave")

    clim.write_thresholds(root, A, 1)

    for name in (0, 1):
        before, after = (stored(root, A, "unsmoothed", d)[name] for d in (59, 61))
        np.testing.assert_allclose(
            stored(root, A, "clim", 60)[name][SEA], (before + after)[SEA] / 2, rtol=1e-6
        )
        np.testing.assert_array_equal(
            stored(root, A, "clim", 200)[name], stored(root, A, "unsmoothed", 200)[name]
        )

    clim.write_thresholds(root, A, 3)

    for name in (0, 1):
        three = [stored(root, A, "unsmoothed", d)[name].astype(np.float64) for d in (365, 366, 1)]
        np.testing.assert_allclose(
            stored(root, A, "clim", 366)[name][SEA], (sum(three) / 3)[SEA], rtol=1e-6
        )
        assert np.isnan(stored(root, A, "clim", 366)[name][~SEA]).all()
    assert len(list((clim.method_dir(root, A) / "clim").iterdir())) == 366


def test_stage_2_refuses_an_unfinished_stage_1(built: Path, tmp_path: Path) -> None:
    root = tmp_path / "root"
    shutil.copytree(built / "raw", root / "raw")
    clim.build_unsmoothed(root, [A], doys=[1, 2])

    with pytest.raises(RuntimeError, match="363 days of year"):
        clim.write_thresholds(root, A, 31)

    assert not (clim.method_dir(root, A) / "clim").exists()


def test_check_finds_the_invariants_of_a_built_baseline(built: Path) -> None:
    clim.write_thresholds(built, A, 31)

    found = clim.check(built, A)

    assert found["missing"] == 0
    assert found["days_counted"] == 3 * 365
    above = total = 0
    for day in DAYS:
        if day <= date(2003, 12, 31) and hm.day_of_year(day) != 60:
            p90 = stored(built, A, "unsmoothed", hm.day_of_year(day))[1][0, 0]
            above += bool(hm.exceeds(values(day)[0, 0], p90))
            total += 1
    assert found["exceedance"]["min"] <= above / total <= found["exceedance"]["max"]
    assert 0 < found["exceedance"]["median"] < 0.3


def test_check_counts_a_missing_value_on_a_sea_cell(built: Path, tmp_path: Path) -> None:
    root = tmp_path / "root"
    shutil.copytree(built / "raw", root / "raw")
    shutil.copytree(built / "heatwave", root / "heatwave")
    clim.write_thresholds(root, A, 31)
    path = clim.method_dir(root, A) / "clim" / "100.npz"
    with np.load(path) as held:
        arrays = dict(held)
    arrays["p90"][2, 9] = np.nan
    np.savez_compressed(path, **arrays)

    assert clim.check(root, A)["missing"] == 1


def rows_of(baseline: str) -> list:
    from podcast_scraper.db.engines import rw_engine

    from bathys_ocean.tables import ocean_climatology

    t = ocean_climatology.c
    with rw_engine().connect() as conn:
        return conn.execute(
            select(ocean_climatology).where(t.baseline == baseline).order_by(t.doy)
        ).all()


def evidence_of(evidence_id: int):
    from podcast_scraper.db.engines import rw_engine

    from bathys_ocean.tables import ocean_evidence

    with rw_engine().connect() as conn:
        return conn.execute(select(ocean_evidence).where(ocean_evidence.c.id == evidence_id)).one()


def test_the_rows_and_the_evidence_of_one_baseline(
    database: None, built: Path, tmp_path: Path
) -> None:
    root = tmp_path / "root"
    shutil.copytree(built / "raw", root / "raw")
    shutil.copytree(built / "heatwave", root / "heatwave")

    assert clim.build_thresholds(root, A) == 366

    rows = rows_of(A)
    assert [r.doy for r in rows] == list(range(1, 367))
    assert {(r.method_version, r.percentile) for r in rows} == {(clim.METHOD_VERSION, 90)}
    for row in (rows[0], rows[58], rows[365]):
        assert row.file_name == f"heatwave/{clim.METHOD_VERSION}/{A}/clim/{row.doy:03d}.npz"
        assert hashlib.sha256((root / row.file_name).read_bytes()).hexdigest() == row.sha256
        unsmoothed = root / row.unsmoothed_file_name
        assert hashlib.sha256(unsmoothed.read_bytes()).hexdigest() == row.unsmoothed_sha256
    assert rows[59].unsmoothed_file_name is None and rows[59].unsmoothed_sha256 is None

    assert len({r.evidence_id for r in rows}) == 1
    evidence = evidence_of(rows[0].evidence_id)
    manifest = (clim.method_dir(root, A) / "manifest.json").read_bytes()
    assert (evidence.kind, evidence.file_name) == ("observation", "manifest.json")
    assert evidence.sha256 == hashlib.sha256(manifest).hexdigest()
    assert evidence.size_bytes == len(manifest)
    assert (evidence.period_start, evidence.period_end) == (date(2001, 1, 1), date(2003, 12, 31))
    assert (evidence.method_version, evidence.climatology) == (clim.METHOD_VERSION, A)
    assert evidence.product_state == "final"
    assert evidence.retrieved_at.year == 2000, "the fetch's time, not the build's"
    listed = json.loads(manifest)
    assert listed["smooth_width"] == 31
    assert len(listed["inputs"]) == 3 * 365
    assert set(listed["inputs"][0]) == {
        "day",
        "file",
        "url",
        "bytes",
        "sha256",
        "state",
        "retrieved_at",
    }

    assert clim.build_thresholds(root, A) == 0
    assert rows_of(A) == rows

    assert clim.build_thresholds(root, A, width=29) == 366
    again = rows_of(A)
    assert again[0].sha256 != rows[0].sha256
    assert again[0].unsmoothed_sha256 == rows[0].unsmoothed_sha256
    assert evidence_of(again[0].evidence_id).sha256 != evidence.sha256


def test_the_command_builds_both_baselines_and_leaves_a_run_row(
    database: None,
    built: Path,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
    caplog: pytest.LogCaptureFixture,
) -> None:
    from podcast_scraper.db.engines import rw_engine

    from bathys_ocean.tables import ocean_run

    root = tmp_path / "root"
    shutil.copytree(built / "raw", root / "raw")
    monkeypatch.setenv("OCEAN_DATA_DIR", str(root))
    log = logging.getLogger("test-climatology")

    assert clim.run_cli(clim.parse([]), log) == 0

    assert json.loads(capsys.readouterr().out.splitlines()[-1])["baselines"] == [A, B]
    assert len(rows_of(A)) == len(rows_of(B)) == 366
    assert rows_of(A)[0].evidence_id != rows_of(B)[0].evidence_id
    with rw_engine().connect() as conn:
        run = conn.execute(select(ocean_run).where(ocean_run.c.job == clim.JOB)).one()
    assert run.status == "succeeded"
    assert run.source_period == "2004-12-31"

    missing(root, date(2002, 3, 4))
    assert clim.run_cli(clim.parse(["--baseline", A]), log) == 1
    assert "2002-03-04" in caplog.text
