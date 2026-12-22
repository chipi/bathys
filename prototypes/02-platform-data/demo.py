"""Run the job, then call the route on the platform's real app, and print the response.

Needs the compose Postgres up and `db upgrade` done (see README). Environment: PODCAST_DATABASE_URL,
PODCAST_DB_PLANE=player, OCEAN_PROTO_DATA_DIR, APP_DATA_DIR.
"""

import json
import sys
from datetime import date
from pathlib import Path

from fastapi.testclient import TestClient

from ocean_proto import oisst
from podcast_scraper.extensions import load_extensions
from podcast_scraper.server.app import create_app

day = date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else date(2026, 12, 20)
print("extensions found by the platform:", [e.name for e in load_extensions()])

result = oisst.fetch_and_store(day, oisst.data_dir())
print("job result:", json.dumps(result))

app = create_app(Path(".data"))
with TestClient(app) as client:
    for label, url in [
        ("one cell", f"/api/app/ocean/oisst/{day}?cell=%2B10-030"),
        ("region (North Atlantic box)", f"/api/app/ocean/oisst/{day}?lat_min=40&lat_max=50&lon_min=-30&lon_max=-20"),
        ("missing day", "/api/app/ocean/oisst/2000-01-01"),
    ]:
        r = client.get(url)
        print(f"\n== {label}: GET {url} -> {r.status_code}")
        body = r.json()
        if "cells" in body and len(body["cells"]) > 3:
            body["cells"] = body["cells"][:3] + [f"... {len(body['cells']) - 3} more"]
        print(json.dumps(body, indent=2))
    full = client.get(f"/api/app/ocean/oisst/{day}").json()
    print(f"\n== all cells: count={full['count']} evidence_rows={len(full['evidence'])}")
