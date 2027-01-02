"""``raw-prune`` and ``raw-restore``: the daily sea temperature files a weekly run no longer reads
go to the cold archive and leave the server, and come back when a full run needs them.

A weekly heatwave run takes up its stored state ``resume.LAG_DAYS`` back and reads each day's file
from there; the load asks every preliminary day again for its final file. A month whose last day is
more than ``KEEP_DAYS`` before the newest day held is read again only by a full run, which a change
of the detection's code forces (``resume.code_key``). So nothing leaves until the published run of
every baseline was made by the code that runs now, and a month leaves only when the archive holds
each of its files at the same size and with the same sha256: the platform's archive, as the audio
of the podcasts uses it (``podcast_scraper.utils.storage_backend``), at ``oisst/YYYYMM/<file>``.
With no archive set (``BATHYS_RAW_ARCHIVE_REMOTE``) nothing leaves.

The years of the figures' fixed editions (1997 and 1998) are kept, and so are both manifests: their
lines are what a run checks a day against, not the files. ``raw-restore`` fetches the files the
manifests list for a range of months back from the archive (``ocean/README.md``, "Raw files").
"""

from __future__ import annotations

import argparse
import json
import logging
import os
import shutil
from calendar import monthrange
from collections.abc import Sequence
from datetime import date, timedelta
from pathlib import Path

import numpy as np

from . import climatology, oisst, resume

#: More than a weekly run reads (``resume.LAG_DAYS``), with room for a week that did not run.
KEEP_DAYS = 120
#: The years the El Niño figure and the comparison record draw beside today's.
KEEP_YEARS = frozenset({1997, 1998})
#: The rclone remote of the archive, and the folder in it (empty: the remote's root).
ENV_REMOTE = "BATHYS_RAW_ARCHIVE_REMOTE"
ENV_PATH = "BATHYS_RAW_ARCHIVE_PATH"
PREFIX = "oisst"


def archive():  # type: ignore[no-untyped-def]
    """The archive the settings name, or ``None``."""
    remote = os.environ.get(ENV_REMOTE, "").strip()
    if not remote:
        return None
    from podcast_scraper.utils.storage_backend import RcloneStorageBackend

    return RcloneStorageBackend(remote, base_path=os.environ.get(ENV_PATH, ""))


def _key(month: str, name: str) -> str:
    return f"{PREFIX}/{month}/{name}"


def _newest(folder: Path) -> date | None:
    path = folder / oisst.DAYS_MANIFEST
    if not path.is_file():
        return None
    days = [json.loads(line)["day"] for line in path.read_text().splitlines() if line.strip()]
    return date.fromisoformat(max(days)) if days else None


def _published_code(root: Path, baseline: str) -> str | None:
    """The code key of the stored state of the run ``current.json`` names, or ``None``."""
    folder = root / "detection" / climatology.METHOD_VERSION / baseline
    current = folder / "current.json"
    if not current.is_file():
        return None
    state = folder / "runs" / json.loads(current.read_bytes())["run"] / resume.FILE
    if not state.is_file():
        return None
    with np.load(state) as held:
        document = json.loads(held["document"].tobytes())
    return document.get("meta", {}).get("code")


def why_kept(root: Path) -> str | None:
    """Why no file may leave, or ``None`` when the old months may."""
    now = resume.code_key()
    for baseline in climatology.BASELINES:
        if _published_code(root, baseline) != now:
            return (
                f"the published run of {baseline} was not made by this code: a full run reads them"
            )
    return None


def old_months(folder: Path, newest: date) -> list[Path]:
    """The month folders wholly older than ``KEEP_DAYS`` before ``newest``, but the kept years."""
    edge = newest - timedelta(days=KEEP_DAYS)
    found = []
    for path in sorted(folder.iterdir()):
        name = path.name
        if not (path.is_dir() and len(name) == 6 and name.isdigit()):
            continue
        year, month = int(name[:4]), int(name[4:])
        if year in KEEP_YEARS or not 1 <= month <= 12:
            continue
        if date(year, month, monthrange(year, month)[1]) < edge:
            found.append(path)
    return found


def _archived(cold, month: Path) -> bool:  # type: ignore[no-untyped-def]
    """Every file of ``month`` is in the archive at its size and with its bytes (their sha256);
    uploaded first where it is not there at its size. An object of the right size with other bytes
    is not replaced: the month stays, and the step names it."""
    from podcast_scraper.utils.storage_backend import file_sha256

    for path in sorted(p for p in month.iterdir() if p.is_file()):
        key, size = _key(month.name, path.name), path.stat().st_size
        if cold.size(key) != size:
            cold.upload(str(path), key)
        if cold.size(key) != size or cold.sha256_of(key) != file_sha256(str(path)):
            return False
    return True


def prune(root: Path, cold=None, *, dry_run: bool = False) -> dict:  # type: ignore[no-untyped-def]
    folder = root / "raw" / "oisst"
    done: dict = {"removed": [], "bytes": 0, "not_archived": [], "kept": None}
    newest = _newest(folder)
    if newest is None:
        return done | {"kept": "no day is listed"}
    if cold is None:
        return done | {"kept": f"no archive is set ({ENV_REMOTE}): nothing leaves unarchived"}
    kept = why_kept(root)
    if kept:
        return done | {"kept": kept}
    done["newest"] = newest.isoformat()
    for month in old_months(folder, newest):
        size = sum(p.stat().st_size for p in month.iterdir() if p.is_file())
        if dry_run:
            done["removed"].append(month.name)
            done["bytes"] += size
        elif _archived(cold, month):
            shutil.rmtree(month)
            done["removed"].append(month.name)
            done["bytes"] += size
        else:
            done["not_archived"].append(month.name)
    return done


def restore(root: Path, cold, first: str, last: str) -> dict:  # type: ignore[no-untyped-def]
    """Fetch back the files the manifests list for the months ``first`` to ``last`` (YYYYMM)."""
    folder = root / "raw" / "oisst"
    wanted: dict[Path, str] = {}
    for manifest in (oisst.DAYS_MANIFEST, oisst.BASELINE_MANIFEST):
        path = folder / manifest
        if not path.is_file():
            continue
        for text in path.read_text().splitlines():
            if not text.strip():
                continue
            line = json.loads(text)
            month = line["day"][:7].replace("-", "")
            if first <= month <= last:
                for place in oisst.places(folder / month, line["file"], line["sha256"]):
                    wanted[place] = month
    fetched, missing = 0, []
    for place, month in sorted(wanted.items()):
        if place.is_file():
            continue
        key = _key(month, place.name)
        if not cold.exists(key):
            continue
        place.parent.mkdir(parents=True, exist_ok=True)
        if cold.download(key, str(place)):
            fetched += 1
        else:
            missing.append(key)
    return {"fetched": fetched, "failed": missing}


def parse(argv: Sequence[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(prog="podcast_scraper raw-prune")
    parser.add_argument("--dry-run", action="store_true", help="say what would go, move nothing")
    ns = parser.parse_args(list(argv))
    ns.command = "raw-prune"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    done = prune(oisst.data_dir(), archive(), dry_run=args.dry_run)
    if done["kept"]:
        log.info("raw-prune: nothing leaves: %s", done["kept"])
    else:
        log.info(
            "raw-prune: %s %d month folders, %.1f GB, older than %d days before %s",
            "would archive and remove" if args.dry_run else "archived and removed",
            len(done["removed"]),
            done["bytes"] / 1e9,
            KEEP_DAYS,
            done["newest"],
        )
    print(json.dumps(done))
    if done["not_archived"]:
        log.error("raw-prune: kept, the archive does not hold them: %s", done["not_archived"])
        return 1
    return 0


def parse_restore(argv: Sequence[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(prog="podcast_scraper raw-restore")
    parser.add_argument("--from", dest="first", required=True, help="the first month, YYYYMM")
    parser.add_argument("--to", dest="last", required=True, help="the last month, YYYYMM")
    ns = parser.parse_args(list(argv))
    for month in (ns.first, ns.last):
        if not (len(month) == 6 and month.isdigit()):
            parser.error(f"{month}: a month is YYYYMM")
    ns.command = "raw-restore"
    return ns


def run_restore_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    cold = archive()
    if cold is None:
        log.error("raw-restore: no archive is set (%s)", ENV_REMOTE)
        return 1
    done = restore(oisst.data_dir(), cold, args.first, args.last)
    print(json.dumps(done))
    return 1 if done["failed"] else 0
