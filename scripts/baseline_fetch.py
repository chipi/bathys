"""Fetch the raw daily files of the heatwave baseline years (D94).

Download only: nothing is stored in a database. Resumable: a day whose final file is on disk with
a manifest line of its size is skipped. A file on disk with no line is checked (its day, grid and
packing) and given one without being downloaded again, its retrieval time the file's own; one that
fails the check, or whose size is not its line's, is reported and counts as a failure. One request
at a time, with a short pause. Each file fetched gets a line in the manifest beside the files:
address, size, SHA-256 and the time it was retrieved.

    python scripts/baseline_fetch.py <data dir> <first day> <last day>
"""

import hashlib
import json
import sys
import time
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Callable


def listed(manifest: Path) -> dict[tuple[str, str], set[int]]:
    """The sizes the manifest records for each ``(day, file)``."""
    out: dict[tuple[str, str], set[int]] = {}
    if manifest.exists():
        for text in manifest.read_text(encoding="utf-8").splitlines():
            try:
                line = json.loads(text)
                out.setdefault((line["day"], line["file"]), set()).add(line["bytes"])
            except (ValueError, KeyError, TypeError):
                continue
    return out


def add_line(manifest: Path, line: dict) -> None:
    with manifest.open("a") as out:
        out.write(json.dumps(line) + "\n")


def take_held(
    target: Path,
    day: date,
    url: str,
    manifest: Path,
    known: dict[tuple[str, str], set[int]],
    check: Callable[[Path, date, bytes], object],
) -> str:
    """What becomes of the final file already at ``target``: ``"listed"``, ``"adopted"`` (given
    its line now) or what is wrong with it. ``check`` raises when the bytes are not the day's."""
    sizes = known.get((day.isoformat(), target.name))
    if sizes:
        if target.stat().st_size in sizes:
            return "listed"
        return "its size is not that of its manifest line"
    content = target.read_bytes()
    try:
        check(target, day, content)
    except Exception as error:  # noqa: BLE001
        return f"on disk, unlisted and not the day's file: {type(error).__name__}: {error}"
    written = datetime.fromtimestamp(target.stat().st_mtime, timezone.utc)
    add_line(
        manifest,
        {
            "day": day.isoformat(),
            "file": target.name,
            "url": url,
            "state": "final",
            "sha256": hashlib.sha256(content).hexdigest(),
            "bytes": len(content),
            "retrieved_at": written.isoformat(),
            "listed_from_disk": True,
        },
    )
    known.setdefault((day.isoformat(), target.name), set()).add(len(content))
    return "adopted"


def main() -> int:
    import httpx

    from bathys_ocean import climatology, oisst

    root = Path(sys.argv[1])
    first, last = date.fromisoformat(sys.argv[2]), date.fromisoformat(sys.argv[3])
    manifest = root / "raw" / "oisst" / "baseline-manifest.jsonl"
    manifest.parent.mkdir(parents=True, exist_ok=True)
    known = listed(manifest)
    done = fetched = failed = 0
    size = 0
    started = time.time()
    with httpx.Client(headers={"User-Agent": oisst.USER_AGENT}, timeout=120) as client:
        day = first
        while day <= last:
            name = f"oisst-avhrr-v02r01.{day.strftime('%Y%m%d')}.nc"
            target = root / "raw" / "oisst" / day.strftime("%Y%m") / name
            if target.exists():
                url = f"{oisst.BASE_URL}/{day.strftime('%Y%m')}/{name}"
                outcome = take_held(target, day, url, manifest, known, climatology.read_sst)
                if outcome in ("listed", "adopted"):
                    done += 1
                else:
                    failed += 1
                    print(f"FAILED {day} {outcome}", flush=True)
            else:
                try:
                    raw = oisst.download(day, root, client)
                    fetched += 1
                    size += raw.size_bytes
                    add_line(
                        manifest,
                        {
                            "day": day.isoformat(),
                            "file": raw.file_name,
                            "url": raw.source_url,
                            "state": raw.product_state,
                            "sha256": raw.sha256,
                            "bytes": raw.size_bytes,
                            "retrieved_at": raw.retrieved_at.isoformat(),
                        },
                    )
                    time.sleep(0.3)
                except Exception as error:  # noqa: BLE001
                    failed += 1
                    print(f"FAILED {day} {type(error).__name__}: {error}", flush=True)
                    time.sleep(5)
            if (done + fetched + failed) % 200 == 0:
                rate = fetched / max(time.time() - started, 1)
                print(
                    f"{day} on disk {done} fetched {fetched} failed {failed} "
                    f"{size / 1e9:.2f} GB {rate:.2f} files/s",
                    flush=True,
                )
            day += timedelta(days=1)
    print(f"END on disk {done} fetched {fetched} failed {failed} {size / 1e9:.2f} GB", flush=True)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
