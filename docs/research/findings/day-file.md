# The day file: one file of values per day, coloured in the browser (D95)

A proof, run on 2026-12-25 on a development laptop with 30 real days of NOAA OISST v2.1 (2026-07-02 to
2026-07-31). The tiles code, its routes, migration and tests are all still there. Nothing was installed.

One finding goes against what the decision was asked on: **a day is about 0.93 MB, not a few hundred KB.** That
is one file holding temperature, difference from normal and error estimate without loss. For a first view of one
variable it is more than the tiles' 0.57 MB; it then covers the second variable and every value under the cursor.

## The format as built

`maps/day/{day}/{rev}.bin.gz` under `$OCEAN_DATA_DIR`: a gzip stream (level 9, no timestamp) of 7,257,632 bytes.

| Part | Bytes | Content |
|---|---|---|
| Header | 32 | `BSST`, version 1 (u16), header size, columns 1440, rows 720, day as YYYYMMDD, 100 units per degree, |
| | | missing value -32768, first cell's latitude -89.875 and longitude 0.125, cell size 0.25 (little-endian) |
| `sst`, `anom`, `err` | 2,073,600 each | int16 hundredths of a degree; rows from the south, columns eastward from 0° |
| mask | 1,036,800 | one byte a cell: 255 land (no sea value), else ice cover in percent |

- **Quantisation.** Step 0.01 °C, range -327.67 to 327.67, no data -32768. The source stores int16 with the same
  step, so nothing is lost. A coarser step cannot meet "differs by less than 0.01 °C".
- **Coding of a value plane.** Each cell is the residual against its west, south and south-west neighbours
  (mod 2^16), zigzag coded, all low bytes then all high bytes. Land repeats the value to its west before coding,
  and the decoder sets it back to -32768 from the mask. The browser decodes it with a prefix sum, no library.
- **Name.** `rev` is 16 hex digits of SHA-256 of the file's own bytes. A file is never overwritten.
  `current.json` beside it names the newest revision and its evidence row.
- **Command.** `day-file --day YYYY-MM-DD`, beside `tiles-render`; one `ocean_run` row under `dayfile.write`.
- **Route.** `GET /api/app/ocean/day-files/{day}`: the newest file, daily cache class, `ETag` the revision.
  With `?rev=`: that file, `public, max-age=31536000, immutable`. Sent with `Content-Encoding: gzip`. 404 with
  `no-store` for a day not written, an unknown revision, a dataset not cleared, or a day whose evidence is gone.

## Exit test

| Line | Result | Evidence |
|---|---|---|
| (a) Decoded differs from source by less than 0.01 °C | Pass | 2026-07-31, 1,000 random ocean cells: largest |
| | | difference 0.0000016 (`sst`), 0.0000005 (`anom`), float rounding. The browser's decoder against all 30 |
| | | days: 124,416,000 numbers (three planes and mask), 0 different |
| (b) One file per day | Pass | smallest 921,320, median 932,290, largest 940,303 bytes |
| (c) The layer draws in Chromium | Pass | headless, software rendering (SwiftShader). A globe coloured from |
| | | purple at the poles to red in the tropics, the Gulf Stream and eddies visible, land flat grey |
| (d) Switching variable makes no request | Pass | 0 requests both ways, at both sizes |
| (e) Value under the cursor at three points | Pass | table below; 0 requests while reading |
| (f) Timings | Measured | table below |
| (g) No gap at the antimeridian or the poles | Pass | no land-grey or background pixel where the data has sea: |
| | | about 900 sampled along 180° from far, about 200 from near, 436 above 84° N. South of 84° S is land; |
| | | judged by eye. Screenshots looked at: no line, gap or smear |
| (h) The same at 390 by 844 | Pass | (c), (d), (e) and (g) repeated with a touch viewport; timings below |

Values under the cursor, 2026-07-31. Each named point is a cell corner or edge; the cell is the one north and
east of it, as route 19 chooses. The cursor was put on that cell's centre (mouse on desktop, tap at phone size).

| Point | Cell centre | `sst` | `anom` | `err` | Source |
|---|---|---|---|---|---|
| 0° N 140° W | 0.125° N 139.875° W | 29.17 | +3.32 | 0.12 | equal |
| 60° N 30° W | 60.125° N 29.875° W | 11.08 | +1.16 | 0.11 | equal |
| 40° S 20° E | 39.875° S 20.125° E | 21.45 | +5.20 | 0.16 | equal |

## Measurements

| What | Day file | Tiles, same 30 days |
|---|---|---|
| Total bytes | 27,940,000 | 141,464,946 (PNG 17,048,946; uncompressed grids 124,416,000) |
| Files | 30 (and 30 pointers) | 1,320 |
| Encode or render, same process, same day, median of 5 | 0.97 s | 0.25 s |

The whole command (interpreter start, database, run record) took 2.46 s smallest, 2.82 s median, 3.66 s largest
per day. The laptop's load average was above 200 during all of this, so every time here is pessimistic and noisy.

Browser, milliseconds, over loopback (no network time), software rendering:

| | Desktop, first day | Desktop, median | Phone size, first day | Phone size, median |
|---|---|---|---|---|
| Request to drawn layer | 1,356 and 1,793 | 455 to 677 | 667 and 688 | 157 to 388 |
| Decode (main thread) | 15 to 17 | 14 | 18 to 19 | 14 to 15 |
| Colour (main thread) | 5 | 4 to 5 | 5 | 3 |

Two runs; ranges cover both. The largest single decode was 20 ms and colouring 17 ms. Switching variable took
53 to 603 ms until drawn, of which colouring was 2 to 5 ms; the rest is the globe's frames on a software GPU.

## Drawing in Cesium

One canvas of 1,440 x 720, coloured by a look-up table, given to the globe as an imagery layer: a provider with
one level and one tile covering the world, magnified without smoothing. Rejected: a shader or globe material
(custom GLSL and a data texture, for a recolour that already costs milliseconds);
`SingleTileImageryProvider` (takes an address, so the canvas would be encoded to a PNG first); cutting tiles in
the browser (the whole grid fits one texture).

The page is `prototypes/01-explorer/cesium/day.html` (`day.js`, `dayfile.js`). It reads the running extension
through a proxy added to `vite.config.js`: the platform sends no CORS headers, and the product is one origin.

## What replacing the tiles would remove (not done)

- **Code:** `ocean/bathys_ocean/tiles.py`, after moving what `dayfile.py` imports from it (`maps_dir`, `_source`,
  `PROVIDER`, `TITLE`, `LICENCE`, `CREDIT`). The `tiles-render` entry in `__init__.py`.
- **Routes:** 18 (tile) and 19 (value) go. Route 3 (frame) and route 20 (days held) read `ocean_map_day` and are
  still wanted in some form: they would be reshaped, not only deleted.
- **Table and migration:** `ocean_map_day` (`db/versions/ocean_0006_map.py`): drop by a new migration, or reuse
  as the record of day files. Its `palette_version` and `max_zoom` columns mean nothing for a day file.
- **Tests:** `ocean/tests/test_maps.py`.
- **Dependency:** `pillow` in `ocean/pyproject.toml`; no other module of the extension imports it.
- **Files and documents:** `maps/sst/`; the "Daily maps" part of `ocean/README.md`; TA §contracts/daily-map-files,
  §contracts/texture-route and the route table; RFC-011 sections 3 and 4; D14 and D30 where they say tiles.

## What the format cannot do

- **Finer grids.** A 4,320 x 2,041 field has 8.5 times the cells: by arithmetic about 8 MB a day, and wider than
  the 4,096 texture limit of some phones. It needs tiles of values or a coarser copy. Not measured.
- **Datasets whose terms forbid passing values on.** The file hands every value to anyone who asks.
- **Values outside int16 hundredths**, such as chlorophyll, which wants a logarithmic step: a new version.
- **Part of the world.** A reader looking at one sea downloads all of it, both variables.

## Open questions for the Globe's real build

1. A value shown needs its evidence. The file has none and the proof page shows only the dataset's credit. Does
   route 3 carry the revision and the evidence, the page asking it before the file?
2. Where is "the newest file of a day" recorded: a table, or the `current.json` of the proof?
3. Is 0.93 MB a day right on a phone's link? Splitting by variable makes about 0.4 MB each, and gives up the
   switch without a request.
4. Encoding is slower than rendering tiles. Is a lower gzip level worth a larger file? Not measured.
5. The server sends gzip whatever `Accept-Encoding` says. Every browser accepts it; should other clients matter?
6. The colour ramp of the difference (-5 to +5 °C, two-sided) was made up for this proof.
7. Ice is in the file and in the readout, but not drawn. Land is one flat grey here, with no land imagery.

## Not verified

No real phone and no hardware GPU: software-rendered timings are not a phone's. No Safari or Firefox. No slow
network, no memory measurement, no frame rate while turning the globe. The route was not run in the public
posture or behind the local stack. `day.html` is not part of `vite build`. Coastlines at a distance, where the
texture is minified against transparent land, were not examined closely.
