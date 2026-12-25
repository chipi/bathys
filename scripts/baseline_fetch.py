"""Fetch the raw daily files of the heatwave baseline years (D94).

Download only: nothing is stored in a database. Resumable: a day whose final file is already on
disk is skipped. One request at a time, with a short pause. Each file fetched gets a line in the
manifest beside the files: address, size, SHA-256 and the time it was retrieved.

    python scripts/baseline_fetch.py <data dir> <first day> <last day>
"""

import json
import sys
import time
from datetime import date, timedelta
from pathlib import Path

import httpx

from bathys_ocean import oisst

root = Path(sys.argv[1])
first, last = date.fromisoformat(sys.argv[2]), date.fromisoformat(sys.argv[3])
manifest = root / "raw" / "oisst" / "baseline-manifest.jsonl"
manifest.parent.mkdir(parents=True, exist_ok=True)
done = fetched = failed = 0
size = 0
started = time.time()
with httpx.Client(headers={"User-Agent": oisst.USER_AGENT}, timeout=120) as client:
    day = first
    while day <= last:
        name = f"oisst-avhrr-v02r01.{day.strftime('%Y%m%d')}.nc"
        target = root / "raw" / "oisst" / day.strftime("%Y%m") / name
        if target.exists() and target.stat().st_size > 100_000:
            done += 1
        else:
            try:
                raw = oisst.download(day, root, client)
                fetched += 1
                size += raw.size_bytes
                with manifest.open("a") as out:
                    out.write(
                        json.dumps(
                            {
                                "day": day.isoformat(),
                                "file": raw.file_name,
                                "url": raw.source_url,
                                "state": raw.product_state,
                                "sha256": raw.sha256,
                                "bytes": raw.size_bytes,
                                "retrieved_at": raw.retrieved_at.isoformat(),
                            }
                        )
                        + "\n"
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
sys.exit(1 if failed else 0)
