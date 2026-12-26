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

export PODCAST_DATABASE_URL=postgresql://bathys:local-only@127.0.0.1:55433/bathys_dev
export PODCAST_DB_PLANE=player OCEAN_DATA_DIR=$PWD/ocean/.data APP_DATA_DIR=$PWD/ocean/.data/app
unset PODCAST_DATABASE_PIPELINE_RW_URL PODCAST_SERVE_APP_ONLY PODCAST_CORPUS_SERVED_FROM_ROWS

mkdir -p "$work/site" "$APP_DATA_DIR" "$corpus"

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

job() {
  local name=$1 started=$SECONDS
  shift
  say "$name"
  PODCAST_DATABASE_PIPELINE_RW_URL=$PODCAST_DATABASE_URL ocean "$name" "$@" ||
    fail "$name failed; nothing after it was run"
  say "$name took $((SECONDS - started)) s"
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
    ;;
  database)
    # Never recreated and never removed: its volume holds the load.
    logged database "${docker_cmd[@]}" compose -f ocean/compose.yml up -d --wait --no-recreate
    say "database up and healthy (bathys-dev-postgres, port 55433)"
    ;;
  tables)
    logged upgrade ocean db upgrade --plane player
    logged import ocean curated-import --content "$PWD/content"
    say "tables at the newest migration; content imported $(tail -n 1 "$work/import.log")"
    ;;
  snapshot)
    # Kept outside the web tree: a file there fails the format check and a test that expects none.
    logged snapshot ocean datasets-export --out "$work/datasets.json"
    say "dataset snapshot written for the Sources page"
    ;;
  pictures)
    logged pictures env -u NODE_OPTIONS node web/scripts/pictures.mjs
    say "$(tail -n 1 "$work/pictures.log")"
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
      logged build env BATHYS_DATASETS="$work/datasets.json" make release-build
    else
      kind="development build"
      logged build env -u NODE_OPTIONS BATHYS_RELEASE= BATHYS_DATASETS="$work/datasets.json" npm --prefix web run build
    fi
    echo "$release" >"$work/release"
    # Copied into a directory that stays: a build replaces web/build, which would leave the
    # container looking at a directory that is gone.
    rsync -a --delete web/build/ "$work/site/"
    say "site built ($kind, $((SECONDS - started)) s)"
    ;;
  start)
    if pid=$(server_pid); then
      say "API server already running (process $pid); it keeps the code it started with"
    else
      if listening "$api_port"; then fail "something else answers on port $api_port"; fi
      PODCAST_SERVE_APP_ONLY=1 PODCAST_CORPUS_SERVED_FROM_ROWS=1 nohup "$python" -m podcast_scraper.cli \
        serve --output-dir "$corpus" --host "$server_host" --port "$api_port" --no-static \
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
    logged web "${docker_cmd[@]}" compose -f stack/serve.compose.yml up -d --wait
    say "web server up ($web_name)"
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
    echo
    echo "Bathys is at $address/"
    echo "This loaded no data. To refresh it, once a day: make refresh"
    echo "(days-load, series-build, heatwave-detect, argo-index, then the site). To stop: make serve-stop"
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
  heatwaves)
    # An extension that cannot be imported is a failure, not a missing command.
    has=$("$python" -c 'from bathys_ocean import EXTENSION
print("heatwave-detect" in EXTENSION.cli_commands)') || fail "the extension cannot be imported"
    if [ "$has" = True ]; then
      for baseline in 1982-2011 1991-2020; do job heatwave-detect --baseline "$baseline"; done
    else
      say "heatwave-detect SKIPPED: not a command of this checkout; heatwave events are not updated"
    fi
    ;;
  argo) job argo-index ;;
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
    fail "usage: serve_local.sh ports|database|tables|snapshot|pictures|site [again]|start|check|days|series|heatwaves|argo|stop"
    ;;
esac
