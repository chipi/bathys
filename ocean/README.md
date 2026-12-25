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
.venv/bin/python -m pytest tests -q                                   # offline tests, real Postgres
.venv/bin/python -m podcast_scraper.cli curated-import --content ../content             # keys to rows
.venv/bin/python -m podcast_scraper.cli curated-import --content ../content --verify    # compare only
.venv/bin/python -m podcast_scraper.cli serve --output-dir .data/corpus --port 18770 --no-static

docker compose -f compose.yml down                    # your own containers only
```

`curated-import` reconciles in full: a row with no file is deleted. With `--verify` it changes nothing and
exits 1, naming each difference. The tests create a database of their own on the same server and drop it.

The database password in `compose.yml` is for the local container only and protects nothing.
No provider data is committed: downloads go to `.data/`, which is ignored.

## Routes

All are `GET` under `/api/app/ocean` (TA §contracts/route-table): `/places/{place_id}/timeline` (route 8),
`/release` (route 17) and the prototype's `/oisst/{day}`. The server refuses to open a database that is behind
the newest migration, so run `db upgrade` after pulling.

`tests/synthetic.py insert|remove` writes and removes one synthetic event, which is test data and no part of
the site.
