# ocean: the Bathys extension of the platform

The package `bathys_ocean` registers itself with the platform through the entry point
`podcast_scraper.extensions` and brings its own tables, routes and jobs. It starts from prototype 02 and
grows with the spike (RFC-017) into Part 2 of the build.

The platform commit it is developed against is the one line in `PLATFORM_REF` at the repository root.

## Run it locally

Needs Docker, `uv` and a checkout of the platform at the pinned commit (`PLATFORM` below is its path).

Once `.venv` is made (the `uv` lines below), `make serve` at the repository root does the rest and
serves the site too; `make serve-stop` stops it and `make refresh` runs the daily load (the root `README.md`,
"Run it on your machine"). The commands below are the same steps by hand.

```bash
cd ocean
rm -rf "$PLATFORM/build"   # a stale build/ is packed in with the install, files from another commit with it
uv venv --python 3.12 .venv
uv pip install --python .venv/bin/python "$PLATFORM[sentry,otel]" \
  "fastapi>=0.141.1,<0.142.0" "uvicorn[standard]>=0.49.0,<1.0.0" \
  "prometheus-fastapi-instrumentator>=8.0.1,<9.0.0" "apscheduler>=3.11.2,<4.0.0" \
  "httpx>=0.28.1,<1.0.0" python-multipart pytest
uv pip install --python .venv/bin/python -r requirements-lint.txt
uv pip install --python .venv/bin/python -e .

docker compose -f compose.yml up -d --wait            # project bathys-dev, port 55433; data in the named volume pgdata

export PODCAST_DATABASE_URL=postgresql://bathys:local-only@127.0.0.1:55433/bathys_dev
export PODCAST_DB_PLANE=player OCEAN_DATA_DIR=$PWD/.data APP_DATA_DIR=$PWD/.data/app
mkdir -p .data/app .data/corpus
CONTENT=$(python3 ../scripts/roots.py content)     # the content repository's clone, else the sample

.venv/bin/python -m podcast_scraper.cli db upgrade --plane player     # platform and ocean tables
.venv/bin/python -m podcast_scraper.cli curated-import --content "$CONTENT"             # keys to rows
.venv/bin/python -m podcast_scraper.cli curated-import --content "$CONTENT" --verify    # compare only
.venv/bin/python -m podcast_scraper.cli serve --output-dir .data/corpus --port 18770 --no-static

docker compose -f compose.yml down                    # your own containers only
```

`curated-import` reconciles in full: a row with no file is deleted. With `--verify` it changes nothing and
exits 1, naming each difference.

## Check it

From the repository root, with `ocean/.venv` made as above:

```bash
make format         # rewrite ocean/ and scripts/ with black and isort
make format-check   # fail if they would change anything
make lint           # flake8
make ocean-check    # format-check, lint, then the tests
```

`ocean-check` starts a Postgres of its own (`compose.test.yml`, project `bathys-test`, port 55434), runs the tests on it,
removes it, and never touches the development database. Each module of tests creates an empty database, upgrades
it to the last migration and drops it; one test compares the result with the tables the code declares.
`make test-db-up` and `make test-db-down` start and remove that server alone. `PYTEST_ARGS` passes options to
pytest, and `DOCKER` names another docker command.

black, isort and flake8 (`requirements-lint.txt`) are configured in `pyproject.toml` and `.flake8` at the
repository root, at 100 columns. No Python type checker runs.

The database password in `compose.yml` is for the local container only and protects nothing.
No provider data is committed: downloads go to `.data/`, which is ignored.

## What it reports

The server and the data commands report through the platform, as its other products do. Nothing leaves the
machine until a setting names a destination. `make serve` ends with one line per signal, saying whether it is
reporting and, if not, why; it names settings and never prints a value.

| Signal | Sent when | Without that |
|---|---|---|
| Log lines | never from here | `.build/serve/server.log`, and each command's own output |
| Run events | `PODCAST_LOGS_PUSH_URL` | printed with the command's log lines |
| Errors | `PODCAST_SENTRY_DSN_API` (server), `PODCAST_SENTRY_DSN_PIPELINE` (commands) | the log |
| Traces | `OTEL_TRACES_EXPORTER=otlp` and `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` | none |
| Metrics | `PODCAST_METRICS_PUSH_URL` | the server's own `/metrics`, which the edge does not forward |
| Health | always | `/api/health/ready` on the server's port |

The values come from the operator's private settings file, `ocean/.env.obs.dev`, which git ignores;
`ocean/.env.obs.dev.example` names the settings with empty values. The platform loads that file by itself, and
`PODCAST_DEV_OBS_ENV=0` skips it, as the tests do.

`make serve` and `make refresh` set the rest, and a value of your own wins: `PODCAST_ENV=dev`, the service name
`OTEL_SERVICE_NAME` (`bathys-api` for the server, `bathys-pipeline` for commands), `OTEL_RESOURCE_ATTRIBUTES`
(environment, the namespace `bathys`, the version), `PODCAST_RELEASE` (`sha-` and the checkout's commit),
`PODCAST_METRICS_ENABLED=1`, `PODCAST_OBS_PORT` and `PODCAST_RUN_TRIGGER=manual`. A running server keeps what it
started with.

Every command of the extension emits `pipeline_run.started`, `pipeline_run.completed` (status, duration and, on
failure, the error class) and `run_timing`, under the platform pipeline's event names. A job adds one
`pipeline_stage` for each period it works on, and a period that fails after its retries goes to the error
tracker too. The commands of one `make refresh` carry the same `refresh_id`. The picture and site steps of the
script report as runs named `pictures` and `site`.

## Jobs

**Never start `days-load` while the baseline fetch (`scripts/baseline_fetch.py`) is running.** `feed.temperature` runs
`days-load`, so stop the worker for the length of a fetch.

Each source is a feed: one data job of the platform's jobs worker, which runs this extension's own commands in their
order (ADR-033). Two more jobs follow them: `ocean.items` has the platform's ingest store the records the feeds wrote,
and `ocean.report` checks that no feed is late and no source quiet. The schedule
is `bathys_ocean/feeds.yaml`; its times are UTC unless the deployment says otherwise. One worker runs it for each
database, started from the repository root:

```bash
podcast_scraper jobs run --schedule ocean/bathys_ocean/feeds.yaml --corpus-root DIR
```

| Setting | For |
|---|---|
| `PODCAST_DATABASE_URL` | The extension's tables |
| `PODCAST_DATABASE_PIPELINE_RW_URL` | The platform's run records |
| `PODCAST_DB_PLANE=player` | The plane the server reads |
| `OCEAN_DATA_DIR` | The raw files and bundles; without it a feed fails and fetches nothing |
| `BATHYS_CONTENT_DIR` | The content: its places, reefs and the claims of the figures |
| `PODCAST_RUN_TRIGGER=nightly` | Without it the worker's runs report `manual` |

| Job | UTC | What it runs |
|---|---|---|
| `feed.ocean-heat` | 1 February, May, August and November 09:15 | `slow-records --only`, `records-write` |
| `feed.sea-level`, `feed.acidity` | Mondays 09:00, 09:30 | `slow-records --only`, `records-write` |
| `feed.atlas` | Mondays 10:00 | `sea-slices`; nothing to fetch while the edition held stands |
| `feed.deep-sea` | Mondays 10:30 | `sea-this-month`, `sea-under`, `records-write` |
| `feed.floats` | Mondays and Thursdays 12:00 | `argo-index`, `ocean-floats` |
| `feed.temperature` | Mondays 13:00 | `days-load`, `series-build`, `ocean-temperature`, `el-nino`, `seas`, `heatwave-detect` for both baselines, `marine-heatwaves`, `places-today`, `raw-prune`, `detection-prune`, then the figures, `pulse` and `records-write` |
| `feed.sea-ice` | Mondays 16:00 | `sea-ice`, `records-write` |
| `feed.reef-heat` | Mondays 16:30 | `reef-heat`, `records-write` |
| `ocean.items` | daily 18:00 | `items-store`, the platform's ingest of the records |
| `ocean.report` | daily 20:00 | the lines of `sources-report`; it sends a `feed_status` event for each, and fails and names a feed that is late or quiet. No reader page says that data is late: the alert is the observability stack's |

A step that fails ends its feed, and the failed row names it; the figures and records at the end of the temperature
feed, and the records of the two poles, run each on their own. A step whose lock another process holds fails the feed,
which is tried again. A provider's answer that holds more than three periods fewer than before replaces nothing and
fails its feed; one of the same length that has come on seven days is the provider's own and is taken. A feed has 3 attempts 1800 s apart, `ocean.items` 3 attempts 600 s apart. `ocean.items` runs `items-store
--corpus-root DIR` in a process of its own, which needs no audio tool and sets the platform's strict writing itself.
The data job `argo.index` is still declared and is not in the schedule.

`sources-report` prints a line for each feed and for `items`: the last good run, the status of the last run, the newest
number held and the newest record of each source, with how many of its records state figures the provider has since
corrected. It marks a line `LATE` when a daily job has not succeeded for two days, a weekly one for eight, or never,
and `QUIET` when the newest number is older than its provider's pace allows (`SOURCES` in
`bathys_ocean/sources_report.py`). With either it exits 1. It needs the two database URLs and the plane.

A **record** is a sentence that code computes for a source's new period from the numbers held; no model writes it.
The first run on a source writes its newest period only, and a record is written once. It carries the first and last day
of its period, and `published_at` is the day Bathys wrote it. An El Niño is told after five weeks past the mark and its
end after five weeks under it; a told heatwave is followed by how it ended: ended, joined another, or not severe and
over a million km² by the final measurements. A reef's warm season that runs over the new year is told of both years.
The platform stores a record as an item of `ocean_measurement` or `ocean_event`, in audience `review`: no reader sees
it, and no page reads it.

To add a source:

1. An entry in `bathys_ocean/records.yaml`: its content type, its dataset, the form of its figure, its series, its
   title, sentences and credit.
2. A form in `bathys_ocean/record_forms.py`, where none there finds the figure.
3. A feed in `FEEDS` (`bathys_ocean/feeds.py`), or `records-write --source` as a step of one that fetches its numbers.
4. For a new feed, an entry in `feeds.yaml`, before `items`.

`runs.py` locks, records and retries: a command run by a feed and by hand takes the same lock and leaves the same rows.

The commands still run by hand. A brand-new server needs once what no feed does: `db upgrade`, `curated-import`,
`dataset-show` for each dataset, `scripts/baseline_fetch.py` with `heatwave-climatology`, and `comparison-record`
("The first filling"). A server that runs version 1.1 needs only `db upgrade`, for the migration, and the worker.

With the environment of "Run it locally":

```bash
export PODCAST_DATABASE_PIPELINE_RW_URL=$PODCAST_DATABASE_URL    # the platform's run record is written here

.venv/bin/python -m podcast_scraper.cli curated-import --content "$CONTENT"            # 1 content to rows
.venv/bin/python -m podcast_scraper.cli days-load --from 2026-07-02 --to 2026-07-31    # 2 rows and day files
.venv/bin/python -m podcast_scraper.cli dataset-show --dataset noaa-oisst-v2.1-avhrr --show yes \
  --basis "BA-03 §1.3"                                                                 # 3 once
.venv/bin/python -m podcast_scraper.cli series-build                                   # 4 the global band
.venv/bin/python -m podcast_scraper.cli heatwave-climatology                           # needs 1982-2020 on disk
.venv/bin/python -m podcast_scraper.cli heatwave-detect --baseline 1982-2011           # each day, after days-load
.venv/bin/python -m podcast_scraper.cli heatwave-detect --baseline 1991-2020           # and the other baseline
.venv/bin/python -m podcast_scraper.cli datasets-export --out datasets.json            # before a site build
```

The daily routine by hand, which `make refresh` runs, is `days-load`, `series-build`, `comparison-record`, `ocean-temperature`,
`el-nino`, `seas`, `interactive-build` for each figure, `heatwave-detect` for both baselines,
`marine-heatwaves`, `places-today`, `interactive-build --id pulse`, `sea-ice`, `reef-heat`, `sea-slices`,
`sea-this-month`, `sea-under`, `slow-records`, `argo-index` and `ocean-floats`. `heatwave-detect` needs the
thresholds that `heatwave-climatology` builds once. The figures and `pulse` need the record that `comparison-record`
builds once from the files from 1982, and the products built after it hold what they take from it; `make refresh`
runs it first, and it finds itself done on every later day. Without it they are refused, and the refusal names the
command. A figure's bundle that is not built, a refused claim among the
reasons, stays as it was: the steps after it run, and `make refresh` fails at its end.

### Raw files

`raw-prune`, the temperature feed's last step, moves to the cold archive the month folders of `raw/oisst/` whose last
day is more than 120 days before the newest day held: a weekly run reads from its stored state 60 days back, and the
rest is read again only by a full run. A month leaves the server only when the archive holds each of its files at the
same size and with the same sha256, at `oisst/YYYYMM/<file>`; the archive is the platform's, as the podcasts' audio uses it, over rclone. It
keeps 1997 and 1998, the years the El Niño figure and the comparison record draw, and both manifests, whose lines a
run checks its days against. It moves nothing until the published run of both baselines was made by the code that
runs now (`resume.code_key`), and nothing without an archive; until then it says why, and the feed goes on. A month
the archive does not hold at its size and with its bytes stays, and the step fails naming it. `--dry-run` says what would go.

| Setting | What it is |
|---|---|
| `BATHYS_RAW_ARCHIVE_REMOTE` | The rclone remote of the archive; unset, nothing leaves |
| `BATHYS_RAW_ARCHIVE_PATH` | The folder in it; empty, the remote's root |
| `RCLONE_CONFIG` | The rclone config that defines the remote, mounted by the deployment |

A release that changes one of the eight files of `resume.code_key` makes the next run a full one, from 2016. Before
it, `raw-restore --from 201601 --to YYYYMM` fetches back from the archive every file the two manifests list for those
months, to where it was; a later `raw-prune` moves them out again once the full run has published.

`detection-prune`, the step after it, keeps for each baseline the heatwave run `current.json` names and the newest run
before it, and removes the others under `detection/.../runs/`: only the published run is read, and a week whose output
changed adds one run for each baseline, about 0.27 GB together. A run being built is never touched. It is not one of
the files of `resume.code_key`, so a change to it forces no full run.

### The first filling

A server has its numbers after one run of each command below, in this order, with the environment of "Run it locally".
After that the worker's schedule keeps them; without a worker, `make refresh` does, or the same commands without the
once-only ones.

**A new server.**

1. `db upgrade --plane player`, then `curated-import` and `dataset-show` for the daily temperature, as above.
2. The files from 1982 to 2020: `python3 scripts/baseline_fetch.py`. Then `heatwave-climatology`. Nothing else runs
   beside the fetch.
3. `days-load`, which loads from 1 January 2020, then `series-build`.
4. `comparison-record`.
5. `ocean-temperature`, `el-nino`, `seas`.
6. `heatwave-detect --baseline 1982-2011`, then `--baseline 1991-2020`; `marine-heatwaves`; `places-today`.
7. `interactive-build --id el-nino-peru`, `--id sea-surface-years`, `--id pulse`.
8. `sea-ice`, `reef-heat`, `sea-slices`, `sea-this-month`, `sea-under`, `slow-records`, `argo-index`, `ocean-floats`.

**A server that runs 1.1.** `db upgrade --plane player`, then start the worker. The feeds fill the new tables at their
first run.

**A server that comes from 1.0.0.** It holds the files, the thresholds and the detection already.

1. `db upgrade --plane player`, then `curated-import`.
2. `days-load`, then `series-build`: its method is new (`region-mean-v2`), so this first run works every month out
   again.
3. Steps 4 to 8 above. The first `marine-heatwaves` works every year from 2020 out.

The Globe needs no step: it reads the range NOAA declares valid as it draws, and no day file is written again.

**Times, measured on one Apple-silicon Mac on 30 December 2026, under load from other work**, with files to 27 December
2026 already on disk. A server's will differ.

| Command | Time |
|---|---|
| `comparison-record`, first | about 18 minutes |
| `comparison-record`, again with nothing new | 2 seconds |
| `ocean-temperature`, first | about 2 minutes |
| `marine-heatwaves`, first | about 4 to 5 minutes |
| `el-nino`, `seas`, `places-today` | under half a minute each |
| `ocean-floats` | under a minute |
| `pulse` and both figures, with the products and the record held | under half a minute together |

Not measured here: the fetch of the files, `heatwave-climatology`, `days-load`, `series-build`, `heatwave-detect` and
the commands of step 8 other than `ocean-floats`.

| Command | Does |
|---|---|
| `days-load [--from DAY] [--to DAY]` | Loads the days that are missing, preliminary or unfinished: raw file, rows, evidence, day file. Without dates, from 2020-01-01 to yesterday |
| `series-build [--from DAY] [--to DAY]` | From the day files, the global band (60° S to 60° N) by day and month. Without dates, every day held |
| `heatwave-climatology [--baseline B] [--check]` | Builds the heatwave thresholds of the baselines from the raw files of their years; `--check` checks what is built |
| `heatwave-detect --baseline B [--full] [--check]` | Detects the heatwaves of one baseline through the newest listed day and publishes them: the daily share, the strong areas and each place's state; goes on from the stored state unless `--full` is given; `--check` checks what is published |
| `oisst-fetch --date DAY`, `day-file --day DAY` | One day's rows, and one day's map file |
| `places-today`, `ocean-floats` | How many of our places are in a heatwave, and how many Argo floats reported in 30 days, day by day from 2020 (RFC-023). After `heatwave-detect` and `argo-index` |
| `marine-heatwaves` | From 2020, the share of the ocean in a heatwave against both baselines and the shown day's map and shares (RFC-023). Run after `heatwave-detect`; it refuses a share the detection has not published. `pulse` refuses to build without it |
| `ocean-temperature` | From the raw files of 2020 on, each day's mean temperature of the band, the Mediterranean and the Coral Sea box and the anomaly of the band and of each named sea (RFC-023). Reads only the days whose files changed. The year chart, `el-nino`, `seas` and `pulse` refuse to build without it |
| `el-nino`, `seas` | El Niño watch and the named seas (RFC-023), from what `ocean-temperature` holds. The El Niño figure and `pulse` refuse to build without them |
| `comparison-record [--check]` | Builds, once, what Pulse and the year chart and El Niño figures show of 1982 to 2019, from every raw file of those years and January 2020 and the 1982-2011 thresholds (RFC-023); `--check` checks the record held and names inputs that have changed. In `make refresh`, before the products; the figures and `pulse` need it |

Each command but `curated-import`, `dataset-show` and `datasets-export` writes a row of `ocean_run` for each period it
works on and, with the pipeline URL set, one of the platform's `ingestion_runs`. `days-load`, `series-build` and
`heatwave-climatology` print one JSON line (`--check` one per baseline) and, run again with nothing new, write
nothing.

`heatwave-detect` keeps a state 60 days behind the newest day, in the published run's folder (`resume.npz`), and the
next run computes only the days after it, with the same files and rows as a run from 2016. Its JSON line says
`mode` (`incremental` or `full`), `why` and `computed_days`. It computes every day, which took about 8 minutes for one
baseline on 27 December 2026, when there is no state; when the code of a detection module, the method version, a parameter, the
thresholds or the places (after `curated-import`) changed; when an input changed less than 7 days after the state's
day, as a final file that comes very late does; when the state does not fit what is published; and with `--full` or
`--rebuild`. A full run reads and checks every raw file, another only those it computes from. `make refresh` prints
each step's time and mode.

`days-load` pauses 0.3 s after each request. It keeps and lists no download that is not the day's own file
(it opens as a daily file, is of that day, has sea and can make a day file): the day fails and the range stops
there. It asks for a day's final file from 14 days after the day, as none has come sooner. A file on disk that is not stays as it is and is fetched again beside it. Days the provider has no file
for are counted in the JSON line (`unpublished`, `first_unpublished`, `last_unpublished`); five in a row, all
over 21 days old, stop the range with exit 1, because the provider's address or service has then changed.

A preliminary file that the provider republishes with other bytes is not taken: only the final file replaces a
preliminary day. A day held without its error estimate that no file of the provider may replace keeps its rows,
is listed under `stuck` and is noted in `$OCEAN_DATA_DIR/days-stuck.jsonl`; delete its line to have it tried
again.

`heatwave-climatology` takes a day listed by the baseline fetch or by `days-load`. `series-build` redoes a
whole month when its method version, the band's limits or its count of sea cells change.

A hand run is a command that a person starts: it goes through `runs.py`, so it takes the job's lock and
leaves its run rows. A run of one period (`runs.run`) stops at the first period that writes. A run over a
range (`runs.run_range`) takes every period, holds the lock for 30 at a time and stops at the first that
fails; calling it again finishes the rest, if the job stores nothing for a period it already holds.
`days-load` and `series-build` run this way.

## Values typed by hand

Numbers that no job reads, with the line that holds each and its date. The El Niño index is new each month: it
is read then, with the science article that states it.

| Value | Where | Read at |
|---|---|---|
| NOAA's Relative Oceanic Niño Index, on the page `/data/watch/el-nino` | `NOAA_RONI` in `web/src/lib/strings/watch.ts`: the value, its three months and the day read, one line | [NOAA CPC](https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso/roni/) |

## Datasets

A dataset's row starts with `show` at `to_verify`. Two commands act on it:

```bash
.venv/bin/python -m podcast_scraper.cli dataset-show --dataset noaa-oisst-v2.1-avhrr --show yes \
  --basis "BA-03 §1.3"
.venv/bin/python -m podcast_scraper.cli datasets-export --out datasets.json
```

`dataset-show` is the only thing that changes `show`. `datasets-export` reads the database and writes the
one file named: every dataset with its `show`, and for one whose `show` is `yes` its short name, licence, credit,
basis and newest retrieval day; of any other only the provider, id and title. The same rows give the same bytes
(TA §contracts/dataset-snapshot). It exits 1 when it cannot write and 2 on bad arguments. No exported file is
committed.

### Withdrawing a dataset

`dataset-show --show no` stops the server answering with the dataset: the routes leave it out, and the day-file
route answers 404 for every revision. It does not reach copies already handed out:

- A file fetched with a revision (`/day-files/{day}?rev=`) is cached for up to a year, by browsers and by any
  cache in front of the server.
- A JSON answer, and a day file fetched without a revision, is cached for up to fifteen minutes.
- A built site holds the snapshot it was built from.

To withdraw:

1. Run `dataset-show --dataset ID --show no --basis "why"`.
2. Purge every cache in front of the server of the paths under `/api/app/ocean/`. A browser's own cache cannot
   be purged; its copy stays until it expires.
3. Run `datasets-export` again and rebuild the site.
4. If the withdrawal must be complete, remove the revision files by hand: they stay under
   `$OCEAN_DATA_DIR/maps/day/{day}/` until then. Remove each day's folder whole, `current.json` with it, and
   never while `days-load` or `day-file` runs.

## Sea ice

`sea-ice` fetches the NSIDC Sea Ice Index's tables and the two maps of its newest day into
`$OCEAN_DATA_DIR/raw/nsidc/`, and publishes the bundle of `/pulse/ice`. The first run for a day of the year also
fetches the 60 maps of that day in 1981 to 2010, about 38 MB, and keeps what it counts from them in
`$OCEAN_DATA_DIR/nsidc/usual/`. Nothing is served until `dataset-show` says the dataset may be (RFC-014, "The sea
ice terms").

```bash
.venv/bin/python -m podcast_scraper.cli sea-ice
.venv/bin/python -m podcast_scraper.cli dataset-show --dataset nsidc-g02135-v4 --show yes --basis "BA-03 §1.9"
```

The two relief pictures under its map are drawn once from NOAA ETOPO1 by `scripts/paint_polar_relief.py` and kept
with the site's pictures.

## Reef heat

`reef-heat` reads NOAA Coral Reef Watch's degree heating weeks at the content's warm-water reefs and publishes the
bundle of `/pulse/reefs`. The first run fetches about 660 MB and keeps only the values at the reefs, in
`$OCEAN_DATA_DIR/crw/values/`, and the newest day's two files in `$OCEAN_DATA_DIR/raw/crw/`. Nothing is served until
`dataset-show` says the dataset may be (RFC-014, "The reef heat terms").

```bash
.venv/bin/python -m podcast_scraper.cli reef-heat
.venv/bin/python -m podcast_scraper.cli dataset-show --dataset noaa-crw-5km-v3.1 --show yes --basis "RFC-014"
```

The relief picture under its map is drawn once from NOAA ETOPO1 by `scripts/paint_reef_relief.py` and kept with the
site's pictures.

## Slow changes

`sea-slices`, `sea-this-month` and `slow-records` publish the bundles of `/pulse/slow-changes` (RFC-023). The first
run of `sea-slices` fetches about 250 MB and takes as long as the atlas's server takes; the first run of
`sea-this-month` fetches the record of 2004 to 2018, 695 MB, and needs about 3 GB of free disk while it reduces it.
Later runs fetch only what is new. A record is served only once its dataset is cleared.

```bash
.venv/bin/python -m podcast_scraper.cli sea-slices
.venv/bin/python -m podcast_scraper.cli sea-this-month
.venv/bin/python -m podcast_scraper.cli slow-records            # or --only sea-heat, sea-level, sea-acidity
.venv/bin/python -m podcast_scraper.cli dataset-show --dataset noaa-woa23 --show yes --basis "why"
```

The datasets are `noaa-woa23`, `scripps-rg-argo`, `noaa-ncei-ocean-heat`, `cu-gmsl` and `hot-surface-co2`.

## Under the surface

`sea-under` fetches the monthly maps of the Argo floats that it does not hold into `$OCEAN_DATA_DIR/raw/argo-rg/`
and publishes the cut along the Equator drawn on `/pulse`. The first run of any view of these maps also fetches the
record of 2004 to 2018, about 695 MB, keeps what it counts from it in `$OCEAN_DATA_DIR/argo-rg/` and removes it.
Nothing is served until the dataset is cleared (RFC-014, "The terms of the slow changes").

```bash
.venv/bin/python -m podcast_scraper.cli sea-under
.venv/bin/python -m podcast_scraper.cli dataset-show --dataset scripps-rg-argo --show yes --basis "why"
```

## Argo floats

`argo-index` stores the latest position of each Argo float from the global profile index, one file of about 60 MB
compressed (300 MB unpacked). It downloads it to `$OCEAN_DATA_DIR/raw/argo/` once in 28 days. In between it downloads
the centre's list of the lines changed in the last seven days, under 1 MB, and reads it over the index; where that list
does not reach back to what is held, it downloads the whole index again. `--file` reads a copy downloaded by
hand, plain or `.gz`, and keeps it there too, with the file's modification time as its retrieval time. Each kept
index stays, so remove old ones by hand if the space is needed.

```bash
.venv/bin/python -m podcast_scraper.cli argo-index
.venv/bin/python -m podcast_scraper.cli argo-index --file /path/to/ar_index_global_prof.txt.gz
.venv/bin/python -m podcast_scraper.cli dataset-show --dataset argo-gdac-profile-index --show yes --basis "why"
```

A float is held when its newest profile is within the 30 days that end at the newest profile in the index; a load
replaces all of them. It prints one JSON line and exits 0 when done, 1 on a failure or a held lock and 2 on bad
arguments. The stored credit is RFC-014's words for the terms and not the acknowledgement itself: settle it before
clearing the dataset.

## Day files

A day's map is one file of values, coloured in the browser; no pictures are drawn. `day-file` writes one stored
day from its raw file as `$OCEAN_DATA_DIR/maps/day/{day}/{rev}.bin.gz` (the format is at the top of
`bathys_ocean/dayfile.py`), and `days-load` does the same for a range, as a step of `feed.temperature` or by
hand. The revision is a hash of the file's
own bytes; older revisions stay on disk and stay served.

```bash
.venv/bin/python -m podcast_scraper.cli day-file --day 2026-07-31
.venv/bin/python -m podcast_scraper.cli dataset-show --dataset noaa-oisst-v2.1-avhrr --show yes \
  --basis "BA-03 §1.3"
```

The command adds the dataset's row with `show` at `to_verify`, and the route answers 404 until `dataset-show`
clears it. `GET /api/app/ocean/day-files/{day}` answers the newest file and, with `?rev=`, a given one for good.

A page asks `/days/{day}` for the revision and the evidence of its values, then the file with that `rev`. Both
come from the day's `current.json`, so they agree while the day is being written again. A day whose `current.json`
is missing or malformed, or whose dataset is not cleared, is not held. A `current.json` that is there and cannot
be read is the server's fault: both routes answer 503, not to be cached.

The public server only reads `maps/`; a deployment mounts it read-only there.

## Routes

All are `GET` under `/api/app/ocean` (TA §contracts/route-table): `/today` (route 1, the global band's
temperature and anomaly, the heatwave share, the two coastal figures and the count of Argo floats of the last 30
days), `/series/{sst_global|sst_anomaly_global|heatwave_area_share}?from=&to=&baseline=` (route 2; `baseline` is the
share's), `/events?status=&baseline=` (route 4, the strong heatwave areas), `/places/{place_id}/today` (route 7),
`/places/{place_id}/timeline` (route 8),
`/events/{event_id}` (route 5, without the lists whose tables do not exist),
`/release` (route 17), `/protected-areas/at?lat=&lon=` (route 14), the datasets and their freshness (`/datasets`,
route 21), the day file (`/day-files/{day}?rev=`), the days held (`/days?from=&to=`, route 26), one day's revision
and evidence (`/days/{day}`, route 27) and the Argo floats in a box
(`/layers/floats?bbox=west,south,east,north`, route 10), and the data products' answers (`/watch`, `/watch/{id}` and
`/watch/{id}/map?rev=`, routes 31 to 33; RFC-023).
A value's `state` is `late` when its day is more than 11 days old, or when the job that writes what is served has not
succeeded for more than 8 days (RFC-001 §6): `series-build` (`oisst.aggregate`) for `/today` and `/series`;
`days-load` (`oisst.daily`) or `day-file` (`dayfile.write`) for `/days`; `argo-index` (`argo.index`) for
`/layers/floats` and the count of floats. On `/datasets`, OISST asks the fetch (`oisst.daily`) and the Argo index asks `argo-index`
(`argo.index`); any other dataset there has the `state` `current` while it is held. `/datasets` also gives each dataset's newest
day, its `status` (whose delay it is) and how often we ask (TA §contracts/dataset-status). `series-build` with nothing to build writes no
run row, so it does not count as a success.

The server refuses to open a database that is behind the newest migration, so run `db upgrade` after pulling.

In the public posture (`PODCAST_SERVE_APP_ONLY=1`) the platform answers every route here with 503 unless
`PODCAST_CORPUS_SERVED_FROM_ROWS=1` is set.

Route 14 tests the point in the extension's own code (`geometry.py`), with no spatial database extension. A
point on an outline counts as inside, and an outline that crosses the 180° meridian must be stored cut in two
there. No job loads areas yet.

`tests/synthetic.py insert|area|remove` writes one synthetic event or one invented area and removes both; they
are test data and no part of the site.
