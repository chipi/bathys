#!/usr/bin/env bash
# The whole of Bathys on this machine, one step per call. Run by `make serve`, `make serve-stop` and
# `make refresh`, which name the steps in order. Local use only: no TLS and no limit per address.
set -euo pipefail
cd "$(dirname "$0")/.."

read -r -a docker_cmd <<<"${DOCKER:-docker}"
# Docker Desktop reaches the host's loopback; on Linux the server must listen where the container can reach it.
server_host=${STACK_SERVER_HOST:-127.0.0.1}
address=http://127.0.0.1:8480
api_port=18770
web_name=bathys-serve-web
work=$PWD/.build/serve
pid_file=$work/server.pid
corpus=$PWD/ocean/.data/corpus
python=ocean/.venv/bin/python
# The Globe's base map: tiles already on this machine, served read-only and never built or fetched
# here. Every step settles the path, since the compose file reads it.
tiles=${BATHYS_TILES:-$PWD/prototypes/01-explorer/data/tiles}
[[ $tiles == /* ]] || tiles=$PWD/$tiles
if [ -f "$tiles/manifest.json" ]; then
  export BATHYS_TILES=$tiles
else
  export BATHYS_TILES=$work/tiles
fi

export PODCAST_DATABASE_URL=postgresql://bathys:local-only@127.0.0.1:55433/bathys_dev
export PODCAST_DB_PLANE=player OCEAN_DATA_DIR=$PWD/ocean/.data APP_DATA_DIR=$PWD/ocean/.data/app
unset PODCAST_DATABASE_PIPELINE_RW_URL PODCAST_SERVE_APP_ONLY PODCAST_CORPUS_SERVED_FROM_ROWS

# What the server and the commands say about themselves (ocean/README.md, "What it reports"); a
# value the caller set stays. The commands' service name is exported, the server takes its own.
export PODCAST_ENV=${PODCAST_ENV:-dev}
export PODCAST_RELEASE=${PODCAST_RELEASE:-sha-$(git rev-parse --short=7 HEAD 2>/dev/null || echo unknown)}
attributes=deployment.environment=$PODCAST_ENV,service.namespace=bathys,service.version=$PODCAST_RELEASE
export OTEL_RESOURCE_ATTRIBUTES=${OTEL_RESOURCE_ATTRIBUTES:-$attributes}
server_service=${OTEL_SERVICE_NAME:-bathys-api}
export OTEL_SERVICE_NAME=${OTEL_SERVICE_NAME:-bathys-pipeline}
export PODCAST_METRICS_ENABLED=${PODCAST_METRICS_ENABLED:-1}
export PODCAST_OBS_PORT=${PODCAST_OBS_PORT:-$api_port}
export PODCAST_RUN_TRIGGER=${PODCAST_RUN_TRIGGER:-manual}

mkdir -p "$work/site" "$work/tiles" "$APP_DATA_DIR" "$corpus"

say() { echo "serve: $*"; }
fail() {
  echo "serve: $*" >&2
  exit 1
}

# Runs a command with its output in a log, which is shown whole when the command fails.
logged() {
  local log=$work/$1.log
  shift
  "$@" >"$log" 2>&1 || {
    cat "$log" >&2
    fail "failed; the output above is in $log"
  }
}

ocean() { "$python" -m podcast_scraper.cli "$@"; }

# A step that is no command of the extension still reports as a run.
observed() {
  local name=$1
  shift
  "$python" -m bathys_ocean.report step "$name" -- "$@"
}

# The recorded process, only while it is still the server this script started: a process id is reused.
server_pid() {
  [ -f "$pid_file" ] || return 1
  local pid
  pid=$(cat "$pid_file")
  case "$(ps -o command= -p "$pid" 2>/dev/null)" in
    *"podcast_scraper.cli serve --output-dir $corpus "*) echo "$pid" ;;
    *) return 1 ;;
  esac
}

listening() { curl -s -o /dev/null --max-time 2 "http://127.0.0.1:$1/"; }

web_running() { [ -n "$("${docker_cmd[@]}" ps -q --filter "name=^${web_name}$")" ]; }

# What a step computed again. heatwave-detect says so itself, in the JSON line it ends with; the
# other steps always work the same way.
mode_of() {
  case $1 in
    days-load) echo "from stored state: only the days missing or not yet final are fetched" ;;
    series-build) echo "from stored state: only the days whose day file changed, and their months" ;;
    interactive-build) echo "from what the products and the comparison record hold" ;;
    marine-heatwaves) echo "from stored state: the shares of a year whose files changed, and the shown day" ;;
    ocean-temperature) echo "from stored state: only the days whose daily file changed are read" ;;
    comparison-record) echo "built once; nothing to do while the files from 1982 are unchanged" ;;
    el-nino) echo "from stored state: only the frames of weeks whose file changed are drawn again" ;;
    seas) echo "from what ocean-temperature holds" ;;
    places-today) echo "from stored state: only the days the detection changed are counted again" ;;
    ocean-floats) echo "full: the newest index is counted through" ;;
    argo-index) echo "full: the whole index is downloaded and replaces the floats held" ;;
    sea-ice) echo "the tables and two maps fetched; a day's usual counted once and kept" ;;
    reef-heat) echo "only the days, months and years not yet read at our reefs are fetched" ;;
    sea-slices) echo "fetched and built once for an edition; nothing to do while its bundle stands" ;;
    sea-this-month) echo "the newest month fetched; the usual of 2004 to 2018 counted once and kept" ;;
    sea-under) echo "new months of the mapped floats fetched; their usual counted once and kept" ;;
    slow-records) echo "the three records fetched; a bundle only where one changed" ;;
    *)
      "$python" -c '
import json, sys
lines = [line for line in open(sys.argv[1]) if line.startswith("{")]
found = json.loads(lines[-1])
full = found["mode"] == "full"
what = "full" if full else "from stored state"
print("{}: {} day(s) computed; {}".format(what, found["computed_days"], found["why"]))
' "$work/job.log"
      ;;
  esac
}

job() {
  local name=$1 started=$SECONDS
  shift
  say "$name"
  PODCAST_DATABASE_PIPELINE_RW_URL=$PODCAST_DATABASE_URL ocean "$name" "$@" | tee "$work/job.log" ||
    fail "$name failed; nothing after it was run"
  say "$name took $((SECONDS - started)) s, $(mode_of "$name")"
}

case "${1:-}" in
  ports)
    if ! server_pid >/dev/null && listening "$api_port"; then
      fail "something that make serve did not start answers on port $api_port; stop it first"
    fi
    if ! web_running && listening "${address##*:}"; then
      fail "something that make serve did not start answers on $address; stop it first"
    fi
    say "ports $api_port and ${address##*:} are free or already ours"
    # The working copies as they stand: nothing is pulled.
    say "building $(node web/scripts/release-guard.mjs --pair)"
    ;;
  database)
    # Never recreated and never removed: its volume holds the load.
    logged database "${docker_cmd[@]}" compose -f ocean/compose.yml up -d --wait --no-recreate
    say "database up and healthy (bathys-dev-postgres, port 55433)"
    # A database migrated by another platform than PLATFORM_REF's makes a dump no release restores.
    "$python" scripts/platform_pin.py database || fail "the database is ahead of the pinned platform"
    ;;
  tables)
    logged upgrade ocean db upgrade --plane player
    # The folder the build reads (scripts/roots.py).
    content=$(python3 scripts/roots.py content)
    logged import ocean curated-import --content "$content"
    say "tables at the newest migration; content imported $(grep '^{' "$work/import.log" | tail -n 1)"
    ;;
  snapshot)
    started=$SECONDS
    # Kept outside the web tree: a file there fails the format check and a test that expects none.
    logged snapshot ocean datasets-export --out "$work/datasets.json"
    say "dataset snapshot written for the Sources page ($((SECONDS - started)) s, full)"
    ;;
  pictures)
    started=$SECONDS
    logged pictures observed pictures env -u NODE_OPTIONS node web/scripts/pictures.mjs
    # The script's own last line: the run events around it start with their time.
    say "$(grep -vE '^[0-9]{4}-[0-9]{2}-[0-9]{2} ' "$work/pictures.log" | tail -n 1)"
    say "pictures took $((SECONDS - started)) s"
    ;;
  site)
    release=${RELEASE:-}
    # `make refresh` rebuilds the kind of site that `make serve` last built.
    if [ "${2:-}" = again ] && [ -z "$release" ] && [ -f "$work/release" ]; then
      release=$(cat "$work/release")
    fi
    started=$SECONDS
    if [ "$release" = 1 ]; then
      kind="release build"
      logged build observed site env BATHYS_DATASETS="$work/datasets.json" make release-build
    else
      kind="development build"
      logged build observed site env -u NODE_OPTIONS BATHYS_RELEASE= BATHYS_DATASETS="$work/datasets.json" npm --prefix web run build
    fi
    echo "$release" >"$work/release"
    # Copied into a directory that stays: a build replaces web/build, which would leave the
    # container looking at a directory that is gone.
    rsync -a --delete web/build/ "$work/site/"
    say "site built ($kind, $((SECONDS - started)) s, full)"
    if [ "${2:-}" = again ] && [ -s "$work/figures-refused" ]; then
      fail "not built in this refresh: $(tr '\n' ' ' <"$work/figures-refused")(see the interactive step)"
    fi
    ;;
  tiles)
    if [ "$BATHYS_TILES" = "$work/tiles" ]; then
      say "base map: none, the globe draws a plain sphere (no manifest.json in $tiles)"
    else
      levels=("$BATHYS_TILES"/img/*/)
      say "base map: ${#levels[@]} levels from $BATHYS_TILES"
    fi
    ;;
  start)
    # Without a part both servers are started; `api` or `web` starts that one alone.
    if [ "${2:-}" != web ]; then
      if pid=$(server_pid); then
        say "API server already running (process $pid); it keeps the code and settings it started with"
      else
        if listening "$api_port"; then fail "something else answers on port $api_port"; fi
        # Under the tracing launcher only when traces have somewhere to go; it ends as the same command.
        launch=("$python" -m podcast_scraper.cli)
        if "$python" -m bathys_ocean.report tracing; then launch=("$python" -m bathys_ocean.report launch); fi
        OTEL_SERVICE_NAME=$server_service PODCAST_SERVE_APP_ONLY=1 PODCAST_CORPUS_SERVED_FROM_ROWS=1 \
          nohup "${launch[@]}" serve --output-dir "$corpus" --host "$server_host" --port "$api_port" --no-static \
          >"$work/server.log" 2>&1 </dev/null &
        pid=$!
        echo "$pid" >"$pid_file"
        for _ in $(seq 90); do
          if listening "$api_port"; then break; fi
          kill -0 "$pid" 2>/dev/null || break
          sleep 1
        done
        if ! listening "$api_port"; then
          cat "$work/server.log" >&2
          fail "the API server did not start"
        fi
        say "API server started (process $pid, port $api_port, log $work/server.log)"
      fi
    fi
    if [ "${2:-}" != api ]; then
      logged web "${docker_cmd[@]}" compose -f stack/serve.compose.yml up -d --wait
      say "web server up ($web_name)"
    fi
    ;;
  status)
    api=stopped web=stopped
    if server_pid >/dev/null; then api=running; fi
    ids=$("${docker_cmd[@]}" ps -q --filter "name=^${web_name}$") || fail "the Docker engine does not answer"
    [ -z "$ids" ] || web=running
    say "status api=$api web=$web"
    ;;
  check)
    code=
    for _ in $(seq 30); do
      code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$address/" || true)
      [ "$code" = 200 ] && break
      sleep 1
    done
    [ "$code" = 200 ] || fail "the site does not answer at $address/ (status $code)"
    today=$(curl -sf --max-time 20 "$address/api/app/ocean/today") ||
      fail "$address/api/app/ocean/today does not answer"
    found=$(printf '%s' "$today" | "$python" -c '
import json, sys
held = [f for f in json.load(sys.stdin)["figures"] if f["value"] is not None]
if not held:
    sys.exit(1)
f = held[0]
print("{key} {value} {unit} on {as_of}, state {state}".format(**f))
') || fail "today holds no value: load the data first (ocean/README.md, Jobs); the servers stay up"
    say "site answers; today: $found"
    "$python" -m bathys_ocean.report lines --health "http://127.0.0.1:$api_port/api/health/ready" ||
      say "the report on what is sent failed (above); the servers are up"
    echo
    echo "Bathys is at $address/"
    if [ "${BATHYS_SERVE_BIND:-0.0.0.0}" != 127.0.0.1 ]; then
      lan=$(ipconfig getifaddr en0 2>/dev/null || hostname -I 2>/dev/null | cut -d' ' -f1 || true)
      [ -z "$lan" ] || echo "From a phone on the same network: http://$lan:${address##*:}/"
    fi
    echo "This loaded no data. To refresh it, once a day: make refresh"
    echo "(days-load, series-build, comparison-record, interactive-build, heatwave-detect, the Pulse bundle, sea-ice, reef-heat, sea-slices, sea-this-month, sea-under, slow-records, argo-index, then the site). To stop: make serve-stop"
    ;;
  days)
    if pgrep -f scripts/baseline_fetch.py >/dev/null; then
      fail "the baseline fetch is running; days-load must not run beside it"
    fi
    # Without dates: the days that are missing since the newest held, and the preliminary ones,
    # which wait for their final file.
    job days-load
    ;;
  series) job series-build ;;
  interactive)
    # The bundles of the figures, with what each figure's words claim proved against them.
    content=$(python3 scripts/roots.py content)
    rm -f "$work/figures-refused"
    # The comparison record, then the products the figures and the Pulse page read, which hold what
    # they take from it. The record is built once, over minutes; after that the command finds it
    # current. One that is not built leaves its readers' last bundles standing.
    for product in comparison-record ocean-temperature el-nino seas; do
      (job "$product") || echo "$product" >>"$work/figures-refused"
    done
    for id in el-nino-peru sea-surface-years; do
      claims="$content/interactive/$id.json"
      with=()
      if [ -f "$claims" ]; then with=(--claims "$claims"); fi
      # A figure that is not built keeps its last bundle. It does not stop the heatwaves and the
      # Pulse page: the refresh goes on, and fails at its end.
      (
        fail() {
          echo "serve: $id was not built; its last bundle stays" >&2
          exit 1
        }
        job interactive-build --id "$id" ${with[@]+"${with[@]}"}
      ) || echo "$id" >>"$work/figures-refused"
    done
    ;;
  heatwaves)
    # An extension that cannot be imported is a failure, not a missing command.
    has=$("$python" -c 'from bathys_ocean import EXTENSION
print("heatwave-detect" in EXTENSION.cli_commands)') || fail "the extension cannot be imported"
    if [ "$has" = True ]; then
      for baseline in 1982-2011 1991-2020; do job heatwave-detect --baseline "$baseline"; done
      # The product of the detected day, which the Pulse page reads.
      job marine-heatwaves
      job places-today
    else
      say "heatwave-detect SKIPPED: not a command of this checkout; heatwave events are not updated"
    fi
    ;;
  # After the detection: the bundle is written only where it agrees with the day it published.
  pulse) job interactive-build --id pulse ;;
  sea-ice) job sea-ice ;;
  reefs) job reef-heat ;;
  sea-slices) job sea-slices ;;
  sea-this-month) job sea-this-month ;;
  sea-under) job sea-under ;;
  slow-records) job slow-records ;;
  argo)
    job argo-index
    job ocean-floats
    ;;
  stop)
    if pid=$(server_pid); then
      kill "$pid"
      for _ in $(seq 30); do
        kill -0 "$pid" 2>/dev/null || break
        sleep 1
      done
      if kill -0 "$pid" 2>/dev/null; then fail "the API server (process $pid) did not stop"; fi
      say "API server stopped (process $pid)"
    else
      say "no API server of make serve is running"
    fi
    rm -f "$pid_file"
    if [ -n "$("${docker_cmd[@]}" ps -aq --filter "name=^${web_name}$")" ]; then
      logged web "${docker_cmd[@]}" compose -f stack/serve.compose.yml down
      say "web server removed ($web_name)"
    else
      say "no web server of make serve is there"
    fi
    say "the database is left running"
    ;;
  *)
    fail "usage: serve_local.sh ports|database|tables|snapshot|pictures|site [again]|tiles|start [api|web]|status|check|days|series|heatwaves|pulse|sea-ice|reefs|sea-slices|sea-this-month|sea-under|slow-records|argo|stop"
    ;;
esac
