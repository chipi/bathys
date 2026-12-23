# Requirements: non-text content types on the platform

> Working note · 2026-12-23 · Bathys's requirements for a platform RFC on
> non-text content types. The owner approved the RFC on 2026-12-23; the
> platform's maintainers draft the design and schedule it. General, not
> ocean-specific: ocean is the first user, the way news was the first second
> text type.
>
> Platform base for every file:line below: `podcast_scraper` commit `66fab51`.

## 1. Why

Not everything is text. Bathys models ocean measurements, places and events
as content types (owner, 2026-12-23), and the platform should treat
non-text items as a normal case, not an extension's private tables. Today
three accepted decisions assume text:

- the entry point is text-in: a transport returns text with metadata
  (ADR-177 decision 2 and 4);
- evidence is a character range in a named document of the item, always
  (ADR-178);
- shared reads default to podcast items (ADR-177 decision 8).

ADR-181 already fits data items: shared fields on the shared item table,
a type's own fields in its own module table keyed by the item.

## 2. The first data types (examples, not the design)

| Type | One item is | Volume |
|---|---|---|
| Observation series | one dataset × variable × day (file grain, owner 2026-12-23), e.g. NOAA OISST anomaly on 2026-12-20; the cell values are rows in the type's own table | 365 items a year per variable; 2,028 cell rows a day (measured in prototype 02), about 740,000 value rows a year per variable |
| Place | a 5° grid cell, an IHO sea area, a site (trench, vent, reef), with geometry | thousands, slow-changing |
| Event | a marine heatwave or bleaching alert over a place and a period, detected by Bathys or confirmed by an authority | tens to hundreds a year |
| Artefact | a raw provider file (NetCDF, GeoTIFF) or a rendered tile | thousands a day |

## 3. Requirements

Each has an acceptance test and is marked **blocker** (needed for the
first data type) or **later**.

| # | Need | Acceptance test | When |
|---|------|-----------------|------|
| R1 | **Items without body text.** A registered type whose items carry identity, times and publisher on the shared item (ADR-181) and their values in the type's own table, with no text body | Register a test data type in fixtures; ingest one item with no body; it reads back by id with its type fields, and podcast output is byte-identical | blocker |
| R2 | **A data entry point beside text-in.** A transport may return a structured record or a file reference, not text; one dispatch point (ADR-177 decision 7) routes it by type | A fixture transport returns a record and a file; the dispatcher runs the type's stages; the text-in path is not called | blocker |
| R3 | **Stage profiles with no text stages.** Registered stages such as ingest, validate, derive (aggregate, detect) and render; a type's profile names which run | A profile `[ingest, validate, derive]` runs exactly those three on a data item; no enrichment or model stage runs | blocker |
| R4 | **Evidence for data.** Beside ADR-178's text span, an evidence kind pointing into a dataset: provider, dataset id, version, variable, time, area (cell, box or geometry), file name, retrieval time, checksum, product state (preliminary or final) | See §4: all five reader tasks pass on a fixture item | blocker |
| R5 | **Artefacts.** Raw files and rendered outputs tracked as artefacts of an item: path, media type, size, checksum, retention class; not text bodies | Ingest stores a file; its artefact row's checksum matches the stored bytes; deleting the item's derived outputs leaves the raw artefact | blocker |
| R6 | **Supersession.** A newer version of the same item (final replacing preliminary) replaces the current values and keeps the old evidence and artefact | Prototype 02's test: the final file replaces the values and evidence id of the preliminary day; the preliminary evidence row and raw file remain | blocker |
| R7 | **Scheduled data jobs with run records.** A registered job runs on a schedule in a process that is not the privileged jobs API, and each run records start, end, status, items, errors and retries | A scheduled fixture job runs in the public app-only process shape (or a documented worker process), and its run record is readable after a forced failure and a retry | blocker |
| R8 | **Places and events in search and the graph** (owner, 2026-12-23). Places and events are searchable and are graph nodes from the first release; values are not indexed, reached through their place or event | Searching "Mariana Trench" returns the place; a text item that mentions it links to the place node; a value is reachable from the place, not from search | blocker |
| R9 | **Area and time queries.** Read a type's values by place or bounding box and a time range, efficiently | 365 days × 2,000 cells for one variable returns a place's series in under 200 ms on the dev database (target, to measure) | blocker |
| R10 | **Geometry on places.** Places carry geometry (point, polygon, grid cell) with a stable id scheme | A cell id and an IHO area resolve to geometry; point-in-polygon finds the cell for a coordinate | later (the 5° grid needs no geometry engine) |
| R11 | **Data types in shared reads by request.** Catalog and API reads take a type filter (ADR-177 decision 8 extended). The reads serve Bathys's own pages; Bathys offers no public data API (owner, 2026-12-23) | A read with `type=observation_series` lists data items; the default reads are unchanged | later |
| R12 | **Licence per dataset, for display and credit** (owner, 2026-12-23). A dataset record carries licence, credit text and whether Bathys may show it (yes, conditional, no, to verify), and evidence points to it. It governs what is shown, not what is exported: Bathys redistributes no provider data | A page or chart refuses to render a dataset whose show field is no or to verify; the credit line comes from the record | later |

## 4. What the evidence must let a reader do (R4)

1. **Cite:** produce the credit line and DOI for any value shown.
2. **Re-fetch:** find the provider URL and the exact file or subset
   request from the evidence alone.
3. **Verify:** recompute the checksum of the stored raw file and compare it.
4. **Show product state:** tell a preliminary value from a final one, and
   show both when one replaced the other.
5. **Trace a derived value:** from a region's daily mean or a detected
   event back to the cells, files and method version that produced it.

## 5. What prototype 02 hit (platform `66fab51`)

| # | Friction | Where |
|---|----------|-------|
| F1 | Extension tables are `Extension.database` (`DbModule`, ADR-172), not `corpus_migrations`; Bathys's docs had it wrong (fixed) | `extensions.py:153`, `extensions.py:236` |
| F2 | The entry point must name the `Extension` object (`module:EXTENSION`); ADR-168 §3 says it names a module | `extensions.py:305`  Fixed in ADR-168's text (platform `05cfcae29`, batch-4) |
| F3 | No evidence or dataset registry; the extension keeps its own `ocean_evidence` table | (absence) |
| F4 | The cron scheduler starts only with `--enable-jobs-api`, which mounts the privileged `/api/jobs` routes; a public deployment forces it off, so a scheduled extension job cannot run in the public app-only process | `server/app.py:929`, `server/app.py:844` |
| F5 | A job runner receives only `(name, corpus_root, app)`: no run record, retry or status | `extensions.py:71` |
| F6 | Schema placement applies only to SQLAlchemy Core tables (`schema_translate_map`); raw `text()` SQL is not translated | `db/engines.py:84`  Now a documented contract, ADR-172 decision 4 (platform `05cfcae29`) |
| F7 | Install: `create_app` needs `python-multipart`; a `git+file://` install failed ("could not fetch ... from promisor remote") | install, not a seam |

Prototype 02 passed despite these: one OISST day fetched by an extension job,
stored with evidence in the extension's own Alembic tables, served from an
app-plane route (`prototypes/02-platform-data/README.md`).

## 6. Until the RFC lands

The `ocean` extension keeps its own tables (BA-04 §13.4, "extension
first"), shaped to move onto the RFC's mechanism without changing ids.

## 7. Clarifications for the RFC (2026-12-23, answering the platform's questions)

1. **Place and event identity (R8).** Bathys needs both behaviours: a
   place owns its values and geometry (an item), and text items that
   mention it resolve to it (an entity in the graph, ADR-185). Bathys's
   proposal: a place or event is an item of a data type **and** has one
   linked entity, created with it, so mention resolution and graph
   queries work unchanged. The RFC may choose a different shape if it
   gives both.
2. **Natural key for supersession (R6).** Observation item: (provider,
   dataset id, variable, period start, period length); its cell values are
   keyed by place id inside the type's table (file grain, owner
   2026-12-23). Product
   state (preliminary to final) and a provider reprocessing (a new
   dataset version) both supersede within the same key; the dataset
   version and product state live on the evidence, not in the key. Place:
   (scheme, code), for example (`grid5`, `+10-030`) or (`iho`, `26`).
   Event: (detector or authority, event kind, place id, start date).
3. **Evidence area in the first release (R4 vs R10).** A place id (a
   grid cell or a named area) or a lon/lat bounding box. Arbitrary
   geometry waits for R10.
4. **R9 query shapes, on a dev database holding one variable for 365 days
   over ~2,000 cells (~730,000 value rows plus evidence):**
   - (a) one place's daily series for 365 days: under 200 ms;
   - (b) one day's values for all places: under 200 ms;
   - (c) one bounding box (e.g. 30°×30°, ~36 cells) for 30 days: under
     200 ms.
   Targets to measure, not yet measured.
5. **"A file reference" (R2).** A file the transport has already fetched
   and stored, returned as an artefact (R5) with its checksum. The
   transport owns fetching, retries and checksums, as the OISST job did in
   prototype 02. The platform does not fetch URLs for data types.

## 8. Status

- 2026-12-23: the platform maintainers scheduled the RFC inside batch 4; the
  draft comes to Bathys for review.
- 2026-12-23 (owner): Bathys is not an API hub and redistributes no
  provider data. R11 now serves Bathys's own pages, and R12 is the
  licence per dataset for display and credit, not for export. The
  earlier wording, an open-data export that refuses a dataset whose
  redistribution is no, is dropped.
- 2026-12-23: Bathys reviewed the platform's RFC-141: accept with changes
  (`docs/research/2026-12-23-rfc-141-review.md`). The observation item is
  now one per dataset × variable × day, with cell values as rows in the
  type's table (owner).
