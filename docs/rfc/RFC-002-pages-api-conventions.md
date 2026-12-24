# RFC-002 — The pages' API: conventions, errors, paging, caching, versioning

> **Status** · Draft v0.1  
> **TA anchor** · TA §contracts/read-api · TA §contracts/route-table · TA §contracts/evidence-record · TA §constraints/rights-never-inferred · TA §constraints/own-origin-only  
> **Related** · [RFC-001](RFC-001-scheduled-jobs-and-run-record.md), [RFC-017](RFC-017-the-spike.md), RFC-011 (tiles), RFC-014 (sources), RFC-015 (the web application), ADR-003, PA §promises/open-data-with-terms  
> **Closes into** · ADR (pending)  
> **Closing slice** · The part of the build that makes the routes (not yet named)  
> **Why this is an RFC** · Every route that a page calls needs the same rules for caching, size, errors and access, and several of the choices trade load against freshness or openness against reach.

## The question

The routes are listed once, in TA §contracts/route-table, by number. This
RFC does not restate them. It proposes the rules they share: names,
errors, bounds, time and area parameters, cache headers, versioning, how
evidence travels, how the contract is checked, what the public edge
forwards and who can call what it forwards (OQ-39).

The owner decided that every Globe layer, the daily maps included, comes
from a route (2026-12-24). That makes payload size and caching part of
the contract, not a later tuning.

Paths to platform code below are relative to `src/podcast_scraper/` in
the platform repository at commit `d518d9317`. They are readings, not
runs.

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

- Bathys has no accounts (ADR-003), and is not an API hub: the routes are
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

A page treats any other answer than 200 as "data unavailable", so no
error codes of Bathys's own are needed.

### 3. Area and time parameters

- `bbox` is `west,south,east,north` in decimal degrees. West greater than
  east crosses the antimeridian. West and south are inclusive, east and
  north exclusive, the rule route 3 has in prototype 02 and RFC-141 §9
  states.
- `zoom` is the Globe's integer zoom level.
- A day is `YYYY-MM-DD` in UTC. A datetime is RFC 3339 with `Z`.
- `from` and `to` are days, both inclusive. Without them a route answers
  its whole series.
- A limit has a default and a maximum fixed in code; a larger value is a
  422.

### 4. Bounds and paging

No route pages. Each answer is bounded by its own shape: one day, one
series, one place, a limit, or an area with a cap. Cursors make a
collection easy to walk to the end, which is what a page never needs and
a copier always does.

The record layers (routes 10 to 14, and 15) need two things that the
reference does not give them: a cap with a flag that says the answer is
cut, and, at a low zoom, counts per cell in place of records. A Globe
that shows the whole Earth draws density, not a million points. Both are
gaps in TA §contracts.

### 5. Daily maps from a route: size

Route 3 answers 5 degree cells, 2,028 for a full day (prototype 02). The
sizes below are calculated from a full day of synthetic values in that
route's shape, without the evidence block; nothing is measured.

| Grid | Cells | JSON | gzip |
|---|---|---|---|
| 5 degrees | 2,028 | about 260 KB | about 40 KB |
| 1 degree | about 42,000 | about 5 MB | under 1 MB (scaled) |
| 0.25 degree | about 695,000 | about 90 MB | about 14 MB (scaled) |

So a JSON route carries the 5 degree map and no finer one. The mock-up
captions the Pulse map at 0.25 degree and BA-04 §14.3.1 recommends a
daily texture as a static file. A finer map needs one of: a route that
answers a packed or image form, which the reference does not list, or a
file, which the owner's decision does not allow. This is open
(question 1).

The platform installs no compression middleware (`server/app.py`,
searched for `GZip`, none found). The web server or the delivery network
compresses, and the spike checks that it does.

### 6. Cache headers

Each route sets `Cache-Control` and an `ETag` of its body, as the
platform's graph routes do for theirs (`server/routes/graph.py:136-157`).
The classes follow the "Changes" column of TA §contracts/route-table. The
numbers are proposals to be measured.

| Answer | Routes | Browser `max-age` | Shared `s-maxage` |
|---|---|---|---|
| Changes daily | 1, 2, 4 to 8, 10, 15, 16 | 5 min | 15 min |
| A map day that can still change | 3, preliminary or younger than 30 days | 5 min | 15 min |
| A final map day | 3, otherwise | 1 day | 7 days |
| Weekly, monthly or on refresh | 9, 11 to 14 | 1 hour | 1 day |
| The release check | 17 | `no-store` | `no-store` |
| Errors | all | `no-store` | `no-store` |

A final day is not `immutable`: its address has no version, and a
correction reaches it. `stale-while-revalidate` covers the daily classes,
so a reader never waits on a refresh. A retraction or correction is
visible within the shared lifetime; a purge on write is a delivery
network matter and is not assumed.

An `ETag` computed from the body saves bytes and not database reads. The
shared cache is what saves the reads.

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

The description is generated from the code, never written by hand:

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

### 10. What the edge forwards

`GET` requests under `/api/app/ocean/`, and nothing else of the
platform's API (owner, 2026-12-24). The public posture also mounts
health, version and account routes (`server/app.py:259-300`), and a
metrics endpoint when metrics are on (`server/app.py:628-690`); none of
them, nor the schema, is forwarded. Analytics (RFC-009) is another
service and another line of the edge's list.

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
edge removes cross-origin headers from what it forwards. The platform's
cross-site check covers writes made with a session cookie, not `GET`
(`server/app_csrf.py`). No rate limit on reads was found in the platform.

### The strongest control is what a route can return

TA §constraints/rights-never-inferred allows no redistribution and shows
a source only where its `show` field allows it. A limit slows a copier; a
route that never holds the data ends the matter. So:

- a record or value whose dataset is `no` or `to_verify` is not returned,
  whatever the request;
- derived figures (regional means, 5 degree cells, detections) are
  returned in place of source rows wherever a page draws no more than
  that;
- record layers return the fields a pin and its card draw, not the
  provider's record;
- protected-area outlines are the hardest case: BA-04 §3.5 (locked)
  offers no way to fetch the shapes as data, and route 14 does. Open
  (question 2);
- non-commercial record sets travel with their licence named (BA-04
  OQ-47); whether a route may carry them at all is for their terms, which
  RFC-014 reads.

### The proposed default

1. The edge forwards `GET` under `/api/app/ocean/` only, and sends no
   cross-origin headers.
2. Every area route has a row cap; the whole-world answer of a record
   layer is counts per cell.
3. A route's rights check reads the dataset's `show` field.
4. Shared caching as in section 6.
5. A rate and burst limit per address at the edge, set from measurement.
6. No token, no bot challenge, no `Origin` or `Referer` check in V1.

The boundary: items 2 to 4 are code in this repository. Items 1 and 5 are
configuration of the web server and the delivery network, which is
deployment and lives outside this repository. This repository states that
they exist and tests what it can against a local edge.

### What must be measured

- Requests per minute of an honest session: opening the Globe, turning
  layers on, dragging the time scrubber. The limit sits well above it.
- The time to copy each layer in full at that limit. This is the number
  that says what the limit is worth.
- The share of requests the shared cache answers.
- That a disallowed dataset returns nothing from every route that could
  carry it.

## Alternatives considered

- **A versioned public API under `/v1`.** Set aside: Bathys is not an API
  hub, and a version path promises support to callers it has none for.
- **One query route that takes what a page wants.** Set aside: every
  request is its own cache entry, and bounding what it can return is far
  harder than bounding named routes.
- **Files written by the jobs in place of routes.** Cheap to serve and
  impossible to overload. Set aside by the owner's decision that every
  layer comes from a route (2026-12-24).
- **Cursor paging on every list.** Set aside: no page walks a list to its
  end, and it is a tool for copying.
- **Types written by hand in the web app.** Set aside: two descriptions
  of one contract drift.
- **Accounts or keys.** Set aside: Bathys has no accounts (ADR-003), and
  a key inside a public page is public.

## Trade-offs

- A retraction can stay visible for the shared lifetime.
- Caps and cells make the record layers coarser than the data held.
- Without a token or challenge, a patient script copies what the routes
  return. The proposal accepts that and narrows what they return.
- A test that reads tables from a Markdown reference breaks when the
  table's layout changes.

## Open questions

1. Maps finer than 5 degrees: a route answering a packed or image form,
   or no finer map in V1?
2. Protected-area outlines: a route, or tiles as BA-04 §3.5 has it?
3. How far does the owner want to go on access: the proposed default;
   the default plus bot rules at the delivery network; plus a token; or
   record layers as counts only, so that there is nothing worth copying?
4. Who may call the routes beyond Bathys's pages is still to be decided
   (OQ-15). This proposal offers no one else support.
5. Are types for the web app generated from the schema? That needs a new
   development dependency.

## Closing evidence

From the spike ([RFC-017](RFC-017-the-spike.md), steps 8 and 9): the
routes that answer in the public posture, the cross-origin and
compression headers as sent, the measured size and latency of a full day
from route 3, and a schema generated and compared.

From the part of the build that makes the routes: the contract test green
for every route; size and latency per route on the gating phone over a
slow link; the measurements under "What must be measured"; and the
owner's answer to question 3.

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

- v0.1 · 2026-12-24 · First draft, with "Who may call the routes" on the
  owner's question.
