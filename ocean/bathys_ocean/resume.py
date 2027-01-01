"""The running state of ``heatwave-detect`` after one day, kept beside the run that was published
so that the next run computes only the days after it (RFC-014).

The state is one file, ``runs/{digest}/resume.npz``, held :data:`LAG_DAYS` behind the run's newest
day. A day's values can still change while an input within :data:`WINDOW_DAYS` of it can, so a run
resumes only where every new or changed input lies more than that many days after the state's day.
Anything else, and a state that does not fit its run, its code or its method, is a full run.
"""

from __future__ import annotations

import hashlib
import io
import json
from dataclasses import astuple, dataclass, field
from datetime import date
from pathlib import Path

import numpy as np

from . import heatwave_method as hm, method_params, tracking

#: Days a new or changed input reaches back: the flag of the day this many before it can change,
#: and of none before that. A gap of two days, then five days above the threshold that make the
#: spell beyond it.
WINDOW_DAYS = hm.MIN_DAYS + hm.MAX_GAP - 1
#: How far behind the newest day the state is held: the window, and room for a final file that
#: replaces a preliminary one weeks later.
LAG_DAYS = 60
FILE = "resume.npz"
#: The modules whose code decides what the state holds: an edit to one of them is a full run.
_CODE = (
    "cells.py",
    "climatology.py",
    "detect.py",
    "heatwave_method.py",
    "measure.py",
    "patches.py",
    "resume.py",
    "tracking.py",
)


class Lead:
    """A track's lead-in: its days, one tuple shared by the tracks born on the same day, and a
    ``(days, 3)`` float64 array of the anomaly, the threshold and the error, NaN where a day has no
    error. It reads as the rows ``(day, anomaly, threshold, error or None)`` it replaces: a list of
    such tuples held some 0.5 GB over a full run."""

    __slots__ = ("days", "values")

    def __init__(self, days: tuple = (), values: np.ndarray | None = None) -> None:
        self.days = days
        self.values = np.empty((0, 3)) if values is None else values

    @classmethod
    def of_rows(cls, rows) -> Lead:
        rows = list(rows)
        values = np.array(
            [
                [anomaly, threshold, np.nan if err is None else err]
                for _, anomaly, threshold, err in rows
            ],
            dtype=np.float64,
        ).reshape(-1, 3)
        return cls(tuple(day for day, *_ in rows), values)

    def __iter__(self):
        for day, (anomaly, threshold, err) in zip(self.days, self.values):
            yield day, float(anomaly), float(threshold), float(err) if np.isfinite(err) else None

    def __len__(self) -> int:
        return len(self.days)

    def __eq__(self, other) -> bool:
        return isinstance(other, Lead) and list(self) == list(other)


@dataclass
class Track:
    """What is kept of a track besides what the tracker keeps."""

    peak_anomaly: float = -np.inf
    peak_on: date | None = None
    severity: int | None = None
    largest: float = 0.0
    shape: tuple | None = None
    lead: Lead = field(default_factory=Lead)


@dataclass
class Scan:
    """Everything the days so far leave behind for the days after them. Arrays of cells are over
    the sea cells."""

    tracker: tracking.Tracker
    #: The category each cell carries into a gap day.
    before: np.ndarray
    #: The index of the first day of the spell each cell is in, -1 outside one.
    since: np.ndarray
    #: The highest category of that spell, 0 with none.
    high: np.ndarray
    tracks: dict[int, Track] = field(default_factory=dict)
    #: ``(day, numbers, anomaly, threshold, size, error)`` of each stored day.
    day_rows: list[tuple] = field(default_factory=list)
    #: Each stored day's file and figures, by the day's ISO date.
    days: dict[str, dict] = field(default_factory=dict)
    #: The cell-days of each track on the stored days.
    cell_days: dict[int, int] = field(default_factory=dict)
    place_hits: dict[tuple[int, str], list[date]] = field(default_factory=dict)

    @classmethod
    def empty(cls, params: method_params.Params, sea_cells: int) -> Scan:
        return cls(
            tracker=tracking.Tracker(params),
            before=np.zeros(sea_cells, dtype=np.uint8),
            since=np.full(sea_cells, -1, dtype=np.int32),
            high=np.zeros(sea_cells, dtype=np.uint8),
        )


def code_key() -> str:
    folder = Path(__file__).parent
    digest = hashlib.sha256()
    for name in _CODE:
        digest.update(name.encode() + b"\0" + (folder / name).read_bytes() + b"\0")
    return digest.hexdigest()


def _iso(day: date | None) -> str | None:
    return None if day is None else day.isoformat()


def _day(text: str | None) -> date | None:
    return None if text is None else date.fromisoformat(text)


def _digest(document: bytes, arrays: dict[str, np.ndarray]) -> str:
    digest = hashlib.sha256(document)
    for name in sorted(arrays):
        value = arrays[name]
        digest.update(f"{name} {value.dtype.str} {value.shape}".encode() + value.tobytes())
    return digest.hexdigest()


def _may_be_stored(scan: Scan, day: date, show_from: date) -> set[int]:
    """The tracks that are or can still become a stored event: those alive on ``day``, and those
    that were large enough and lasted into the stored days. No other can change again."""
    return {
        no
        for no, track in scan.tracks.items()
        if scan.tracker.tracks[no].last == day
        or (track.shape is not None and scan.tracker.tracks[no].last >= show_from)
    }


def dump(scan: Scan, meta: dict, show_from: date) -> bytes:
    """``scan`` as it stands after ``meta["day"]``, with ``meta``, which :func:`load` hands back.
    Of a track that can never be a stored event only the tracker's own record is kept."""
    wanted = _may_be_stored(scan, date.fromisoformat(meta["day"]), show_from)
    ordered = np.array(sorted(wanted), dtype=np.int32)
    rows = []
    for day, numbers, *columns in scan.day_rows:
        held = np.isin(numbers, ordered)
        rows.append((day, numbers[held], *(column[held] for column in columns)))
    numbers = [row[1] for row in rows]
    arrays = {
        "before": scan.before,
        "since": scan.since,
        "high": scan.high,
        "row_days": np.array([row[0].toordinal() for row in rows], dtype=np.int32),
        "row_counts": np.array([n.size for n in numbers], dtype=np.int32),
        "row_numbers": np.concatenate([np.empty(0, np.int32), *numbers]).astype(np.int32),
    }
    for at, name in enumerate(("anomaly", "threshold", "size", "error"), 2):
        arrays[f"row_{name}"] = np.concatenate([np.empty(0), *(row[at] for row in rows)])
    document = json.dumps(
        {
            "meta": meta,
            "tracker": scan.tracker.snapshot(),
            "tracks": [
                [
                    no,
                    t.peak_anomaly,
                    _iso(t.peak_on),
                    t.severity,
                    t.largest,
                    None if t.shape is None else list(t.shape),
                    [[_iso(day), *values] for day, *values in t.lead],
                ]
                for no, t in scan.tracks.items()
                if no in wanted
            ],
            "days": scan.days,
            "cell_days": [[n, c] for n, c in scan.cell_days.items() if n in wanted],
            "place_hits": [
                [no, place_id, _iso(first), _iso(last)]
                for (no, place_id), (first, last) in scan.place_hits.items()
                if no in wanted
            ],
        }
    ).encode()
    out = io.BytesIO()
    np.savez_compressed(
        out,
        document=np.frombuffer(document, np.uint8),
        check=np.array(_digest(document, arrays)),
        **arrays,
    )
    return out.getvalue()


def load(
    content: bytes, params: method_params.Params, grid: np.ndarray | None = None
) -> tuple[Scan, dict]:
    """The scan and the meta of :func:`dump`; ``ValueError`` when the content is not what was
    written. ``grid`` is the track numbers of the state's day, as its day file holds them; without
    it the tracker cannot step on."""
    with np.load(io.BytesIO(content)) as held:
        arrays = {name: held[name] for name in held.files}
    document = arrays.pop("document").tobytes()
    if str(arrays.pop("check")) != _digest(document, arrays):
        raise ValueError("the stored state is not its checksum")
    data = json.loads(document)
    ends = np.cumsum(arrays["row_counts"])[:-1]
    columns = [
        np.split(arrays[f"row_{name}"], ends)
        for name in ("numbers", "anomaly", "threshold", "size", "error")
    ]
    tracker = tracking.Tracker(params)
    tracker.restore(data["tracker"], grid)
    scan = Scan(
        tracker=tracker,
        before=arrays["before"],
        since=arrays["since"],
        high=arrays["high"],
        tracks={
            no: Track(
                peak,
                _day(on),
                severity,
                largest,
                None if shape is None else tuple(shape),
                Lead.of_rows((_day(day), *values) for day, *values in lead),
            )
            for no, peak, on, severity, largest, shape, lead in data["tracks"]
        },
        day_rows=[
            (date.fromordinal(int(day)), *(column[i] for column in columns))
            for i, day in enumerate(arrays["row_days"])
        ],
        days=data["days"],
        cell_days=dict(map(tuple, data["cell_days"])),
        place_hits={
            (no, place_id): [_day(first), _day(last)]
            for no, place_id, first, last in data["place_hits"]
        },
    )
    return scan, data["meta"]


def places_record(places: list, without: list[str]) -> list:
    return [[*astuple(p)] for p in places] + [sorted(without)]
