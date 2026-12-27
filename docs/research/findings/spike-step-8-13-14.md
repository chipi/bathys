# Spike steps 8, 13 and 14: the public posture, the event shell and its share picture

Steps 8, 13 and 14 of [RFC-017](../../rfc/RFC-017-the-spike.md), run on 2026-12-25 on a development laptop, with
the platform at `096aa54ef223` (`PLATFORM_REF`). The web server is Caddy (the `caddy:2` image, the one install the
owner approved for this job), run from `stack/compose.yml`. The server ran in the public posture with
`PODCAST_SERVE_APP_ONLY=1` and `PODCAST_CORPUS_SERVED_FROM_ROWS=1`. The platform was not changed.

| Exit line of RFC-017 | Result | Observed |
|---|---|---|
| 8: only `ocean` routes answer 200 under `/api/` through Caddy | Pass | 3 `ocean` paths 200; 2 are 404, unknown id |
| 8: no cross-origin header leaves it | Pass | no `Access-Control-*` for any of three origins |
| 8: a response over 10 KB is compressed | Pass | 255,341 B sent as 33,026 B gzip, by Caddy |
| 13: with scripts on, a known id shows the row's values | Pass | values and test credit shown |
| 13: with scripts on, an unknown id says "no such event" | Pass | "No such event." |
| 13: with scripts off, what is readable is recorded | Recorded | a heading and one sentence, no event value |
| 13: both addresses answer 200 | Pass | 200 and 200, the same 2,072 bytes |
| 14: the card address answers 200 with an image of that event | **Fail** | 404 `Unknown card kind.` |
| 14: the HTML at the event's address holds preview tags naming it | **Fail** | no `og:` or `twitter:` tag |
| 14: neither needs a sign-in | Not reached | the card route asks for none; there is no card |
| 14: no platform code is changed | Held | none |

## Step 8: the public posture

The application's generated schema, fetched directly, holds 34 paths. Each `GET` path was asked for directly and
through Caddy, with `x` for an unknown id.

- **Through Caddy, 200:** `/api/app/ocean/oisst/{day}`, `/api/app/ocean/protected-areas/at`, `/api/app/ocean/release`.
- **Through Caddy, 404 from the extension:** `/api/app/ocean/events/{event_id}` and
  `/api/app/ocean/places/{place_id}/timeline`, asked with an id that is not stored.
- **Through Caddy, 404 from Caddy:** every other path of the schema, among them 8 under `/api/` that answer 200
  directly (the 3 above, `/api/health`, `/api/health/ready`, `/api/version`, `/api/app/auth/status` and
  `/api/app/auth/dev-users`).

| Address | Directly | Through Caddy |
|---|---|---|
| Schema `/openapi.json`, and `/docs`, `/redoc` | 200 | 404 |
| Account `/api/app/me` | 401 | 404 |
| Metrics `/metrics` (with `PODCAST_METRICS_ENABLED=1`) | 200 | 404 |
| `/api/health`, `/api/version`, `/api/app/version` | 200 | 404 |
| `/og/topic/x.png` | 404 | 404 |

`/api/app/ocean/../me`, the same with `%2e%2e` and `..%2fme`, `//api/app/me` and `/API/app/me` are 404 through Caddy.
`POST` and `OPTIONS` on an `ocean` route are 404; `HEAD` passes and the platform answers it 405.

Cross-origin headers on `GET /api/app/ocean/release`, as received:

| Stated `Origin` | Directly from the platform | Through Caddy |
|---|---|---|
| `https://foreign.example` | `access-control-allow-credentials: true` | none |
| `http://127.0.0.1:18780` (Caddy's own) | `access-control-allow-credentials: true` | none |
| `http://localhost` | the above and `access-control-allow-origin: http://localhost` | none |

The platform allows three fixed local origins of a native shell, `http://localhost` among them, and the Vite
development origins when `PODCAST_ENV` is unset (`server/app.py:583-586`, `:591-606`, `:622-624`). So the edge
has to remove the headers, not only add none. The Caddyfile does (`header_down -Access-Control-*`).
`Vary: Origin` still leaves; it grants nothing, and a shared cache that honours it keys on the header.

Compression, measured on `/api/app/ocean/oisst/2026-07-31`, a stored day with 2,028 cells and no box:

| Asked | Directly | Through Caddy |
|---|---|---|
| `identity` | 255,341 B | 255,341 B |
| `gzip` | 255,341 B, not compressed | 33,026 B, `Content-Encoding: gzip` |
| `zstd` | 255,341 B, not compressed | 32,093 B, `Content-Encoding: zstd` |

The platform compresses nothing; Caddy does. The built site's largest script (30,552 B) goes out as 12,003 B gzip.
Caddy adds `-gzip` to the `ETag` of a compressed answer, and a request that sends that value back still gets 304.

The `oisst` route of the prototype sends neither `Cache-Control` nor `ETag`.

## Step 13: the event page's shell

**Route 5** is `ocean/bathys_ocean/events.py`. It answers the event's row with `place_id` (from the curated
relation of a place to the region), `day_count`, `state` and `evidence`. TA lists these, left out because their
tables do not exist: `region_name` (`ocean_region`), `days[]` (`ocean_event_day`), `as_of` (the last of those days),
`climatology_evidence_id` (`ocean_climatology`), `verification[]` (`ocean_event_status`) and `corrections[]`
(`ocean_correction`).

**The one shell** is the page `web/src/routes/atlas/event/+page.svelte`, prerendered to `build/atlas/event.html`.
Caddy answers it for every address under `/atlas/event/`:

```text
@event path /atlas/event/*
handle @event {
    root * /srv
    rewrite * /atlas/event.html
    file_server
}
```

The page reads the id from `location.pathname`, not from the router. To the client's router such an address matches
`/atlas/[kind]/[id]`; the components come from the served HTML, and the browser showed no error other than the 404
of the unknown id's call.

The head as served, the same for every id, with the 13 `modulepreload` links and 2 stylesheet links left out:

```html
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Ocean event · Bathys</title>
```

The body holds the heading "Ocean event", a `noscript` sentence and an empty busy paragraph.

| Case | Status of the document | Readable |
|---|---|---|
| Scripts on, known id | 200 | the id, 11 values of the row, the test credit and licence, "Data: current" |
| Scripts on, unknown id | 200; route 5 answers 404 | "No such event." |
| Scripts off, either id | 200 | "Ocean event", "This page needs JavaScript to show an event." |
| Server stopped, scripts on | 200; route 5 answers 502 from Caddy | "Data unavailable" and "Try again" |

No request left the page's own origin.

## Step 14: the share picture of one event

The extension was given `share_cards=ShareCardContribution(trends=...)` for the run, then restored. `trends` is the
only field that could name an event; the other two are a person's photograph and an organization's logo.
`ShareCardContribution(event=...)` is a `TypeError`. The platform never called `trends`.

The card's address, as the platform's code forms it (`server/spa.py:148-155`, `server/routes/app_og.py:99`), is
`/og/event/test-synthetic-heatwave.png`.

| Address | Status, type, size, time | Answered by |
|---|---|---|
| The card, directly, known id | 404, JSON `Unknown card kind.`, 31 B, 13 ms | the platform |
| The card, directly, unknown id | the same, 2 ms | the platform |
| The card through Caddy, either id | 404, empty, 4 ms or less | Caddy, which forwards no `/og/` path |
| `/og/page/event/{id}`, directly | 404 `Not a shareable page.` | the platform |
| `/atlas/event/{id}` through Caddy, either id | 200, HTML, 2,072 B, no preview tag | Caddy |

No image was made, so there is no image type, size or draw time to report. An unknown id and a known one cannot be
told apart at either address.

### Where the platform stops

Paths are relative to `src/podcast_scraper/` in the platform repository.

| What | File and line |
|---|---|
| `ShareCardContribution` has no way to add a kind | `extensions.py:143-152` |
| `Extension.share_cards` takes only that | `extensions.py:215` |
| The card kinds are a fixed set of seven | `server/og/build.py:33` |
| The builders are a fixed table | `server/og/build.py:83-91`, `:132-148` |
| The card route refuses any other kind | `server/routes/app_og.py:54-55` |
| The document paths that get preview tags are a fixed map | `server/spa.py:44-51` |
| A shareable path has exactly two segments, so `/atlas/event/{id}` cannot be one | `server/spa.py:157-163` |
| Tags are added only to documents the platform serves itself | `server/spa.py:133-146`, `server/app.py:1053` |
| The share page for bots takes one path segment before the id | `server/routes/app_og.py:80-107` |
| The card prints the sister product's host name as its wordmark | `server/og/card.py:492-498` |
| The description falls back to "Close Listening" | `server/og/build.py:107` |
| The card route is registered first, so it wins over an extension's | `server/app.py:296`, `:299` |

### What a platform change would have to add

The smallest change that lets an extension contribute a card kind and its preview tags, in neutral words:

1. `ShareCardContribution` gains `kinds`, a map from a kind's name to two things: `model(corpus_root, ident) ->
   OgCardModel | None`, and `document_path`, the public path of the page without the id (here `atlas/event`).
2. `build_og_model` and the card route accept the core's kinds and the contributed ones. `OG_KINDS` becomes their
   union, and `build_og_meta` then works for them unchanged.
3. `/og/page/...` and `SpaStaticFiles` match a contributed `document_path` of any depth, and use it for `og:url`.
4. The wordmark and the fallback description come from the deployment or the card model, not from a constant.

Items 1 to 3 give the picture and a tagged page under `/og/page/`. The HTML at `/atlas/event/{id}` stays the
site's own, so the edge still has to send that address, or only link-preview bots on it (what
`server/routes/app_og.py:80-86` describes for the platform's own player), to the tagged page, and to forward the
card's address. Sending only bots does not meet step 14's exit as written, which asks for the tags in the HTML at
the address.

### Without the platform

Nothing below was built. No new install is needed for any of it: Pillow is already a dependency of the pinned
platform. It was not approved as this job's image library, so nothing draws with it.

- **The picture:** a route of the extension, for example `GET /api/app/ocean/events/{event_id}/card.png`. The edge
  already forwards that prefix. It needs a drawing: either the extension's own with Pillow and a font file whose
  licence is read, or the platform's `render_card(OgCardModel(...))` (`server/og/card.py:69-90`, `:325`), which is
  not offered to extensions as a seam and carries the platform's wordmark. It needs a cache rule that lets a
  retraction through, and it must name the baseline (D37).
- **The tags, by the extension:** an extension may mount a router at the application's root. A test route at
  `/atlas/event/{ident}` answered 200 directly on the server. Such a route would read the built
  `atlas/event.html`, add the tags from the row and answer it; the edge would forward `/atlas/event/*` to it. It
  needs the built file's path in the server's configuration, the public origin for absolute addresses, and it
  makes the event page depend on the server being up.
- **The tags, by Caddy:** Caddy cannot read the row. Its `templates` handler can include a fragment of HTML that a
  route of the extension returns, inside the static shell. It needs a placeholder in the shell's head that the
  build leaves in place, and the handler's behaviour on a failed include is to be tried. Not tried.
- **Under `/og/`:** an extension's own path `/og/ocean/event/{id}.png` answered 200 directly. `/og/event/{id}.png`
  cannot be taken: the platform's route wins.

## Decisions for the documents

- TA route 5: `lon`, `lat` are nullable in the table and not in the route's shape; `day_count` has no value for an
  open event without `ocean_event_day`, and the route answers null.
- TA route 5: what `baseline` does on an id that already carries its baseline. The route checks it (422 for any
  other value) and answers the id's own row, so a shared link to a 1991-2020 event works without the query.
- TA route 5: a retracted event is answered, with `status` `retracted`; route 8 leaves it out. The shell shows the
  status and no corrections.
- The shell shows rows' names as stored (`marine_heatwave`, `test-region`). Its wording and layout wait for a UXS.
- RFC-002 §10 says `GET` only. The Caddyfile also lets `HEAD` through, which the platform answers 405.
- RFC-015 §3 has the platform drawing the picture (D33). That does not work today.

## Not covered

- Step 9 and its routes 3, 18, 19 and 20; tiles were not forwarded or compressed.
- A limit per address, TLS and a shared cache: none is set in the local stack.
- A second browser engine than Chromium, a phone, a slow link and accessibility.
- A link preview by a real bot or chat client.
- `PODCAST_ENV=prod`: the cross-origin readings are with it unset.
- A kind of card the platform does know, drawn from a corpus: none is loaded, so no card was rendered at all.

## State left behind

The synthetic event is removed (`ocean_event` has 0 rows). The server is stopped, the `bathys-stack` project is
down and the extension's registration is as before the probe. The suite passes (41 tests), `curated-import
--verify` reports 0 differences and `npm run build` exits 0.
