# BA_TA — Technical reference

> **Status** · v0.5 · 2026-12-24  
> **Mode** · Reference. Read by linking into a section, never end to end.  
> **Sources** · BA-04 Technical Architecture, BA-06 Provenance, the
> [path to build](../wip/2026-12-24-path-to-build.md), ADR-001 to ADR-012,
> the mock-up in `web/mockup/`, prototype 02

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
| Proposed | Written here or in the concept package, no ADR yet |
| Open | Not decided |
| In place | Exists in the repository |

Claims about the platform's code cite a file and line of the public
platform repository at commit `d518d9317`, or say "not verified".
Nothing has been run for this version. V1 is everything the mock-up
shows, built in one pass (owner, 2026-12-24).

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
| Jobs | Fetch, aggregate and detect, per source. Only `oisst.daily` exists (prototype 02); the others are named by RFC-014 | `job_kinds` (`extensions.py:219`) |
| Import command | Loads the keys of curated records (§contracts/curated-import) | `cli_commands` (`extensions.py:220`) |
| Credits export | Writes `datasets.json` for the site build (§contracts/dataset-snapshot) | `cli_commands` (`extensions.py:220`) |

Open (RFC-001): the process that runs scheduled jobs and the run record.
The platform's scheduler is built only when the jobs API is on
(`server/app.py:1032`), and a public deployment forces that off
(`server/app.py:929-934`). RFC-141's answer is a separate worker, not
built.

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

### globe-engine

CesiumJS renders the globe and the seafloor and water explorer, with no
Cesium ion: terrain and imagery are self-hosted. Locked, ADR-001. The
terrain tile format is open (RFC-011).

### tile-set

The Globe's ground: imagery, heights and land relief as static files
under a versioned path on the site's own origin, served by the web
server with long-lived cache headers, with a content delivery network in
front. Locked (owner, 2026-12-24; ADR-010). No extension route serves
tiles. A batch pipeline, carried from prototype 01, cuts them from the
raw store. Format, path scheme and cache rules: RFC-011.

### rendered-assets

Every other file Bathys renders from data or draws: renders, route maps,
illustrations, sized picture variants. They are static files with a
provenance record. Open: whether a daily map layer (temperature,
anomaly) or a water-column cut is a rendered file or is drawn in the
browser from a route, and how a file written after the site is built
reaches the origin (RFC-011, RFC-015).

### search-index

A static index of the curated content, built with the site: name, one
line, address and kind per entry, including glossary terms and data
sources. It needs no route. Proposed (path to build §3.2; RFC-012).

Decided (owner, 2026-12-24): V1 search is this static index. Platform
search over places and events that come from data follows when the
platform can index an extension's content; by two readings of the
platform (path to build §3.4, not verified here) it cannot today.

### translation-step

A build-time step that translates authored text into fourteen locales
through the owner's own translation service, with the glossary as fixed
terms; Serbian in Cyrillic. No translation runs at page view and no
translated prose enters the database. Locked (ADR-002, ADR-012). Open
(RFC-013): what is translated when, fallback, and data-derived labels
such as region and event names.

### decompression-engine

Client-side TypeScript modules in the web app (ZHL-16C, VPM-B, RGBM,
Haldane 1908), independent of the platform, stateless, validated
against published profiles. Locked (BA-04 §5). The decompression
simulator waits for the validation of the reference engine (owner,
2026-12-23, OQ-13). It is one of the Lab engines.

### lab-engines

The Lab's tools run in the browser from constants in the code and call
no route: light at depth, pressure at depth, and later the
decompression simulator. How each is tested: RFC-018.

### raw-store

Immutable, checksummed raw provider files on disk or object storage.
Everything derived rebuilds from it. Locked (BA-04 §14.3). No provider
data is committed to the repository.

### stack-folder

`stack/`: a lock file pinning the platform commit, the compose stack and
the stack tests. No product code. Proposed folder (BA-04 §13.1). It does
not exist yet. The public edge forwards only the extension's routes of
the platform (owner, 2026-12-24).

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
without evidence is not shown. Two locator shapes: observation (dataset,
product version, variable, time, area) and record (provider, record id,
retrieval time, checksum of the raw file). Every evidence record also
carries `product_state` (`preliminary` or `final`) where a source has
both. The rule is locked; the shapes are proposed (BA-04 §13.5, BA-06
§3.5) and follow the platform's RFC-141 §4 where it defines a field.

A route returns the evidence inline, once per response, and each value
points to it by `evidence_id`. There is no separate evidence route.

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
| `provider_record_id` | string, nullable |
| `file_name`, `source_url` | string |
| `product_state` | `preliminary` or `final`, nullable |
| `retrieved_at` | datetime |
| `size_bytes` | int |
| `sha256` | string |

### read-api

The internal contract between the platform and Bathys's own pages
(owner, 2026-12-23: Bathys is not an API hub, so no public data API).
The web app reads through the platform's app plane, where the `ocean`
routes mount under `/api/app/ocean` (`server/app.py:303-323`;
`extensions.py:49`). On that plane an extension's router mounts with no
authorisation gate added (`server/app.py:315-316`). Locked as a surface
(BA-04 §16.1). Conventions, errors, paging, caching headers and
versioning are open (RFC-002). Today only Bathys's own pages call it;
whether anyone else may is decided later (OQ-15).

### route-table

Every route of the `ocean` extension that a page calls. Proposed: the
paths and shapes follow the mock-up and RFC-002 may rename them. All are
`GET`, under `/api/app/ocean`, and called at run time from the browser.
No page needs a route at build time. A part of a page that is served
from files has no route: articles, Science, glossary, Atlas card text,
pictures and links between curated entries, species cards, stories and
tours, organizations, the Lab, Credits, Colophon and Library.

Type notation: `?` means nullable, `[]` a list. A response that carries
values also carries `evidence: Evidence[]`
(§contracts/evidence-record).

Cache column: how often the answer can change. Headers are RFC-002's.

| # | Path | Called by | Reads | Changes |
|---|---|---|---|---|
| 1 | `/today` | Pulse headline figures; home, "The ocean today" | `ocean_region_value`, `ocean_event` | daily |
| 2 | `/series/{series_id}` | Home record since 1981; Pulse, "This month in the ocean" | `ocean_region_value` | daily |
| 3 | `/oisst/{day}` | Pulse anomaly map; Globe temperature and anomaly layers, time scrubber | `ocean_observation` | when a day is written or superseded |
| 4 | `/events` | Pulse events table; Globe events, heatwave and bleaching layers; home pin | `ocean_event`, `ocean_region` | daily |
| 5 | `/events/{event_id}` | Event page | `ocean_event`, `ocean_event_day`, `ocean_event_status`, `ocean_correction` | daily |
| 6 | `/changes` | Home, "Changed in the data" | `ocean_run`, `ocean_event_status`, `ocean_correction` | daily |
| 7 | `/places/{place_id}/today` | Place page, "Here today"; Globe side panel | `ocean_curated_record`, `ocean_observation`, `ocean_protected_area`, `ocean_event` | daily |
| 8 | `/places/{place_id}/timeline` | Place page timeline | `ocean_event`, `ocean_curated_relation` | daily |
| 9 | `/places/records` | Place page record count; Atlas index, "Records" column | `ocean_sighting`, `ocean_curated_record` | weekly |
| 10 | `/layers/floats` | Globe Argo floats layer | `ocean_float` | daily |
| 11 | `/layers/sightings` | Globe biodiversity layer | `ocean_sighting` | weekly |
| 12 | `/layers/wrecks` | Globe wreck records | `ocean_wreck` | on refresh |
| 13 | `/layers/vents` | Globe vent records | `ocean_vent` | on refresh |
| 14 | `/layers/protected-areas` | Globe protected areas layer | `ocean_protected_area` | monthly |
| 15 | `/layers/vessels` | Globe research vessels layer; home vessel pin | `ocean_vessel_position` | open (no source) |
| 16 | `/assets/{asset_id}/track` | Asset panel, "Where it has been" | `ocean_vessel_position` | open (no source) |
| 17 | `/release` | The deploy check that site and rows come from one commit | `ocean_import` | on import |

#### Response shapes

| # | Parameters | Response fields |
|---|---|---|
| 1 | none | `figures[]`: `key` (`sst_anomaly`, `heatwave_area_share`, `bleaching_alerts`, `arctic_ice_extent`) string, `value` number, `unit` string, `delta` number?, `delta_basis` (`week` or `climatology`)?, `as_of` date, `dataset_id` string, `evidence_id` int[]; `events_open` int |
| 2 | path `series_id` (`sst_anomaly_global`); `from` date?, `to` date? | `series_id` string, `variable` string, `unit` string, `climatology` string, `points[]`: `day` date, `value` number, `product_state` string?, `evidence_id` int |
| 3 | path `day` date; `cell` string? or `lat_min`, `lat_max`, `lon_min`, `lon_max` int? | `date` date, `cell_deg` int, `count` int, `cells[]`: `cell_id` string, `lat0` int, `lon0` int, `sst_mean` number, `anom_mean` number?, `n_valid` int, `coverage` number, `evidence_id` int |
| 4 | `status` (`open` or `all`)?, `kind`?, `day` date? | `count` int, `events[]`: `id` string, `kind` (`marine_heatwave`, `bleaching_alert`, `tropical_cyclone`), `region_id` string, `region_name` string, `place_id` string?, `lon` number, `lat` number, `since` date, `until` date?, `day_count` int, `severity_level` int?, `status` (`detected`, `confirmed`, `retracted`), `evidence_id` int[] |
| 5 | path `event_id` | the fields of one row of 4, plus `peak_anomaly` number?, `peak_day` date?, `area_km2` number?, `as_of` date, `method_version` string, `climatology` string?, `days[]`: `day` date, `anomaly` number, `threshold` number; `verification[]`: `at` date, `status` string, `source` string?; `corrections[]`: `at` date, `field` string, `old` string, `new` string, `reason` string |
| 6 | `limit` int? | `changes[]`: `at` datetime, `kind` (`ingest`, `event_detected`, `correction`), `dataset_id` string?, `count` int?, `event_id` string?, `region_name` string?, `status` string? |
| 7 | path `place_id` | `as_of` date, `surface_anomaly` number?, `surface_evidence_id` int?, `bottom_temperature` number?, `bottom_evidence_id` int?, `protected` bool?, `protected_evidence_id` int?, `event_ids` string[] |
| 8 | path `place_id` | `entries[]`: `day` date, `kind` (`event`, `mission`), `ref_id` string, `evidence_id` int? |
| 9 | `place_id`? (all places when absent) | `places[]`: `place_id` string, `records` int, `as_of` date, `evidence_id` int[] |
| 10 | `bbox` string? | `floats[]`: `platform_id` string, `profiled_at` datetime, `lon` number, `lat` number, `max_depth_m` number?, `evidence_id` int |
| 11 | `bbox` string?, `species_id` string? | `sightings[]`: `id` string, `species_id` string?, `scientific_name` string, `lon` number, `lat` number, `depth_m` number?, `observed_on` date?, `evidence_id` int |
| 12 | `bbox` string? | `wrecks[]`: `id` string, `name` string?, `lon` number, `lat` number, `depth_m` number?, `position_precision` string, `evidence_id` int |
| 13 | `bbox` string? | `vents[]`: `id` string, `name` string?, `lon` number, `lat` number, `depth_m` number?, `evidence_id` int |
| 14 | `bbox` string, `zoom` int | `areas[]`: `id` string, `name` string, `iucn_category` string?, `geometry` GeoJSON, `evidence_id` int |
| 15 | `bbox` string? | `vessels[]`: `asset_id` string, `lon` number, `lat` number, `at` datetime, `evidence_id` int |
| 16 | path `asset_id`; `from` date?, `to` date? | `asset_id` string, `points[]`: `at` datetime, `lon` number, `lat` number, `evidence_id` int |
| 17 | none | `commit` string, `imported_at` datetime, `counts[]`: `kind` string, `records` int |

#### Open points of the routes

| Routes | Open |
|---|---|
| 3 | The mock-up captions the map at 0.25°; the tables hold 5° cells. What the ranges "30 d", "1 y" and "Since 1981" draw is not defined |
| 4, 5 | The heatwave baseline: the event page shows 1982–2011, the glossary and BA-04 §3.1 say 1971–2000 |
| 7 | No source is chosen for bottom-water temperature |
| 8 | The mock-up's timeline entries are authored sentences. Rows hold no prose, so the text of a `mission` entry comes from its file; whether authored entries live in the place file instead is open |
| 14 | BA-04 §3.5 (locked) serves protected areas as region tiles and offers no way to fetch the shapes as data. This route does. Open until squared (RFC-011, RFC-014) |
| 15, 16 | No position feed or track source is read (OQ-32) |
| 2, 12, 13 | Sources for global series, wrecks and vents are RFC-014's |

Shown in the mock-up and without a route:

- "Spot an error?" sends a report. It ships in V1 (OQ-41); where it
  goes is open.
- The currents, chlorophyll and water-column views on the Globe. Every
  Globe layer comes from a route (owner, 2026-12-24); their routes are
  added here once RFC-014 names the sources.
- The "Expeditions over time" chart on the Atlas index: no source is
  named.

### data-dictionary

The extension's tables. Proposed, except that `ocean_evidence` and
`ocean_observation` exist in prototype 02 and are carried over
(`ocean_proto/tables.py`, migration `ocean_0001_oisst`). Tables are
named with the module prefix and no schema, and are reached through
SQLAlchemy Core only (`extensions.py:153-170`). Columns follow the
platform's RFC-141 shapes where it has one, so rows can move without
changing ids (ADR-005). "New" jobs are named by RFC-001 and RFC-014.

| Table | Holds | Written by | Read by routes |
|---|---|---|---|
| `ocean_evidence` | Where each value came from | every job | every route with values |
| `ocean_dataset` | One row per data product or record set, with its rights | operator command; a job adds the row | all, for credit; the export |
| `ocean_observation` | Daily values per 5° cell | `oisst.daily` | 3, 7 |
| `ocean_region` | Named seas, reef regions, global and Arctic areas | region load (new) | 4, 5 |
| `ocean_region_value` | Daily series per region | aggregation jobs (new) | 1, 2 |
| `ocean_event` | Heatwaves, bleaching alerts, storms | detection and feed jobs (new) | 1, 4, 5, 7, 8 |
| `ocean_event_day` | An event day by day | detection jobs (new) | 5 |
| `ocean_event_status` | Verification history | jobs, operator | 5, 6 |
| `ocean_correction` | Corrections shown on a record | operator | 5, 6 |
| `ocean_curated_record` | Keys of curated records | import command | 7, 9 |
| `ocean_curated_relation` | Links between records by id | import command | 8 |
| `ocean_import` | One row per import run | import command | 17 |
| `ocean_float` | Argo float positions and profile times | floats job (new) | 10 |
| `ocean_sighting` | Species occurrence records, in Darwin Core terms | occurrences job (new) | 9, 11 |
| `ocean_wreck` | Wreck records from a data source | records job (new) | 12 |
| `ocean_vent` | Vent records from a data source | records job (new) | 13 |
| `ocean_protected_area` | Protected-area outlines | records job (new) | 7, 14 |
| `ocean_vessel_position` | Research vessel positions and tracks | positions job (new) | 15, 16 |
| `ocean_run` | Run records, until the platform's exist | every job | 6 |

#### Columns

A key is in bold. `evidence_id` always refers to `ocean_evidence.id`.

| Table | Columns: name (type, meaning) |
|---|---|
| `ocean_evidence` | **`id`** (int). Carried: `dataset_id`, `dataset_version`, `dataset_doi`, `variables` (text, comma list), `obs_date` (date), `file_name`, `source_url`, `product_state`, `retrieved_at` (timestamptz), `size_bytes` (bigint), `sha256`; unique on `file_name`, `sha256`. Added: `kind` (`observation` or `record`), `provider_record_id` (text?), `period_start`, `period_end` (date?), `bbox` (area?), `method_version`, `climatology` (text?), `supersedes_id` (int?). `obs_date`, `dataset_doi` and `variables` become nullable for record evidence |
| `ocean_dataset` | **`provider`, `dataset_id`** (text), `title`, `doi`, `landing_url`, `licence`, `licence_url`, `credit_text`, `show` (`yes`, `conditional`, `no`, `to_verify`; default `to_verify`), `show_basis`, `cadence` (text) |
| `ocean_observation` | **`obs_date`** (date), **`cell_id`** (text, south-west corner, `+10-030`), `lat0`, `lon0` (smallint), `sst_mean` (float), `anom_mean` (float?), `n_valid` (int), `coverage` (float), `evidence_id` (int). All carried. BA-04 §14.3.1 also lists minimum, maximum and maximum anomaly |
| `ocean_region` | **`region_id`** (text), `scheme`, `code`, `name` (provider's name), `geometry`, `evidence_id` |
| `ocean_region_value` | **`region_id`**, **`day`** (date), **`variable`** (text), **`evidence_id`**, `mean`, `min`, `max` (float?), `anom_mean`, `anom_max` (float?), `coverage` (float?), `is_current` (bool) |
| `ocean_event` | **`event_id`** (text: authority, kind, region, start), `kind`, `region_id`, `started_on`, `ended_on` (date?), `severity_level` (smallint?), `status`, `peak_anomaly` (float?), `peak_on` (date?), `area_km2` (float?), `lon`, `lat`, `method_version`, `climatology` (text?), `evidence_id` |
| `ocean_event_day` | **`event_id`**, **`day`**, `anomaly`, `threshold` (float), `evidence_id` |
| `ocean_event_status` | **`id`**, `event_id`, `at` (timestamptz), `status`, `source` (text?), `evidence_id` (int?) |
| `ocean_correction` | **`id`**, `subject_kind`, `subject_id` (text), `at` (timestamptz), `field`, `old`, `new`, `reason` (text) |
| `ocean_curated_record` | **`kind`**, **`id`** (the file's slug), `subkind` (text), `lon`, `lat` (float?), `geometry` (?), `depth_m` (float?), `position_precision` (text?), `date_start`, `date_end` (date?), `record_hash` (text), `import_id` (int) |
| `ocean_curated_relation` | **`from_kind`, `from_id`, `relation`, `to_kind`, `to_id`** (text) |
| `ocean_import` | **`id`** (int), `commit` (text), `imported_at` (timestamptz), `status`, `counts` (json) |
| `ocean_float` | **`platform_id`** (text), **`profiled_at`** (timestamptz), `lon`, `lat`, `max_depth_m`, `evidence_id` |
| `ocean_sighting` | **`id`** (provider's occurrence id), `scientific_name`, `species_id` (text?, curated id), `lon`, `lat`, `depth_m` (?), `observed_on` (date?), `evidence_id` |
| `ocean_wreck`, `ocean_vent` | **`id`** (text), `name` (text?), `lon`, `lat`, `depth_m` (?), `position_precision` (wrecks), `evidence_id` |
| `ocean_protected_area` | **`id`** (provider's id), `name`, `iucn_category` (text?), `geometry`, `evidence_id` |
| `ocean_vessel_position` | **`asset_id`** (curated id), **`at`** (timestamptz), `lon`, `lat`, `evidence_id` |
| `ocean_run` | **`id`**, `job`, `scheduled_for` (timestamptz), `attempt` (int), `started_at`, `finished_at`, `status`, `source_period` (text), `records_written` (int), `error` (text?) |

No report table exists for "Spot an error?" until its destination is
decided. Geometry type (and whether a spatial database extension is
needed) is open (RFC-004, RFC-010).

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
6. One id authority: the file's slug is the key and the address. Open
   against §contracts/atlas-id.

### curated-json

Authored content and attribution as structured files in the web
repository, reviewed by commit. Curated entries win over platform
records on a conflict. Locked (BA-04 §9; BA-06 §3; ADR-004).

### curated-files

One entry per kind of authored file, with the fields the mock-up's data
has today. "Required" means every record of that kind in the mock-up has
it; the schema files, their names and formats are RFC-004's. Every entry
is shown only when every fact in it has a source (ADR-011).

#### Catalogue entries

| Kind (mock-up source) | Required | Optional | Links by id |
|---|---|---|---|
| Asset (`assets-data.js`) | `id`, `name`, `kind` (`ship`, `hov`, `rov`, `auv`, `habitat`, `tow`), `type`, `org`, `status` (`active`, `retired`, `historic`, `commissioning`), `years`, `curio`, `lede`, `specs` [label, value], `depth` (m or null), `links` [label, url, kind], `missions` [names], `v` | `about` [], `depthNote`, `dived`, `service`, `serviceLabel`, `track`, `aboard`, `aboardNote`, `gallery` [credit ids], `videos` [title, credit, licence, source, embed, poster] | `org` to an organization; `aboard` to an asset. `missions` holds names, not ids |
| Mission (`missions-data.js`) | `id`, `name`, `kind` (`exp`, `cruise`, `prog`), `type`, `org`, `status` (`historic`, `complete`, `running`), `years`, `curio`, `lede`, `specs`, `assets` [], `links`, `v` | `orgs` [], `runBy`, `pic`, `story`: `art` [path, alt, credit], `beats` [when, title, text], `note` | `assets`, `pic` to assets; `org`, `orgs` to organizations |
| Organization (`orgs-data.js`) | `id`, `org`, `name`, `kind` (`igo`, `gov`, `inst`, `found`, `net`, `co`), `type`, `status` (`active`, `historic`), `years`, `curio`, `lede`, `specs`, `links`, `v`; a colour in `assets-data.js` | `pic`, `short` | `pic` to an asset |
| Place (`places-data.js`) | `kind` (`wreck`, `reef`, `seamount`, `migration`, `range`, `vent`, `deep`, `water`, `now`, `instrument`, `ashore`; `ridge` and `sea` in the catalogue only), `name`, `where`, `photo` [path, caption, credit], `curio`, `lede`, `facts` [label, value], `sources` [label, url], `science`, `related` | `why`, `at`, `data`, `sensitive`, `tiers`, `model`, `fleet` [], `dives` [year, name, text, asset id], `heat`, `spark`, `chart`, `dots`, `column`, `photoKey`, `sample`; for a route: `route`, `phases`, `callouts`, `mapLabels`, `size`, `months`, `pts`, `labels`, `segs` | the record's key is its id; `fleet` and `dives` to assets |
| Species (`species-data.js`) | `id`, `name`, `kind` (`fish`, `shark`, `whale`, `reptile`), `type`, `v`, `curio`, `lede`, `about` [], `specs`, `gallery`, `articles` [id, title], `links` | none | `articles` to feature articles |

`v` marks an entry whose facts are verified. V1 ships no entry without
sources, so `v` is a gate of the build, not a label on a page.

Species are curated cards only: one for each species an article, place
or story names (owner, 2026-12-24). There is no on-demand long tail.

#### Editorial content

| Kind (mock-up source) | Required | Notes |
|---|---|---|
| Feature article (`articles-data.js`) | `kicker`, `title`, `hero` (picture id), `dek`, `body` of blocks: `scale`, `p`, `h`, `fig`, `afig`, `quote`, `plate`, `sketch`, `map`, `season`, `chart` | Keyed by its place id; facts, route and sources come from the place entry. Length and review: ADR-009 |
| Story (`stories.html`, `stories-index.html`) | title, dek, date, cover with credit, chapters with text and links, sources; a collection has title, one line, credit | No data file in the mock-up |
| Tour (`tour.js`) | episodes: hero id, title, caption lines | The episode, stage and audio files are RFC-008's |
| Science chapter (`science.html`) | group, `id`, title, text, figure with caption, links, source line | No data file in the mock-up |
| Glossary term (`mockup.js`) | `id`, `t` (term), `d` (definition), `s` (see also) | BA-00 §7 is canonical |

#### Records about pictures and graphics

| Record (mock-up source) | Required | Optional |
|---|---|---|
| Picture credit (`img/assets/credits.json`, `img/places/credits.json`), keyed by picture id | `file`, `title`, `author_or_credit`, `licence`, `source_page_url` | `licence_url`, `image_url`, `caption`, `subject`, `focal` [x, y], `score`, `model_score`, `picked`, `why`, `rejected` [page, score, reason] (ADR-007) |
| Graphics (`data/graphics.json`), keyed by graphic id | `file`, `aspect`, `style`, `tool`, `model`, `job_id`, `date`, `prompt`, `modifications`, `reference` (file, url, licence), `check`, `checked_by` | `name`, `sci`, `look`, `labels`, `note`, `length_m` (ADR-008) |

The Credits, Colophon and Library pages read generated manifests
(`images`, `links`, `sources`, `original-work`); their shapes are
RFC-007's.

### dataset-snapshot

`datasets.json`, exported at build time so CI needs no running platform:
for each data product and record set, `provider`, `dataset_id`, `title`,
`licence`, `licence_url`, `credit_text`, `show`, `cadence`,
`landing_url` and the newest retrieval date. Decided that it is
generated, not edited (owner, 2026-12-23, OQ-51; BA-04 §4.1, §9). The
platform has no dataset records yet, so it is exported from
`ocean_dataset`. Open: the Sources page shows freshness, which a
build-time file holds only as of the build (RFC-007).

### texture-route

No route serves tiles or rendered textures. They are static files under
a versioned path on the site's origin (§components/tile-set; ADR-010,
which replaces the extension static route of BA-04 §14.3). Open: daily
layers (§components/rendered-assets).

### atlas-id

An Atlas object that exists in the platform uses the platform's stable
id; a Bathys-only scheme is added only for objects the platform has no
kind for and never contains the platform's repo name. Locked (BA-04
§7.1, §13.4 rules). Curated records are keyed by their file's slug
(§contracts/curated-import, rule 6). The two agree while the platform
has no kind for a curated record. Which wins when it gains one is open.

Atlas kinds: place, species, asset, mission, organization, person, event
(owner, 2026-12-24).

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
2026-12-24; ADR-003.)

### every-fact-has-a-source

An entry is shown only when every fact in it has a source. A fact marked
"to verify" or "sample" keeps its entry out of the build. (Owner,
2026-12-24; ADR-011.)

### no-provider-data-in-repo

No provider data, derived tiles, generated textures or screenshots of
other sites are committed. A file that matches an ignored pattern is
added on purpose, after its rights are checked. (BA-03 §0.2.)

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
server-side. (BA-04 §4.1; ADR-003, ADR-010.) Open: the mock-up's video
tab would load a third-party player on a press.

### no-browser-storage

The web app uses no cookies, no localStorage and no sessionStorage. The
quality tier is detected again on each visit. Locked (owner, 2026-12-23;
BA-04 §4.1, §20).

### rights-never-inferred

A source's `show` value and credit are "to verify" until the provider's
terms are read. Bathys shows a source only where the field allows it. It
redistributes no provider data: no downloads, no public data API, no
dataset releases (owner, 2026-12-23). (BA-03 §0.2; BA-04 §16.)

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
layout work later (BA-04 §12.4). Fourteen locales are translated at
build time (ADR-012). Open: whether V1 goes public in English only
first (BA-04 §12.1).

## stack

The technology choices. Status: Locked means an accepted ADR or an
owner-locked row of BA-04 §20; Proposed means no ADR decides it.
Versions are pinned at scaffold time, starting from the Orrery pins in
BA-04 §2.

| Area | Choice | Status | Record |
|---|---|---|---|
| Globe and explorer engine | CesiumJS, no Cesium ion | Locked | ADR-001 |
| Web framework | SvelteKit with Svelte 5 and TypeScript, Vite, `adapter-static` | Locked | BA-04 §2.1 |
| Client state | Svelte runes; display modes as an attribute on the root element | Locked | BA-04 §2.4 |
| Page rendering | Prerendered from authored files; panels call own-origin routes | Locked | ADR-003 |
| Content source | Files in the web repository, reviewed by commit | Locked | ADR-004 |
| Data store | Tables the `ocean` extension owns, in the platform's Postgres; platform content types where each fits, once they exist | Locked | ADR-005 |
| Platform language | Python extension on the platform | Locked | BA-04 §13.2 |
| Tiles | Static files on the site's origin behind a delivery network | Locked | ADR-010 |
| Scheduling | The platform scheduler, no Prefect; the worker process is open | Proposed | RFC-001 |
| Raw data layout | Raw provider files, region aggregates in Postgres | Locked (raw, Postgres); Proposed (grids) | BA-04 §14.3 |
| Web server | nginx serving the static build and the tiles | Proposed | BA-04 §8 |
| Search | Static index built with the site; platform search open | Proposed | RFC-012 |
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

V1 is built in one pass (owner, 2026-12-24), which amends decision D2 on
slices. An RFC's closing slice is the named part of that build whose
gate produces its evidence. RFC-005 is not used.

| RFC | Title | Status | Closes into | Closing slice | Questions |
|---|---|---|---|---|---|
| RFC-001 | Scheduled jobs of the extension and their run record | Planned, wave 2 | ADR (pending) | The part that builds it (not yet named) | OQ-07 |
| RFC-002 | The pages' API: conventions, errors, paging, caching, versioning | Planned, wave 2 | ADR (pending) | The part that builds it (not yet named) | OQ-39 |
| RFC-003 | Observation uncertainty: stored and shown | Planned, wave 3 | ADR (pending) | The part that builds it (not yet named) | OQ-40 |
| RFC-004 | The content model: kinds, relations, file schemas, the import and its rules, how a new kind is added | Planned, wave 2 | ADRs (pending) | The spike (RFC-017), its first closing evidence | OQ-14, OQ-43, OQ-50 |
| RFC-006 | MCP: explain, not export (deferred) | Planned, wave 3 | ADRs (pending) | The part that builds it (not yet named) | OQ-16, OQ-17 |
| RFC-007 | Provenance manifests, the licence allowlist, and the Credits, Colophon and Library pages | Draft v0.3 | ADRs (pending) | The part that builds it (not yet named) | none |
| RFC-008 | Guided tours and narration | Draft v0.2 | ADRs (pending) | The part that builds it (not yet named) | none |
| RFC-009 | Usage analytics | Draft v0.1 | ADR (pending) | The part that builds it (not yet named) | none |
| RFC-010 | Places of interest on the Globe, with the side panel | Draft v0.3 | ADRs (pending) | The part that builds it (not yet named) | none |
| RFC-011 | Tiles: format, pipeline, versioned paths, cache rules | Planned, wave 2 | ADR (pending) | The part that builds it (not yet named) | OQ-33 |
| RFC-012 | Search: the static index, the platform's search, and what each covers | Planned, wave 2 | ADR (pending) | The part that builds it (not yet named) | none |
| RFC-013 | Translation at build time | Planned, wave 3 | ADR (pending) | The part that builds it (not yet named) | none |
| RFC-014 | Sources: each dataset, what is fetched, how often, into which table | Planned, wave 2 | ADR (pending) | The part that builds it (not yet named) | OQ-26, OQ-28 to OQ-32, OQ-47 |
| RFC-015 | The web application: prerendering, routing, the shell, the globe's loading | Planned, wave 2 | ADR (pending) | The part that builds it (not yet named) | none |
| RFC-016 | Development and operations | Planned, wave 3 | ADR (pending) | The part that builds it (not yet named) | none |
| RFC-017 | The spike: one kind end to end, with an exit test of measured results | Planned, wave 2 | ADR (pending) | The spike itself | none |
| RFC-018 | The Lab's engines: what runs in the browser and how it is tested | Planned, wave 3 | ADR (pending) | The part that builds it (not yet named) | OQ-13 |

### Questions closed by a part of the build or a test

The questions of BA-04 §21.3 that a build or a measurement settles, and
those that wait on the platform. An ADR then records the result.

| Closing point | Questions |
|---|---|
| The mock-up | OQ-04 (Science Lens), OQ-34 (2D analytical maps), OQ-58 (atmosphere shader, depth-gradient material, Globe HUD) |
| The data part of the build | OQ-26 for OISST (storage), measured against BA-04 §14.3.1 |
| The explorer part of the build | OQ-01 (Copernicus current field format), OQ-44 (what to keep of the water column) |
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
| ADR-007 | A picture is chosen from scored candidates, and a hero scores 4 or 5 of 5 | Accepted |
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
| Platform RFC-141 phase 1a: data jobs, the worker process and run records | Not built | Every scheduled job, or an interim way to run them (RFC-001) | OQ-07 |
| Platform search over an extension's items | Not available (path to build §3.4; not verified here) | RFC-012 | none |
| Platform rename, which changes the extension group name | Not landed | One commit in the extension when it lands (D3) | none |
| The platform's MCP server and tools in the public platform | Not verified | RFC-006 | OQ-16 |

## Changelog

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
