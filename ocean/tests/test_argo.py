"""``argo-index``, on made-up indexes."""

from __future__ import annotations

import gzip
import hashlib
import json
import logging
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterator

import httpx
import pytest
from sqlalchemy import select
from synthetic import argo_index, argo_line

from bathys_ocean import argo, ocean_floats, runs
from bathys_ocean.tables import ocean_dataset, ocean_evidence, ocean_float, ocean_run

UPDATED = datetime(1999, 3, 11, 1, 0, tzinfo=timezone.utc)
NEWEST = datetime(1999, 3, 10, 12, 0, tzinfo=timezone.utc)
log = logging.getLogger(__name__)


def before(days: int = 0, seconds: int = 0) -> datetime:
    return NEWEST - timedelta(days=days, seconds=seconds)


def lines() -> list[str]:
    """Forty floats seen in the window, each with an older profile too."""
    made = []
    for n in range(40):
        platform = 9900000 + n
        made.append(argo_line(platform, before(12), -10 + n, 20 + n, cycle=1))
        made.append(argo_line(platform, before(n % 20), -11 + n, 21 + n, cycle=2))
    return made


def index(tmp_path: Path, made: list[str], name: str = "index.txt", **kwargs: Any) -> Path:
    return argo_index(tmp_path / name, made, **{"updated": UPDATED, **kwargs})


def test_each_float_keeps_its_newest_profile_whatever_the_order(tmp_path: Path) -> None:
    made = [
        argo_line(9900001, before(5), 1.5, -30.25, cycle=2),
        argo_line(9900001, before(2), 2.5, -31.25, cycle=3),
        argo_line(9900001, before(9), 3.5, -32.25, cycle=1),
        argo_line(9900002, before(0), -4.0, 180.0),
    ]

    found = argo.read_index(index(tmp_path, made))

    assert found.floats == {
        "9900001": (before(2), 2.5, -31.25),
        "9900002": (before(0), -4.0, -180.0),
    }
    assert (found.lines, found.rejected, found.no_position) == (4, 0, 0)


def test_the_window_is_the_30_days_to_the_newest_profile_of_the_index(tmp_path: Path) -> None:
    made = [
        argo_line(9900001, before(0), 1.0, 1.0),
        argo_line(9900002, before(30), 2.0, 2.0),
        argo_line(9900003, before(30, seconds=1), 3.0, 3.0),
        argo_line(9900004, before(400), 4.0, 4.0),
    ]

    # Read years later than its dates, as a hand copy may be: the clock plays no part.
    found = argo.read_index(index(tmp_path, made))

    assert sorted(found.floats) == ["9900001", "9900002"]


def test_bad_lines_are_counted_and_skipped(tmp_path: Path) -> None:
    good = argo_line(9900001, before(1), 1.0, 2.0)
    bad = [
        argo_line(9900002, before(1), 90.5, 0.0),
        argo_line(9900003, before(1), 0.0, -180.5),
        argo_line(9900004, before(1), "nan", 0.0),
        argo_line(9900005, before(1), "north", 0.0),
        argo_line(9900006, "19990231000000", 1.0, 1.0),
        argo_line(9900007, "", 1.0, 1.0),
        # After the index says it was written: it would move the window past every other float.
        argo_line(9900008, UPDATED + timedelta(days=900), 1.0, 1.0),
        "test/9900009/profiles/R9900009_001.nc,19990310000000,1.0",
        "not-a-path,19990310000000,1.0,1.0,A,000,ZZ,20000101000000",
    ]
    unplaced = [
        argo_line(9900001, before(0), "", ""),
        argo_line(9900010, before(0), "99999.", "99999."),
    ]

    found = argo.read_index(index(tmp_path, [good, *bad, *unplaced]))

    assert found.floats == {"9900001": (before(1), 1.0, 2.0)}
    assert (found.lines, found.rejected, found.no_position) == (12, len(bad), 2)


def test_a_compressed_index_reads_as_a_plain_one(tmp_path: Path) -> None:
    plain = argo.read_index(index(tmp_path, lines()))
    packed = argo.read_index(index(tmp_path, lines(), "index.txt.gz", compress=True))

    assert packed == plain


@pytest.mark.parametrize(
    "content",
    [
        b"",
        b"<html>not found</html>\n",
        b"# Date of update : 19990311010000\nfile,date,latitude\n",
        b"file,date,latitude,longitude,ocean,profiler_type,institution,date_update\n",
        b"# Date of update : 19990311010000\n"
        b"file,date,latitude,longitude,ocean,profiler_type,institution,date_update\n",
        b"\x1f\x8b\x08\x00broken",
    ],
)
def test_bytes_that_are_no_index_are_refused(tmp_path: Path, content: bytes) -> None:
    (tmp_path / "index").write_bytes(content)

    with pytest.raises(argo.Unfit):
        argo.read_index(tmp_path / "index")


@pytest.mark.parametrize("compress", [False, True])
def test_an_index_cut_short_is_refused(tmp_path: Path, compress: bool) -> None:
    path = index(tmp_path, lines(), compress=compress)
    path.write_bytes(path.read_bytes()[:-9])

    with pytest.raises(argo.Unfit):
        argo.read_index(path)


@pytest.fixture
def root(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path / "data"))
    return tmp_path / "data"


@pytest.fixture
def conn(database: None, root: Path) -> Iterator[Any]:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect().execution_options(isolation_level="AUTOCOMMIT") as c:
        for table in (ocean_float, ocean_evidence, ocean_dataset, ocean_run):
            c.execute(table.delete())
        yield c


def held(conn: Any) -> dict[str, tuple]:
    rows = conn.execute(select(ocean_float)).mappings()
    return {r["platform_id"]: (r["profiled_at"], r["lat"], r["lon"]) for r in rows}


def command(*argv: str) -> int:
    return argo.run_cli(argo.parse(list(argv)), log)


def test_the_command_stores_the_floats_their_evidence_and_the_uncleared_dataset(
    conn: Any, root: Path, tmp_path: Path, capsys: pytest.CaptureFixture
) -> None:
    path = index(tmp_path, lines(), "by-hand.txt.gz", compress=True)
    content = path.read_bytes()
    sha256 = hashlib.sha256(content).hexdigest()

    assert command("--file", str(path)) == 0

    out = json.loads(capsys.readouterr().out)
    assert (out["floats"], out["written"], out["rejected"], out["error"]) == (40, 40, 0, None)
    assert len(held(conn)) == 40
    kept = root / "raw" / "argo" / f"ar_index_global_prof.{sha256[:12]}.txt.gz"
    assert kept.read_bytes() == content == path.read_bytes()
    line = json.loads((kept.parent / "index-manifest.jsonl").read_text())
    assert (line["file"], line["sha256"], line["bytes"]) == (kept.name, sha256, len(content))
    assert line["url"] == "https://data-argo.ifremer.fr/ar_index_global_prof.txt.gz"
    assert datetime.fromisoformat(line["retrieved_at"]).timestamp() == pytest.approx(
        path.stat().st_mtime
    )
    evidence = conn.execute(select(ocean_evidence)).mappings().one()
    assert (evidence["kind"], evidence["sha256"], evidence["source_url"]) == (
        "record",
        sha256,
        line["url"],
    )
    assert evidence["period_end"] == NEWEST.date()
    dataset = conn.execute(select(ocean_dataset)).mappings().one()
    assert (dataset["show"], dataset["doi"]) == ("to_verify", "10.17882/42182")
    run = conn.execute(select(ocean_run)).mappings().one()
    assert (run["job"], run["status"], run["records_written"]) == ("argo.index", "succeeded", 40)
    assert run["newest_value_day"] == NEWEST.date()


def test_a_second_run_on_the_same_file_changes_nothing(
    conn: Any, root: Path, tmp_path: Path, capsys: pytest.CaptureFixture
) -> None:
    path = index(tmp_path, lines())
    conn_tables = (ocean_float, ocean_evidence, ocean_dataset)

    def snapshot() -> list:
        rows = [sorted(map(tuple, conn.execute(select(t))), key=str) for t in conn_tables]
        files = {p.name: p.read_bytes() for p in (root / "raw" / "argo").iterdir()}
        return [*rows, files]

    command("--file", str(path))
    conn.execute(ocean_dataset.update().values(show="yes", show_basis="test"))
    first = snapshot()
    capsys.readouterr()

    assert command("--file", str(path)) == 0

    assert json.loads(capsys.readouterr().out)["written"] == 0
    assert snapshot() == first


def test_a_newer_index_replaces_the_floats(conn: Any, root: Path, tmp_path: Path) -> None:
    argo.load(
        root,
        index(
            tmp_path,
            [argo_line(9900001, before(3), 1.0, 1.0), argo_line(9900002, before(3), 2.0, 2.0)],
        ),
    )

    argo.load(root, index(tmp_path, [argo_line(9900002, before(1), 5.0, 6.0)], "newer.txt"))

    assert held(conn) == {"9900002": (before(1), 5.0, 6.0)}
    assert len(conn.execute(select(ocean_evidence)).all()) == 2


class Centre:
    """The data centre: its two lists, and what was asked for."""

    def __init__(self, tmp_path: Path) -> None:
        self.tmp_path = tmp_path
        self.asked: list[str] = []
        self.served: dict[str, bytes] = {}

    def has(self, name: str, made: list[str]) -> None:
        packed = name.endswith(".gz")
        self.served[name] = index(self.tmp_path, made, name, compress=packed).read_bytes()

    def load(self, root: Path) -> dict:
        def serve(request: httpx.Request) -> httpx.Response:
            name = request.url.path.lstrip("/")
            self.asked.append(name)
            return httpx.Response(200, stream=httpx.ByteStream(self.served[name]))

        self.asked.clear()
        with httpx.Client(transport=httpx.MockTransport(serve)) as client:
            return argo.load(root, client=client)


WHOLE, WEEK = f"{argo.INDEX}.gz", argo.WEEK


def changed(line: str, when: datetime) -> str:
    """The line with the time of its last change, as the list of a week is cut by."""
    return f"{line.rpartition(',')[0]},{when:%Y%m%d%H%M%S}"


def test_the_first_download_is_the_whole_index_kept_as_it_came(
    conn: Any, root: Path, tmp_path: Path
) -> None:
    centre = Centre(tmp_path)
    centre.has(WHOLE, lines())

    first = centre.load(root)

    folder = root / "raw" / "argo"
    assert (centre.asked, first["written"]) == ([WHOLE], 40)
    assert sorted(p.name for p in folder.iterdir()) == [
        f"ar_index_global_prof.{first['sha256'][:12]}.txt.gz",
        "index-manifest.jsonl",
    ]
    assert next(folder.glob("*.gz")).read_bytes() == centre.served[WHOLE]


def test_the_days_after_ask_for_the_week_only_and_read_as_the_whole_index_would(
    conn: Any, root: Path, tmp_path: Path
) -> None:
    kept = argo_line(9900001, before(9), 1.0, 1.0)
    corrected = argo_line(9900002, before(9), 2.0, 2.0)
    centre = Centre(tmp_path)
    centre.has(WHOLE, [kept, corrected])
    centre.load(root)
    # Corrected, a profile's file is renamed from R to D; here its position changes as well.
    now = argo_line(9900002, before(9), 2.5, 2.5).replace("/R", "/D")
    new = argo_line(9900003, before(1), 3.0, 3.0)
    centre.has(WEEK, [changed(line, before(8)) for line in (now, new)])

    done = centre.load(root)
    again = centre.load(root)

    assert centre.asked == [WEEK]
    whole = argo.read_index(index(tmp_path, [kept, now, new], "whole.txt"), history=True)
    files, _ = ocean_floats.newest_index(root)
    merged = argo.read_index(files[0], files[1:], history=True)
    assert (merged.floats, merged.days, merged.count, merged.lines) == (
        whole.floats,
        whole.days,
        whole.count,
        3,
    )
    assert {k: v[1:] for k, v in held(conn).items()} == {
        "9900001": (1.0, 1.0),
        "9900002": (2.5, 2.5),
        "9900003": (3.0, 3.0),
    }
    assert (done["written"], again["written"]) == (3, 0)
    newest = conn.execute(select(ocean_evidence).order_by(ocean_evidence.c.id.desc())).mappings()
    assert newest.first()["source_url"] == argo.WEEK_URL


def test_a_week_that_does_not_reach_what_is_held_has_the_whole_index_fetched(
    conn: Any, root: Path, tmp_path: Path
) -> None:
    centre = Centre(tmp_path)
    centre.has(WHOLE, lines())
    centre.load(root)
    made = argo_line(9900099, before(1), 3.0, 3.0)
    updated, _ = argo._reach(ocean_floats.newest_index(root)[0][0])
    centre.has(WEEK, [changed(made, updated + timedelta(hours=1))])
    centre.has(WHOLE, [*lines(), made])

    done = centre.load(root)

    assert centre.asked == [WEEK, WHOLE]
    assert done["floats"] == 41
    assert len(ocean_floats.newest_index(root)[0]) == 1


def test_an_old_whole_index_is_fetched_again(conn: Any, root: Path, tmp_path: Path) -> None:
    centre = Centre(tmp_path)
    centre.has(WHOLE, lines())
    centre.load(root)
    manifest = root / "raw" / "argo" / argo.MANIFEST
    line = json.loads(manifest.read_text())
    long_ago = datetime.now(timezone.utc) - timedelta(days=argo.WHOLE_DAYS)
    manifest.write_text(json.dumps({**line, "retrieved_at": long_ago.isoformat()}) + "\n")

    centre.load(root)

    assert centre.asked == [WHOLE]


@pytest.mark.parametrize("status, told", [(503, None), (200, "99999999")])
def test_a_failed_download_keeps_nothing(
    conn: Any, root: Path, tmp_path: Path, status: int, told: str | None
) -> None:
    content = gzip.compress(b"short")

    def serve(request: httpx.Request) -> httpx.Response:
        headers = {"content-length": told} if told else {}
        return httpx.Response(status, stream=httpx.ByteStream(content), headers=headers)

    with httpx.Client(transport=httpx.MockTransport(serve)) as client:
        with pytest.raises((httpx.HTTPError, argo.Unfit)):
            argo.load(root, client=client)

    assert list((root / "raw" / "argo").iterdir()) == []


def test_exit_codes(
    conn: Any,
    root: Path,
    tmp_path: Path,
    capsys: pytest.CaptureFixture,
) -> None:
    good = index(tmp_path, lines())
    (tmp_path / "bad.txt").write_text("nothing\n")
    assert command("--file", str(good)) == 0
    capsys.readouterr()

    assert command("--file", str(tmp_path / "bad.txt")) == 1

    out = json.loads(capsys.readouterr().out)
    assert out["error"].startswith("Unfit:") and str(tmp_path) not in out["error"]
    assert len(held(conn)) == 40
    with runs.job_lock("argo.index") as got:
        assert got
        assert command("--file", str(good)) == 1
    assert json.loads(capsys.readouterr().out)["held"] is True
    for argv in (["--file", str(tmp_path / "absent")], ["--unknown"]):
        with pytest.raises(SystemExit) as stopped:
            argo.parse(argv)
        assert stopped.value.code == 2
