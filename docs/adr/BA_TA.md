# BA_TA — Technical reference

> **Status** · v0.11 · 2026-12-25  
> **Mode** · Reference. Read by linking into a section, never end to end.  
> **Sources** · BA-04 Technical Architecture, BA-06 Provenance, the
> [path to build](../wip/2026-12-24-path-to-build.md), the
> [owner's decisions](../wip/2026-12-24-owner-decisions.md), ADR-001 to
> ADR-012, the draft RFCs, the mock-up in `web/mockup/`, prototype 02

TA holds what is true about the architecture: the components, the data
shapes between them, the non-negotiable constraints, the locked stack
and the state board of RFCs and ADRs. An RFC or ADR anchors to it by
section (for example `TA §components/ocean-extension`). This is the one
place the routes, tables and curated file shapes are written; other
documents cite them. When an RFC closes into an ADR, update §map and
§stack in the same commit.

Status words:

| Word | Meaning |
|---|---|
| Locked | An accepted ADR, or a decision the owner locked |
| Proposed | Written here, in the concept package or in an RFC (named), no ADR yet |
| Open | Not decided |
| In place | Exists in the repository |

Claims about the platform's code cite a file and line of the public
platform repository at commit `d518d9317`, or say "not verified".
Nothing has been run for this version. V1 is everything the mock-up
shows: one V1 and one release, built in three parts after the spike (D20;
§map). D1 to D59 are the answered rows of the
[owner's decisions](../wip/2026-12-24-owner-decisions.md). Its open rows are
O42, O50, O95, O96 and O97.

## components

Each item is a heading; its name is the last part of its anchor.

### platform

The public intelligence platform Bathys builds on: pipeline, Postgres
as source of truth, search, scheduler and jobs, enrichment framework,
and the operator and app APIs. A separate public repository; its name is
changing and no Bathys schema, route or identifier may contain it.
Locked (BA-04 §1.1, §13.2). Bathys changes nothing for a platform
without the extension. A change Bathys needs is proposed through an
issue, reviewed, then made by Bathys (owner, 2026-12-24).

The platform has accepted a design for items with no text body, its
RFC-141 (`docs/rfc/RFC-141-non-text-content-types.md:3`). It is not
built: datasets, dataset evidence, artefacts and data jobs do not exist
in the platform today.

### ocean-extension

The Python package in `ocean/`, installed into the platform through its
extension entry point. The folder does not exist yet; prototype 02
(`prototypes/02-platform-data`) is its start. It holds no user data and
needs no accounts. Locked as a layer (BA-04 §1.1, §13.2).

| Part | What it is | Platform seam |
|---|---|---|
| Tables | §contracts/data-dictionary, all prefixed `ocean_`, with their own migration history | `DbModule` (`extensions.py:153`, field `:234`) |
| Routes | §contracts/route-table, on the app plane | `RouterMount`, `plane="app"` (`extensions.py:83`, prefix `:49`) |
| Jobs | Fetch, aggregate, compute the climatology and detect, per source. Only `oisst.daily` exists (prototype 02); the others are named by RFC-014 | `job_kinds` (`extensions.py:219`) |
| Import command | Loads the keys of curated records (§contracts/curated-import) | `cli_commands` (`extensions.py:220`) |
| Credits export | Writes `datasets.json`, which the site build reads (§contracts/dataset-snapshot) | `cli_commands` (`extensions.py:220`) |

The jobs are the platform's own job definitions and write its run records
(D54). The platform's scheduler is built only when the jobs API is on
(`server/app.py:1032`), and a public deployment forces that off
(`server/app.py:929-934`), so until the platform schedules an extension's
jobs in its public mode, a small process of Bathys's own triggers them
(D54; RFC-001). Scheduling them there is a later platform change, through an
issue and a review.

### web-app

The SvelteKit app in `web/`: the surfaces of IA, prerendered from
authored files, with panels that call §contracts/route-table from the
browser. It has no accounts and stores nothing in the browser. It talks
to the platform over HTTP and imports neither the platform nor the
extension. The clickable mock-up in `web/mockup/` is the reference for
each screen; its code is not carried into the build. Locked (BA-04 §2,
§7; ADR-003).

A prerendered page shows its authored content without any route. A panel
that cannot reach its route says the data is unavailable (BA-04 §7.3,
Proposed).

| Address or behaviour | Rule |
|---|---|
| `/` and `/globe` | Home answers the root address; the Globe is at `/globe` (D2) |
| `/atlas/{kind}/{id}` | Every Atlas entry is a prerendered page of its own, shown as the panel (D3). A heatwave or other event comes from data: all events share one prebuilt page that is filled in the browser (D33) |
| `/atlas/{kind}/{id}/story` | The entry's feature article (D3) |
| A press on the Globe | Opens a small card (name, one line, one picture) whose button opens the same panel the Atlas uses, over the Globe; an event has a page and no panel (D6), so its button opens the page. There is no separate side panel (D17) |
| Science Lens | In V1 (D5): §components/science-lens |
| Heatwave baseline | Pulse, an event's page and the Globe's heatwave layer open on 1982-2011. The reader's choice of 1982-2011 or 1991-2020 is carried in the address as a query, as `lens=on` is, and the Globe follows it (D59). Proposed: the query is `baseline`, and the links on a page keep it |

Each event has a share picture, drawn by the platform, so that a shared link
previews properly (D33). Proposed: the platform's share-card seam draws it
(`Extension.share_cards`, `extensions.py:215`; card images under `/og/`,
and preview tags added to the pages the platform serves itself,
`server/app.py:295-298`, `:1053-1057`). How the seam works, and whether it
fits an event page that a separate web server serves, is not verified:
§contracts/event-share-picture.

A block of data shows its state, current, late or unavailable (D35;
§contracts/route-table). A thing with no source or with unread terms is not
"unavailable": it is absent (D19).

Guided tours and their narration are not in V1; they come after it (D18;
RFC-008).

### science-lens

A way from any surface into the science behind what is shown (D5). Proposed
here, from the mock-up (`web/mockup/mockup.js`, function `scienceLens`); no
RFC carries it.

- Its state travels in the address, `lens=on`. It is not stored, and the
  links on a page keep it.
- With it on, terms on the page, and in an open entry panel, are marked and
  a note beside the page shows one at a time.
- A note is a glossary entry, with a link to its Science chapter where there
  is one.
- What is marked comes from the Lens vocabulary file
  (§contracts/curated-files). The mock-up hard-codes the list of term
  patterns in that function.

Every page has at least one note before V1. The message for a page with
nothing to mark stays as a safety net, and an empty Lens on a launch page is
a gap to fill (D43). Open: whether marks are matched in the browser, as in
the mock-up, or resolved at build, which does not reach the blocks filled
from routes.

### globe-engine

CesiumJS renders the globe and the seafloor and water explorer, with no
Cesium ion: terrain and imagery are self-hosted. Locked, ADR-001. The
terrain tile format is open (RFC-011).

### tile-set

The Globe's ground: imagery, heights and land relief as static files
under a versioned path on the site's own origin, served by the web
server with long-lived cache headers, with a content delivery network in
front. Locked (owner, 2026-12-24; ADR-010). No extension route serves the
ground. Protected-area outlines are drawn into static tiles too, and the
shapes never reach the browser (D15). The prototype's four tile folders
hold 945,985 files (753,911 without the second sea imagery set; counted
in [RFC-011](../rfc/RFC-011-tiles.md) §9). A batch pipeline, carried from
prototype 01, cuts the ground from the raw store. Proposed (RFC-011): the
formats, the path scheme `/tiles/{set}/{version}/{z}/{x}/{y}`, the cache
rules and §contracts/tile-manifest.

### rendered-assets

Every other file Bathys renders from data or draws: renders, route maps,
illustrations, sized picture variants. They are static files with a
provenance record.

The daily maps are picture tiles that a daily job renders and a route serves
(D14; §contracts/route-table, routes 3 and 18 to 20): temperature and anomaly,
and, each when its source's terms are read (D19), surface currents and
chlorophyll as global daily layers (D30). The water column comes after V1
(D30). The temperature and anomaly maps hold the whole record since 1981,
loaded before release (D31). Proposed (RFC-011): the job also writes one
compact value grid per variable and day, and it writes both to a directory
that the public server mounts read-only. Open: how any other file written
after the site is built reaches the origin (RFC-015).

Proposed here: the globe picture on Pulse is rendered by the daily job from
that day's map over the ground, and route 22 serves it. Home's globe picture
holds no daily data; it is a render of the ground, a file of the site, and
its pins come from files and route 4. RFC-011 asks how such a picture is
made.

The heatwave job's climatology, threshold and daily state grids are files
beside the raw store, not public and not in Postgres (BA-04 §14.3.1 keeps the
full grid out of it); §contracts/data-dictionary registers them (RFC-014).

### search-index

A static full-text index of the curated content, built with the site:
name, one line, address and kind per entry, glossary terms and data
sources among them, and every word of every article and entry. It needs
no route. Locked: V1 search is a static index (D7) and it is full text
(D27). Proposed (RFC-012): each record also carries `aliases` (a
scientific name, an acronym, a former name); per locale the index is split
into names, words and passages, in files named with a content hash and
fetched as a search needs them; a result found in the text carries a
snippet. Its size is not measured.

Platform search over places and events that come from data follows when
the platform can index an extension's content. By a reading of the
platform, not run, it indexes podcast items, news items and storylines
(`search/two_tier_rows.py:254-262`, `:661-665`, `:433`) and has no way in
for an extension's own records. An extension's route can call the
platform's search (`server/app.py:315-316`, `search/capability.py:34`).

### translation-step

A step that translates authored text into fourteen locales through the
owner's own translation service, with the glossary as fixed terms;
Serbian in Cyrillic. No translation runs at page view and no translated
prose enters the database. Locked (ADR-002, ADR-012). V1 goes public in
English; the other thirteen follow once it is stable (D1). Proposed
(RFC-013): the command runs before the build on the author's machine, its
output is committed and the build calls no service; each unit is recorded
as in §contracts/translated-unit; which fields of a kind are text is
stated in the kind's descriptor. A language's address is `/{locale}/...`,
with English unprefixed, and "stable" is one month public with no change
beyond corrections (D52). Names of seas and common names of animals are
translated where an official one exists, the scientific name always beside
an animal; names of ships and expeditions are never translated; a page in a
language nobody has reviewed says so (D53).

### decompression-engine

Client-side TypeScript modules in the web app (ZHL-16C, VPM-B, RGBM,
Haldane 1908), independent of the platform, stateless, validated
against published profiles. Locked (BA-04 §5). The decompression
simulator and dive planning come after V1 (D4), and the simulator waits
for the validation of the reference engine (owner, 2026-12-23, OQ-13). It
is one of the Lab engines.

### lab-engines

The Lab's tools run in the browser from constants in the code and call
no route: light at depth and pressure at depth in V1, and after V1 the
decompression simulator (D4). In V1 the two instruments sit in the Science
chapters on light and on pressure, and the top bar has no Lab item; the Lab
returns with the simulator (D44). Constants: §contracts/sourced-constants.
How each tool is tested: RFC-018.

### raw-store

Immutable, checksummed raw provider files on disk or object storage.
Everything derived rebuilds from it. Locked (BA-04 §14.3). No provider
data is committed to the repository.

### stack-folder

`stack/`: a lock file pinning the platform commit, the compose stack and
the stack tests. No product code. Proposed folder (BA-04 §13.1). It does
not exist yet. The public edge forwards only the extension's routes of
the platform (owner, 2026-12-24; §constraints/no-accounts).

### docs-site

The MkDocs Material site built from `docs/`, checked by `make
docs-check` and published to GitHub Pages by the Docs workflow. In
place.

## contracts

The data shapes that cross a component boundary. A change to one is an
RFC or an ADR.

### extension-entry-point

The `ocean` package registers in the platform's extension entry-point
group and exposes one `EXTENSION` object. The group name is
`podcast_scraper.extensions` (`extensions.py:39`); the code adapts in
one commit when the platform's rename lands (owner decision D3,
2026-12-23). Locked (BA-04 §13.2).

### evidence-record

Every Observation and Event has at least one evidence record; a record
without evidence is not shown. The evidence panel also shows the provider's
error estimate for a value, and only the evidence panel: the main figure
stays clean (D36). Two locator shapes: observation (dataset,
product version, variable, time, area) and record (provider, record id,
retrieval time, checksum of the raw file). Every evidence record also
carries `product_state` (`preliminary` or `final`) where a source has
both. The rule is locked; the shapes are proposed (BA-04 §13.5, BA-06
§3.5) and follow the platform's RFC-141 §4 where it defines a field.

A route returns the evidence inline, once per response, and each value
points to it by `evidence_id`. There is no separate evidence route.
Proposed (RFC-002): one evidence record may serve every record taken from
one raw file; `provider_record_id` is then null and the record's own `id`
names it at the provider.

`Evidence` in the route table means:

| Field | Type |
|---|---|
| `id` | int |
| `kind` | `observation` or `record` |
| `dataset_id`, `dataset_version` | string |
| `dataset_doi` | string, nullable |
| `credit_text`, `licence` | string |
| `variables` | string[] , empty for a record |
| `period_start`, `period_end` | date, nullable |
| `bbox` | string, nullable (`west,south,east,north`) |
| `provider_record_id` | string, nullable |
| `file_name`, `source_url` | string |
| `product_state` | `preliminary` or `final`, nullable |
| `retrieved_at` | datetime |
| `size_bytes` | int |
| `sha256` | string |

The error estimate is stored from the first load (D36). It belongs to a
value and not to a file, and one evidence record serves many values, so it
is no field of `Evidence`: a route returns it beside the value, as `err`
(§contracts/route-table), and the page draws it in that value's evidence
panel (RFC-003). Null means that no estimate is held, never zero.

### read-api

The internal contract between the platform and Bathys's own pages
(owner, 2026-12-23: Bathys is not an API hub, so no public data API).
The web app reads through the platform's app plane, where the `ocean`
routes mount under `/api/app/ocean` (`server/app.py:303-323`;
`extensions.py:49`). On that plane an extension's router mounts with no
authorisation gate added (`server/app.py:315-316`). Locked as a surface
(BA-04 §16.1). Errors, caching headers and versioning are open
(RFC-002). Today only Bathys's own pages call it; whether anyone else may
is decided later (OQ-15).

The routes cannot be made private: what a page can fetch, a script can
fetch. The limits are by design (D13): no cross-origin access; every
route capped by window and count; no route returns everything; data whose
licence forbids passing it on is never returned raw; answers are cached;
a limit per address at the edge. There is no token and no bot challenge
in V1.

### route-table

Every route of the `ocean` extension that a page calls. Proposed: the
paths and shapes follow the mock-up and RFC-002 may rename them. All are
`GET`, under `/api/app/ocean`, and called at run time from the browser.
No page needs a route at build time (§constraints/hermetic-build). The
numbers are stable: 12, 13, 15 and 16 are in the waiting list below, 23 is
the newest, and no number is reused. Every Globe data layer comes from a
route, except that protected-area outlines are static tiles (D8, D14,
D15). A part of a page that is served from files has no route: articles,
Science, glossary, Atlas card text, pictures and links between curated
entries, species cards, stories, organizations, the Lab, Credits, Colophon
and Library.

Rules for every route:

- `bbox` is `west,south,east,north` in decimal degrees; west and south are
  inclusive, east and north exclusive; west greater than east crosses the
  antimeridian. `zoom` is the Globe's integer zoom level. A day is
  `YYYY-MM-DD` in UTC, a datetime RFC 3339 with `Z`; `from` and `to` are
  inclusive days.
- No route pages and none returns everything. Each answer is bounded by a
  window, a count or a list of ids the caller names; a limit has a default
  and a maximum fixed in code, and a larger value is a 422 (D13; RFC-002).
- A call without `from` and `to` gets the route's default window, never the
  whole record (RFC-002). Route 9 without `place_id` answers for every
  curated place, up to a count fixed in code: its list holds Bathys's own
  counts, one per place, and is never longer than the curated places
  (Proposed, RFC-002).
- Routes 4, 10 and 11 say that the cap cut the list with `truncated`.
- A record or value of a dataset whose `show` is `no` or `to_verify` is
  never returned (§constraints/rights-never-inferred).
- A picture (18, 22) carries no evidence; the route that describes it (3)
  does.
- A route that returns a dated value says its `state`: `current`, `late` or
  `unavailable` (D35). The rule and its thresholds are RFC-001's, Proposed.
  `unavailable` is the state of a value whose source is in V1 and did not
  answer (D35): no value is held that may be shown, and the value is null or
  the list empty. A source that is not in V1, none chosen or its terms unread,
  is absent: no field, no state and no card (D19). It is never reported as
  unavailable.
- `baseline` on routes 1, 4, 5, 6, 7 and 8 is the baseline marine heatwaves
  are detected against, `1982-2011` or `1991-2020` (D37). Without it the
  answer is for `1982-2011` (D59), and routes 6, 7 and 8 name events of the
  baseline the reader chose. Proposed (RFC-002): any other value is a 422.
  Every figure names its own. The anomaly maps and series keep the provider's
  1971-2000, which is not used for detection.

Type notation: `?` means nullable, `[]` a list. A response that carries
values also carries `evidence: Evidence[]`
(§contracts/evidence-record).

Cache column: how often the answer can change. Headers are RFC-002's.

| # | Path | Called by | Reads | Changes |
|---|---|---|---|---|
| 1 | `/today` | Pulse headline figures; home, "The ocean today" | `ocean_region_value`, `ocean_event` | daily |
| 2 | `/series/{series_id}` | Home record since 1981; Pulse, the range control of the map section | `ocean_region_value` | daily |
| 3 | `/maps/{variable}/{day}` | Pulse anomaly map; Globe temperature, anomaly, current and chlorophyll layers, time scrubber | `ocean_map_day` | when a day is written or superseded |
| 4 | `/events` | Pulse events table; Globe events, heatwave and bleaching layers; home pin | `ocean_event`, `ocean_region`, `ocean_curated_relation` | daily |
| 5 | `/events/{event_id}` | Event page | `ocean_event`, `ocean_event_day`, `ocean_event_status`, `ocean_correction`, `ocean_region`, `ocean_climatology` | daily |
| 6 | `/changes` | Home, "Changed in the data" | `ocean_run`, `ocean_event`, `ocean_region`, `ocean_event_status`, `ocean_correction` | daily |
| 7 | `/places/{place_id}/today` | The entry panel, Overview tab: today's values | `ocean_curated_record`, rendered grid, `ocean_map_day`, `ocean_protected_area`, `ocean_event` | daily |
| 8 | `/places/{place_id}/timeline` | The entry panel, "Timeline" tab | `ocean_event`, `ocean_curated_relation` | daily |
| 9 | `/places/records` | The entry panel, Overview tab: the record count; Atlas index, "Records" column | `ocean_place_record` | weekly |
| 10 | `/layers/floats` | Globe Argo floats layer | `ocean_float` | daily |
| 11 | `/layers/sightings` | Globe biodiversity layer | `ocean_sighting` | weekly |
| 14 | `/protected-areas/at` | A press on the Globe's protected-areas layer | `ocean_protected_area` | monthly |
| 17 | `/release` | The deploy check that site and rows come from one commit | `ocean_import` | on import |
| 18 | `/maps/{variable}/{day}/{rev}/{z}/{x}/{y}.png` | The Globe engine: daily map tiles | rendered files | never under one `rev` |
| 19 | `/maps/{variable}/{day}/value` | The value under the cursor | rendered grid, `ocean_map_day` | when a day is written or superseded |
| 20 | `/maps/{variable}` | Time scrubber: which days exist | `ocean_map_day` | daily |
| 21 | `/datasets` | Sources, the "Freshness" column | `ocean_dataset`, `ocean_evidence` | daily |
| 22 | `/maps/{variable}/{day}/{rev}/globe.png` | Pulse's globe picture | rendered files | never under one `rev` |
| 23 | `/month` | Pulse, "This month in the ocean": the strip of six sources (D34). Proposed | `ocean_month_item`, `ocean_event`, `ocean_run` | daily |

#### Response shapes

| # | Parameters | Response fields |
|---|---|---|
| 1 | `baseline`? | `baseline` string; `figures[]`: `key` (`sst_anomaly`, `heatwave_area_share`, `bleaching_alerts`, `arctic_ice_extent`) string, `value` number?, `unit` string, `baseline` string? (the period the value or its change is measured against, as `1971-2000`), `delta` number?, `delta_basis` (`week` or `climatology`)?, `err` number?, `as_of` date?, `state` string, `dataset_id` string, `evidence_id` int[]; `events_open` int, counted under `baseline`. A figure with no cleared source is left out (D19) |
| 2 | path `series_id` (`sst_anomaly_global`); `from` date?, `to` date? | `series_id` string, `variable` string, `unit` string, `climatology` string, `step` (`day` or `month`), `state` string, `points[]`: `day` date, `value` number, `err` number?, `product_state` string?, `evidence_id` int. Proposed (RFC-002): without `from` and `to`, the 365 days that end at the newest day held; a window of at most 366 days has one value a day, a longer one a stored value for each calendar month |
| 3 | path `variable` (`sst`, `anom`; Proposed: `current`, `chl`, each when its source's terms are read, D19), `day` date | `variable` string, `day` date, `rev` string, `unit` string, `climatology` string?, `product_state` string?, `state` string, `max_zoom` int, `scale[]`: `value` number, `colour` string; `evidence_id` int |
| 4 | `status` (`open` or `all`)?, `kind`?, `day` date?, `baseline`? | `baseline` string, `state` string, `count` int, `truncated` bool, `events[]`: `id` string, `baseline` string? (null for an event that no heatwave baseline applies to), `kind` (`marine_heatwave`, `bleaching_alert`, `tropical_cyclone`), `region_id` string?, `region_name` string?, `place_id` string?, `lon` number, `lat` number, `since` date, `until` date?, `day_count` int, `severity_level` int?, `status` (`detected`, `confirmed`, `retracted`), `evidence_id` int |
| 5 | path `event_id`; `baseline`? | the fields of one row of 4 and `state` string, plus `counterpart_id` string? (the event under the other baseline; RFC-014), `peak_anomaly` number?, `peak_day` date?, `area_km2` number?, `as_of` date, `method_version` string, `climatology_evidence_id` int?, `merged_into` string?, `split_from` string?; `days[]`, from the lead-in before `since` to `as_of`: `day` date, `anomaly` number, `threshold` number, `err` number?, `in_event` bool, `evidence_id` int; `verification[]`: `at` date, `status` string, `source` string?; `corrections[]`: `at` date, `field` string, `old` string, `new` string, `reason` string |
| 6 | `limit` int?; `baseline`? | `baseline` string, `state` string; `changes[]`: `baseline` string?, `at` datetime, `kind` (`ingest`, `event_detected`, `correction`), `dataset_id` string?, `source_period` string?, `count` int?, `event_id` string?, `region_name` string?, `day_count` int?, `status` string? |
| 7 | path `place_id`; `baseline`? | `baseline` string, `as_of` date?, `surface_anomaly` number? (the cell of route 19 at the place's position, so the panel and the cursor agree), `surface_climatology` string?, `surface_err` number?, `surface_state` string, `surface_evidence_id` int?, `bottom_temperature` number?, `bottom_state` string?, `bottom_evidence_id` int?, `protected` bool?, `protected_state` string?, `protected_evidence_id` int?, `event_ids` string[]. A block with no source or unread terms has none of its fields (D19) |
| 8 | path `place_id`; `baseline`? | `baseline` string, `state` string; `entries[]`: `day` date, `kind` (`event`, `mission`), `ref_id` string, `evidence_id` int? |
| 9 | `place_id` string[]? (capped) | `places[]`: `place_id` string, `records` int, `as_of` date, `state` string, `evidence_id` int[] |
| 10 | `bbox` string?, `zoom` int? | `state` string; `floats[]`: `platform_id` string, `profiled_at` datetime, `lon` number, `lat` number, `max_depth_m` number?, `evidence_id` int; `truncated` bool; `cells[]` |
| 11 | `bbox` string?, `zoom` int?, `species_id` string? | `state` string; `sightings[]`: `id` string, `species_id` string?, `scientific_name` string, `lon` number, `lat` number, `depth_m` number?, `observed_on` date?, `evidence_id` int; `truncated` bool; `cells[]` |
| 14 | `lat` number, `lon` number (both required) | `state` string; `areas[]`: `id` string, `name` string, `iucn_category` string?, `evidence_id` int. No geometry |
| 17 | none | `commit` string, `imported_at` datetime, `counts[]`: `kind` string, `records` int |
| 18 | path `variable`, `day`, `rev`, `z`, `x`, `y` | `image/png`; 404 outside levels 0 to `max_zoom` or for an unknown `rev` |
| 19 | path `variable`, `day`; `lat` number, `lon` number | `value` number?, `direction` number? (currents only, Proposed), `err` number?, `state` string, `unit` string, `cell_lat` number, `cell_lon` number, `product_state` string?, `evidence_id` int |
| 20 | path `variable`; `from` date?, `to` date? | `state` string, `first_day` date?, `last_day` date?, `missing[]` date, within a window of at most 366 days, by default the last (Proposed, RFC-002) |
| 21 | none | `datasets[]`: `provider` string, `dataset_id` string, `retrieved_at` datetime, `period_end` date?, `state` string. Proposed (RFC-014); only datasets whose `show` allows them |
| 22 | path `variable`, `day`, `rev` | `image/png`; 404 for an unknown `rev`. Proposed here |
| 23 | none | `items[]`: `source` string, `kind` (`expedition_dive`, `new_species`, `red_list_change`, `protected_area_change`, `vessel_position`), `on` date, `label` string, `old` string?, `new` string?, `lon` number?, `lat` number?, `url` string, `atlas_kind` string?, `atlas_id` string?, `evidence_id` int; `sources[]`: `source` string, `state` string, `as_of` date?; `truncated` bool. The sixth source, Coral Reef Watch, has no item here: its alerts are events of route 4. Only a source that is in V1 is listed in `sources[]` or has items; the others are absent and have no card (D19). Proposed, and provisional until each provider's record is read (RFC-014) |

For routes 10 and 11, proposed (RFC-002): below a zoom that
measurement sets, `cells[]` is given in place of the records, each
`lat0` number, `lon0` number, `cell_deg` number, `count` int,
`evidence_id` int[].

#### Waiting for a source

Nobody has read the records these routes would serve, so they have no shape,
no table and no job here. A shape is written when its provider's record is
read; until then the layer or block is absent from V1 and stays in the plan
(D19).

Routes 12 and 13 are after V1 (D29): V1 shows the wrecks, reefs and vents
that have entries, as highlights and Atlas entries from files. The bulk
record layers, and walk-around 3D models, come after V1, each when its source
and licence are read.

| # | Path | Called by | Waits for |
|---|---|---|---|
| 12 | `/layers/wrecks` | Globe wreck records, after V1 (D29) | After V1; a wreck record source (RFC-014) |
| 13 | `/layers/vents` | Globe vent records, after V1 (D29) | After V1; a vent record source whose licence is read (RFC-014) |
| 15 | `/layers/vessels` | Globe research vessels layer; home vessel pin | A vessel position source (OQ-32) |
| 16 | `/assets/{asset_id}/track` | The asset's panel, "Where it has been" | A track source (OQ-32) |

#### Open points of the routes

| Routes | Open |
|---|---|
| 2, 20 | What the ranges "30 d", "1 y" and "Since 1981" draw on the map section. The whole record since 1981 is held (D31); "Since 1981" as a series is under 600 monthly values (RFC-002) |
| 4, 5 | The open numbers of the method are in RFC-014. Heatwaves and bleaching carry a point only; whether a layer draws extents is RFC-014's |
| 7 | No source is chosen for bottom-water temperature; the value is absent until one is (D19) |
| 8 | The mock-up's timeline entries are authored sentences. Rows hold no prose, so the text of a `mission` entry comes from its file; whether authored entries live in the place file instead is open |
| 7, 9, 14 | Geometry and the point-in-polygon test (§contracts/data-dictionary), and what counts as inside a place that is only a point |
| 7, 14 | The protected-areas layer, and `protected` of route 7, are absent until the provider's current terms are read in full and the reading is written down (D51) |
| 18, 22 | How long the pictures of a superseded `rev` stay for a page that holds the old frame |

Shown in the mock-up and without a route:

- The water-column view on the Globe: after V1 (D30). Surface currents and
  chlorophyll are daily maps, served by routes 3 and 18 to 20.
- The "Expeditions over time" chart on the Atlas index: no source is
  named, so it is absent from V1 until one is (D19).

V1 has no error-report path (D9): no "Spot an error?" route exists.

### event-share-picture

The picture a shared link to an event shows (D33). The platform draws it, one
per event. Proposed: it is a share card of the platform
(`Extension.share_cards`, `extensions.py:215`), answered under `/og/` and not
under `/api/app/ocean`, so it has no number in §contracts/route-table. The
card names the baseline of any figure it prints (D37), and an event's id
carries its baseline (RFC-014).

Not verified: the card's address and size, when it is drawn and redrawn after
a correction or retraction, and how the preview tags reach the HTML of an
event page that the web server, not the platform, serves. A link preview
reads the served HTML, which the one prebuilt page fills only in the browser.
The edge must also forward the card's address (§constraints/no-accounts).

### data-dictionary

The extension's tables. Proposed, except that `ocean_evidence` and
`ocean_observation` exist in prototype 02 and are carried over
(`ocean_proto/tables.py`, migration `ocean_0001_oisst`). Tables are
named with the module prefix and no schema, and are reached through
SQLAlchemy Core only (`extensions.py:153-170`). Columns follow the
platform's RFC-141 shapes where it has one, so rows can move without
changing ids (ADR-005). Job names other than `oisst.daily` are proposed
(RFC-014). Every attempt of a job writes a run record of the platform (D54);
`ocean_run` holds beside it what Bathys's routes read (RFC-001).

Which plane's database holds the tables is a day-one setting and is open. The
platform's database module defaults to both of its planes
(`extensions.py:171`), and prototype 02 names one. Three things are chosen
together: the plane or planes the module names; the database that the job
worker and the public server each open, so that both read the same rows; and
the planes on which the extension's migration history is checked at start
(`db/engines.py:181-195`, read by the independent review at `295eed6da`, not
run). The spike (RFC-017) records the choice and shows the two processes
reading the same rows.

| Table | Holds | Written by | Read by routes |
|---|---|---|---|
| `ocean_evidence` | Where each value came from | every job | every route with values |
| `ocean_dataset` | One row per data product or record set, with its rights | operator command; a job adds the row | 21 and all, for credit; the export |
| `ocean_observation` | Daily values per 5° cell | `oisst.daily` | the aggregation job |
| `ocean_map_day` | One row per rendered map day | `oisst.daily`; `currents.daily`, `colour.daily` (D30) | 3, 7, 19, 20 |
| `ocean_region` | Named seas, reef regions, global and Arctic areas | `regions.load` | 4, 5 |
| `ocean_region_value` | Daily series per region | `oisst.aggregate`, `heatwave.detect`, `crw.daily`, `seaice.daily` | 1, 2 |
| `ocean_event` | Heatwaves, under each baseline; bleaching alerts, storms | `heatwave.detect`, `crw.daily`, `ibtracs.update` | 1, 4, 5, 7, 8, 23 |
| `ocean_event_day` | An event day by day, with its lead-in | `heatwave.detect` | 5 |
| `ocean_climatology` | The mean and threshold grids of each baseline, one row per day of year (RFC-014) | `heatwave.climatology` | 5 |
| `ocean_detection_day` | The state and label grids of one detected day under one baseline (RFC-014) | `heatwave.detect` | the next day's detection |
| `ocean_event_status` | Verification history | jobs, operator | 5, 6 |
| `ocean_correction` | Corrections shown on a record | operator | 5, 6 |
| `ocean_curated_record` | Keys of curated records | import command | 7, and the record-count step |
| `ocean_curated_relation` | Links between records by id | import command | 4, 5, 8 |
| `ocean_import` | One row per import run | import command | 17 |
| `ocean_float` | Argo float positions and profile times | `argo.index` | 10 |
| `ocean_sighting` | Species occurrence records, in Darwin Core terms | `obis.occurrences` | 11, and the record-count step |
| `ocean_place_record` | Record count per curated place | `obis.occurrences` | 9 |
| `ocean_protected_area` | Protected-area outlines | `wdpa.monthly` | 7, 14, and the job that draws the tiles |
| `ocean_month_item` | The strip's items: structured records and their short text (§constraints/structured-records-no-text-stages). Proposed | `expeditions.update`, `vessels.update`, `worms.new`, `redlist.changes`, `wdpa.monthly` | 23 |
| `ocean_run` | What a run did for one source period, beside the platform's run record | every job | 6, and every route that says a `state` |

#### Columns

A key is in bold. `evidence_id` always refers to `ocean_evidence.id`.

| Table | Columns: name (type, meaning) |
|---|---|
| `ocean_evidence` | **`id`** (int). Carried: `dataset_id`, `dataset_version`, `dataset_doi`, `variables` (text, comma list), `obs_date` (date), `file_name`, `source_url`, `product_state`, `retrieved_at` (timestamptz), `size_bytes` (bigint), `sha256`; unique on `file_name`, `sha256`. Added: `kind` (`observation` or `record`), `provider_record_id` (text?), `period_start`, `period_end` (date?), `bbox` (area?), `method_version`, `climatology` (text?), `supersedes_id` (int?). `obs_date`, `dataset_doi` and `variables` become nullable for record evidence |
| `ocean_dataset` | **`provider`, `dataset_id`** (text), `title`, `doi`, `landing_url`, `licence`, `licence_url`, `credit_text`, `show` (`yes`, `conditional`, `no`, `to_verify`; default `to_verify`), `show_basis`, `cadence` (text) |
| `ocean_observation` | **`obs_date`** (date), **`cell_id`** (text, south-west corner, `+10-030`), `lat0`, `lon0` (smallint), `sst_mean` (float), `anom_mean` (float?), `n_valid` (int), `coverage` (float), `evidence_id` (int). All carried. BA-04 §14.3.1 also lists minimum, maximum and maximum anomaly. `err_mean` (float?), stored from the first load (D36; the name is RFC-003's proposal); the evidence `variables` then names `err` |
| `ocean_map_day` | **`variable`** (text), **`day`** (date), `rev` (text), `unit` (text), `climatology` (text?), `product_state` (text?), `palette_version` (text), `max_zoom` (int), `rendered_at` (timestamptz), `evidence_id` |
| `ocean_region` | **`region_id`** (text), `scheme`, `code`, `name` (provider's name), `geometry`, `min_lon`, `min_lat`, `max_lon`, `max_lat`, `evidence_id` |
| `ocean_region_value` | **`region_id`**, **`day`** (date; the first of the month for a month), **`step`** (`day` or `month`), **`variable`** (text), **`evidence_id`**, `mean`, `min`, `max` (float?), `anom_mean`, `anom_max` (float?), `coverage` (float?), `is_current` (bool). Proposed (RFC-002): monthly rows are written by the job that writes the daily ones. `err_mean` (float?, D36). Proposed (RFC-014): **`baseline`** (text) in the key, for a value that depends on the heatwave baseline (D37); empty otherwise |
| `ocean_event` | **`baseline`** (text; empty where no heatwave baseline applies, D37), **`event_id`** (text, assigned once and unique across baselines; lower-case letters, digits and hyphens), `kind`, `region_id` (text?), `other_region_ids` (json), `started_on`, `ended_on` (date?), `severity_level` (smallint?), `status`, `peak_anomaly` (float?), `peak_on` (date?), `area_km2` (float?), `lon`, `lat`, `min_lon`, `min_lat`, `max_lon`, `max_lat` (float?), `merged_into`, `split_from` (text?), `counterpart_id` (text?), `method_version`, `evidence_id`. Proposed (RFC-014): the region is a name, not part of the key, and `counterpart_id` is the event under the other baseline |
| `ocean_event_day` | **`event_id`**, **`day`**, `anomaly`, `threshold` (float), `in_event` (bool; false in the lead-in), `area_km2` (float?), `err_mean` (float?, D36), `evidence_id` |
| `ocean_climatology` | **`method_version`**, **`baseline`** (text, D37), **`doy`** (smallint), `percentile` (smallint), `file_name`, `sha256`, `built_at` (timestamptz), `evidence_id`. Proposed (RFC-014) |
| `ocean_detection_day` | **`method_version`**, **`baseline`** (text, D37), **`day`** (date), `product_state` (text?), `file_name`, `sha256`, `evidence_id`. Proposed (RFC-014) |
| `ocean_event_status` | **`id`**, `event_id`, `at` (timestamptz), `status`, `source` (text?), `evidence_id` (int?) |
| `ocean_correction` | **`id`**, `subject_kind`, `subject_id` (text), `at` (timestamptz), `field`, `old`, `new`, `reason` (text) |
| `ocean_curated_record` | **`kind`**, **`id`** (the file's slug), `subkind` (text), `lon`, `lat` (float?), `geometry` (?), `min_lon`, `min_lat`, `max_lon`, `max_lat` (float?), `depth_m` (float?), `position_precision` (text?), `date_start`, `date_end` (date?), `record_hash` (text), `import_id` (int). Proposed (RFC-004): `external_id` (text?), to match a provider's record. The platform's id, a second key (D41; `platform_id` in the file, §contracts/curated-files), gets a column when a query reads it, and none does yet (RFC-004) |
| `ocean_curated_relation` | **`from_kind`, `from_id`, `relation`, `to_kind`, `to_id`** (text). Proposed (RFC-004): `on` (date?); `to_kind` may be `region`, which is where the `place_id` of routes 4, 5 and 7 comes from |
| `ocean_import` | **`id`** (int), `commit` (text), `imported_at` (timestamptz), `status`, `counts` (json) |
| `ocean_float` | **`platform_id`** (text), **`profiled_at`** (timestamptz), `lon`, `lat`, `max_depth_m`, `evidence_id` |
| `ocean_sighting` | **`id`** (provider's occurrence id), `scientific_name`, `species_id` (text?, curated id), `lon`, `lat`, `depth_m` (?), `observed_on` (date?), `evidence_id` |
| `ocean_place_record` | **`place_id`**, `records` (int), `as_of` (date), `evidence_ids` (json) |
| `ocean_protected_area` | **`id`** (provider's id), `name`, `iucn_category` (text?), `geometry`, `min_lon`, `min_lat`, `max_lon`, `max_lat`, `evidence_id` |
| `ocean_month_item` | **`source`**, **`id`** (the provider's record id), `kind`, `on` (date), `label` (text), `old`, `new` (text?), `lon`, `lat` (float?), `url`, `atlas_kind`, `atlas_id` (text?), `evidence_id`. Proposed, and provisional until each provider's record is read |
| `ocean_run` | **`id`**, `job`, `dataset_id` (text?), `scheduled_for` (timestamptz), `attempt` (int), `started_at`, `finished_at`, `status` (`running`, `succeeded`, `failed`, `stale`), `source_period` (text), `records_written` (int), `error` (text?). Proposed (RFC-001): `newest_value_day` (date?), the newest day of value held when the run ended, which the `state` of D35 reads; `platform_run_id` (text?). Unique on `job`, `scheduled_for`, `attempt`, `source_period` (RFC-001) |

V1 has no report table (D9). Proposed (RFC-014): the licence of each
contributing OBIS dataset is stored, as a column of `ocean_sighting` or as
one `ocean_dataset` row per dataset, so non-commercial records can be
marked and removed (D16).

Routes 7, 9 and 14 ask whether a point is inside an outline. Proposed here:
`geometry` is GeoJSON in a JSON column with its bounds beside it, the bounds
narrow the rows, the extension's code tests the point, and the job computes
route 9's counts when it writes. No spatial database extension is then
needed. Open: a spatial extension instead; whether the platform's database
image carries one is not checked. The spike (RFC-017) runs one lookup.

### curated-import

How curated files reach the database. Proposed, from path to build §3.3;
RFC-004 carries them as constraints. A row holds only what a query
needs: id, kind, relations, geometry, dates. Names, text and credits
stay in files.

1. One direction: files to rows, never back. Nobody edits an imported
   row.
2. Rows hold keys, not prose.
3. A full reconcile, not an upsert: an entry deleted from the files
   disappears from the rows.
4. The import verifies: it compares counts and a hash per record with
   the files and fails on a mismatch.
5. One commit for both: the site build and the import run from the same
   commit, and route 17 reports which.
6. One id authority: the file's slug is the key and the address, and stays
   the address when the platform gives the object an id of its own (D41;
   §contracts/atlas-id).

Proposed (RFC-004): the importer is a command of the extension
(`cli_commands`, `extensions.py:220`); it reconciles in one transaction,
compares `record_hash` with a hash of the file's canonical form and rolls
back on a mismatch.

A region is not a curated record. Proposed here: the ids and names of the
region set are a committed file (§contracts/curated-files), which the check
of relations and `regions.load` both read. A route gives an event a
`place_id` only when exactly one place entry relates to its region; with none
or several it gives none, and the Place cell is plain text.

### curated-json

Authored content and attribution as structured files in the web
repository, reviewed by commit. Curated entries win over platform
records on a conflict. Locked (BA-04 §9; BA-06 §3; ADR-004).

### curated-files

One entry per kind of authored file, with the fields the mock-up's data
has today. "Required" means every record of that kind in the mock-up has
it; the schema files, their names and formats are RFC-004's. Every entry
is shown only when every fact in it has a source (ADR-011). The tables
below list the mock-up's fields; where §contracts/curated-files "The entry
as a file" proposes another shape, that is the shape proposed for the
build.

#### Catalogue entries

| Kind (mock-up source) | Required | Optional | Links by id |
|---|---|---|---|
| Asset (`assets-data.js`) | `id`, `name`, `kind` (`ship`, `hov`, `rov`, `auv`, `habitat`, `tow`), `type`, `org`, `status` (`active`, `retired`, `historic`, `commissioning`), `years`, `curio`, `lede`, `specs` [label, value], `depth` (m or null), `links` [label, url, kind], `missions` [names], `v` | `about` [], `depthNote`, `dived`, `service`, `serviceLabel`, `track`, `aboard`, `aboardNote`, `gallery` [credit ids], `videos` [title, credit, licence, source, embed, poster] | `org` to an organization; `aboard` to an asset. `missions` holds names, not ids |
| Mission (`missions-data.js`) | `id`, `name`, `kind` (`exp`, `cruise`, `prog`), `type`, `org`, `status` (`historic`, `complete`, `running`), `years`, `curio`, `lede`, `specs`, `assets` [], `links`, `v` | `orgs` [], `runBy`, `pic`, `story`: `art` [path, alt, credit], `beats` [when, title, text], `note` | `assets`, `pic` to assets; `org`, `orgs` to organizations |
| Organization (`orgs-data.js`) | `id`, `org`, `name`, `kind` (`igo`, `gov`, `inst`, `found`, `net`, `co`), `type`, `status` (`active`, `historic`), `years`, `curio`, `lede`, `specs`, `links`, `v`; a colour in `assets-data.js` | `pic`, `short` | `pic` to an asset |
| Place (`places-data.js`) | `kind` (`wreck`, `reef`, `seamount`, `migration`, `range`, `vent`, `deep`, `water`, `now`, `instrument`, `ashore`; `ridge` and `sea` in the catalogue only), `name`, `where`, `photo` [path, caption, credit], `curio`, `lede`, `facts` [label, value], `sources` [label, url], `science`, `related` | `why`, `at`, `data`, `sensitive`, `tiers`, `model`, `fleet` [], `dives` [year, name, text, asset id], `heat`, `spark`, `chart`, `dots`, `column`, `photoKey`, `sample`; for a route: `route`, `phases`, `callouts`, `mapLabels`, `size`, `months`, `pts`, `labels`, `segs` | the record's key is its id; `fleet` and `dives` to assets |
| Species (`species-data.js`) | `id`, `name`, `kind` (`fish`, `shark`, `whale`, `reptile`), `type`, `v`, `curio`, `lede`, `about` [], `specs`, `gallery`, `articles` [id, title], `links` | none | `articles` to feature articles |

`v` marks an entry whose facts are verified. It is a gate of the build,
not a label on a page. One source of any kind is enough and a primary
source is preferred; nothing in the mock-up is dropped, so a missing
source fails the build (D11).

Species are curated cards only: one for each species an article, place
or story names (owner, 2026-12-24). There is no on-demand long tail.

#### The entry as a file

Proposed (RFC-004 §2 to §5). One JSON file per entry, in a folder per kind,
named by its `id`. A record is named by `(kind, id)`; an id is unique
within its kind only.

| Field, every kind | Shape |
|---|---|
| `sources` | list of `{id, label, url, kind}` |
| Facts, replacing `specs` and `facts` | list of `{key, label, value, sources[]}`; only the `key` is referenced |
| `checked`, replacing `v` | `{on, by}` |
| `aliases` | string[] |
| `corrections` | optional list of `{at, field, reason}`; a reader sees only when the entry was last checked, and the history is in the public repository (D42) |
| `relations` | list of `{relation, to_kind, to_id, on?, note?}`, stored on one side and derived on the other |
| `platform_id` | optional string: the platform's id, a second key beside the file's slug, once the platform gives the object one. The address does not change (D41; RFC-004 §6) |

| Kind | Added | Dropped, and replaced by relations or derived |
|---|---|---|
| Place | `position {lon, lat, precision}` or `geometry` (required), `depth_m` | `at` (a pin key of the mock globe), `related`, `science`, `fleet`, `dives` |
| Species | `scientific_name` (required), optional register identifier | none |
| Asset | optional external identifier | `missions` (derived from the mission's side; a name with no entry is a fact), `org`, `aboard` |
| Organization | `colour`, optional `position` with its source | `org` |

Each kind has one descriptor, a data file: its name, sub-kinds, schema,
the facts its card shows, its tabs, which fields are translatable text and
which the import reads. One vocabulary file names each relation, the kinds
it joins and whether it is imported. Every operator is an organization entry,
a person and a partnership included (D40). Open: whether a heatwave, a float
and an institute are places (O50, set aside by the owner); whether a mission
names its places by a relation or by a `places[]` field
(§contracts/open-points).

#### Files that drive the site

| File | Shape | Status |
|---|---|---|
| Lens vocabulary (§components/science-lens) | list of `{term, match[], chapter?}`: a glossary id, the words or patterns that mark it, the id of a Science chapter. A locale other than English needs its own `match[]` | Proposed here |
| Regions (§contracts/curated-import) | list of `{region_id, scheme, code, name}` | Proposed here |

#### The Globe's authored fields

Proposed (RFC-010). A `highlights` file: `id`, the Atlas `kind` and `id`,
layer, the card's one line and picture (D17), one link. A map block on an
entry: layer, `tier_max`, track stops, `on_land`.

#### Editorial content

| Kind (mock-up source) | Required | Notes |
|---|---|---|
| Feature article (`articles-data.js`) | `kicker`, `title`, `hero` (picture id), `dek`, `body` of blocks: `scale`, `p`, `h`, `fig`, `afig`, `quote`, `plate`, `sketch`, `map`, `season`, `chart` | Keyed by its place id; facts, route and sources come from the place entry. Length and review: ADR-009 |
| Story (`stories.html`, `stories-index.html`) | title, dek, date, cover with credit, chapters with text and links, sources; a collection has title, one line, credit | No data file in the mock-up |
| Science chapter (`science.html`) | group, `id`, title, text, figure with caption, links, source line | No data file in the mock-up |
| Glossary term (`mockup.js`) | `id`, `t` (term), `d` (definition), `s` (see also) | BA-00 §7 is canonical |

Proposed (RFC-013): every article and chapter block has a stable `id`.
The file shapes of guided tours belong to RFC-008, after V1.

#### Records about pictures and graphics

| Record (mock-up source) | Required | Optional |
|---|---|---|
| Picture credit (`img/assets/credits.json`, `img/places/credits.json`), keyed by picture id | `file`, `title`, `author_or_credit`, `licence`, `licence_id` (normalised), `source_page_url`; `licence_url` where the licence asks attribution; `sha256` of the fetched file for a picture by others (D24) | `licence_url` otherwise, `non_commercial` and `no_derivatives` (each set by hand where the basis is a decision; else derived from `licence_id`), `image_url`, `caption`, `description`, `subject`, `focal` [x, y], `score`, `model_score`, `picked`, `why`, `reason`, `rejected` [page, score, reason] (ADR-007) |
| Video, on an entry | `title`, `credit`, `licence`, `licence_id`, `source`, `embed`, `poster` | `non_commercial`, `no_derivatives` |
| 3D model (after V1, D29; no file in the mock-up) | `id`, `file`, `title`, `author_or_credit`, `licence`, `licence_id`, `licence_basis`, `source_page_url` | `licence_url`, `non_commercial`, `no_derivatives` |
| Graphics, served (`data/graphics.json`), keyed by graphic id | `file`, `aspect`, `style`, `date`, `tool` (the generic word for the tool, naming no product), `reference` (what it was checked against: file, url, licence) | `name`, `sci` (scientific name), `look`, `labels`, `note`, `length_m` (length) (ADR-008) |
| Graphics, not served (`docs/recipes/house-graphics-records.json`, beside the recipe), keyed by graphic id | `prompt` (the brief), `check` (the check note), `checked_by` (the checker), `model`, `job_id` (the job), `modifications`, `reference` | none |

`sha256` is what the fetch command checks a picture by others against (D24;
§constraints/hermetic-build). The mock-up's records carry none, and most do
not record the file's own address (`image_url`): 13 of the 39 in
`img/assets/credits.json` have it and none of the 18 in
`img/places/credits.json`, counted by a script.

`licence_id`, `non_commercial` and the model record carry D16: a picture or
model under a non-commercial licence is shown, marked on its credit line
and recorded so all can be removed in one pass. A non-commercial video, and a
picture whose licence forbids derivatives, are shown like any other, and a
crop for layout is display (D48); `no_derivatives` records the second beside
`non_commercial`, so either can be found and removed (RFC-007 §3, which also
says what is refused). The served record of a drawing holds the fields of its
row above and no others. The brief, the check note, the checker, the model and
the job are in the record beside the recipe and are never served (D12, D49);
the Colophon makes one statement per section (D49). The mock-up's served file
holds these fields. The mock-up's records do not yet have `licence_id`, and 18
place pictures have no `licence_url`.

The Credits, Colophon and Library pages read generated manifests
(`images`, `links`, `sources`, `original-work`); their shapes are
RFC-007's.

### dataset-snapshot

`datasets.json`, exported by a command of its own, before the build and not
by it (§constraints/hermetic-build), so CI needs no running platform:
for each data product and record set, `provider`, `dataset_id`, `title`,
`licence`, `licence_url`, `credit_text`, `show`, `cadence`,
`landing_url` and the newest retrieval date. Decided that it is
generated, not edited (owner, 2026-12-23, OQ-51; BA-04 §4.1, §9). The
platform has no dataset records yet, so it is exported from
`ocean_dataset`. Proposed (RFC-016): the export is committed to the
repository. The file's date is as old as the export, so the Sources page takes
freshness from route 21 and shows the file's date when the route does not
answer (Proposed, RFC-014). Until the data side is built, the file's date is
the only one.

### texture-route

Ground tiles and protected-area tiles are static files under a versioned
path on the site's origin, with no route (§components/tile-set; ADR-010,
which replaces the extension static route of BA-04 §14.3; D15). The daily
map tiles are served by route 18 (D14), under an address that carries a
revision, so a tile under one `rev` never changes (RFC-011, Proposed). The
globe picture of route 22 follows the same rule.

### tile-manifest

Proposed (RFC-011). One file at a fixed address that the Globe reads at run
time. Per tile set: `name`, `version`, `format`, `min_zoom`, `max_zoom`,
`regions[]` (rectangle, `max_zoom`), `datasets[]` (`dataset_id`,
`release`, `credit_text`, `licence`, input `sha256`), `built_at`, `commit`.

### translated-unit

Proposed (RFC-013). Per translated unit: `locale`, unit key, hash of the
English source, term-file version, how it was made, tool, whether reviewed.
A unit whose hash differs from its English is stale and is not shown.

### sourced-constants

Proposed (RFC-018). Each constant the Lab uses sits beside its citation,
and Science and the Lab read one set.

### atlas-id

An Atlas object that exists in the platform uses the platform's stable
id; a Bathys-only scheme is added only for objects the platform has no
kind for and never contains the platform's repo name. Locked (BA-04
§7.1, §13.4 rules). Curated records are keyed by their file's slug
(§contracts/curated-import, rule 6). The two agree while the platform
has no kind for a curated record. When it gains one, the Bathys address stays
for ever, and the platform's id is stored beside the entry as a second key
(D41).

Atlas kinds: place, species, asset, mission, organization, person, event
(owner, 2026-12-24). Person and event are reserved kinds with no catalogue
in V1 (D6): people are named inside entries and articles; events are on
Pulse and their own page.

### open-points

Questions that change a contract and are not decided. An O-number is a row
of the owner's decisions; the others are not in that register.

| Question | Register |
|---|---|
| A heatwave, a float and an institute as places | O50 |
| Which of the two sea imagery sets ships, after a side-by-side comparison (D55) | O95 |
| The heatwave method's remaining numbers, its category scale and its region set (RFC-014) | not listed |
| Whether heatwaves are detected across the whole record since 1982, or only from the first load on (RFC-014) | O97 |
| How far back currents, chlorophyll and the other layers are loaded; D31's whole record since 1981 is the sea surface temperature record (RFC-014) | O96 |
| How an event's share picture and its preview tags reach a shared link (§contracts/event-share-picture) | not listed |
| Whether an extension's job can write the platform's run record (RFC-001) | not listed |
| A mission's places: relation `visited` (RFC-004) or a `places[]` field (findings on RFC-002 and RFC-017) | not listed |
| Which plane's database holds the `ocean` tables (§contracts/data-dictionary) | not listed |
| A spatial database extension, or point tests in the extension's code | not listed |
| Whether counts of Bathys's own runs and events need evidence (`events_open`, `changes[].count`) | not listed |
| What the condition is for a source whose `show` is `conditional` | not listed |
| Whether the pins of curated places, depth zones and dive sites come from files or routes (D8 names data layers) | not listed |

## constraints

Non-negotiables. A constraint that feels limiting is probably right;
changing one takes a new ADR that supersedes the decision behind it.

### one-way-dependency

The extension imports the platform; the platform never imports the
extension. The web app talks to the platform over HTTP. (BA-04 §1.1.)

### public-only

Bathys depends on the public platform only. No dependency on a private
repository or package, and no private data in this repository.
(BA-04 §1.1, §13.1.)

### no-accounts

Bathys has no accounts and no sign-in; everything is open. The public
edge forwards only the `ocean` routes of the platform. (Owner,
2026-12-24; ADR-003.) Proposed: it forwards `GET` under
`/api/app/ocean/` and no health, version or schema address (RFC-002), the
events' share pictures (§contracts/event-share-picture), and
on a line of its own the analytics collector, which accepts writes and is
limited per address and request size (RFC-009).

### every-fact-has-a-source

An entry is shown only when every fact in it has a source. One source of
any kind is enough, a primary source preferred. Nothing in the mock-up is
dropped, so a fact with no source, or marked "to verify" or "sample",
fails the build until it has one. A layer or figure with no source, or
with unread terms, is absent from V1 and never shown with sample data; it
stays in the plan. (Owner, 2026-12-24, D11 and D19; ADR-011.)

### hermetic-build

The build of a commit makes no network call and gives the same output each
time. What it needs from elsewhere is brought by a separate command run
before it. Proposed here.

Pictures (D24, D56): our own drawings, the owner's photographs and finished
pictures we rendered for a page are committed after their rights are checked,
a render with its sources credited. Tile sets and data grids never are
(§constraints/no-provider-data-in-repo). Other people's pictures are fetched
from their recorded source, checked against a stored checksum
(§contracts/curated-files) and kept beside the repository.

D24 and D56 cover pictures only. The dataset snapshot is exported by its own
command; committing it is RFC-016's proposal (§contracts/dataset-snapshot).

### no-provider-data-in-repo

No provider data, tile sets, data grids or data textures, and no screenshots
of other sites, are committed. A finished picture we rendered for a page from
a provider's data is ours to commit, with its sources credited, after their
rights are checked (D56; §constraints/hermetic-build). A file that matches an
ignored pattern is added on purpose, after its rights are checked.
(BA-03 §0.2.)

### no-machine-made-text

No claim, entity, event or number about the ocean is extracted from
text by a model; numbers come from data by code, and every claim is
backed by a record or a cited source. Machine translation through the
owner's own service and text drafted with a language model are allowed.
Drafted text is reviewed by the owner before it ships, and each
translated or drafted text records how it was made in its provenance
record and on the Colophon. (BA-04 §15, §17; ADR-002.)

### structured-records-no-text-stages

Expedition updates, new species, Red List changes and protected-area
changes are structured records. They go through ingest, validate and
derive only; their short text is stored and searchable. (Owner decision
D1, 2026-12-23.) The import of curated keys stores no text
(§contracts/curated-import).

### every-number-has-evidence

A value without a stored evidence record, retrieval time and raw-file
checksum is not shown and not served. (BA-04 §13.5, §14.3; BA-06 §1.)
Proposed (RFC-011): the depth the engine reads from a heightmap takes its
source from the tile manifest.

### raw-files-immutable

Raw files are stored unchanged with a checksum. A preliminary file is
never overwritten; the final file is stored beside it. (BA-04 §14.3,
§14.3.1.)

### idempotent-jobs

Every ingestion job is idempotent on re-run for the same source and
period, writes the raw file first and the derived records second, and
records its run. (BA-04 §14.2.)

### own-origin-only

The browser calls its own origin and no third party: pages, routes,
tiles and analytics all answer there, and the delivery network sits in
front of that origin without changing an address. Provider tokens stay
server-side. (BA-04 §4.1; ADR-003, ADR-010.) One exception: a video in a
gallery plays in an embedded player, which loads when the reader chooses
it (owner, 2026-12-24).

### no-browser-storage

The web app uses no cookies, no localStorage and no sessionStorage. The
quality tier is detected again on each visit. Locked (owner, 2026-12-23;
BA-04 §4.1, §20).

### rights-never-inferred

A source's `show` value and credit are "to verify" until the provider's
terms are read. Bathys shows a source only where the field allows it. It
redistributes no provider data: no downloads, no public data API, no
dataset releases (owner, 2026-12-23). (BA-03 §0.2; BA-04 §16.) Pictures,
models and records licensed for non-commercial use are shown, marked and
recorded so they can be removed in one pass (D16; BA-04 OQ-47).

### webgl2-with-fallback

WebGL 2.0 is required for the globe and the explorer. A browser without
it gets the 2D equivalent of every scene; every other surface works
without WebGL. (BA-04 §10.1.)

### performance-gate

The mobile Lighthouse score is the gating performance metric. The
gating device is a mid-range Android phone in Chrome. The globe module
is lazy-loaded and capped at 1.5 MB gzipped. (BA-04 §10.2; ADR-001.)

### decompression-tests

Decompression modules have unit tests against published dive profiles;
a deviation fails the suite. (BA-04 §5.2.)

### rtl-from-day-one

Layout uses CSS logical properties so right-to-left languages need no
layout work later (BA-04 §12.4). Fourteen locales are translated
(ADR-012). V1 goes public in English; the other thirteen follow once it is
stable (D1; BA-04 §12.1).

## stack

The technology choices. Status: Locked means an accepted ADR or an
owner-locked row of BA-04 §20; Proposed means no ADR decides it.
Versions are pinned at scaffold time, starting from the Orrery pins in
BA-04 §2.

| Area | Choice | Status | Record |
|---|---|---|---|
| Globe and explorer engine | CesiumJS, no Cesium ion | Locked | ADR-001 |
| Web framework | SvelteKit with Svelte 5 and TypeScript, Vite, `adapter-static`: the stack of the sister project Orrery | Locked | BA-04 §2.1; D23 |
| Client state | Svelte runes; display modes as an attribute on the root element | Locked | BA-04 §2.4 |
| Page rendering | Prerendered from authored files; panels call own-origin routes | Locked | ADR-003 |
| Content source | Files in the web repository, reviewed by commit | Locked | ADR-004 |
| Data store | Tables the `ocean` extension owns, in the platform's Postgres; platform content types where each fits, once they exist | Locked | ADR-005 |
| Platform language | Python extension on the platform | Locked | BA-04 §13.2 |
| Tiles | Static files on the site's origin behind a delivery network | Locked | ADR-010 |
| Daily maps | Picture tiles rendered by the daily job and served by a route | Locked | D14 |
| Protected areas | Static tiles; the shapes never reach the browser | Locked | D15 |
| Scheduling | The platform's job definitions and run records, no Prefect; a small process of ours triggers them until the platform does in its public mode | Locked | D54; RFC-001 |
| Raw data layout | Raw provider files, region aggregates in Postgres | Locked (raw, Postgres); Proposed (grids) | BA-04 §14.3 |
| Web server | nginx serving the static build and the tiles | Proposed | BA-04 §8 |
| Search | Static full-text index built with the site; platform search after V1 | Locked (V1) | D7, D27; RFC-012 |
| Translation | The owner's translation service at build time, fourteen locales | Locked | ADR-012 |
| Internationalisation library | Paraglide-js | Proposed | BA-04 §12.2 |
| Tooling | ESLint, Prettier, Vitest, Playwright, svelte-check | Proposed | BA-04 §2.3 |
| 2D analytical maps | CesiumJS 2D, MapLibre with deck.gl, or none | Open | OQ-34 |
| Charts | D3 or Observable Plot | Open | BA-04 §2.2 |
| Image delivery | Build-time image pipeline, sized WebP and AVIF, served through Cloudflare | Proposed (CDN chosen by the owner, 2026-12-23) | BA-04 §4.3 |
| Analytics | Self-hosted Umami on Bathys's own origin | Proposed | RFC-009 |
| Licences | Code MIT; Bathys's own text, stories and illustrations CC BY 4.0 | Proposed (content licence chosen by the owner, 2026-12-23) | BA-04 §10.3, `CONTENT-LICENSE.md` |
| Documentation | MkDocs Material, strict build, GitHub Pages | In place | `docs/requirements.txt` |

## map

The state board for the tech plane. When an RFC closes into an ADR, six
places change in the same commit: the new ADR file; the RFC's header
status; the RFC row below; the ADR row below; §stack if the ADR locks a
stack entry; and [the RFC index](../rfc/index.md) and [the ADR
index](index.md), which mirror these tables. `make docs-check` compares
them.

### RFCs

V1 is one release, built after the spike in three parts (D20): part 1 the
static site, part 2 the data side, part 3 the Globe. An RFC's closing slice
is the part whose gate produces its evidence; the
[definition set](../wip/2026-12-24-definition-set.md) §4 holds what each part
contains, and its assignment of RFCs to parts is a proposal. RFC-005 is not
used.

| RFC | Title | Status | Closes into | Closing slice | Questions |
|---|---|---|---|---|---|
| RFC-001 | Scheduled jobs of the extension and their run record | Draft v0.4 | ADR (pending) | Part 2, the data side; first evidence at the spike | OQ-07 |
| RFC-002 | The pages' API: conventions, errors, paging, caching, versioning | Draft v0.4 | ADR (pending) | Part 2, the data side | OQ-39 |
| RFC-003 | Observation uncertainty: stored and shown | Draft v0.3 | ADR (pending) | Part 2, the data side | OQ-40 |
| RFC-004 | The content model: kinds, relations, file schemas, the import and its rules, how a new kind is added | Draft v0.4 | ADRs (pending) | Part 1, the static site; first evidence at the spike | OQ-14, OQ-43, OQ-50 |
| RFC-006 | MCP: explain, not export (deferred) | Draft v0.2 | ADRs (pending) | After V1 | OQ-16, OQ-17 |
| RFC-007 | Provenance manifests, the licence allowlist, and the Credits, Colophon and Library pages | Draft v0.8 | ADRs (pending) | Part 1, the static site | none |
| RFC-008 | Guided tours and narration | Draft v0.4 | ADRs (pending) | After V1 | none |
| RFC-009 | Usage analytics | Draft v0.4 | ADR (pending) | Part 1, the static site | none |
| RFC-010 | Places of interest on the Globe | Draft v0.6 | ADRs (pending) | Part 3, the Globe | none |
| RFC-011 | Tiles: format, pipeline, versioned paths, cache rules | Draft v0.3 | ADR (pending) | Part 2 (daily maps) and Part 3 (ground and protected-area tiles) | OQ-33 |
| RFC-012 | Search: the static index, the platform's search, and what each covers | Draft v0.5 | ADR (pending) | Part 1, the static site | none |
| RFC-013 | Translation at build time | Draft v0.4 | ADR (pending) | After V1 | none |
| RFC-014 | Sources: each dataset, what is fetched, how often, into which table | Draft v0.4 | ADR (pending) | Part 2, the data side | OQ-26, OQ-28 to OQ-32, OQ-47 |
| RFC-015 | The web application: prerendering, routing, the shell, the globe's loading | Draft v0.6 | ADR (pending) | Part 1, the static site; first evidence at the spike | none |
| RFC-016 | Development and operations | Draft v0.4 | ADR (pending) | Part 1, the static site; first evidence at the spike | none |
| RFC-017 | The spike: one kind end to end, with an exit test of measured results | Draft v0.4 | ADR (pending) | The spike itself | none |
| RFC-018 | The Lab's engines: the instruments inside Science, and how they are tested | Draft v0.4 | ADR (pending) | Part 1, the static site | OQ-13 (decided) |

### Questions closed by a part of the build or a test

The questions of BA-04 §21.3 that a build or a measurement settles, and
those that wait on the platform. An ADR then records the result.

| Closing point | Questions |
|---|---|
| The mock-up | OQ-04 (Science Lens), OQ-34 (2D analytical maps), OQ-58 (atmosphere shader, depth-gradient material, Globe HUD) |
| Part 2, the data side | OQ-26 for OISST (storage), measured against BA-04 §14.3.1 |
| Part 3, the Globe | OQ-01 (Copernicus current field format), OQ-44 (what to keep of the water column) |
| The terrain spike | OQ-33 (terrain tile format), OQ-21 (Meshopt or Draco), OQ-23 (Gaussian splats) |
| Device tests at the first app build | OQ-57 (GPU particles), OQ-59 (phone behaviour of the explorer) |
| The source review of each source | OQ-28 to OQ-32, OQ-05 (WDPA tolerance), OQ-26 for the other sources |
| After the design tokens exist | OQ-60 (contrast audit and colour-vision tests) |
| An external dependency | OQ-48 and OQ-49 (the platform's RFC-141) |

### ADRs

| ADR | Title | Status |
|---|---|---|
| ADR-001 | CesiumJS renders the globe and the seafloor and water explorer | Accepted |
| ADR-002 | Machine translation and AI-drafted text are allowed and disclosed; claims about the ocean still come from data | Accepted |
| ADR-003 | Pages are prerendered from authored files; the browser calls its own origin only; there are no accounts | Accepted |
| ADR-004 | Curated content is written as files in the web repository and reviewed by commit | Accepted |
| ADR-005 | Data lives in tables the `ocean` extension owns, shaped to the platform's accepted design for non-text content | Accepted |
| ADR-006 | One card-and-panel pattern for every Atlas kind; the feature article is the only exception | Accepted |
| ADR-007 | A picture is chosen from scored candidates: a hero aims at 4 of 5, and a real photograph at 3 stays | Accepted |
| ADR-008 | Bathys draws in fixed house styles, and says "generated" once, on the Colophon | Accepted |
| ADR-009 | A feature article runs about 2,000 words and passes an independent scientific review before it is published | Accepted |
| ADR-010 | Tiles are static files beside the site, on the same origin, behind a delivery network | Accepted |
| ADR-011 | V1 is everything the mock-up shows, built in one pass, and shows only sourced entries | Accepted |
| ADR-012 | Fourteen languages, translated at build time by the owner's own service | Accepted |

### External dependencies

Work in the platform repository that Bathys depends on. These have no
RFC row here.

| Dependency | State | Needed by | Questions |
|---|---|---|---|
| Platform RFC-141, non-text content types: datasets, evidence, artefacts, items, places and events | Accepted 2026-12-23, not built. Extension tables are the bridge (ADR-005). Requirements: `docs/wip/2026-12-23-platform-data-types-requirements.md` | Moving `ocean` tables onto the platform | OQ-48, OQ-49 |
| Platform RFC-141 phase 1a: data jobs, the worker process and run records | Not built | The run records the jobs write (D54; RFC-001) | OQ-07 |
| Scheduling an extension's jobs in the platform's public mode | Not there (`server/app.py:929-934`, `:1032`); no issue opened | Retiring Bathys's own triggering process (D54) | OQ-07 |
| The platform's share cards for an extension's entries | There by a reading (`extensions.py:215`); how they work is not verified | The share picture of an event (D33) | none |
| Platform search over an extension's own records | Not available: the platform indexes podcast items, news items and storylines (`search/two_tier_rows.py:254-262`, `:661-665`, `:433`); an extension's route can call search (`search/capability.py:34`). Read, not run (RFC-012) | Search after V1 | none |
| Platform rename, which changes the extension group name | Not landed | One commit in the extension when it lands (D3) | none |
| The platform's MCP server and tools in the public platform | Not there: the platform's proposal for the move has status Draft (`docs/rfc/RFC-140-mcp-server-in-the-platform.md:3`) | RFC-006 | OQ-16 |

## Changelog

- v0.11 · 2026-12-25 · `map`: RFC-004 is v0.4 and RFC-015 is v0.6, after
  Science became an encyclopedia of science sections and science articles
  (D60 to D66). The nine changes they propose to `contracts` are listed in
  the findings of revision 6 and are not made here.
- v0.10 · 2026-12-25 · 1982-2011 is the default baseline and the reader's
  choice travels in the address; routes 6, 7 and 8 take `baseline` too (D59).
  `unavailable` told apart from a source that is absent (D19, D35). Curated
  files gain `platform_id` (D41) and `no_derivatives` (D48); the served and
  unserved drawing records stated as they are (D12, D49). Open points: the
  default baseline closed; O96 and O97, what D31 does not settle.
- v0.9 · 2026-12-25 · D29 to D57 where they touch the data side. New: route
  23 and `ocean_month_item` for the six-source strip (D34); a `state` on
  dated values (D35); `err` beside values (D36); the heatwave baseline as a
  parameter of routes 1, 4 and 5 and in the keys of the event, climatology
  and detection tables (D37); the event's share picture (D33). Changed: jobs
  are the platform's definitions and write its run records (D54); routes 12
  and 13 after V1 (D29); currents and chlorophyll as daily maps, the water
  column after V1 (D30); the whole record (D31); finished renders committed,
  tiles and grids never (D56); the Lab's instruments in Science (D44); open
  points closed by D40 to D43, D48, D49, D51 to D53.
- v0.8 · 2026-12-25 · The web framework is Orrery's stack (D23); pictures:
  ours committed, others fetched, checked against a stored `sha256` and kept
  beside the repository, and the credit record gains that field (D24); search
  is full text (D27).
- v0.7 · 2026-12-24 · After the independent review, with D17 to D20. New:
  the Science Lens component (D5), the hermetic-build constraint, the Lens
  vocabulary and region files, routes 21 (dataset freshness) and 22 (Pulse's
  globe picture), and the tables `ocean_climatology`, `ocean_detection_day`
  and `ocean_place_record` for the heatwave method (RFC-014) and the record
  counts. Changed: routes 1, 4, 5, 6, 7, 9 and 20 agree with the data
  dictionary; an event's key no longer holds its region; geometry, and the
  database plane as a day-one setting. Routes 12, 13, 15 and 16 wait for a
  source and lose their shapes and tables (D19). Guided tours are after V1
  (D18). The map names each RFC's part (D20).
- v0.6 · 2026-12-24 · The reference takes the owner's decisions D1 to
  D19 and the changes the draft RFCs ask for. Routes: 3 is now the daily
  map frame and 14 a point lookup with no geometry; 18 to 20 serve map
  tiles, the value under the cursor and the days held; rules for
  parameters, caps and rights. Data: `ocean_map_day`, run statuses, job
  names. New contracts: tile manifest, translated unit, sourced constants,
  open points; proposed file shape of an entry; records for video, 3D
  model and drawing. Constraints: a missing source fails the build, the
  embedded video player, non-commercial marking, English first. RFC-001
  closes at the spike. Items marked "Proposed" with an RFC are not
  decided.
- v0.5 · 2026-12-24 · The reference is brought to the decisions of
  2026-12-23 and 2026-12-24. Added: the tile set, search index,
  translation step and Lab engines; the route table, data dictionary,
  curated import and curated file shapes; the "no-accounts" and
  "every-fact-has-a-source" constraints. Tiles are static files, not an
  extension route. `map` lists RFC-001 to RFC-018 and ADR-001 to
  ADR-012; the unnumbered planned ADRs are removed; closing slices are
  parts of the one build.
- v0.4 · 2026-12-24 · ADR-002 rewrites §constraints/no-machine-made-text (machine translation and drafted text allowed, disclosed). RFC-007 (provenance manifests, licence allowlist, Credits and Colophon) RFC-008 (guided tours) RFC-009 (usage analytics) and RFC-010 (places of interest on the Globe) added to `map`.
- v0.3 · 2026-12-23 · Owner decision: Bathys is not an API hub. RFC-005
  (dataset releases) is removed; RFC-002 is re-scoped to the internal
  API contract for Bathys's own pages; RFC-006 becomes "MCP: explain,
  not export". The "read-api" component and the "rights-never-inferred"
  constraint are reworded.
- v0.2 · 2026-12-23 · After the owner's walk-through of the open
  questions: the "no-browser-storage" constraint, the image-delivery and
  licence stack rows, and the table of questions closed by a slice or
  a test. The RFC backlog is unchanged; every §21.1 question names its
  RFC.
- v0.1 · 2026-12-23 · Created from BA-04. Components, contracts,
  constraints and stack drafted from the concept package; ADR-001 is
  the only accepted ADR; the initial RFC backlog is derived from the
  "likely RFC" questions of BA-04 §21.1.
