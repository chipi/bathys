# RFC-002 — The pages' API: conventions, errors, paging, caching, versioning

> **Status** · Draft v0.6  
> **TA anchor** · TA §contracts/read-api · TA §contracts/route-table · TA §contracts/public-posture · TA §contracts/evidence-record · TA §constraints/rights-never-inferred · TA §constraints/own-origin-only  
> **Related** · [RFC-001](RFC-001-scheduled-jobs-and-run-record.md), [RFC-017](RFC-017-the-spike.md), RFC-011 (tiles), RFC-014 (sources), RFC-015 (the web application), ADR-013, PA §promises/open-data-with-terms  
> **Closes into** · ADR (pending)  
> **Closing slice** · Part 2, the data side  
> **Why this is an RFC** · Every route that a page calls needs the same rules for caching, size, errors and access, and several of the choices trade load against freshness or openness against reach.

## The question

The routes are listed once, in TA §contracts/route-table, by number. This
RFC does not restate them. It proposes the rules they share: names,
errors, bounds, time and area parameters, cache headers, versioning, how
evidence travels, how the contract is checked, what the public edge
forwards and who can call what it forwards (OQ-39).

The owner decided that every Globe layer, the daily maps included, comes
from a route (D8). The daily maps come as picture tiles with a separate
call for the value under the cursor (D14). Protected-area outlines are the
one exception: they are static tiles (D15). That makes payload size and
caching part of the contract, not a later tuning. D-numbers are rows of the
[owner's decisions](../wip/2026-12-24-owner-decisions.md).

Paths to platform code below are relative to `src/podcast_scraper/` in
the platform repository at commit `d518d9317`. They are readings, not
runs. What has run is the spike's ([RFC-017](RFC-017-the-spike.md), steps 6,
8, 9, 11 and 13), and TA §contracts/route-table holds what the served routes
send.

## Use cases

- Pulse opens on a phone and its figures arrive without a second round
  trip for their evidence.
- A reader drags the time scrubber across a month of temperature maps.
- The Globe turns on a layer with far more records than a phone can draw.
- A new build of the site goes out while readers hold old pages open.
- Someone writes a script that tries to copy a whole layer.

## Goals

1. One set of rules that all routes of TA §contracts/route-table follow.
2. A response a phone on a slow link can take.
3. Repeat traffic that costs the database little.
4. A contract that fails a test when code and reference disagree.
5. No route that hands out more of a provider's data than its terms allow.

## Constraints

- Bathys has no accounts (ADR-013), and is not an API hub: the routes are
  the internal contract of its own pages (owner, 2026-12-23).
- The browser calls its own origin only
  (TA §constraints/own-origin-only).
- A value without evidence is not served
  (TA §constraints/every-number-has-evidence).
- A source is shown only where its `show` field allows it
  (TA §constraints/rights-never-inferred).
- The `ocean` router mounts on the app plane with no authorisation gate
  (`server/app.py:315-316`).

## Proposed approach

### 1. Prefix and names

All routes sit under `/api/app/ocean` and are `GET` (TA
§contracts/route-table). The extension's router carries the `/ocean`
prefix; the platform adds `/api/app` (`extensions.py:47-52`). Field and
parameter names are `snake_case`, units are in the reference and not in
the name, and ids are the strings of TA §contracts/atlas-id.

### 2. Errors

The platform's shape is kept: a JSON body with `detail`.

| Case | Status |
|---|---|
| A resource named in the path does not exist (an event, a day with nothing stored) | 404 |
| A filtered collection matches nothing | 200 with an empty list |
| A parameter is malformed or out of bounds | 422, with the platform's list of errors (`server/app.py:730-740`) |
| The database is not reachable | 503 |
| The public posture without the platform's served-from-rows setting | 503 from the platform, on every route (section 10) |

The built routes' own 404 and 503 say `no-store`. A 422 that the platform
writes, for a parameter that fails validation, carries no cache header.

A page treats any other answer than 200 as "data unavailable", so no
error codes of Bathys's own are needed.

### 3. Area and time parameters

- `bbox` is `west,south,east,north` in decimal degrees. West greater than
  east crosses the antimeridian. West and south are inclusive, east and
  north exclusive, the rule route 3 has in prototype 02 and RFC-141 §9
  states.
- `zoom` is the Globe's integer zoom level.
- A day is `YYYY-MM-DD` in UTC. A datetime is RFC 3339 with `Z`.
- `from` and `to` are days, both inclusive. A call without them gets the
  route's default window, never the whole record (D13; section 4).
- A limit has a default and a maximum fixed in code; a larger value is a
  422.

### The data state and the heatwave baseline

A route that returns a dated value says its `state`, `current`, `late` or
`unavailable` (D35; TA §contracts/route-table). The route computes it when it
answers, by the rule of [RFC-001](RFC-001-scheduled-jobs-and-run-record.md)
§6; the page draws the mark and computes nothing. `unavailable` is an answer
of 200 with a null value or an empty list, so it is not an error. When the
request itself fails, the page shows unavailable on its own. A source with no
terms read is left out of the answer (D19).

`baseline` is the query parameter of routes 1, 4, 5, 6, 7 and 8, one of
`1982-2011` and `1991-2020` (D37):

- without it the answer is for `1982-2011` (D59);
- proposed: any other value is a 422;
- every answer of those routes names the `baseline` it used;
- the reader's choice is carried in the address of the page, and the Globe
  follows it (D59);
- the web app always sends it, so one answer has one address in a shared
  cache, and a change of default cannot serve a reader the other baseline
  from a cache;
- the query string is part of the cache key at the delivery network;
- the parameter chooses nothing for the anomaly maps and series, which keep
  the provider's 1971-2000, or for Coral Reef Watch's alerts, which keep its
  own;
- routes 6, 7 and 8 name events of the baseline the reader chose (D59), so
  that one heatwave is not listed twice.

### 4. Bounds and paging

No route pages and none returns everything: each answer is bounded by a
window and a count (D13; TA §contracts/route-table). Cursors make a
collection easy to walk to the end, which is what a page never needs and
a copier always does.

| Answer | Bound |
|---|---|
| A series (route 2) | A window of days, with the default and the cap below |
| Events and record layers (route 4 and the layer routes of TA) | A row cap, and `truncated` when the cap cut the list; for a layer at a low zoom, counts per cell in place of records |
| A list with a `limit` (route 6) | A default and a maximum fixed in code |
| A map day (routes 3, 18, 19) | One day, one tile or one cell |
| One event or one place (routes 5, 7, 8) | The thing asked for, and a count fixed in code on every list in it |
| Record counts of places (route 9) | The ids the caller names, or every curated place up to a count fixed in code; the list is never longer than the curated places |
| Days held (route 20) | First and last day, and the missing days of a window of at most 366 days, by default the last |
| Dataset freshness (route 21) | One row per dataset that may be shown |

The series is the case that needs numbers. The values are proposals:

- without `from` and `to`, the answer is the 365 days that end at the
  newest day held;
- one value a day is given for a window of at most 366 days, one leap
  year;
- a longer window is answered with one value for each calendar month, and
  the answer says which step it has. The record begins in 1981, so the
  longest such answer is under 600 values. This draws the "Since 1981"
  range of the mock-up with one call;
- the monthly values are written by the job that writes the daily ones,
  with their own evidence records, because a value without stored evidence
  is not served. The route computes nothing.

TA §contracts/route-table and §contracts/data-dictionary carry the step,
the stored monthly values and the window of route 20, marked as proposals
of this RFC.

A layer that shows the whole Earth draws density, not a million points.
The cap and the cells are what make that so.

Two built routes cap without saying so: route 8 and route 14 return at most
a count fixed in code and have no `truncated` field (TA
§contracts/route-table, "The served routes").

### 5. Daily maps: picture tiles and a value

The map does not travel as data. At the fine grid it is about 90 MB a day
(D14), so the route answers pictures:

- route 3 is the day's frame: the revision, the unit, the product state,
  the colour scale and the evidence, because a picture carries none;
- route 18 serves the picture tiles of that revision, which the daily job
  renders (as built, a command run by hand, D80);
- route 19 answers the value under the cursor, one cell at a time;
- route 20 says which days exist;
- route 22 serves the globe picture of Pulse for a revision (proposed in
  TA §components/rendered-assets).

One OISST variable and one day are 42 tiles
([RFC-011](RFC-011-tiles.md) §3). Surface currents and chlorophyll travel the
same way once their sources' terms are read (D30; D19). Sizes, latencies and a
30-day scrub of temperature are measured on a laptop
([RFC-017](RFC-017-the-spike.md), step 9, and its
[findings](../wip/findings/spike-step-9.md)); no phone, slow link or shared
cache is.

The platform compresses nothing, and the web server does (step 8). A PNG tile
is already compressed.

### 6. Cache headers

Each route sets `Cache-Control` and an `ETag` of its body, as the
platform's graph routes do for theirs (`server/routes/graph.py:136-157`).
The classes follow the "Changes" column of TA §contracts/route-table. The
numbers are proposals to be measured.

| Answer | Routes | Browser `max-age` | Shared `s-maxage` |
|---|---|---|---|
| Changes daily | 1, 2, 4 to 8, 10, 20, 21, 23 | 5 min | 15 min |
| A frame or value of a day that can still change | 3 and 19, preliminary or younger than 30 days | 5 min | 15 min |
| A frame or value of a final day | 3 and 19, otherwise | 1 day | 7 days |
| A picture under its revision | 18, 22 | 1 year, `immutable` | 1 year |
| Weekly or monthly | 9, 11, 14 | 1 hour | 1 day |
| The release check | 17 | `no-store` | `no-store` |
| Errors | all | `no-store` | `no-store` |

A route that waits for a source (TA §contracts/route-table) gets its class
when its shape is written.

A picture's address holds its revision, so it never changes. A page or a
shared cache that still holds an older frame asks for the older revision's
pictures, so those are kept at least as long as that frame can be served
from a cache ([RFC-011](RFC-011-tiles.md) §3).

The frame and the value of a final day are not `immutable`: their
addresses have no revision, and a correction reaches them.
`stale-while-revalidate` is proposed for the daily classes, so that a reader
never waits on a refresh; no served route sends it. A retraction or correction
is visible within the shared lifetime; a purge on write is a delivery
network matter and is not assumed.

**As built** (TA §contracts/route-table): the served JSON answers carry `ETag`
and `Cache-Control` in the classes above and answer 304 to `If-None-Match`.
Route 17 says `no-store`. A route's own errors say `no-store`; a validation
422 written by the platform does not (section 2). One served path departs from
all of this: the prototype's temperature read, `/oisst/{day}`, which is not a
route of the contract. It checks no dataset's `show` and sends neither
`Cache-Control` nor `ETag`. It is removed before anything is public (TA
§contracts/open-points).

An `ETag` computed from the body saves bytes and not database reads. The
shared cache is what saves the reads.

A `state` is part of the body, so it can be as old as the lifetime above: a
quarter of an hour for a daily answer and a day for a weekly or monthly one.
A past day's frame or value is never `late` (RFC-001 §6), so its long
lifetime holds no stale state.

### 7. Versioning

No version in the path. The pages and the extension come from one
repository and deploy from one commit, and route 17 reports it. A page
already open, or a shared cache, outlives a deployment, so a change is
additive: a new field or parameter. A field that must change meaning gets
a new name, and the old one goes in a later release. A break that cannot
be made this way gets a new path.

### 8. How evidence travels

As TA §contracts/evidence-record has it: inline, once per response, each
value pointing to it by `evidence_id`. A response's `evidence` array
holds exactly the records its values point to. For a layer built from one
raw file, one evidence record serves every record of that file and the
record's own `id` is what names it at the provider; an evidence record
per point doubles the response.

The licence and credit travel inside evidence, so a page cannot show a
value without them to hand.

### 9. The OpenAPI description

The description is generated from the code, never written by hand. The spike
generated it once and compared its paths, parameters and field names with TA
by a script ([findings](../wip/findings/spike-step-9.md)); no committed
description and no contract test exist. The proposal:

- every route declares a response model, which prototype 02's route does
  not yet do;
- a command asks the application for its schema, keeps the paths under
  `/api/app/ocean` and writes a file that is committed;
- CI regenerates it and fails on a difference;
- a test reads the two route tables of TA §contracts and fails when the
  set of paths and parameters, or a route's field names, differ from the
  schema.

The application serves its schema at FastAPI's default address
(`server/app.py:888` sets none). The edge does not forward it.

### 10. The public posture, and what the edge forwards

The server runs in the platform's public posture with one setting that states
its corpus is served from rows; without it every route of the extension
answers 503, from a platform guard that an extension cannot opt out of. TA
§contracts/public-posture holds the settings and what they cost, and step 8
and step 12 ran them.

The edge forwards `GET` under `/api/app/ocean/`, and nothing else of the
platform's API (owner, 2026-12-24). Every other path under `/api/` and `/og/`
answers 404 there: the schema, account, health, version and metrics addresses
answer on the server itself. The local web server also lets `HEAD` through,
which the platform answers 405. Besides forwarding, the web server does what
the platform does not (step 8):

- it strips the cross-origin headers, since the platform grants `localhost`
  and other local origins;
- it compresses;
- it answers the one event shell for every address under `/atlas/event/`
  ([RFC-015](RFC-015-web-application.md) §3).

An event's share picture is route 24, under the `ocean` prefix that the edge
already forwards (D79; TA §contracts/event-share-picture). It shows no more
than the event's page does. Its cache lifetime has to let a retraction
through, so it is not `immutable` unless its address carries a revision. It is
not built. Analytics (RFC-009) is another service and another line of the
edge's list.

## Who may call the routes

The question, as the owner asked it: can Bathys's own pages use the API
and others not? **No.** A site with no accounts whose pages call routes
from the browser cannot make those routes private. Anything the page can
fetch, anyone can fetch. A secret shipped to the browser is not a secret.

What is possible is to stop other websites from using the routes from
their readers' browsers, to make bulk copying slow, to make repeat
traffic cheap, and to make sure that what can be fetched is only what
Bathys may show. "Not an API hub" (PA §promises/open-data-with-terms) is
then a statement about what Bathys offers and supports, not a lock.

### What each measure stops

| Measure | Stops | Does not stop |
|---|---|---|
| Same origin, no cross-origin headers | Another website's page reading the answers in its visitors' browsers | A script, a command line, or another site's server that fetches and re-serves |
| Limits at the edge or delivery network per address: rate and burst | One machine taking everything quickly; a runaway loop | A slow copy, or one spread over many addresses. A classroom or a mobile carrier behind one address can be hit instead |
| Bot checks at the delivery network | Simple automated clients | A driven real browser. A challenge adds a third-party script, which conflicts with the one-origin rule, and can shut out readers |
| Response shaping: area and row caps, no "everything" call, aggregates in place of rows | What is not returned cannot be taken, by anyone | Caps and required areas alone: a loop walks the world box by box. Only coarsening or leaving out limits the total |
| Shared caching | Repeat traffic reaching the database | Anyone reading. It makes copying cheaper for both sides |
| A short-lived signed token that the page obtains | The simplest scripts | A script that asks for a token first, as the page does. It is not a secret, needs a route the reference does not have, and works against shared caching unless the edge checks it |
| Checking `Origin` and `Referer` | A careless hotlink | Anything: both are trivially forged. A browser sends no `Origin` on a same-origin `GET`, and a reader's privacy setting can drop `Referer`, so the check also refuses real readers |

The platform installs its cross-origin middleware on the whole
application, with a configured list of web origins plus three fixed
origins of a native app shell, all on the local host
(`server/app.py:570-586`, `:600-625`). Bathys needs none of them, so the
edge removes cross-origin headers from what it forwards (run, step 8). The platform's
cross-site check covers writes made with a session cookie, not `GET`
(`server/app_csrf.py`). No rate limit on reads was found in the platform.

### The strongest control is what a route can return

TA §constraints/rights-never-inferred allows no redistribution and shows
a source only where its `show` field allows it. A limit slows a copier; a
route that never holds the data ends the matter. So:

- a record or value whose dataset is `no` or `to_verify` is not returned,
  whatever the request (the built routes return only `yes`, so `conditional`
  is left out too);
- derived figures (regional means, detections, record counts) are
  returned in place of source rows wherever a page draws no more than
  that;
- record layers return the fields a pin and its card draw, not the
  provider's record;
- the shapes of protected areas are never sent: they are drawn into
  static tiles, and route 14 gives the name and category of the area at a
  point, with no geometry (D15). The layer and the route's answer are absent
  until the provider's current terms are read in full and the reading is
  written down (D51);
- non-commercial records are shown, marked and recorded so that they can
  be removed in one pass (D16; TA §constraints/rights-never-inferred), and
  travel with their licence named. What a provider's own terms allow is
  read by RFC-014.

### What is decided (D13)

The limits are by design:

1. No cross-origin access.
2. Every route is capped by window and count.
3. No route returns everything.
4. Data whose licence forbids passing it on is never returned raw.
5. Answers are cached.
6. A limit per address at the edge.
7. No token and no bot challenge in V1.

This RFC adds how: the edge forwards `GET` under `/api/app/ocean/` only
and sends no cross-origin headers (section 10); the caps of section 4; a rights check
that reads the dataset's `show` field; the cache classes of section 6; and
a rate and burst limit per address set from measurement. It proposes no
`Origin` or `Referer` check.

Items 2 to 5 are code in this repository. Items 1 and 6 are configuration
of the web server and the delivery network, which is deployment and lives
outside this repository. This repository states that they exist and tests
what it can against a local edge.

### What must be measured

- Requests per minute of an honest session: opening the Globe, turning
  layers on, dragging the time scrubber, and the mock-up's "Play the
  record from 1981", which asks for a frame and tiles at every step. The
  limit sits above it.
- The time to copy each layer in full at that limit. This is the number
  that says what the limit is worth.
- The share of requests the shared cache answers.
- That a disallowed dataset returns nothing from every route that could
  carry it.
- How much of a protected area's outline repeated point lookups give away
  at that limit; the tiles give it away too
  ([RFC-011](RFC-011-tiles.md), Trade-offs).

## Alternatives considered

- **A versioned public API under `/v1`.** Set aside: Bathys is not an API
  hub, and a version path promises support to callers it has none for.
- **One query route that takes what a page wants.** Set aside: every
  request is its own cache entry, and bounding what it can return is far
  harder than bounding named routes.
- **Files written by the jobs in place of routes.** Cheap to serve and
  impossible to overload. Set aside by the owner's decision that every
  layer comes from a route (D8); the one exception is the protected-area
  tiles (D15).
- **The daily map as data cells from route 3.** The page would colour the
  cells itself and read values without a second call. Set aside by D14: a
  fine grid is too large to send as data.
- **A long series refused, and fetched by the page a year at a time.** It
  keeps one step in the contract. Set aside: one chart then takes about 45
  calls.
- **The baseline in the path, or a route per baseline.** The cache key is
  then the path alone. Set aside: the same resource under two readings, which
  a parameter names without new routes.
- **Both baselines in every answer.** No parameter and no second call. Set
  aside: it doubles the event lists for a switch few readers move.
- **The page working out `late` itself.** No state in any answer. Set aside:
  the page does not know when a job last succeeded.
- **Cursor paging on every list.** Set aside: no page walks a list to its
  end, and it is a tool for copying.
- **Types written by hand in the web app.** Set aside: two descriptions
  of one contract drift.
- **Accounts or keys.** Set aside: Bathys has no accounts (ADR-013), and
  a key inside a public page is public.

## Trade-offs

- Bathys states a setting about a corpus it does not have, so that its routes
  answer in the public posture (section 10).
- A retraction can stay visible for the shared lifetime.
- Caps and cells make the record layers coarser than the data held.
- Without a token or challenge, a patient script copies what the routes
  return. D13 accepts that, and the routes narrow what they return.
- A series longer than a year loses its days. A script still collects
  them a year at a time, at the edge's limit.
- A test that reads tables from a Markdown reference breaks when the
  table's layout changes.

## Open questions

1. The numbers: the series window, the row caps, the zoom below which
   cells replace records, and the limit per address. The series values of
   section 4 are proposals and the rest waits for measurement.
2. Does a monthly series over the whole record count as a route that
   returns everything (D13)? This RFC reads it as a coarser answer and not
   the data held.
3. Who may call the routes beyond Bathys's pages is still to be decided
   (OQ-15). This proposal offers no one else support.
4. Are types for the web app generated from the schema? That needs a new
   development dependency and its approval; D23 and D81 do not name one.
5. Is the served-from-rows setting kept for good, or does the platform let an
   extension's routes pass its guard? No issue is open
   (TA §contracts/open-points).

## Closing evidence

Produced by the spike ([RFC-017](RFC-017-the-spike.md), steps 8 and 9): the
routes that answer in the public posture, the cross-origin and
compression headers as sent, routes 3, 18, 19 and 20 served for stored
days with their sizes and latencies, a timed 30-day scrub with its request
count, and a schema generated and compared once.

From Part 2: the contract test green for every route, from a committed
description; the prototype's path removed; size and latency per route on the
gating phone over a slow link; and the measurements under "What must be
measured".

## How this closes

- ADR: the route conventions (names, errors, bounds, parameters, cache
  classes, versioning, the generated schema).
- ADR: what the public edge forwards and the access controls Bathys
  applies.

## Links

- [TA](../adr/BA_TA.md), [PA](../prd/BA_PA.md)
- [RFC-001](RFC-001-scheduled-jobs-and-run-record.md),
  [RFC-017](RFC-017-the-spike.md)
- BA-04 §3.5, §14.3.1, §16.1; OQ-15, OQ-39

## Changelog

- v0.6 · 2026-12-25 · References repointed: ADR-013 supersedes ADR-003 (D79).
- v0.5 · 2026-12-25 · From spike steps 6, 8, 9, 11, 12 and 13: the public posture needs the served-from-rows setting; the
  web server forwards only the `ocean` routes, strips cross-origin headers and compresses; `GET`, with `HEAD` passing
  locally; errors and caching as the built routes send them, a validation 422 without `no-store`; the prototype's path
  departs and is removed before anything is public. The share picture is route 24 under the `ocean` prefix (D79); no
  committed schema or contract test exists.
- v0.4 · 2026-12-25 · `1982-2011` is the default baseline, the reader's choice
  travels in the address, and routes 6, 7 and 8 take the parameter (D59); the
  open question on the default removed.
- v0.3 · 2026-12-25 · New conventions: `state` on dated values (D35) and the
  `baseline` parameter with its caching (D37); route 23 in the daily class
  (D34); the event's share picture at the edge (D33); currents and
  chlorophyll as picture tiles (D30); protected areas wait for their terms
  (D51); open questions closed by D23, D31, D36 and D51 removed.
- v0.2 · 2026-12-24 · Daily maps are picture tiles with a value call (D14;
  routes 3 and 18 to 20); every route capped, with a default window and cap
  for the series, and no route returns everything (D13); the access
  section states D13 as decided; protected areas as tiles (D8, D15);
  non-commercial records (D16). Closes at Part 2.
- v0.1 · 2026-12-24 · First draft, with "Who may call the routes" on the
  owner's question.
