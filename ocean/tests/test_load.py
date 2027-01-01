"""The range load of days (``days-load``): a made-up provider behind a mock transport, synthetic
files and the tests' own database."""

from __future__ import annotations

import hashlib
import json
import logging
import os
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Iterator

import httpx
import numpy as np
import pytest
import xarray as xr
from sqlalchemy import select
from synthetic import FULL_GRID, source_file, source_name

from bathys_ocean import dayfile, jobs, load, oisst, runs
from bathys_ocean.tables import ocean_evidence as ev, ocean_observation as ob, ocean_run

pytestmark = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)

DAY = date(1999, 3, 4)
DAYS = [date(1999, 3, day) for day in (4, 5, 6, 7)]
BASELINE_LINE_TIME = "2000-01-01T00:00:00+00:00"
log = logging.getLogger("test_load")


def sea(*values: float) -> np.ndarray:
    """One 5 degree cell of open sea for each value, side by side; the rest is land."""
    grid = np.full(FULL_GRID, np.nan)
    for at, value in enumerate(values):
        grid[360:380, at * 20 : at * 20 + 20] = value
    return grid


class Provider:
    def __init__(self, folder: Path) -> None:
        self.folder = folder
        folder.mkdir()
        self.files: dict[str, bytes] = {}
        self.broken: set[str] = set()
        self.asked: list[str] = []
        self.transport = httpx.MockTransport(self._answer)
        self.client = httpx.Client(transport=self.transport)

    def publish(self, day: date, state: str, sst: np.ndarray, **planes: np.ndarray) -> bytes:
        name = source_name(day, state)
        body = source_file(self.folder / name, day, sst, **planes).read_bytes()
        self.files[name] = body
        return body

    def _answer(self, request: httpx.Request) -> httpx.Response:
        name = request.url.path.rsplit("/", 1)[-1]
        self.asked.append(name)
        if name in self.broken:
            return httpx.Response(500)
        body = self.files.get(name)
        return httpx.Response(404) if body is None else httpx.Response(200, content=body)


@pytest.fixture
def root(database: None, tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[Path]:
    from podcast_scraper.db.engines import reset_engines, rw_engine

    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path / "data"))
    monkeypatch.delenv(runs.FAIL_FIRST_ENV, raising=False)
    monkeypatch.setattr(runs.time, "sleep", lambda _s: None)
    reset_engines()
    with rw_engine().begin() as c:
        for table in (ocean_run, ob, ev):
            c.execute(table.delete())
    yield tmp_path / "data"
    reset_engines()


@pytest.fixture
def provider(tmp_path: Path) -> Iterator[Provider]:
    made = Provider(tmp_path / "provider")
    yield made
    made.client.close()


def select_all(statement) -> list:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect() as c:
        return c.execute(statement).all()


def rows(day: date = DAY) -> list:
    return select_all(ob.select().where(ob.c.obs_date == day).order_by(ob.c.cell_id))


def evidence(day: date = DAY) -> list:
    return select_all(ev.select().where(ev.c.obs_date == day).order_by(ev.c.id))


def revisions(root: Path, day: date = DAY) -> list[str]:
    return sorted(p.name for p in dayfile.day_dir(dayfile.maps_dir(root), day).glob("*.bin.gz"))


def pointer(root: Path, day: date = DAY) -> dict | None:
    return dayfile.current(dayfile.maps_dir(root), day)


def go(root: Path, provider: Provider, first: date = DAY, last: date = DAY) -> runs.RangeRun:
    ran = load.load_days(first, last, root, provider.client)
    assert ran.error is None, ran.error
    return ran


def baseline_line(root: Path, day: date, body: bytes, state: str = "final") -> Path:
    """The file and its manifest line as the baseline's fetch leaves them."""
    name = source_name(day, state)
    folder = root / "raw" / "oisst" / f"{day:%Y%m}"
    folder.mkdir(parents=True, exist_ok=True)
    (folder / name).write_bytes(body)
    line = {
        "day": day.isoformat(),
        "file": name,
        "url": f"https://example.org/test-data/{name}",
        "state": state,
        "sha256": hashlib.sha256(body).hexdigest(),
        "bytes": len(body),
        "retrieved_at": BASELINE_LINE_TIME,
    }
    manifest = root / "raw" / "oisst" / "baseline-manifest.jsonl"
    with manifest.open("a", encoding="utf-8") as out:
        out.write(json.dumps(line) + "\n")
    return folder / name


def test_a_day_is_rows_evidence_and_a_day_file(root: Path, provider: Provider) -> None:
    provider.publish(DAY, "final", sea(10, 11), err=sea(0.2, 0.4))

    ran = go(root, provider)

    assert ran.done == {DAY: 2}
    (held,) = evidence()
    assert held.variables == "sst,anom,err" and held.product_state == "final"
    assert [r.err_mean for r in rows()] == pytest.approx([0.2, 0.4])
    assert {r.evidence_id for r in rows()} == {held.id}
    assert pointer(root)["evidence_id"] == held.id
    assert revisions(root) == [f"{pointer(root)['rev']}.bin.gz"]
    (run,) = select_all(ocean_run.select())
    assert (run.job, run.status, run.records_written) == (jobs.JOB_KIND, "succeeded", 2)


def test_a_day_with_no_error_estimate_holds_null(root: Path, provider: Provider) -> None:
    provider.publish(DAY, "final", sea(10), err=sea(np.nan))

    go(root, provider)

    assert [r.err_mean for r in rows()] == [None]
    assert pointer(root) is not None


def test_a_final_file_replaces_the_preliminary_one_and_keeps_its_record(
    root: Path, provider: Provider
) -> None:
    provider.publish(DAY, "preliminary", sea(10, 11, 12))
    go(root, provider)
    (early,) = evidence()
    first_revision = revisions(root)
    assert len(rows()) == 3 and early.product_state == "preliminary"

    provider.publish(DAY, "final", sea(20, 21))
    ran = go(root, provider)

    assert ran.done == {DAY: 2}
    early_after, final = evidence()
    assert early_after == early
    assert final.product_state == "final" and final.supersedes_id == early.id
    assert [r.sst_mean for r in rows()] == pytest.approx([20, 21])
    assert {r.evidence_id for r in rows()} == {final.id}
    assert pointer(root)["evidence_id"] == final.id
    assert set(first_revision) < set(revisions(root)) and len(revisions(root)) == 2


def test_a_final_day_is_never_replaced_by_a_preliminary_file(
    root: Path, provider: Provider
) -> None:
    provider.publish(DAY, "final", sea(20))
    go(root, provider)
    before = (rows(), evidence(), pointer(root), revisions(root))
    provider.files.clear()
    provider.publish(DAY, "preliminary", sea(10, 11))

    stored = oisst.fetch_and_store(DAY, root, provider.client)
    provider.asked.clear()
    ran = go(root, provider)

    assert stored["cells"] == 0
    assert ran.done == {} and provider.asked == []
    assert (rows(), evidence(), pointer(root), revisions(root)) == before


def test_a_second_run_writes_nothing(root: Path, provider: Provider) -> None:
    provider.publish(DAYS[0], "final", sea(20))
    provider.publish(DAYS[1], "preliminary", sea(21))
    go(root, provider, DAYS[0], DAYS[1])
    before = [(rows(d), evidence(d), pointer(root, d), revisions(root, d)) for d in DAYS[:2]]
    written = (dayfile.day_dir(dayfile.maps_dir(root), DAYS[1]) / "current.json").stat()
    provider.asked.clear()

    ran = go(root, provider, DAYS[0], DAYS[1])

    assert ran.done == {DAYS[1]: 0}
    assert provider.asked == [source_name(DAYS[1])]
    after = [(rows(d), evidence(d), pointer(root, d), revisions(root, d)) for d in DAYS[:2]]
    assert after == before
    again = (dayfile.day_dir(dayfile.maps_dir(root), DAYS[1]) / "current.json").stat()
    assert again.st_mtime_ns == written.st_mtime_ns


def test_every_preliminary_day_is_asked_for_again_however_old(
    root: Path, provider: Provider
) -> None:
    old, new = date(1999, 1, 1), date(1999, 1, 4)
    provider.publish(old, "preliminary", sea(10))
    go(root, provider, old, old)
    provider.publish(old, "final", sea(12))
    provider.publish(new, "final", sea(13))

    ran = go(root, provider, old, new)

    assert ran.done[old] == 1 and ran.done[new] == 1
    assert [r.sst_mean for r in rows(old)] == pytest.approx([12])


def test_a_run_killed_between_rows_and_day_file_is_completed(
    root: Path, provider: Provider, monkeypatch: pytest.MonkeyPatch
) -> None:
    provider.publish(DAY, "preliminary", sea(10))
    go(root, provider)
    preliminary = pointer(root)
    provider.publish(DAY, "final", sea(20))

    def killed(*_args: object) -> None:
        raise KeyboardInterrupt

    with monkeypatch.context() as patch:
        patch.setattr(dayfile, "write_day", killed)
        with pytest.raises(KeyboardInterrupt):
            load.load_days(DAY, DAY, root, provider.client)
    final = evidence()[-1]
    assert final.product_state == "final" and pointer(root) == preliminary
    provider.asked.clear()

    go(root, provider)

    assert provider.asked == []
    assert pointer(root)["evidence_id"] == final.id and len(revisions(root)) == 2
    statuses = [r.status for r in select_all(select(ocean_run.c.status).order_by(ocean_run.c.id))]
    assert statuses == ["succeeded", "stale", "succeeded"]


@pytest.mark.parametrize("lost", ["current.json", "revision"])
def test_an_unfinished_day_is_found_by_its_files_not_its_run_rows(
    root: Path, provider: Provider, lost: str
) -> None:
    provider.publish(DAY, "final", sea(20))
    go(root, provider)
    folder = dayfile.day_dir(dayfile.maps_dir(root), DAY)
    name = "current.json" if lost == "current.json" else revisions(root)[0]
    (folder / name).unlink()
    provider.asked.clear()

    ran = go(root, provider)

    assert ran.done == {DAY: 1} and provider.asked == []
    assert (folder / f"{pointer(root)['rev']}.bin.gz").exists()


def test_a_day_stored_without_its_error_estimate_is_loaded_again(
    root: Path, provider: Provider
) -> None:
    from podcast_scraper.db.engines import rw_engine

    provider.publish(DAY, "final", sea(20))
    go(root, provider)
    with rw_engine().begin() as c:
        c.execute(ev.update().values(variables="sst,anom"))
        c.execute(ob.update().values(err_mean=None))
    (before,) = evidence()
    provider.asked.clear()

    ran = go(root, provider)

    assert ran.done == {DAY: 1} and provider.asked == []
    (after,) = evidence()
    assert after.variables == "sst,anom,err"
    assert (after.id, after.retrieved_at, after.sha256, after.size_bytes, after.source_url) == (
        before.id,
        before.retrieved_at,
        before.sha256,
        before.size_bytes,
        before.source_url,
    )
    assert [r.err_mean for r in rows()] == pytest.approx([0.25])


def test_a_file_on_disk_that_matches_its_line_is_not_downloaded(
    root: Path, provider: Provider
) -> None:
    body = provider.publish(DAY, "final", sea(20))
    path = baseline_line(root, DAY, body)
    manifest = path.parent.parent / "baseline-manifest.jsonl"
    with manifest.open("a", encoding="utf-8") as out:
        out.write('{"day": "1999-03-0')
    lines = manifest.read_bytes()

    go(root, provider)

    assert provider.asked == []
    (held,) = evidence()
    assert held.retrieved_at == datetime(2000, 1, 1, tzinfo=timezone.utc)
    assert held.source_url == f"https://example.org/test-data/{path.name}"
    assert (held.sha256, held.size_bytes) == (hashlib.sha256(body).hexdigest(), len(body))
    assert manifest.read_bytes() == lines


def test_a_file_on_disk_with_no_line_is_fetched_and_given_one(
    root: Path, provider: Provider
) -> None:
    body = provider.publish(DAY, "final", sea(20))
    folder = root / "raw" / "oisst" / "199903"
    folder.mkdir(parents=True)
    (folder / source_name(DAY)).write_bytes(body)
    inode = (folder / source_name(DAY)).stat().st_ino

    go(root, provider)

    assert provider.asked == [source_name(DAY)]
    assert [p.name for p in folder.iterdir()] == [source_name(DAY)]
    assert (folder / source_name(DAY)).stat().st_ino == inode
    assert load.held_raw(DAY, root).retrieved_at == evidence()[0].retrieved_at


@pytest.mark.parametrize("kept", [b"half a file", None])
def test_a_file_that_does_not_match_its_line_is_fetched_beside_it(
    root: Path, provider: Provider, kept: bytes | None
) -> None:
    body = provider.publish(DAY, "final", sea(20))
    path = baseline_line(root, DAY, body)
    other = kept if kept is not None else b"x" * len(body)
    path.write_bytes(other)

    go(root, provider)

    assert provider.asked == [source_name(DAY)]
    assert path.read_bytes() == other
    beside = path.with_name(f"{path.name[:-3]}.{hashlib.sha256(body).hexdigest()[:12]}.nc")
    assert beside.read_bytes() == body
    assert load.held_raw(DAY, root).path == beside
    assert sorted(p.name for p in path.parent.iterdir()) == sorted([path.name, beside.name])
    assert pointer(root) is not None


def test_a_day_not_published_is_success_with_nothing_written(
    root: Path, provider: Provider
) -> None:
    ran = go(root, provider)

    assert ran == runs.RangeRun({DAY: 0})
    assert rows() == [] and evidence() == [] and pointer(root) is None


def test_a_failure_stops_the_range_and_a_second_run_finishes_it(
    root: Path, provider: Provider
) -> None:
    for day in DAYS:
        provider.publish(day, "final", sea(20))
    provider.broken.add(source_name(DAYS[2]))

    ran = load.load_days(DAYS[0], DAYS[-1], root, provider.client)

    assert ran.failed == DAYS[2] and ran.left == tuple(DAYS[2:])
    assert [len(rows(d)) for d in DAYS] == [1, 1, 0, 0]
    provider.broken.clear()
    provider.asked.clear()

    again = go(root, provider, DAYS[0], DAYS[-1])

    assert again.done == {DAYS[2]: 1, DAYS[3]: 1}
    assert provider.asked == [source_name(DAYS[2]), source_name(DAYS[3])]
    assert [len(rows(d)) for d in DAYS] == [1, 1, 1, 1]


def test_the_command_prints_one_line_and_says_how_it_ended(
    root: Path,
    provider: Provider,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    provider.publish(DAY, "final", sea(20))
    monkeypatch.setattr(load, "_client", lambda: httpx.Client(transport=provider.transport))
    args = load.parse(["--from", DAY.isoformat(), "--to", DAY.isoformat()])

    def line() -> dict:
        (out,) = capsys.readouterr().out.splitlines()
        return json.loads(out)

    assert load.run_cli(args, log) == 0
    assert line() == {
        "from": "1999-03-04",
        "to": "1999-03-04",
        "days_written": 1,
        "records": 1,
        "days_left": 0,
        "failed": None,
        "error": None,
        "held": False,
    }
    assert load.run_cli(args, log) == 0
    assert line()["records"] == 0

    other = load.parse(["--from", "1999-03-05", "--to", "1999-03-05"])
    with runs.job_lock(jobs.JOB_KIND):
        assert load.run_cli(other, log) == 1
    assert line()["held"] is True

    provider.broken.add(source_name(date(1999, 3, 5)))
    assert load.run_cli(other, log) == 1
    failed = line()
    assert failed["failed"] == "1999-03-05" and failed["error"].startswith("HTTPStatusError")
    assert "http://" not in failed["error"] and "https://" not in failed["error"]


@pytest.mark.parametrize(
    "argv", [["--from", "March"], ["--from", "1999-03-05", "--to", "1999-03-04"], ["--day", "x"]]
)
def test_bad_arguments_exit_2(argv: list[str]) -> None:
    with pytest.raises(SystemExit) as stopped:
        load.parse(argv)
    assert stopped.value.code == 2


def test_with_no_dates_the_range_is_2020_to_yesterday() -> None:
    args = load.parse([])
    assert args.first == date(2020, 1, 1)
    assert args.last == datetime.now(timezone.utc).date() - timedelta(days=1)


def listed(root: Path) -> list[dict]:
    path = root / "raw" / "oisst" / "days-manifest.jsonl"
    return [json.loads(t) for t in path.read_text().splitlines()] if path.exists() else []


def raw_names(root: Path, day: date = DAY) -> list[str]:
    return sorted(p.name for p in (root / "raw" / "oisst" / f"{day:%Y%m}").glob("*"))


def not_the_days_file(provider: Provider, kind: str) -> bytes:
    """Bytes a 200 may answer with in place of the day's file."""
    made = provider.folder / "other.nc"
    if kind == "a page":
        return b"<html><body>Down for maintenance</body></html>"
    if kind == "cut short":
        body = source_file(made, DAY, sea(20)).read_bytes()
        return body[: len(body) // 2]
    if kind == "no ice":
        source_file(made, DAY, sea(20))
        with xr.open_dataset(made) as ds:
            ds.drop_vars("ice").to_netcdf(provider.folder / "no-ice.nc")
        return (provider.folder / "no-ice.nc").read_bytes()
    if kind == "another day":
        return source_file(made, DAY + timedelta(days=1), sea(20)).read_bytes()
    return source_file(made, DAY, np.full(FULL_GRID, np.nan)).read_bytes()


UNFIT = ["a page", "cut short", "another day", "no sea", "no ice"]


@pytest.mark.parametrize("kind", UNFIT)
def test_a_download_that_is_not_the_days_file_is_neither_kept_nor_listed(
    root: Path, provider: Provider, kind: str
) -> None:
    provider.files[source_name(DAY)] = not_the_days_file(provider, kind)

    ran = load.load_days(DAY, DAY, root, provider.client)

    assert ran.failed == DAY and ran.error.startswith("Unfit"), ran.error
    assert source_name(DAY) in ran.error and str(DAY) in ran.error
    assert listed(root) == [] and raw_names(root) == []
    assert rows() == [] and evidence() == []

    provider.publish(DAY, "final", sea(20))
    again = go(root, provider)

    assert again.done == {DAY: 1}
    assert [line["sha256"] for line in listed(root)] == [evidence()[0].sha256]


@pytest.mark.parametrize("kind", UNFIT)
def test_a_listed_file_that_is_not_the_days_is_fetched_again_and_kept_as_it_is(
    root: Path, provider: Provider, kind: str
) -> None:
    bad = not_the_days_file(provider, kind)
    path = baseline_line(root, DAY, bad)
    body = provider.publish(DAY, "final", sea(20))

    ran = go(root, provider)

    assert ran.done == {DAY: 1} and provider.asked == [source_name(DAY)]
    assert path.read_bytes() == bad
    assert evidence()[0].sha256 == hashlib.sha256(body).hexdigest()


def test_the_load_pauses_after_each_request(
    root: Path, provider: Provider, monkeypatch: pytest.MonkeyPatch
) -> None:
    pauses: list[float] = []
    monkeypatch.setattr(load.time, "sleep", pauses.append)
    provider.publish(DAY, "preliminary", sea(20))

    go(root, provider)

    assert len(provider.asked) == 2 and pauses == [load.PAUSE_S] * 2


def command(
    root: Path,
    provider: Provider,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
    first: date,
    last: date,
) -> tuple[int, dict]:
    monkeypatch.setattr(load, "_client", lambda: httpx.Client(transport=provider.transport))
    args = load.parse(["--from", first.isoformat(), "--to", last.isoformat()])
    code = load.run_cli(args, log)
    return code, json.loads(capsys.readouterr().out.splitlines()[-1])


def test_a_provider_that_has_no_old_day_stops_the_load_early(
    root: Path,
    provider: Provider,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    last = DAY + timedelta(days=3000)
    limit = load.UNPUBLISHED_LIMIT

    code, said = command(root, provider, monkeypatch, capsys, DAY, last)

    stopped = DAY + timedelta(days=limit - 1)
    assert code == 1 and said["failed"] == stopped.isoformat()
    assert said["error"].startswith("ProviderSilent")
    assert (said["unpublished"], said["first_unpublished"], said["last_unpublished"]) == (
        limit,
        DAY.isoformat(),
        stopped.isoformat(),
    )
    assert said["days_left"] == 3001 - (limit - 1)
    assert len(set(provider.asked)) == 2 * limit


def test_old_days_missing_apart_from_each_other_do_not_stop_the_load(
    root: Path, provider: Provider
) -> None:
    last = DAY + timedelta(days=2 * load.UNPUBLISHED_LIMIT + 1)
    days = [DAY + timedelta(days=n) for n in range((last - DAY).days + 1)]
    for day in days[1::2]:
        provider.publish(day, "final", sea(20))
    go(root, provider, DAY, last)

    again = go(root, provider, DAY, last)

    assert set(again.done) == set(days[0::2]) and len(again.done) > load.UNPUBLISHED_LIMIT


def test_the_newest_days_not_yet_published_are_success(
    root: Path,
    provider: Provider,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    today = datetime.now(timezone.utc).date()
    first = today - timedelta(days=load.PRELIMINARY_LAG_DAYS)

    code, said = command(root, provider, monkeypatch, capsys, first, today + timedelta(days=9))

    assert code == 0 and said["error"] is None and said["days_left"] == 0
    assert said["unpublished"] == load.PRELIMINARY_LAG_DAYS + 10
    assert said["first_unpublished"] == first.isoformat()


def test_a_final_file_is_asked_for_only_once_it_is_due(root: Path, provider: Provider) -> None:
    today = datetime.now(timezone.utc).date()
    young = today - timedelta(days=load.FINAL_AFTER_DAYS - 1)
    due = today - timedelta(days=load.FINAL_AFTER_DAYS)
    for day in (due, young):
        provider.publish(day, "preliminary", sea(10))
    assert load.load_days(due, young, root, provider.client).error is None
    provider.asked.clear()

    load.load_days(due, young, root, provider.client)

    assert provider.asked == [source_name(due)]


def hold_newer_than_any_file(at: datetime) -> None:
    """The day as held from a record with no raw file here, made at ``at``, without ``err``."""
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().begin() as c:
        c.execute(ev.update().values(variables="sst,anom", sha256="f" * 64, retrieved_at=at))
        c.execute(ob.update().values(err_mean=None))


def test_a_day_held_over_the_file_on_disk_takes_the_republished_file(
    root: Path, provider: Provider
) -> None:
    provider.publish(DAY, "final", sea(20))
    go(root, provider)
    hold_newer_than_any_file(evidence()[0].retrieved_at + timedelta(microseconds=1))
    provider.publish(DAY, "final", sea(21))
    provider.asked.clear()

    ran = go(root, provider)

    assert ran.done == {DAY: 1} and provider.asked == [source_name(DAY)]
    assert [(r.sst_mean, r.err_mean) for r in rows()] == [(21.0, 0.25)]
    assert go(root, provider).done == {}


@pytest.mark.parametrize("state", ["final", "preliminary"])
def test_a_day_that_can_make_no_progress_is_reported_and_not_retried(
    root: Path,
    provider: Provider,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
    state: str,
) -> None:
    provider.publish(DAY, state, sea(20))
    go(root, provider)
    hold_newer_than_any_file(datetime(2999, 1, 1, tzinfo=timezone.utc))
    before = (rows(), evidence(), pointer(root))

    code, said = command(root, provider, monkeypatch, capsys, DAY, DAY)

    assert (code, said["stuck"], said["records"]) == (0, [DAY.isoformat()], 0)
    provider.asked.clear()

    code, said = command(root, provider, monkeypatch, capsys, DAY, DAY)

    assert (code, said["stuck"], said["records"]) == (0, [DAY.isoformat()], 0)
    # A preliminary day is still asked for its final file, which would replace it.
    assert provider.asked == ([] if state == "final" else [source_name(DAY)])
    assert (rows(), evidence(), pointer(root)) == before


def test_an_insert_that_fails_leaves_the_day_as_it_was(root: Path, provider: Provider) -> None:
    provider.publish(DAY, "preliminary", sea(20))
    go(root, provider)
    before = (rows(), evidence())
    path = provider.folder / source_name(DAY)
    path.write_bytes(provider.publish(DAY, "final", sea(30)))
    raw = oisst.download(DAY, root, provider.client)
    cells = oisst.aggregate_cells(path)

    with pytest.raises(Exception, match="duplicate key"):
        oisst.store(DAY, raw, cells + cells)

    assert (rows(), evidence()) == before


def test_a_republished_final_file_replaces_the_final_one(root: Path, provider: Provider) -> None:
    provider.publish(DAY, "final", sea(20))
    go(root, provider)
    (first,) = evidence()
    provider.publish(DAY, "final", sea(22))

    stored = oisst.fetch_and_store(DAY, root, provider.client)
    ran = go(root, provider)

    assert stored["cells"] == 1 and ran.done == {DAY: 1}
    old, new = evidence()
    assert old == first and new.supersedes_id == first.id
    assert [(r.sst_mean, r.evidence_id) for r in rows()] == [(22.0, new.id)]
    assert pointer(root)["evidence_id"] == new.id and len(revisions(root)) == 2
