# RFC-011 — Tiles: format, pipeline, versioned paths, cache rules

> **Status** · Draft v0.11  
> **TA anchor** · TA §components/tile-set · TA §components/rendered-assets · TA §contracts/texture-route · TA §contracts/daily-map-files · TA §contracts/route-table · TA §constraints/own-origin-only · TA §constraints/performance-gate  
> **Related** · [ADR-001](../adr/ADR-001-globe-engine-cesiumjs.md), [ADR-016](../adr/ADR-016-day-file-and-static-ground-tiles.md), [RFC-001](RFC-001-scheduled-jobs-and-run-record.md), [RFC-002](RFC-002-pages-api-conventions.md), [RFC-014](RFC-014-sources.md), [RFC-015](RFC-015-web-application.md)  
> **Closes into** · ADR (pending)  
> **Closing slice** · Part 2, the data side, for the daily maps; Part 3, the Globe, for the ground and protected-area tiles  
> **Why this is an RFC** · Where tiles and day files live is decided, but the ground's formats, how a new set replaces an old one and what a phone can carry each have real alternatives.

## The question

The Globe draws three kinds of map data, and they differ in how often they
change and in what their rights allow. Two are tiles; the daily maps are not.

| What | Change | Delivered as | Decided | Closes at |
|---|---|---|---|---|
| Ground: imagery, heights, land relief | When a source releases | Static files beside the site, same origin, versioned path, delivery network in front | ADR-016 | Part 3 |
| Daily maps: temperature, anomaly; surface currents and chlorophyll when their terms are read. Not tiles | Every day, and again when a day turns final | One data file per day from a route, coloured in the browser (section 3) | ADR-016; D30, D95, D96 | Part 2 |
| Protected-area outlines | Monthly | Static files; the shapes never reach the browser | ADR-016; D15 | Part 3 |

The water column is after V1 (D30). So are walk-around 3D models and the bulk
wreck, reef and vent layers, each when its source and licence are read (D29):
V1 shows the wrecks, reefs and vents that have entries, from files, and this
RFC gives them no tiles.

D-numbers label the owner's decisions,
O-numbers the open questions; route numbers
are those of TA §contracts/route-table. The daily path of sea surface
temperature was run once as picture tiles, on a laptop
([RFC-017](RFC-017-the-spike.md), step 9;
[findings](../research/findings/spike-step-9.md)). D95 and D96 replace those tiles
with the day file, which is built
([findings](../research/findings/day-file.md); TA §contracts/daily-map-files).
ADR-016 records the delivery of all three kinds; what it leaves open stays in
this RFC. Nothing of the ground or the protected areas has been run.

The question is the format and scheme of each, the pipeline that builds
them, how a path carries a version and how a rebuild reaches readers, the
cache rules, how the value under the cursor is answered, and what has to
be measured before any of it is fixed.

## Use cases

- A phone on a slow link opens the Globe and dives at the Azores ridge.
- A reader drags the time scrubber across a month of anomaly maps.
- A reader taps the sea and reads the temperature there, with its source.
- A reader switches from temperature to the difference from normal without
  waiting for the network.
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

The ground and protected-area tiles use the engine's geographic scheme: two
tiles at level 0, then four per tile, addressed `{z}/{x}/{y}`. Prototype 01 uses it for every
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
that comparison it is open which (O95). An earlier
estimate of 4.9 GB of tiles counts 0.96 GB of "finer imagery", which
matches this folder's size.

### 3. Daily maps

**The decision (D95, D96; ADR-016).** A day's map is one small data file per
day, coloured in the browser. No picture tiles are made per day, and the same
file gives the value under the cursor. It replaces D14 ("Routes answer
images") for data that may be passed on in raw form. One file per day stands at
its measured size, 0.93 MB (the median of 30 days, D96).

**Which datasets.** The rule of D13 holds: data whose terms forbid passing it
on is never returned raw, so D95 applies only where the terms allow it. By
BA-03 and the rights check of 2026-12-23: OISST is read, show yes, with no
restriction on use; surface currents from Copernicus Marine are read, and the
licence allows redistribution in the original form; surface chlorophyll from
NASA Ocean Colour is to verify, so it is drawn from no file and no picture
until it is read (D19). A dataset whose terms turn out to forbid passing
values on stays on pictures, as D14 had it. Whether OISST's terms are read
again before a map is public is open (O99).

**As built.** The command `days-load`, a step of the temperature feed (ADR-033),
or `day-file` by hand, writes one file of values for a day, and route 25 serves it where the dataset's `show` is
`yes`. The page colours it. A file is named by a hash of its bytes, so a served
address never changes its content, and the newest of a day is named in a file
beside it. The format is TA §contracts/daily-map-files. No page of the app
draws one.

**The days held and a day's evidence.** Route 26 answers which days are held,
and route 27 the revision of a day's file with the evidence of its values, both
from `current.json` (TA §contracts/route-table). The page asks route 27, then
route 25 with that `rev`. Set aside: headers on route 25, whose answer under a
`rev` is cached for a year and would freeze the credit and `show` with it, and
serving `current.json` as a file, which passes by the `show` check. No page asks
either route yet.

**Removed (D96).** The pilot's picture tiles, their command, their table and
their routes, the one-day and days-held routes among them, which read only that
table.

**What is left to this RFC.**

- The colour ramps for temperature and for the difference from normal.
- Currents: the Copernicus global field is 4,320 x 2,041 cells (BA-03 §1.2),
  about eight times OISST's cells. Whether it fits one file that a phone can
  draw is not measured. The chlorophyll source's grid has not been read. The
  water column is after V1.
- **The Pulse map.** Pulse shows a globe picture and does not load the engine
  for it (RFC-015). This RFC proposed that the daily job renders it from the
  day's map; D95 has the job draw nothing (open: O108).

### 4. The value under the cursor

The value under the cursor is read from the day's file that the page already
holds, so reading it asks nothing of the server (D95). This replaces the second
small call of D14 (route 19). The provider's error estimate is stored from the
first day (D36), and the day's file carries it beside the value, so the
evidence panel has it without another call (RFC-003). The evidence itself is
not in the file (section 3). Route 7 takes a place's surface
anomaly from the same day's values, so the panel and the cursor agree
(proposed in TA §contracts/route-table).

**How many days.** V1 loads real data from 2020 (D93); the long record is V2.
From 1 January 2020 to 25 December 2026 is 2,551 days by date arithmetic.

**Measured rates, multiplied out.** Temperature alone, rates of 30 days times
2,551 days. Arithmetic, not a measurement of the load; the times are those of
a busy laptop.

| What | Measured | Times 2,551 days |
|---|---|---|
| Fetch and store, one command a day | 2.4 s a day, the median (step 9) | about 1.7 hours |
| Source files | 44,811,392 bytes for 29 days (step 9) | about 3.9 GB |
| Day files | 932,290 bytes, the median ([findings](../research/findings/day-file.md)) | about 2.4 GB |
| Writing a day file by the command | 2.82 s, the median, at a load above 200 (the same) | about 2 hours |

The load was run on 26 December 2026 and measured
([findings](../research/findings/2026-12-26-real-load.md)): 2,550 days in 73 minutes,
fetching, storing and writing day files together, with the first 366 days read
from disk, and 2.4 GB of day files.

The pilot's tiles and uncompressed grids, which D96 removes,
would have been about 1.5 GB and 10.6 GB over the same days. The heatwave
baseline years are fetched besides, once (D94;
[RFC-003](RFC-003-observation-uncertainty.md)).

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
| A day file under its revision, and the globe picture | The same |
| The tile manifest | `no-cache`: revalidated on every use |
| The newest day file of a day | RFC-002's classes |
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
| Bytes and time to write one day's file | A batch of the load from 2020 (D93) | The 30 days measured are the first figures, on a busy laptop |
| Bytes, decode, colour and frame time for a day file | The gating phone, throttled | No phone has read one; a day is one download of the whole world |
| Time to scrub 30 days | The gating phone | The scrubber asks for a file per step |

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
  million files into a handful. Set aside by ADR-016 (a new reader and a
  new tool). The file count above is the evidence that could reopen it,
  with a new ADR.
- **One version for the whole ground.** Simpler. Set aside: any change
  empties every reader's and the network's cache.
- **A hash per tile file, with an index.** The finest invalidation. Set
  aside: the browser would need an index of hundreds of thousands of
  entries.
Three alternatives were set aside here "because D14 says tiles". D95 reopens
them and chooses the third in a plainer form: a file of values, not values
packed into colours.

- **Rendering daily tiles when a reader asks.** No backfill of pictures.
  Set aside: D95 makes no picture tiles, and the public server would need the
  rendering libraries.
- **One whole-world picture per day in place of tiles.** Fewer files. Set
  aside: a picture carries colour and no value, so the cursor needs a second
  call, and a change of variable a second picture.
- **Values packed into a picture's colours, read in the browser.** No second
  call. Set aside: the colour scale is tied to the encoding. D95 sends the
  values and lets the page choose the colours.
- **Picture tiles rendered by the daily job and a value call** (D14, the
  earlier proposal of this RFC). A reader looking at one sea downloads only
  that sea. Set aside by D95 for data that may be passed on: D14 rested on a
  day being about 90 MB of data.
- **Protected areas as a route that serves tiles.** One way of serving
  maps. Set aside: D15 words the layer as the exception to routes, and the
  tiles change monthly.

## Trade-offs

- Day files pass through application workers, which ADR-016 sets aside for
  the ground. A file under its revision is cached for good.
- A reader looking at one sea downloads the whole world, about 0.93 MB a day
  as measured (D96).
- A day file hands every value of a day to anyone who asks, so it is possible
  only where the terms allow it (D13, D95).
- A finer source than OISST may not fit one file (section 3).
- Heightmaps carry less shape per byte than a mesh.
- A protected area's edge is as coarse as the finest tile, and anyone can
  still trace it from the pictures. A click route asked often enough
  traces it too; a rate limit only slows that.

## Open questions

1. Which of the two sea imagery sets ships? Waits for the side-by-side
   comparison (D55; open: O95).
2. Is the Sentinel-2 imagery fetched for the prototype the one production
   uses, or is it processed or bought again (OQ-61)?
3. What the scrubber's "1 y", "10 y" and "All" ranges mean on a record from
   2020 (D93; open: O110).
4. How Pulse's globe picture is made when the job draws nothing (D95; open:
   O108).
5. Is "Depth zones" a tile set, or drawn by the engine from the heights?
6. Do the current and chlorophyll fields fit a day file, and is a still
   picture of current speed enough to read the flow?
7. How long is a superseded ground version kept?
8. EMODnet heights refer to the lowest astronomical tide and GEBCO to
   mean sea level. Does the depth readout say which?
9. Which colour ramp is the product's, and does it clip?
10. When is a superseded daily revision removed?
11. Where is it recorded that a dataset's values may be passed on, beside `show`
    (D95)?

## Closing evidence

Produced by the spike ([RFC-017](RFC-017-the-spike.md), step 9), the first run
of the daily path, as picture tiles, which D96 removes; it closes nothing about
the day file.

For the day file, the first evidence is the
[findings](../research/findings/day-file.md). From Part 2, which closes the daily
maps: the bytes and time to write it on a batch of the load from 2020 (D93);
the file read on the gating phone; a value under the cursor shown with its
evidence; a page listing the days held; and one day's file replaced by its
final version under a new address.

From Part 3, which closes the ground and protected-area tiles: the
measurements of section 9 on the gating phone and on a deployment-shaped
host, the 30-day scrub among them; one ground rebuild deployed and taken
back; and a check that no response anywhere carries a protected-area
shape.

## How this closes

- ADR: tile formats, scheme, versioned paths, manifest and cache rules
  (closes OQ-33).
- ADR-016 records the day file and where each kind of map data lives; an ADR for
  its evidence and the days held is to come.
- TA §components/tile-set, §components/rendered-assets,
  §contracts/texture-route and §map change in the same commit.

## Links

- [TA](../adr/BA_TA.md), [ADR-016](../adr/ADR-016-day-file-and-static-ground-tiles.md)

- BA-03 §1.1, §1.3, §1.12 to §1.14, §2.1; BA-04 §3.5, §10.2, §14.3;
  OQ-05, OQ-33, OQ-61
- `prototypes/01-explorer/README.md`

## Changelog

- v0.11 · 2027-01-01 · §3, as built: the temperature feed writes the day files (ADR-033). The ground is still built by
  hand.
- v0.10 · 2026-12-26 · The colour ramps of the day file are built: cmocean "thermal" from -2 to 32 °C and
  ColorBrewer blues and reds from -5 to +5 °C, both clipped and said to be (question 9 answered for the Globe). The
  local build draws the ground from the tiles held on the machine. Not closed.
- v0.9 · 2026-12-26 · §4 adds the measured time and size of the load from 2020.
- v0.8 · 2026-12-26 · Routes 26 and 27 are built: the days held, and a day's revision with its evidence. The two open
  questions about them are gone.
- v0.7 · 2026-12-25 · ADR-016 supersedes ADR-010: the day file is built and is the daily map, the pilot's tiles and
  their
  routes are removed (D96), 0.93 MB a day stands (O111 closed). Not designed: the days held and a day's evidence.
- v0.6 · 2026-12-25 · A day's map is one data file coloured in the browser (D95, replacing D14 for data that may be
  passed on): the daily-tile scheme is withdrawn for this dataset, the value call goes into the file, D36 is served by
  the file, and the three alternatives set aside for D14 are reopened. The load is restated for 2,551 days from 2020
  (D93, D94); hand runs (D80, D92). Open: O108, O110, O111.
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
