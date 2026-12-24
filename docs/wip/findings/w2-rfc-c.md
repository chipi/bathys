# Findings: wave 2, RFC-011, RFC-014 and RFC-015

**Date:** 2026-12-24. Gaps (G) are things missing, drift (D) is two sources disagreeing, challenges (C) are places
the design looks weak. "TA" is `docs/adr/BA_TA.md` v0.5.

## RFC-011: tiles

### Gaps, RFC-011

1. **G1.** TA has no contract for the tile manifest, and no table that records a rendered day (revision, product
   state, evidence). Without one a map picture has no evidence.
2. **G2.** No command is named for the tile build; its Python libraries (numpy, rasterio, pillow, shapely, pyogrio,
   scipy in prototype 01) are new dependencies with no approval recorded.
3. **G3.** TA §constraints/every-number-has-evidence has no rule for the depth the engine reads from a heightmap.
4. **G4.** The daily tiles need a volume that the worker writes and the public server reads. No document lists it.

### Drift, RFC-011

1. **D1.** Path to build §7.1 counts "the finer imagery 0.96 GB" in the 4.9 GB. In the prototype's folder the set
   of that size (956 MB) is `tiles/imgc`, the map-craft experiment (`prototypes/01-explorer/data/prepare_cart.py`), not a finer level of
   the imagery.
2. **D2.** ADR-010 speaks of "about 100,000 small files". The prototype's working copy holds 945,985 files in its
   four tile folders, 753,911 without `imgc` (counted 2026-12-24).
3. **D3.** ADR-001 names quantized-mesh as the candidate for V1; RFC-011 proposes keeping heightmaps.
4. **D4.** TA §contracts/texture-route says no route serves rendered textures; D14 makes a route serve them. TA
   §components/rendered-assets still calls daily layers open.
5. **D5.** BA-03 §1.13 says of Sentinel-2 2016 "prototype only: ask EOX before production use"; the owner said no
   letter now because the licence allows the use (path to build §7.2, BA-04 OQ-61, which revisits before
   production).
6. **D6.** RFC-002 §6 caches a map day for minutes or days by date. With a revision in the tile address the tiles
   are immutable, and RFC-002's "map day" rows apply to the frame and value calls only.
7. **D7.** RFC-017 steps 6 and 9 measure route 3, which this RFC proposes to replace.

### Challenges, RFC-011

1. **C1.** About a million files per ground version is the weak point of "static files beside the site": copy time,
   inodes and a second version on disk. ADR-010 rejected archives on a much smaller count.
2. **C2.** "Never sent as shapes" does not mean the shapes cannot be recovered: tiles can be traced and a
   point-lookup route can be sampled. The owner should know this before relying on it for WDPA's terms.
3. **C3.** D14 sends daily tiles through application workers, the thing ADR-010 avoided for the ground.

## RFC-014: sources

### Gaps, RFC-014

1. **G5.** No source for bottom-water temperature, vessel positions, wreck records, vent records, or "Expeditions
   over time".
2. **G6.** No table and no route for currents, chlorophyll, the water column, Argo profiles (the place chart "a
   float beside the model") or storm track points (BA-03 §4.1 lists them as observations).
3. **G7.** Heatwave and bleaching events carry a point only; BA-02 describes extents.
4. **G8.** Reef regions for Coral Reef Watch are not chosen.
5. **G9.** The Sources page shows a freshness date per dataset, including WoRMS, which no job fetches.

### Drift, RFC-014

1. **D8.** The mock-up's event page says 1982–2011; BA-00 §7, BA-02 §3, BA-04 §3.1, TA's open point and the
   mock-up's glossary say 1971–2000. A percentile threshold over 1971–2000 cannot be computed from OISST, which
   starts in September 1981.
2. **D9.** `explore.html` has no wreck layer and no vent layer; TA routes 12 and 13 and backlog §5 have both.
3. **D10.** `explore.html` and `pulse.html` label bleaching alerts "to verify"; BA-03 §1.11 says show: yes.
4. **D11.** BA-03 §4.3 says derived heatwaves' rights are "to verify" although their one input is read and showable.
5. **D12.** BA-03 §3.1 says CC BY-NC records are not shown while Bathys may be commercial; BA-04 OQ-47 (owner,
   2026-12-24) says non-commercial records are shown.
6. **D13.** OQ-62 makes sea ice and sea level Globe layers; `explore.html` lists neither (also TA finding D9).
7. **D14.** The Sources page gives OBIS and WoRMS a weekly cadence; BA-03 says on demand. It gives IBTrACS weekly;
   BA-03 says to verify.
8. **D15.** The mock-up's Globe marks JOIDES Resolution as a research vessel with a position; the home page dates
   its drilling 1985–2024. A "where it is now" layer and a retired role need one answer.

### Challenges, RFC-014

1. **C4.** D11 ("don't drop anything") and "no source, no number" collide for vessel positions, bottom temperature
   and sea ice if NSIDC cannot be shown. The rule that gives way has to be named.
2. **C5.** Heatwave detection needs thirty years of daily files before its first event; BA-04's first backfill is
   365 days. The full backfill is on the path of Pulse, not a background task.
3. **C6.** One dataset row per provider product is too coarse for OBIS, whose licence is per contributing dataset.

## RFC-015: the web application

### Gaps, RFC-015

1. **G10.** Events cannot be prerendered, though D3 gives every Atlas entry a prerendered page.
2. **G11.** Picture files are ignored by git and none of the mock-up's is tracked. No document says how a clean
   checkout or CI gets them.
3. **G12.** No 2D equivalent of the Globe is drawn anywhere, though TA §constraints/webgl2-with-fallback asks for
   one.
4. **G13.** No build-time budget, and no statement of which page the Lighthouse gate measures.

### Drift, RFC-015

1. **D16.** RFC-010 puts the camera, a track stop and a quality chip in the address; IA §url-structure and
   §state-persistence have none of them.
2. **D17.** BA-04 §12.2 names `scripts/paraglide-options.mjs` in Orrery; the checkout read (version 0.7.0-wip) has
   no such file. The 2026-12-22 research note describes version 0.9.14.
3. **D18.** IA §entry-points still has "The site root: Globe"; IA §url-structure and D2 put Home at `/`.
4. **D19.** BA-04 §7.3 says "the engine loads only on routes that show the globe or the explorer" and "prerendered
   content first"; the mock-up's Pulse and Home show a globe picture, and whether either is ever live is not said.

### Challenges, RFC-015

1. **C7.** Pulse and the home figures are empty whenever the platform is down, and the home page is the front door.
2. **C8.** "Replace, not push" for the panel breaks the phone's back gesture, the most used control on a phone.
3. **C9.** Prerendering fourteen languages multiplies output by fourteen while untranslated entries would repeat
   English.

## Proposed changes to TA §contracts

### §contracts/route-table (D14, D15)

1. **Route 3**: change `/oisst/{day}` to `/maps/{variable}/{day}`. Reads `ocean_map_day`. Parameters: path
   `variable` (`sst`, `anom`), path `day`. Response: `variable` string, `day` date, `rev` string, `unit` string,
   `climatology` string?, `product_state` string?, `max_zoom` int, `scale[]`: `value` number, `colour` string;
   `evidence_id` int, with `evidence`. Called by: Pulse anomaly map; Globe temperature and anomaly layers, time
   scrubber. The 5 degree cell answer of `/oisst/{day}` has no caller left and leaves the table.
2. **New route 18** `/maps/{variable}/{day}/{rev}/{z}/{x}/{y}.png`: the picture tile, `image/png`; 404 outside
   levels 0 to `max_zoom` or for an unknown revision. Reads the rendered files. Changes: never under one `rev`.
3. **New route 19** `/maps/{variable}/{day}/value`: parameters `lat`, `lon`. Response: `value` number?, `unit`
   string, `cell_lat` number, `cell_lon` number, `product_state` string?, `evidence_id` int, with `evidence`.
4. **New route 20** `/maps/{variable}`: response `first_day` date, `last_day` date, `missing[]` date.
5. **Route 14**: change `/layers/protected-areas` to `/protected-areas/at`. Parameters `lat`, `lon` (both required;
   `bbox` and `zoom` go). Response `areas[]`: `id` string, `name` string, `iucn_category` string?, `evidence_id`
   int. No `geometry`. Called by: a click on the Globe's protected-areas layer. The layer itself is static tiles.
6. **The rule above the table**: add that a picture carries no evidence and that the route that describes it (3)
   does.
7. **Open points table**: close routes 3 (0.25 degree) and 14; keep the question of the "30 d", "1 y" and "Since
   1981" ranges.
8. **Routes 12 and 13**: mark "no layer in the mock-up" until the owner answers.
9. "Shown in the mock-up and without a route": drop "Spot an error?" (D9).

### §contracts/data-dictionary

1. **New table** `ocean_map_day`: **`variable`** (text), **`day`** (date), `rev` (text), `unit` (text),
   `climatology` (text?), `product_state` (text?), `palette_version` (text), `max_zoom` (int), `rendered_at`
   (timestamptz), `evidence_id` (int). Written by `oisst.daily`; read by 3, 19, 20.
2. **Job names** in "Written by": `oisst.aggregate`, `heatwave.detect`, `crw.daily`, `ibtracs.update`,
   `seaice.daily`, `regions.load`, `argo.index`, `obis.occurrences`, `wdpa.monthly`, `vessel.positions`,
   `wrecks.load`, `vents.load`.
3. **`ocean_protected_area`**: read by routes 7 and 14, and by the job that draws the tiles.
4. **`ocean_sighting`**: add `dataset_licence` (text) or one `ocean_dataset` row per OBIS dataset (C6).
5. **`ocean_observation`**: its "read by routes" becomes 7 and the aggregation job.

### §contracts, other

1. **§texture-route**: ground and protected-area tiles are static files under a versioned path; daily map tiles
   are served by route 18.
2. **New contract `tile-manifest`**: per set: `name`, `version`, `format`, `min_zoom`, `max_zoom`, `regions[]`
   (rectangle, `max_zoom`), `datasets[]` (`dataset_id`, `release`, `credit_text`, `licence`, input `sha256`),
   `built_at`, `commit`.
3. **§curated-files**: nothing changed by these RFCs.
4. **Components** (outside §contracts): §tile-set adds protected areas; §rendered-assets closes the daily layers
   and names the shared volume.

## Questions for the owner

In order of how much waits on each.

1. **Heatwave baseline.** May V1 detect heatwaves against 1982–2011 while anomaly maps stay on 1971–2000? OQ-10
   (one baseline in V1) has to be amended; 1971–2000 percentile thresholds cannot be computed from OISST.
2. **Event pages.** May `/atlas/event/{id}` be a shell filled in the browser (no preview, nothing without
   scripts), or must events have prerendered pages, which needs a build that reads the platform?
3. **Things with no source.** For bottom-water temperature, vessel positions and tracks, sea ice and "Expeditions
   over time": show empty, relabel, curate with a date, or take out of V1? D11 bears on it.
4. **Wreck and vent layers.** The Globe mock-up has none. Are they in V1?
5. **Currents, chlorophyll, water column.** Which places, depths and days must V1 show?
6. **The second sea imagery set (956 MB, "craft")**: ship it, replace the older one with it, or leave it out?
7. **Pictures.** May our own drawings be committed, and may other people's be fetched at build time?
8. **Protected areas.** Is tracing from tiles and point lookups acceptable under the provider's terms as you read
   them?
9. **Design flavour.** Is the dark flavour the product's?

## Not read or checked

- Nothing was run: no prototype, no mock-up in a browser, no platform, no build. The only measurements made here
  are file counts and disk sizes of the prototype's gitignored tile folders.
- No provider page, terms or file was opened. Rights are repeated from BA-03 and the 2026-12-23 rights check. The
  1971–2000 baseline of OISST's `anom` is as BA-03 records it, not read from a file's attributes or NOAA's
  documentation.
- The platform's code was not opened for these three RFCs.
- SvelteKit and Cesium behaviour (nested layouts, prerender entries, parameters on static pages, 404 handling of
  missing tiles) is stated from general knowledge and not verified in this repository.
- The calculated sizes (tiles per day, grid bytes, backfill bytes, pixel size at level 8, the 70 MB current field)
  are arithmetic, not measurements.
- BA-03 was read whole. BA-04 was read in the sections the task named and the ones they pointed to; BA-00, BA-01,
  BA-02, BA-05, BA-06 and the PA were not read. IA was read in part. ADR-006, ADR-011 and RFC-004, RFC-007,
  RFC-008, RFC-010 and RFC-012 were searched or read in part.
- In the mock-up: `sources.html`, `pulse.html`, `explore.html`, `event.html`, `atlas.html`, `lab.html` and
  `place.html` were read; the scripts, data files and other pages were searched, not read.
- Orrery was read as a file listing, its `package.json` and `svelte.config.js`; no component was opened.
