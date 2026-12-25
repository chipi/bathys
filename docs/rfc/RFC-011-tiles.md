# RFC-011 — Tiles: format, pipeline, versioned paths, cache rules

> **Status** · Draft v0.5  
> **TA anchor** · TA §components/tile-set · TA §components/rendered-assets · TA §contracts/texture-route · TA §contracts/daily-map-files · TA §contracts/route-table · TA §constraints/own-origin-only · TA §constraints/performance-gate  
> **Related** · [ADR-001](../adr/ADR-001-globe-engine-cesiumjs.md), [ADR-010](../adr/ADR-010-static-tiles-on-own-origin.md), [RFC-001](RFC-001-scheduled-jobs-and-run-record.md), [RFC-002](RFC-002-pages-api-conventions.md), [RFC-014](RFC-014-sources.md), [RFC-015](RFC-015-web-application.md)  
> **Closes into** · ADR (pending)  
> **Closing slice** · Part 2, the data side, for the daily maps; Part 3, the Globe, for the ground and protected-area tiles  
> **Why this is an RFC** · Where the tiles live is decided, but their formats, how a new set replaces an old one, how a value under the cursor is read from a picture and what a phone can carry each have real alternatives.

## The question

The Globe draws three kinds of tiles, and they differ in how often they
change and in what their rights allow.

| Tiles | Change | Delivered as | Decided | Closes at |
|---|---|---|---|---|
| Ground: imagery, heights, land relief | When a source releases | Static files beside the site, same origin, versioned path, delivery network in front | ADR-010 | Part 3 |
| Daily maps: temperature, anomaly; surface currents and chlorophyll when their terms are read | Every day, and again when a day turns final | Picture tiles from a route (route 18), rendered by the daily job | D14, D30 | Part 2 |
| Protected-area outlines | Monthly | Static files; the shapes never reach the browser | D15 | Part 3 |

The water column is after V1 (D30). So are walk-around 3D models and the bulk
wreck, reef and vent layers, each when its source and licence are read (D29):
V1 shows the wrecks, reefs and vents that have entries, from files, and this
RFC gives them no tiles.

D-numbers and O-numbers are rows of the
[owner's decisions](../wip/2026-12-24-owner-decisions.md); route numbers
are those of TA §contracts/route-table. The daily path of sea surface
temperature has been run once, on a laptop ([RFC-017](RFC-017-the-spike.md),
step 9); TA §contracts/daily-map-files holds what was run, and
[findings](../wip/findings/spike-step-9.md) hold the measurements. Nothing of
the ground or the protected areas has been run.

The question is the format and scheme of each, the pipeline that builds
them, how a path carries a version and how a rebuild reaches readers, the
cache rules, how the value under the cursor is answered, and what has to
be measured before any of it is fixed.

## Use cases

- A phone on a slow link opens the Globe and dives at the Azores ridge.
- A reader drags the time scrubber across a month of anomaly maps.
- A reader taps the sea and reads the temperature there, with its source.
- A reader taps inside a marine protected area and reads its name.
- The seafloor grid gets its yearly release while readers hold the site
  open.

## Goals

1. The engine reads the tiles with no conversion in the browser beyond
   what prototype 01 does.
2. A rebuild reaches readers without mixing old and new tiles, and can be
   taken back.
3. A tile address that has been served never changes its content.
4. A value read under the cursor carries its evidence.
5. A deployment's size is known before it is attempted.

## Constraints

- One origin (TA §constraints/own-origin-only).
- A value without evidence is not shown
  (TA §constraints/every-number-has-evidence).
- No tiles or provider data in the repository
  (TA §constraints/no-provider-data-in-repo).
- A source is shown only as its terms allow
  (TA §constraints/rights-never-inferred). Protected-area data is shown,
  never passed on (BA-03 §2.1).
- No Cesium ion (ADR-001). The gating device is a mid-range Android phone
  (TA §constraints/performance-gate).

## Proposed approach

### 1. One scheme

All three use the engine's geographic scheme: two tiles at level 0, then
four per tile, addressed `{z}/{x}/{y}`. Prototype 01 uses it for every
layer, and the land imagery's source grid is the same, so those tiles are
not resampled (`prototypes/01-explorer/README.md`, "Sharper coast, seabed
and land").

### 2. Ground

The proposal keeps the prototype's formats for V1.

| Set | Format | Levels in the prototype |
|---|---|---|
| Heights | 65 x 65 PNG heightmaps, Terrarium-encoded, read by `CustomHeightmapTerrainProvider` | Global to 8; regions to 11, or 9 where only GEBCO exists |
| Imagery | 256 px WebP, quality 82, pixels aligned to tile edges | Global to 8; regions to 11 to 13 |
| Land relief | 256 px WebP with alpha | 6 to 8 |

Regions are rectangles with a finer maximum level. The app adds one
imagery layer per region, clipped to it, and upsamples heights beyond the
finest level with a bicubic filter.

ADR-001 names quantized-mesh as the candidate for V1. This RFC does not
propose it, because the prototype's heightmaps work, the tiler is a new
dependency, and no measurement shows the heightmaps failing on a phone. A
failed budget in section 8 is what reopens it (OQ-33).

The prototype's tile folder also holds a second sea imagery set from the
map-craft experiment, 956 MB. The two sets are compared side by side, the
same six views rendered with each, the owner picks and one ships (D55). Until
that comparison it is open which (O95). The
[path to build](../wip/2026-12-24-path-to-build.md) §7.1 lists 0.96 GB of
"finer imagery" in its 4.9 GB, which matches this folder's size.

### 3. Daily maps

**Variables.** Temperature and anomaly from OISST. Surface currents and
chlorophyll are global daily layers under the same scheme, revision and frame
call, each once its source's terms are read (D30; D19;
[RFC-014](RFC-014-sources.md)). A current tile colours the speed; a still
picture draws no moving particles, and the direction comes with the value
call. The water column is after V1.

**Levels.** OISST is 1,440 x 720 cells. Level 2 of the scheme is 2,048 x
1,024 pixels, the first finer than the data, so levels 0 to 2 are full
detail: 42 tiles for one variable and one day. The engine magnifies
beyond that. Cells are drawn as cells, nearest neighbour, as the
prototype's quarter-degree layers are: smoothing draws detail the data
does not have. A finer source needs more levels. The Copernicus global field
is 4,320 x 2,041 cells (BA-03 §1.2), so the same rule gives levels 0 to 4,
682 tiles a day; whether level 3, at 4,096 x 2,048 pixels, is enough is
judged by eye and measured. The chlorophyll source's grid has not been read.

**Format.** A lossless picture with land transparent. PNG with a palette
is the first choice, measured against lossless WebP. The picture carries
colour only, never values.

**Rendering.** The daily job renders a day's tiles after it stores the
day's cells, and renders them again when the final file replaces the
preliminary one (RFC-001, RFC-014). As run, no job renders and none is
scheduled (D80): a command run by hand renders one stored day. Route 18 serves
the files that are there and reads the database too, to apply the rights rule
and to drop a removed day; nothing is rendered on request.

**Revision in the address.** A day's content changes once, from
preliminary to final, and after any correction. The tile address carries
a revision, and a tile under a revision never changes. TA
§contracts/daily-map-files lists what the revision is made of. The frame hands
the page the tile address with the revision filled in (TA route 3).

A page, or a shared cache, that holds the older frame still asks for the
older revision. Its tiles and globe picture are kept at least as long as
that frame can be served from a cache ([RFC-002](RFC-002-pages-api-conventions.md) §6).
No rule removes one (TA §contracts/daily-map-files).

**The frame call.** A picture cannot carry evidence. Before asking for
tiles, the page asks route 3 for the day's frame: revision, product state,
unit, climatology, colour scale and evidence. The legend is drawn from
that answer, so the colours and their numbers come from one place. Route
20 lists which days exist, so the scrubber does not ask for missing
ones.

**Where the files are.** The job, or the command that renders, writes them to a
directory that the public server mounts read-only, which is deployment
configuration and is not shown (TA §contracts/daily-map-files).

**The Pulse map.** Pulse shows a globe picture and does not load the
engine for it (RFC-015). The proposal, carried in
TA §components/rendered-assets: the daily job renders it from the day's map
over the ground, and route 22 serves it under the same revision as the
tiles.

**As run** (step 9), the scheme of this section holds; what was run is TA
§contracts/daily-map-files. Where it differs or settles something:

- **The colour ramp.** This RFC names none. The one used is prototype 01's
  water temperature ramp, 0 to 30 °C, clipped at both ends: sea under ice has
  the colour of 0 °C, and water above 30 °C is one red.
- **The lower levels sample and do not average.** Level 1 has half as many
  pixels as the grid has cells and level 0 an eighth, and each pixel takes the
  cell its centre falls in.
- **Only temperature.** No anomaly is rendered.
- **Lossless WebP** of one day's 42 tiles is 481,618 bytes, 16 % less than the
  PNG. The format run is PNG, and no rule changes it.

### 4. The value under the cursor

The daily job writes, beside the tiles, one compact grid per variable and
day: 16-bit integers at full resolution. The value call, route 19, reads
one cell of it. The page rounds a position to the cell's centre before asking, so two
taps in one cell are one cache entry; no page asks yet. The answer carries the value, the
cell, the product state and the evidence (D14: "a second small call").
Route 7 takes a place's surface anomaly from the same grid, so the panel
and the cursor agree (proposed in TA §contracts/route-table).

The provider's error estimate is stored from the first day (D36), so the job
writes one more grid per day, of the temperature's error, which the anomaly
shares (RFC-003).

Uncompressed, a grid of the OISST size is 2,073,600 bytes per variable and
day, about 1.5 GB for two variables over 365 days. Over the whole record,
which is loaded before release (D31), two variables are about 69 GB and the
error grid half as much again, more than the 25.6 GB raw archive (BA-04
§14.3.1), so the grids need compression in blocks. **This is not met:** the
grids of step 9 are uncompressed, which lets the value call read one cell by
its position, and no compressed format is chosen.

**The whole record.** How many days of tiles there are is counted, not
guessed: every day from 1 September 1981, when OISST starts, to the newest
day published when the load runs. By date arithmetic the span to 25 December
2026 is 16,552 days, which at 84 tiles a day for temperature and anomaly is
about 1.39 million files. The count of files, their bytes, the grids' bytes
and the render time are measured on a batch of days before the whole load
(RFC-001 §5). How far back currents and chlorophyll are loaded is not
decided.

**The rates of step 9, multiplied out.** The figures below are temperature
alone, measured rates of 30 days times 16,552 days. They are arithmetic, not a
measurement of the record; the times are those of a busy laptop.

| What | Measured | Times 16,552 days |
|---|---|---|
| Fetch and store, one command a day | 2.4 s a day, the median | about 11 hours |
| Source files | 44,811,392 bytes for 29 days | about 25.6 GB |
| Tiles, 42 files a day | 0.57 MB, one day's | about 9.4 GB in 695,000 files |
| Value and error grids, uncompressed | 4,147,200 bytes a day | about 68.6 GB |
| Render by the command | 0.99 s a day, the median, interpreter start included | about 4.6 hours |

The [plan for after the pilot](../wip/2026-12-25-after-the-pilot.md) gives the
same rates rounded: about 11 hours, 26 GB of source files, 9 GB of tiles and,
on about 16,000 days, 66 GB of grids. The anomaly's tiles and value grid come
on top, and their size is not measured.

The depth under the cursor is different: the engine reads it from the
heightmap it already holds. Its source is named by the ground's manifest
(section 5), not by a route.

### 5. Versioned paths and a rebuild

Each ground set has its own version: `/tiles/{set}/{version}/{z}/{x}/{y}`,
where the version is the build date and a short hash of the set's file
list. A new land-relief set does not invalidate the imagery.

A manifest at one fixed address lists, per set: version, format, levels,
region rectangles, and the source datasets with their release, credit,
licence and the checksum of the raw input. The Globe reads it at run
time, so a tile rebuild needs no site build.

A rebuild is deployed in this order:

1. Write the new version's directory beside the current one. Files that
   did not change are linked, not copied.
2. Check it: file counts against the manifest, a sample of checksums, and
   the prototype's checks for seams, islands and the antimeridian.
3. Replace the manifest.
4. Keep the previous version until no open page can still ask for it.
   Removing it is an operator's step.

Taking a rebuild back is replacing the manifest again.

### 6. The pipeline

The ground is built by a command run by hand on a build machine, not by
the scheduled worker: it runs for hours, holds tens of gigabytes and runs
when a source releases. It reads only the raw store (TA
§components/raw-store).

| Input | Used for | Read in prototype 01 |
|---|---|---|
| GEBCO 2026 grid and its type grid | Heights, sea imagery, measured or interpolated | 4.24 GB zipped, 7.0 GB of GeoTIFF |
| EMODnet DTM 2024 | Finer heights in European seas | 5,378 MB downloaded |
| NASA Blue Marble | Land colour | Eight files |
| EOX Sentinel-2 cloudless 2016 | Land colour in the regions | Fetched tile by tile at a slow rate |
| OpenStreetMap land polygons | The coast | 934.6 MB downloaded |

The fetched EOX tiles are kept in the raw store, so that a rebuild does not ask
the provider again. The prototype's raw downloads, these among them, were
deleted from the development laptop, so they are fetched again when the tiles
are rebuilt in Part 3 (D86). The steps are the prototype's scripts, made into one
command with the region list as data. Their Python libraries are new
dependencies and need approval.

### 7. Protected areas

The monthly job (RFC-014) draws the outlines and fills, coloured by IUCN
category, into transparent 256 px tiles in the same scheme, under a
version of their own with a fixed manifest entry. They are static files:
D15 makes this layer the exception to routes. The engine shows the
provider's credit while the layer is on.

The finest level is a choice with a rights side. At level 8 a pixel is
about 300 m at the equator. A finer level draws the boundary more
exactly, and so hands more of the shape to anyone who saves the tiles.
The proposal is level 8, magnified beyond, confirmed by eye (OQ-05).

A click asks route 14 for the name and category of the areas at that
point, and no geometry (D15).

The layer is absent, tiles and point lookups alike, until the provider's
current terms are read in full and the reading is written down (D51).

### 8. Cache rules

| Address | `Cache-Control` |
|---|---|
| Versioned ground and protected-area tiles | `public, max-age=31536000, immutable` |
| Daily map tiles and the globe picture under a revision | The same |
| The tile manifest | `no-cache`: revalidated on every use |
| Frame, days and value calls | RFC-002's classes |
| A tile that does not exist | `no-store` |

The delivery network is told to cache these paths. Its configuration is
deployment and lives outside this repository.

### 9. What must be measured

Step 9 measured the bytes and times of daily temperature tiles on a laptop
([RFC-017](RFC-017-the-spike.md)); nothing below is measured on the gating
phone or a deployment-shaped host.

| Measure | On what | Why |
|---|---|---|
| First view of the Globe: time, requests, bytes | The gating phone, throttled to a slow mobile link | BA-04 §10.2 asks under 3 s, critical 5 s |
| Bytes and requests per dive at a region and at open sea | The same | The prototype's views were about 1 MB of tiles, on software rendering |
| Memory and frame time with 29 region layers | The same | One layer per region is untested on a phone |
| Heightmap decode time and terrain load | The same | The test that would reopen quantized-mesh |
| Deployment size: bytes, files, time to copy, disk after a second version | A deployment-shaped host | ADR-010 leaves it to this RFC |
| Share of tile requests the delivery network answers | The same | The host carries the rest |
| Bytes and render time of one day's map tiles and grid | A batch of the backfill, before the whole record (D31) | Step 9's 30 days are the first figures, on a busy laptop |
| Files, bytes and copy time of the whole record's tiles | A deployment-shaped host | 16,552 days to 25 December 2026, times the variables held |
| Time to scrub 30 days | The gating phone | The scrubber asks for a frame and tiles per step |

A count from the prototype's working copy (2026-12-24) sets the scale of
the deployment question. ADR-010 first gave a figure of about 100,000 small
files, older than this count, and is corrected in place to it (D21):

| Folder | Files | On disk |
|---|---|---|
| Heights | 196,058 | 1.3 GB |
| Imagery | 507,685 | 2.7 GB |
| Craft sea imagery | 192,074 | 956 MB |
| Land relief | 50,168 | 280 MB |

## Alternatives considered

- **Quantized-mesh terrain.** Smaller and the engine's native mesh. Set
  aside for now: it needs a tiler that is not approved, and nothing
  measured asks for it.
- **Meshing in the browser from the heightmaps (cesium-martini).** A new
  dependency and new CPU work on the phone, for a gain not shown.
- **One archive per layer, read by byte range.** It turns most of a
  million files into a handful. Set aside by ADR-010 (a new reader and a
  new tool). The file count above is the evidence that could reopen it,
  with a new ADR.
- **One version for the whole ground.** Simpler. Set aside: any change
  empties every reader's and the network's cache.
- **A hash per tile file, with an index.** The finest invalidation. Set
  aside: the browser would need an index of hundreds of thousands of
  entries.
- **Rendering daily tiles when a reader asks.** No backfill of pictures.
  Set aside: D14 has the daily job render them, and the public server
  would need the grids and the rendering libraries.
- **One whole-world picture per day in place of tiles.** Fewer files. Set
  aside: D14 says tiles, and a phone looking at one sea downloads the
  world.
- **Values packed into the tile's colours, read in the browser.** No
  second call. Set aside: D14 has the value come from a second call, and
  the colour scale would be tied to the encoding.
- **Protected areas as a route that serves tiles.** One way of serving
  maps. Set aside: D15 words the layer as the exception to routes, and the
  tiles change monthly.

## Trade-offs

- Daily map tiles pass through application workers, which ADR-010 set
  aside for the ground. They are few per view and cached for good.
- The whole record keeps its tiles and grids on disk (D31): at two
  variables, 84 tiles a day, about 1.4 million files, before currents or
  chlorophyll add theirs.
- A library upgrade renames every revision rendered after it, and the old
  ones stay on disk.
- Heightmaps carry less shape per byte than a mesh.
- A protected area's edge is as coarse as the finest tile, and anyone can
  still trace it from the pictures. A click route asked often enough
  traces it too; a rate limit only slows that.

## Open questions

1. Which of the two sea imagery sets ships? Waits for the side-by-side
   comparison (D55; open: O95).
2. Is the Sentinel-2 imagery fetched for the prototype the one production
   uses, or is it processed or bought again (OQ-61)?
3. How the scrubber's "1 y", "10 y" and "All" ranges step through a record of
   more than 16,000 days (D31).
4. Is the Pulse globe picture, rendered by the daily job, good enough at
   one size for a phone and a desktop?
5. Is "Depth zones" a tile set, or drawn by the engine from the heights?
6. How many levels the current and chlorophyll tiles need, and whether a
   still picture of current speed is enough to read the flow.
7. How long is a superseded ground version kept?
8. EMODnet heights refer to the lowest astronomical tide and GEBCO to
   mean sea level. Does the depth readout say which?
9. Which compressed format do the grids take, so that one cell can still be
   read?
10. Which colour ramp is the product's, and does it clip?
11. Do levels 0 and 1 average the cells or sample them?
12. When is a superseded daily revision removed?

## Closing evidence

Produced by the spike ([RFC-017](RFC-017-the-spike.md), step 9), the first run
of the daily path: 30 days of temperature tiles and grids written by a command
run by hand, served through routes 3 and 18 to 20 in the public posture, and a
30-day scrub timed without the engine (270 requests, 5.0 MB, about a second,
nothing cached). Not met: the grids are not compressed, and the public
server's read-only mount is not shown.

From Part 2, which closes the daily maps: the bytes and render time of a
day's map tiles and grid on a batch of the backfill, the whole record's
tiles counted and held (D31), and one day's tiles
replaced by its final file under a new revision.

From Part 3, which closes the ground and protected-area tiles: the
measurements of section 9 on the gating phone and on a deployment-shaped
host, the 30-day scrub among them; one ground rebuild deployed and taken
back; and a check that no response anywhere carries a protected-area
shape.

## How this closes

- ADR: tile formats, scheme, versioned paths, manifest and cache rules
  (closes OQ-33).
- ADR: daily map tiles, revisions and the value call.
- TA §components/tile-set, §components/rendered-assets,
  §contracts/texture-route and §map change in the same commit.

## Links

- [TA](../adr/BA_TA.md), [ADR-010](../adr/ADR-010-static-tiles-on-own-origin.md)
- [Path to build](../wip/2026-12-24-path-to-build.md) §7.1
- BA-03 §1.1, §1.3, §1.12 to §1.14, §2.1; BA-04 §3.5, §10.2, §14.3;
  OQ-05, OQ-33, OQ-61
- `prototypes/01-explorer/README.md`

## Changelog

- v0.5 · 2026-12-25 · Consolidation (D86): the prototype's raw downloads are gone
  and are fetched again in Part 3; the copies of the revision's inputs and of
  the tile directory's state are replaced by citations of TA.
- v0.4 · 2026-12-25 · Spike step 9 written in: levels 0 to 2, 42 tiles a day, `max_zoom` 2, palette PNG; the revision's
  inputs; old revisions never removed; the ramp used (prototype 01's, 0 to 30 °C, clipped) where this RFC named none;
  lower levels sample; measured rates multiplied to the record since 1981 (D31). Not met: compressed grids and a
  read-only mount. Nothing is scheduled, so tiles are rendered by hand (D80).
- v0.3 · 2026-12-25 · Currents and chlorophyll as daily picture tiles; water
  column after V1 (D30); 3D models and bulk layers after V1 (D29); the whole
  record since 1981 counted in days and tiles (D31); an error grid (D36);
  protected areas wait for their terms (D51); the two sea imagery sets
  compared before one ships (D55, O95).
- v0.2 · 2026-12-24 · One table of the three kinds of tiles (ADR-010, D14,
  D15); route numbers named and the note that route 14 returns shapes
  removed; the older revision's tiles are kept; ADR-010's corrected file
  count noted (D21); the second imagery set is O95; closes at Part 2
  and Part 3 (D20).
- v0.1 · 2026-12-24 · First draft, after owner decisions D14 and D15.
