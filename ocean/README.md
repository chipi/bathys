# ocean: the Bathys extension of the platform

The package `bathys_ocean` registers itself with the platform through the entry point
`podcast_scraper.extensions` and brings its own tables, routes and jobs. It starts from prototype 02 and
grows with the spike (RFC-017) into Part 2 of the build.

The platform commit it is developed against is the one line in `PLATFORM_REF` at the repository root.

## Run it locally

Needs Docker, `uv` and a checkout of the platform at the pinned commit (`PLATFORM` below is its path).

```bash
cd ocean
uv venv --python 3.12 .venv
uv pip install --python .venv/bin/python "$PLATFORM" \
  "fastapi>=0.141.1,<0.142.0" "uvicorn[standard]>=0.49.0,<1.0.0" \
  "prometheus-fastapi-instrumentator>=8.0.1,<9.0.0" "apscheduler>=3.11.2,<4.0.0" \
  "httpx>=0.28.1,<1.0.0" python-multipart pytest
uv pip install --python .venv/bin/python -e .

docker compose -f compose.yml up -d --wait            # project bathys-dev, port 55433

export PODCAST_DATABASE_URL=postgresql://bathys:local-only@127.0.0.1:55433/bathys_dev
export PODCAST_DB_PLANE=player OCEAN_DATA_DIR=$PWD/.data APP_DATA_DIR=$PWD/.data/app
mkdir -p .data/app .data/corpus

.venv/bin/python -m podcast_scraper.cli db upgrade --plane player     # platform and ocean tables
.venv/bin/python -m podcast_scraper.cli curated-import --content ../content             # keys to rows
.venv/bin/python -m podcast_scraper.cli curated-import --content ../content --verify    # compare only
.venv/bin/python -m podcast_scraper.cli serve --output-dir .data/corpus --port 18770 --no-static

docker compose -f compose.yml down                    # your own containers only
```

`curated-import` reconciles in full: a row with no file is deleted. With `--verify` it changes nothing and
exits 1, naming each difference.

## Check it

From the repository root, with `ocean/.venv` made as above:

```bash
make ocean-check
```

It starts a Postgres of its own (`compose.test.yml`, project `bathys-test`, port 55434), runs the tests on it,
removes it, and never touches the development database. Each module of tests creates an empty database, upgrades
it to the last migration and drops it; one test compares the result with the tables the code declares.
`make test-db-up` and `make test-db-down` start and remove that server alone. `PYTEST_ARGS` passes options to
pytest, and `DOCKER` names another docker command.

No formatter, linter or type checker for Python runs yet: none is installed.

The database password in `compose.yml` is for the local container only and protects nothing.
No provider data is committed: downloads go to `.data/`, which is ignored.

## Jobs

The extension's jobs are the platform's job kinds (`Extension.job_kinds`). The platform schedules them only
where its jobs API is on, which a public deployment forces off, so a process of ours triggers them (RFC-001):
it builds the platform's scheduler, fires through the platform's own spawn callback and opens no port. Run
one of it; a second one fires every job twice.

```bash
export PODCAST_DATABASE_PIPELINE_RW_URL=$PODCAST_DATABASE_URL    # the platform's run record is written here

cat > .data/schedule.yaml <<'EOF'
scheduled_jobs:
  - {name: oisst-daily, cron: "0 6 * * *", kind: oisst.daily}
EOF
.venv/bin/python -m podcast_scraper.cli jobs-run --config .data/schedule.yaml --corpus-root .data/corpus
.venv/bin/python -m podcast_scraper.cli oisst-fetch --date 2026-07-31    # one day, once, same records
```

The schedule is the platform's `scheduled_jobs:` form; cron is read in UTC unless `PODCAST_SCHEDULER_TZ` or
`TZ` says otherwise. Every attempt writes a row of `ocean_run` and one of the platform's `ingestion_runs`
(written by the platform's `record_run`, keyed `ocean:<job>:<entry>:<slot>:<period>:<attempt>`; `entry` is
`direct` when nothing names one). Without the pipeline URL `jobs-run` refuses to start, and `oisst-fetch`
logs that the platform record was not written. A failed attempt is retried twice, 30 s apart. A row that a
dead process left `running` turns `stale` when the worker or the job next starts.

For test runs: `OCEAN_JOB_DAY=YYYY-MM-DD` pins the scheduled job to one day, and
`OCEAN_TEST_FAIL_FIRST_ATTEMPT=1` fails the first attempt of each period.

## Daily maps

`tiles-render` draws one stored day of sea surface temperature from its raw file: 42 PNG tiles of 256 px
(levels 0 to 2 of the geographic scheme, north up, land transparent) and the value and error grids, under
`$OCEAN_DATA_DIR/maps/sst/{day}/{rev}/`. It is run by hand; no job renders yet. The revision is a hash of the
raw file's checksum and the rendering, the Pillow and zlib versions included, so an unchanged day renders to the
same revision and bytes. Older revisions stay on disk and stay served.

```bash
.venv/bin/python -m podcast_scraper.cli tiles-render --day 2026-07-31
.venv/bin/python -m podcast_scraper.cli dataset-show --dataset noaa-oisst-v2.1-avhrr --show yes \
  --basis "BA-03 §1.3"
```

The render adds the dataset's row with `show` at `to_verify`, and the map routes answer 404 until
`dataset-show` clears it.

The public server only reads `maps/`; a deployment mounts it read-only there.

## Routes

All are `GET` under `/api/app/ocean` (TA §contracts/route-table): `/places/{place_id}/timeline` (route 8),
`/events/{event_id}` (route 5, without the lists whose tables do not exist),
`/release` (route 17), `/protected-areas/at?lat=&lon=` (route 14), the daily maps (`/maps/{variable}/{day}`,
route 3; `/maps/{variable}/{day}/{rev}/{z}/{x}/{y}.png`, route 18; `/maps/{variable}/{day}/value?lat=&lon=`,
route 19; `/maps/{variable}?from=&to=`, route 20) and the prototype's `/oisst/{day}`. The server
refuses to open a database that is behind the newest migration, so run `db upgrade` after pulling.

In the public posture (`PODCAST_SERVE_APP_ONLY=1`) the platform answers every route here with 503 unless
`PODCAST_CORPUS_SERVED_FROM_ROWS=1` is set.

Route 14 tests the point in the extension's own code (`geometry.py`), with no spatial database extension. A
point on an outline counts as inside, and an outline that crosses the 180° meridian must be stored cut in two
there. No job loads areas yet.

`tests/synthetic.py insert|area|remove` writes one synthetic event or one invented area and removes both; they
are test data and no part of the site.
