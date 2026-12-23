# Slice 1 brief: today's anomaly, on the globe, with evidence

> WIP · 2026-12-22 · Draft. To be re-aligned with the operator at
> step 4 (what to build next, what to test, which prototypes) before
> any code. Layout updated to scope v0.4.
> **Updated 2026-12-22:** slice 1 follows the prototypes
> (`docs/wip/2026-12-22-prototype-plan.md`). Its globe is built in
> CesiumJS (ADR-001, 2026-12-23), not Three.js; prototype 02 proves the
> data side on OISST first.
> **Updated 2026-12-23 (owner decisions D2 and D3):** slice 1 is data first.
> It delivers the ocean extension, the daily job and the API (the internal contract for Bathys's own pages; Bathys is not an API hub, owner, 2026-12-23). The web globe
> follows once the design tokens exist (they wait on the moodboard). The 3D
> explorer with Copernicus water becomes slice 2. Slice 1 builds on the
> current platform extension group name `podcast_scraper.extensions`; it
> adapts in one commit when the platform's rename lands. Sections below that
> describe the globe, the scrubber or the evidence drawer in the web app
> describe the target, built after the tokens (slice 1b).
> Builds on: refocus brief §13 and §17, BA-04 §13–§14, BA-03 §1.3,
> BA-05 §8, BA-06 §3.5. The four open choices were decided by survey
> on 2026-12-22 (regions, OceanCanvas code, licence, and Coral Reef
> Watch raw files for a later slice).

---

## 1. Goal

Data first (D2): slice 1 ends when the daily job, the stored evidence and
the read API work and pass the acceptance checks in §6. The web part below
is the same slice's second half, built after the tokens.

One thin path through all three layers, from NOAA's file to a pixel
on the globe, where every number on screen opens its evidence. It
proves the extension seams, the storage plan and the CesiumJS
globe together, and gives the later ocean-neutral platform ADR a shape
that has run.

**Done means** a visitor opens `/`, sees the globe draped with
yesterday's sea-temperature anomaly, scrubs back through the last 365
days, clicks one region, reads its page with a year-long series chart,
and opens the evidence drawer on any value to see: dataset, product
version, variable, date, area, the NCEI file name, its sha256, and
whether it is preliminary or final.

## 2. In scope

| Layer | What |
|---|---|
| Ingestion (the `ocean` extension) | One job kind `oisst.daily`: fetch NCEI's daily file (preliminary or final), store it unchanged with sha256, compute aggregates, render the textures. One job kind `oisst.recheck`: look back 30 days, store final files beside preliminary ones, recompute, mark superseded. One backfill command for 365 days. |
| Storage (the `ocean` extension) | Raw files on disk. Extension-owned tables via `Extension.database` (a `DbModule` with its own Alembic history, ADR-172; proven by prototype 02): `ocean_dataset`, `ocean_observation` (region or 5° cell, date, mean, min, max, mean and max anomaly, coverage, `product_state`), `ocean_evidence` (file, sha256, variable, time, area). Daily anomaly and SST textures as files. |
| Regions | The 5° grid first (~2,000 ocean squares (2,028 with data on 2026-12-20, sea-ice cells included; prototype 02), stable ids), then about 100 IHO sea areas from Marine Regions in the same slice once the grid works (operator, 2026-12-22). Marine Regions terms read 2026-12-22: CC-BY; credit "Marine Regions (VLIZ), CC-BY"; they ask that the boundaries not be offered for download elsewhere, so Bathys links to Marine Regions instead of serving the shapes for download (Bathys offers no data downloads, owner, 2026-12-23); the data "has no legal value". |
| API (the `ocean` extension) | Read routes on the platform's app plane, an internal contract for Bathys's own pages and not a public data API (owner, 2026-12-23): dataset record, a region's daily series, one day's values for all regions, evidence by id. A static route for textures. |
| Web app (`bathys`) | SvelteKit 2 + Svelte 5 + CesiumJS (ADR-001) on Orrery's app patterns: the globe with the day's anomaly as a Cesium imagery layer; the time scrubber (365 days); one Atlas region page with a series chart; the evidence drawer; the freshness stamp with "preliminary" where it applies; the 2D fallback for no-WebGL visitors. English only. |
| Stack (`stack/` in `bathys`) | A lock file pinning the platform commit; a compose stack for local runs; one stack test that runs the daily job against a recorded NCEI file and checks the API and the evidence chain. Deployment config goes to the private the private infrastructure repository later, not in this slice. |
| Docs | The ADRs in §4, the repo README and AGENTS.md. |

## 3. Out of scope

The web globe, scrubber, region page and evidence drawer are not built
until the design tokens exist (D2); the 3D explorer with Copernicus water
is slice 2.

Coral Reef Watch, heatwave events, Pulse, Stories, the corpus, any
LLM, 3D models, MCP, any public data API or dataset download (not planned: owner, 2026-12-23), other languages, any
deployment target (no server exists; sizing comes after
requirements), and any change to the public platform repo.

## 4. ADRs to write first (in `bathys`, `docs/adr/`)

0. **Blocker cleared: the OISST licence.** The NCEI terms were read on
   2026-12-23 (`docs/research/2026-12-23-rights-check.md`): no
   restrictions on use, with the NOAA CDR acknowledgement and dataset
   citation as the credit. BA-03 §1.3 records it. The job may be built.
1. **Extension-owned ocean tables** (Place, Observation, Event,
   evidence) via `Extension.database` (a `DbModule` with its own Alembic history, ADR-172; proven by prototype 02), and how they move into the
   platform later. This decides the proposed "extension first" rule
   (BA-04 §13.4).
2. **Orchestration:** the platform scheduler and job kinds, no Prefect
   (BA-04 §14.2, OQ-07). Prototype 02 found that scheduled jobs start
   only with `--enable-jobs-api`, which a public deployment forces off,
   and that the job runner has no run record (BA-04 §14.2). This ADR
   must decide the process shape and the run record. Platform RFC
   requirement: R7 in
   `docs/wip/2026-12-23-platform-data-types-requirements.md`.
3. **Raw file store and product state:** naming, sha256, preliminary
   and final files side by side, the 30-day re-check (BA-04 §14.3.1).
4. **Region and grid definitions:** the 5° grid, the named-sea set,
   stable ids, and how a region's mean is computed: area-weighted
   (cos-latitude), ocean pixels only, with land and invalid pixels
   excluded (owner, 2026-12-23, BA-04 OQ-36). Prototype 02 used a plain
   mean; this ADR records the measured difference against it.
5. **Texture rendering and serving:** format, colour scale for anomaly
   (diverging, centred on 0, legend names the 1971–2000 baseline),
   size, the static route.
6. In `bathys`: **web app stack and globe** (SvelteKit, CesiumJS pin
   per ADR-001, Orrery components reused where they are not
   Three.js-bound, 2D fallback).

The curated-content import rule (BA-04 §13.4) is not needed for
slice 1 and stays proposed.

## 5. What carries over from OceanCanvas

Copied without history, per the earlier decision: retry and backoff,
skip-existing backfill logic, the NetCDF processing helpers and the
colourised image rendering. Not copied: Prefect, the ERDDAP fetch
(slice 1 reads NCEI files, global, with `anom`), the recipe and art
layer, the gallery. **Decided (operator, 2026-12-22):** the NCEI fetch
and processing are written fresh; individual OceanCanvas functions are
ported only when needed, each with a note of where it came from.

## 6. Acceptance checks

- The daily job run twice for the same date changes nothing the
  second time.
- A preliminary day, re-checked after its final file appears, shows
  "final" with the new file's sha256, and the preliminary records
  remain, marked superseded.
- Every value the internal API returns carries an evidence id that resolves to
  a stored file whose recomputed sha256 matches.
- The anomaly legend names "OISST v2.1, 1971–2000 baseline".
- The 365-day backfill finishes and its storage matches BA-04
  §14.3.1 within a factor of two (about 0.6 GB raw, about 657,000
  rows, 365 textures per variable); the real sizes are written back
  into §14.3.1.
- The globe page passes the BA-04 §10.2 budget as re-baselined (globe
  module up to 1.5 MB gzipped, gating device a mid-range Android phone)
  and the
  accessibility checks of BA-05 §10; with WebGL off, the 2D fallback
  shows the same day's image and a region list.
- The stack test in `stack/` passes.
- A rebuild from the raw files alone restores the tables and the
  evidence, and the checksums match: delete the derived data, rebuild
  from the stored raw files, compare checksums and values. This is a
  slice-1 acceptance check (owner, 2026-12-23, BA-04 OQ-37).
- The extension registers under the current group name
  `podcast_scraper.extensions` (D3); the rename is one commit later.

## 7. Repos

None to create. Everything lives in the public `chipi/bathys`:
`ocean/` (the platform extension), `web/` (the SvelteKit app),
`stack/` (lock file, compose, stack tests) and `docs/`. Deployment
config lives in the private the private infrastructure repository, added when there is a
deployment (scope v0.4, 2026-12-22).

## 8. Not covered

No effort estimate yet; the platform's extension seams were read in
code by the advisor but not exercised;  how the daily anomaly texture is draped as a Cesium imagery layer
(size, projection, tile or single image) is untested; prototype 01 used
pre-rendered tiles in Cesium's geographic scheme.
