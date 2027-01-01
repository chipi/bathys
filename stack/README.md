# stack: the local stand-in for the public edge

Caddy on `127.0.0.1:18780` serves the built site from `web/build` (read-only) and forwards only `GET` and `HEAD`
under `/api/app/ocean/` to a server on the host at port 18770. Every other `/api/` and `/og/` path is 404, no
cross-origin header leaves, text and JSON are compressed (the build's `.br` and `.gz` copies where there are
any), every static file says how long it may be kept, an unknown address gets the not-found page, and every
address under `/atlas/event/` is answered with the one event shell.

A server elsewhere is named to the web server by `BATHYS_API_UPSTREAM` (host and port); unset, it is the host at 18770.

With `BATHYS_NOINDEX=1` (a stage) every answer, errors included, says `X-Robots-Tag: noindex, nofollow`; the same
setting at build time makes `robots.txt` keep every robot out (`web/.env.example`).

## Fault reports and visit counts

Three more addresses take a write or serve the counter (ADR-023): `POST /e/`, `GET /s/script.js` and
`POST /s/api/send`. Each is forwarded to the address its setting names, without cookies. With no setting,
`/e/` answers 204 and the other two 404, and nothing leaves. `stack/.env.example` names the settings; copy it
to `stack/.env`, which git ignores and `serve.compose.yml` reads. The stack test passes none of them on. The
pages use these addresses only when built with the settings of `web/.env.example`.

## Check it

```bash
make mockup-install     # once: the pinned Playwright and its Chromium
make stack-test
```

`stack-test` builds the site, starts the throwaway database of the tests, the server in the public posture and
the edge, runs the browser checks in `tests/` through the edge, and stops all of it. It needs `ocean/.venv`
(`ocean/README.md`), ports 18770, 18780 and 55434 free, and refuses to start over a stack that is already up.
On Linux, pass `STACK_SERVER_HOST=0.0.0.0` so that the container can reach the server.

## Run it by hand

Run these from the repository root. The server's environment is in `ocean/README.md`; the public posture adds two
settings, and without the second every route of the extension answers 503.

```bash
(cd web && npm run build)                             # before up, and restart the container after each build

export PODCAST_SERVE_APP_ONLY=1 PODCAST_CORPUS_SERVED_FROM_ROWS=1
ocean/.venv/bin/python -m podcast_scraper.cli serve --output-dir ocean/.data/corpus --port 18770 --no-static

docker compose -f stack/compose.yml config -q
docker compose -f stack/compose.yml up -d --wait      # project bathys-stack
docker compose -f stack/compose.yml down
```

The day files are served by the server, so Caddy mounts no map directory and nothing here
keeps the server from writing to it. A deployment mounts `maps/`, under the server's `OCEAN_DATA_DIR`,
read-only into the public server.

Every answer carries `X-Content-Type-Options: nosniff`, a `Referrer-Policy`, a `Permissions-Policy` that turns
off camera, microphone and location, and `Content-Security-Policy: frame-ancestors 'self'`, which limits only who
may frame the site. HSTS is left to the TLS edge in front. The API's answers keep the cache headers the API sets
(`public, max-age=300, s-maxage=900` with an ETag for a day's data), which a CDN can honour as they are.

This is for local use and tests. It sets no limit per address and no TLS; deployment lives outside this
repository.

## The API image

`api.Dockerfile` is the one image of the API, the feeds worker and the jobs: the platform at the commit in
`PLATFORM_REF` with the Bathys extension, and no content. The workflow `.github/workflows/api-image.yml` builds
it on GitHub for amd64 and arm64, each on its own machine, starts each once, and publishes both under one tag
per code commit: `ghcr.io/<owner>/bathys-api:<full sha>` and `:<first 12>`. It runs on every push to `main`, on
every `v` tag, and by hand for any ref. A deployment pulls the image by that tag.
