"""The latest position of each Argo float and how many floats sent a profile of late, from the
global profile index, and the command ``argo-index``.

The index is the one comma separated file of the Global Data Assembly Centres that has a line for
every profile (Argo user's manual, "Index of profiles"). That file alone is read: no profile and
no trajectory. From each line come the float's number (in the file path), the profile's time and its
position; the ocean, profiler type, institution and update time are not stored.

The window is the ``WINDOW_DAYS`` days that end at the newest profile the index itself holds, not at
today: the same file then gives the same rows whenever it is loaded. How old those rows are is the
route's ``state``. The count is of every float with a dated profile in the 30 calendar days that
end on the day of the newest one, placed or not; one row is kept per index file. A profile dated
after the index says it was written is rejected, so that one wrong date cannot move the window and
empty the layer.

The file is kept unchanged under ``raw/argo/`` of the data directory with a manifest line. With
``--file``, a copy downloaded by hand, the address is the one the command would have asked and the
retrieval time is the file's modification time. An index that cannot be read to its end, or has no
usable profile, is not kept and changes nothing.
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import logging
import os
import tempfile
import zlib
from dataclasses import asdict, dataclass, field
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import BinaryIO, Iterable, Iterator, NamedTuple, Sequence

import httpx
from sqlalchemy import func, select

from . import oisst, runs
from .tables import ocean_dataset, ocean_evidence, ocean_float, ocean_float_count

INDEX = "ar_index_global_prof.txt"
URL = f"https://data-argo.ifremer.fr/{INDEX}"
COLUMNS = "file,date,latitude,longitude,ocean,profiler_type,institution,date_update"
_UPDATED = "# Date of update :"
# The manual's fill value of a latitude or longitude.
NO_POSITION = 99999.0
DATASET_ID = "argo-gdac-profile-index"
PROVIDER = "Argo"
TITLE = "Argo global profile index (Ifremer GDAC)"
#: The name a page prints under a value: the DOI record's own, "(Argo GDAC)".
SHORT_NAME = "Argo GDAC"
DOI = "10.17882/42182"
LANDING_URL = "https://argo.ucsd.edu/data/data-from-gdacs/"
LICENCE = "CC BY 4.0"
LICENCE_URL = "https://creativecommons.org/licenses/by/4.0/"
# The programme's own sentence, then the DOI, as its page asks (RFC-014, "The Argo credit").
CREDIT = (
    "These data were collected and made freely available by the International Argo Program and "
    "the national programs that contribute to it. (https://argo.ucsd.edu, "
    "https://www.ocean-ops.org). The Argo Program is part of the Global Ocean Observing System. "
    f"https://doi.org/{DOI}"
)
JOB = "argo.index"
WINDOW_DAYS = 30
MANIFEST = "index-manifest.jsonl"


class Unfit(ValueError):
    """Bytes that are not a whole profile index with a usable line."""


class Position(NamedTuple):
    profiled_at: datetime
    lat: float
    lon: float


@dataclass(frozen=True)
class Count:
    """The floats with a dated profile from ``first`` to ``last``, and those of them with no
    position on any profile of those days."""

    first: date
    last: date
    floats: int
    without_position: int


@dataclass
class Index:
    updated: datetime
    floats: dict[str, Position]
    lines: int = 0
    rejected: int = 0
    no_position: int = 0
    #: Each float's newest dated profile, placed or not.
    latest: dict[str, datetime] = field(default_factory=dict)
    count: Count | None = None
    #: Each float's days with a dated profile, placed or not; kept only where asked for.
    days: dict[str, set[date]] | None = None

    @property
    def newest(self) -> datetime:
        return max(p.profiled_at for p in self.floats.values())


def _stamp(text: str) -> datetime | None:
    """``YYYYMMDDHHMISS``, UTC."""
    if len(text) != 14 or not (text.isascii() and text.isdigit()):
        return None
    try:
        return datetime(
            int(text[:4]),
            int(text[4:6]),
            int(text[6:8]),
            int(text[8:10]),
            int(text[10:12]),
            int(text[12:]),
            tzinfo=timezone.utc,
        )
    except ValueError:
        return None


def _lines(path: Path) -> Iterator[str]:
    with path.open("rb") as head:
        compressed = head.read(2) == b"\x1f\x8b"
    opener = gzip.open if compressed else open
    with opener(path, "rt", encoding="utf-8", errors="replace", newline="") as lines:
        yield from lines


def _header(lines: Iterator[str]) -> datetime:
    updated = None
    for text in lines:
        if text.startswith("#"):
            if text.startswith(_UPDATED):
                updated = _stamp(text[len(_UPDATED) :].strip())
            continue
        if text.rstrip("\r\n") != COLUMNS:
            raise Unfit("the column line is not that of the profile index")
        if updated is None:
            raise Unfit("the header gives no date of update")
        return updated
    raise Unfit("no column line")


def _dated(index: Index, platform: str, when: datetime) -> None:
    held = index.latest.get(platform)
    if index.days is not None:
        index.days.setdefault(platform, set()).add(when.date())
    if held is None or when > held:
        index.latest[platform] = when


def _unplaced(index: Index, platform: str, when: datetime) -> None:
    index.no_position += 1
    _dated(index, platform, when)


def _read_line(index: Index, text: str) -> None:
    fields = text.rstrip("\r\n").split(",")
    folders = fields[0].split("/")
    # ``dac/platform/profiles/file.nc``
    if len(fields) != 8 or len(folders) != 4 or not folders[1].isdigit():
        index.rejected += 1
        return
    when = _stamp(fields[1])
    if when is None or when > index.updated:
        index.rejected += 1
        return
    if not fields[2].strip() or not fields[3].strip():
        _unplaced(index, folders[1], when)
        return
    try:
        lat, lon = float(fields[2]), float(fields[3])
    except ValueError:
        index.rejected += 1
        return
    if NO_POSITION in (lat, lon):
        _unplaced(index, folders[1], when)
        return
    if not (-90 <= lat <= 90 and -180 <= lon <= 180):
        index.rejected += 1
        return
    _dated(index, folders[1], when)
    held = index.floats.get(folders[1])
    if held is None or when > held.profiled_at:
        index.floats[folders[1]] = Position(when, lat, -180.0 if lon == 180 else lon)


def _count(index: Index) -> Count:
    """Read before ``floats`` is cut to its own window, which ends on the newest placed profile."""
    last = max(index.latest.values()).date()
    first = last - timedelta(days=WINDOW_DAYS - 1)
    seen = {k for k, when in index.latest.items() if when.date() >= first}
    placed = {k for k, p in index.floats.items() if p.profiled_at.date() >= first}
    return Count(first, last, len(seen), len(seen - placed))


def read_index(path: Path, *, history: bool = False) -> Index:
    """The newest placed profile of each float within the window, read line by line."""
    try:
        lines = _lines(path)
        index = Index(updated=_header(lines), floats={}, days={} if history else None)
        for text in lines:
            # A download cut short would otherwise drop the floats after the cut.
            if not text.endswith("\n"):
                raise Unfit("the last line is cut short")
            index.lines += 1
            _read_line(index, text)
    except (EOFError, gzip.BadGzipFile, zlib.error) as exc:
        raise Unfit(f"it cannot be unpacked ({type(exc).__name__})") from exc
    if not index.floats:
        raise Unfit("no usable profile")
    index.count = _count(index)
    since = index.newest - timedelta(days=WINDOW_DAYS)
    index.floats = {k: p for k, p in index.floats.items() if p.profiled_at >= since}
    return index


def _copy(chunks: Iterable[bytes], out: BinaryIO) -> tuple[str, int]:
    digest, size = hashlib.sha256(), 0
    for chunk in chunks:
        out.write(chunk)
        digest.update(chunk)
        size += len(chunk)
    return digest.hexdigest(), size


def _download(out: BinaryIO, client: httpx.Client) -> tuple[str, int]:
    headers = {"Accept-Encoding": "identity"}
    with client.stream("GET", f"{URL}.gz", headers=headers, follow_redirects=True) as response:
        response.raise_for_status()
        digest, size = _copy(response.iter_raw(), out)
        told = response.headers.get("content-length")
    if told is not None and int(told) != size:
        raise Unfit(f"{size} of {told} bytes arrived")
    return digest, size


def _manifest_line(folder: Path, sha256: str) -> dict | None:
    try:
        texts = (folder / MANIFEST).read_text(encoding="utf-8", errors="replace").splitlines()
    except FileNotFoundError:
        return None
    for text in texts:
        try:
            line = json.loads(text)
            if line["sha256"] == sha256 and line["retrieved_at"] and line["url"]:
                return line
        except (ValueError, TypeError, KeyError):
            continue
    return None


def _keep(root: Path, file: Path | None, client: httpx.Client | None) -> tuple[Index, dict]:
    """The index, read from the copy that is then kept unchanged, and its manifest line. The same
    bytes keep the line they first had."""
    from .load import _append

    folder = root / "raw" / "argo"
    folder.mkdir(parents=True, exist_ok=True)
    handle, temp = tempfile.mkstemp(prefix=".tmp-", dir=folder)
    try:
        with os.fdopen(handle, "wb") as out:
            if file is not None:
                retrieved = datetime.fromtimestamp(file.stat().st_mtime, timezone.utc)
                with file.open("rb") as source:
                    sha256, size = _copy(iter(lambda: source.read(1 << 20), b""), out)
            elif client is not None:
                sha256, size = _download(out, client)
                retrieved = datetime.now(timezone.utc)
            else:
                headers = {"User-Agent": oisst.USER_AGENT}
                with httpx.Client(headers=headers, timeout=120) as own:
                    sha256, size = _download(out, own)
                retrieved = datetime.now(timezone.utc)
        index = read_index(Path(temp))
        with open(temp, "rb") as head:
            suffix = ".gz" if head.read(2) == b"\x1f\x8b" else ""
        stem = INDEX.removesuffix(".txt")
        stored = folder / f"{stem}.{sha256[:12]}.txt{suffix}"
        os.chmod(temp, 0o644)
        try:
            os.link(temp, stored)
        except FileExistsError:
            with stored.open("rb") as held:
                if hashlib.file_digest(held, "sha256").hexdigest() != sha256:
                    raise RuntimeError(f"other bytes are kept as {stored.name}") from None
    finally:
        os.unlink(temp)
    line = _manifest_line(folder, sha256)
    if line is None:
        line = {
            "file": stored.name,
            "provider_file": f"{INDEX}{suffix}",
            "url": f"{URL}{suffix}",
            "sha256": sha256,
            "bytes": size,
            "retrieved_at": retrieved.isoformat(),
            "by": "hand" if file is not None else "command",
        }
        _append(folder / MANIFEST, line)
    return index, line


def _store(index: Index, line: dict) -> int:
    """One transaction: the dataset's row, the file's evidence, its count and the floats in place
    of those held. Returns the floats written, 0 when the table already holds exactly these."""
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy.dialects.postgresql import insert

    evidence, table = ocean_evidence, ocean_float
    name = line["provider_file"]
    described = {
        "title": TITLE,
        "short_name": SHORT_NAME,
        "doi": DOI,
        "landing_url": LANDING_URL,
        "licence": LICENCE,
        "licence_url": LICENCE_URL,
        "credit_text": CREDIT,
        "cadence": "daily",
    }
    with rw_engine().begin() as conn:
        # ``show`` is not among them: only ``dataset-show`` changes it.
        conn.execute(
            insert(ocean_dataset)
            .values(provider=PROVIDER, dataset_id=DATASET_ID, **described)
            .on_conflict_do_update(index_elements=["provider", "dataset_id"], set_=described)
        )
        conn.execute(
            insert(evidence)
            .values(
                kind="record",
                dataset_id=DATASET_ID,
                dataset_version=index.updated.strftime("%Y%m%d%H%M%S"),
                dataset_doi=DOI,
                variables="date,latitude,longitude",
                period_start=min(p.profiled_at for p in index.floats.values()).date(),
                period_end=index.newest.date(),
                file_name=name,
                source_url=line["url"],
                retrieved_at=datetime.fromisoformat(line["retrieved_at"]),
                size_bytes=line["bytes"],
                sha256=line["sha256"],
            )
            .on_conflict_do_nothing(constraint="ocean_evidence_file_sha")
        )
        evidence_id = conn.execute(
            select(evidence.c.id).where(
                evidence.c.file_name == name, evidence.c.sha256 == line["sha256"]
            )
        ).scalar_one()
        counted = index.count
        conn.execute(
            insert(ocean_float_count)
            .values(
                evidence_id=evidence_id,
                window_first=counted.first,
                window_last=counted.last,
                floats=counted.floats,
                without_position=counted.without_position,
            )
            .on_conflict_do_nothing(index_elements=["evidence_id"])
        )
        rows = {
            platform: (p.profiled_at, p.lon, p.lat, evidence_id)
            for platform, p in index.floats.items()
        }
        held = conn.execute(
            select(
                table.c.platform_id,
                table.c.profiled_at,
                table.c.lon,
                table.c.lat,
                table.c.evidence_id,
            )
        )
        if {row[0]: tuple(row[1:]) for row in held} == rows:
            return 0
        conn.execute(table.delete())
        conn.execute(
            table.insert(),
            [
                {"platform_id": k, "profiled_at": t, "lon": x, "lat": y, "evidence_id": e}
                for k, (t, x, y, e) in rows.items()
            ],
        )
    return len(rows)


def load(root: Path, file: Path | None = None, client: httpx.Client | None = None) -> dict:
    index, line = _keep(root, file, client)
    written = _store(index, line)
    return {
        "floats": len(index.floats),
        "written": written,
        "lines": index.lines,
        "rejected": index.rejected,
        "no_position": index.no_position,
        "newest": index.newest.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "index_updated": index.updated.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "sha256": line["sha256"],
        "count": {k: str(v) if isinstance(v, date) else v for k, v in asdict(index.count).items()},
    }


def newest_day() -> date | None:
    """The UTC day of the newest profile held."""
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect() as conn:
        newest = conn.execute(select(func.max(ocean_float.c.profiled_at))).scalar_one()
    return newest.astimezone(timezone.utc).date() if newest else None


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper argo-index")
    p.add_argument("--file", type=Path, help=f"a local copy of {INDEX}, plain or .gz")
    ns = p.parse_args(list(argv))
    if ns.file is not None and not ns.file.is_file():
        p.error("--file names no file")
    ns.command = "argo-index"
    return ns


class Attempt(NamedTuple):
    #: What ``load`` returned; empty when it did not finish.
    done: dict
    error: str | None
    #: Another process held the job's lock.
    held: bool


def attempt(file: Path | None = None) -> Attempt:
    """One run of the job, with its lock and its rows: the command's and the data job's."""
    done: dict = {}

    def work(_: date) -> int:
        done.update(load(oisst.data_dir(), file))
        return done["written"]

    error, held = None, False
    try:
        job = runs.Job(name=JOB, dataset_id=DATASET_ID, work=work, max_attempts=1)
        held = runs.run(job, [datetime.now(timezone.utc).date()]) is None
    except Exception as exc:
        error = runs._short(exc)
    return Attempt(done, error, held)


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    done, error, held = attempt(args.file)
    print(json.dumps({**done, "error": error, "held": held}))
    if held:
        log.error("%s is held by another process", JOB)
    elif error:
        log.error("argo-index: %s", error)
    return 1 if held or error else 0
