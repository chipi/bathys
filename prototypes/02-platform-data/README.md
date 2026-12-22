# Prototype 02: platform data (one OISST day, one API route)

Question (prototype plan §3.2): can a Bathys extension fetch one day of NOAA OISST into the
public platform's Postgres, keep its evidence, and serve it from one read route of the platform,
without editing the platform?

**Verdict: PASS.** Run 2026-12-22 against platform commit `66fab5151fca8017ddb05dba1803e30be0ea782e`
(`/work/podcast_scraper/main`, read-only, not edited).

| Piece | Platform seam used | Result |
|---|---|---|
| Package registers itself | entry-point group `podcast_scraper.extensions`, `ocean = "ocean_proto:EXTENSION"` (ADR-168) | `load_extensions()` returns `ocean` |
| Own tables | `Extension.database = DbModule(...)`, own Alembic history, version table `alembic_version_ocean` (ADR-172) | `db upgrade` applied `ocean_0001_oisst` |
| The fetch job | `Extension.job_kinds["oisst.daily"]`; `Extension.cli_commands["oisst-fetch"]` | CLI run and a real APScheduler cron fire both stored the day |
| The read route | `Extension.routers` with `RouterMount(plane="app")` | `GET /api/app/ocean/oisst/{day}` over real HTTP returned 200 with evidence |

Evidence attached to every response: dataset id, version (`v02r01`), dataset DOI, file name,
source URL, `preliminary` or `final`, retrieval time, size, sha256.

## How to run

Needs Docker (use the `dev` context), `uv`, and Python 3.12 (uv found one).

```bash
cd prototypes/02-platform-data
export UV_CACHE_DIR=$PWD/.uv-cache
uv venv --python 3.12 .venv

# The platform is installed from a COPY of its tree, so that no build writes into
# /work/podcast_scraper (an editable or `git+file` install failed or would have written there).
# SNAP is any scratch dir; copy the platform without .git into it first:
#   tar --exclude=.git --exclude=__pycache__ --exclude='*.egg-info' -C /work/podcast_scraper/main -cf - . | tar -xf - -C "$SNAP"
uv pip install --python .venv/bin/python "$SNAP" \
  "fastapi>=0.141.1,<0.142.0" "uvicorn[standard]>=0.49.0,<1.0.0" \
  "prometheus-fastapi-instrumentator>=8.0.1,<9.0.0" "apscheduler>=3.11.2,<4.0.0" \
  "httpx>=0.28.1,<1.0.0" python-multipart pytest
uv pip install --python .venv/bin/python -e .          # the extension

docker --context dev compose -f docker-compose.yml up -d --wait   # project bathys-proto02

export PODCAST_DATABASE_URL=postgresql://bathys:proto02-local-only@127.0.0.1:55432/bathys_proto02
export PODCAST_DB_PLANE=player OCEAN_PROTO_DATA_DIR=$PWD/.data APP_DATA_DIR=$PWD/.data/app
mkdir -p .data/app

.venv/bin/python -m podcast_scraper.cli db upgrade --plane player        # platform + ocean tables
.venv/bin/python -m podcast_scraper.cli oisst-fetch --date 2026-12-20    # the job, once
.venv/bin/python demo.py 2026-12-20      # runs the job, calls the route, prints the response
.venv/bin/python -m pytest tests -q      # 3 offline tests (synthetic file, real Postgres)

# real server; the cron scheduler starts only with --enable-jobs-api (see "seam lacked"):
.venv/bin/python -m podcast_scraper.cli serve --output-dir .data/corpus --port 18765 --no-static
curl 'http://127.0.0.1:18765/api/app/ocean/oisst/2026-12-20?cell=%2B10-030'

docker --context dev compose -f docker-compose.yml down        # your own containers only
```

Route parameters: `cell=+10-030` (south-west corner, lat then lon), or a box `lat_min`,
`lat_max`, `lon_min`, `lon_max` (integers, degrees; min inclusive, max exclusive). 404 when the
day is not stored.

## What was checked

- Cell value `+40-030` (sst 16.235, anom 0.810) equals an independent xarray mean over the same
  20 by 20 points of the downloaded file.
- A preliminary file is replaced by a final one for the same day (offline test): the cell values and
  `evidence_id` move to the final file; the preliminary evidence row and raw file stay.
- Live on NCEI: preliminary `20261220` (1,592,884 bytes) and final `20260731` both stored;
  2,028 cells per day (cells with at least one valid ocean point, sea-ice cells included, so more
  than the "about 1,700" of the slice 1 brief).

## What the platform seam lacked

Nothing blocked the prototype. What the seam did not give, found by doing it:

1. **Extension tables are `DbModule`, not `corpus_migrations`.** The slice 1 brief says
   "extension-owned tables via `corpus_migrations`". That is wrong: `corpus_migrations`
   (`extensions.py:236`, ADR-174) rewrite corpus artifacts. Tables go through
   `Extension.database` (`extensions.py:153`, ADR-172). The slice 1 brief and BA-04 §13.4 should say so.
2. **Entry point must name the object, not the module.** ADR-168 §3 says the entry point "names a
   module that exposes one `EXTENSION`"; `_discover` calls `ep.load()` and requires an `Extension`
   or a callable returning one (`extensions.py:305`), so the value is `ocean_proto:EXTENSION`.
   Not run with a bare module name; read from the code.
3. **No evidence or dataset registry.** Evidence rows are the extension's own table
   (`ocean_evidence`), which matches BA-04 §13.5 "extension first".
4. **The cron scheduler starts only with `--enable-jobs-api`** (`server/app.py:929`), which also
   mounts the privileged `/api/jobs` routes. A public deployment forces that flag off
   (`app.py:844`), so a scheduled extension job cannot run inside the public app-only process.
   The job needs its own process or a platform change. Not tested on a deployment shape.
5. **A job runner gets `(name, corpus_root, app)` only** (`extensions.py:71`): no run record, no
   retry, no status. The job does its own retry and logs; a failure appears only in the log.
6. **Schema placement works only for SQLAlchemy Core tables.** The engines apply
   `schema_translate_map` (`db/engines.py:84`); raw `text()` SQL is not translated and failed in
   my first test fixture.
7. **Install friction, not a seam gap.** `create_app` import failed without `python-multipart`
   (the platform's `docker/api/Dockerfile` installs `mcp`, which I did not install; which package
   supplies it there is not verified). A `git+file://` install failed on the platform repo
   ("could not fetch ... from promisor remote"), so the platform was installed from a copy.
8. **Not exercised:** `Extension.config_model` (ADR-182), account hooks, the `operator` plane,
   `db import`, auth on the route (the app-plane GET is public as written), caching headers, the
   `shared` schema, the hardened prod posture, and Postgres roles with narrowed grants.

NCEI was unreliable during the run: a connection was dropped once (`RemoteProtocolError`), and one
first fetch took 41 s. The job now retries transport errors 4 times.

## Files

- `ocean_proto/__init__.py`: the `EXTENSION`.
- `ocean_proto/oisst.py`: download, sha256, raw file store, 5 degree aggregation, upsert.
- `ocean_proto/tables.py`, `ocean_proto/db/`: tables and the Alembic history `ocean_0001_oisst`.
- `ocean_proto/jobs.py`: job kind `oisst.daily` and CLI `oisst-fetch`.
- `ocean_proto/routes.py`: the read route.
- `tests/test_ocean_proto.py`, `demo.py`, `docker-compose.yml`, `.env.example`.

Raw files go to `.data/raw/oisst/YYYYMM/` unchanged (gitignored with the venv).

## Data credit

Sea-surface temperature: NOAA Optimum Interpolation Sea Surface Temperature (OISST) v2.1, NOAA
National Centers for Environmental Information. Dataset DOI
[10.25921/RE9P-PT57](https://doi.org/10.25921/RE9P-PT57). Method: Huang, B., et al. (2021), Improvements of the Daily Optimum Interpolation Sea
Surface Temperature (DOISST) Version 2.1, *Journal of Climate*, 34, 2923-2939,
doi:10.1175/JCLI-D-20-0166.1. Anomalies are against the 1971-2000 climatology carried in the
file's `anom` variable. Licence: BA-03 §1.3 still says "public domain, to verify"; not verified
here. Preliminary files are marked `preliminary` and are replaced by NCEI's final files weeks later.
The file's own `references` attribute cites Reynolds et al. (2007, doi:10.1175/2007JCLI1824.1),
Banzon et al. (2016, doi:10.5194/essd-8-165-2016) and Huang et al. (2020, "submitted"); the DOI
10.25921/RE9P-PT57 is the file's `metadata_link`. The journal reference for Huang et al. (2021) is
from memory, not checked: verify before publishing.
