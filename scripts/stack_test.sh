#!/usr/bin/env bash
# The local stack end to end: database, server in the public posture, edge, browser. Run by `make stack-test`,
# which builds the site first. Stops everything it started.
set -euo pipefail
cd "$(dirname "$0")/.."

docker_cmd=${DOCKER:-docker}
# Docker Desktop reaches the host's loopback; on Linux the server must listen where the container can reach it.
server_host=${STACK_SERVER_HOST:-127.0.0.1}
work=$PWD/.build/stack-test
server_pid=
started=

if [ -n "$($docker_cmd compose -f stack/compose.yml ps -q)" ]; then
  echo "stack-test: the stack is already up; stop it first ($docker_cmd compose -f stack/compose.yml down)" >&2
  exit 1
fi
if curl -s -o /dev/null --max-time 2 http://127.0.0.1:18770/; then
  echo "stack-test: something already answers on port 18770" >&2
  exit 1
fi

stop() {
  status=$?
  trap - EXIT
  if [ -n "$server_pid" ]; then
    kill "$server_pid" 2>/dev/null || true
    wait "$server_pid" 2>/dev/null || true
    [ "$status" -eq 0 ] || cat "$work/server.log"
  fi
  if [ -n "$started" ]; then
    $docker_cmd compose -f stack/compose.yml down
    make test-db-down
  fi
  exit "$status"
}
trap stop EXIT
trap 'exit 130' INT TERM

rm -rf "$work"
mkdir -p "$work/corpus" "$work/app" "$work/data"

started=1
make test-db-up

unset PODCAST_DATABASE_PIPELINE_RW_URL
# No developer's settings file: a test server reports nowhere.
export PODCAST_DEV_OBS_ENV=0
export PODCAST_DATABASE_URL=postgresql://bathys:local-only@127.0.0.1:55434/bathys_test
export PODCAST_DB_PLANE=player OCEAN_DATA_DIR=$work/data APP_DATA_DIR=$work/app
ocean/.venv/bin/python -m podcast_scraper.cli db upgrade --plane player

PODCAST_SERVE_APP_ONLY=1 PODCAST_CORPUS_SERVED_FROM_ROWS=1 \
  ocean/.venv/bin/python -m podcast_scraper.cli serve --output-dir "$work/corpus" \
  --host "$server_host" --port 18770 --no-static >"$work/server.log" 2>&1 &
server_pid=$!

$docker_cmd compose -f stack/compose.yml up -d --wait

# Through the edge, so that both the server and the path to it are up.
ready=
for _ in $(seq 60); do
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 2 \
    http://127.0.0.1:18780/api/app/ocean/events/no-such-event || true)
  if [ "$code" = 404 ]; then
    ready=1
    break
  fi
  kill -0 "$server_pid" 2>/dev/null || break
  sleep 1
done
if [ -z "$ready" ]; then
  echo "stack-test: the server did not answer through the edge (last status $code)" >&2
  exit 1
fi

env -u NODE_OPTIONS node scripts/stack_parts.mjs run "${STACK_PART:-all}"
