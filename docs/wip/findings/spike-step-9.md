# Spike step 9: the data slice

Step 9 of [RFC-017](../../rfc/RFC-017-the-spike.md), run on 2026-12-25 on a development laptop, with the platform
at `096aa54ef223` (`PLATFORM_REF`). The server ran on the host in the public posture, behind the Caddy of
`stack/`. The platform was not changed. Pillow 13.0.0 was already in the environment; it is now declared in
`ocean/pyproject.toml`. Nothing was installed.

The days were stored with the one-shot command and rendered with a command of their own. No job renders, and
nothing was scheduled: scheduled jobs are on hold, so "with the job of step 7" was not run.

## Exit lines

| Exit line of RFC-017 | Result | Observed |
|---|---|---|
| Route 20 lists the days stored; a removed day is missing | Pass | `missing: ["2026-07-15"]`, then `[]` |
| Each frame carries its evidence | Pass | one record, `id` equal to `evidence_id` |
| All 42 tiles of one variable and day answer 200 as PNG | Pass | 42 of 42, `image/png` |
| A level above `max_zoom` and an unknown revision answer 404 | Pass | 404, `no-store` |
| Route 19 gives the grid's value for the cell, with evidence | Pass | 20.18 and 30.69, as xarray reads the file |
| An unchanged day renders to the same revision and bytes | Pass | three real days and the tests |
| Changed source bytes give a new revision | Pass | on a copy: `6a3c0fe39bf69636` to `07d07862ad94f5be` |
| The public server cannot write to the directory | **Partial** | see below; no mount was shown |
| Schema paths, parameters and fields match TA, or are listed | Pass | listed below |

### The read-only line

A read-only mount cannot be shown here: the server is a host process, and `stack/` holds no server container.
Route 18 is the server's, as TA says, so Caddy mounts no tile directory and nothing in `stack/` enforces anything.

What was shown is weaker. `maps/` was made unwritable (`chmod -R a-w`), and a process of the same user was
refused: `PermissionError Permission denied` for a new file at two depths and for an existing `value.i16`. The
server served every route and both scrubs while the directory was in that state. The same user can give the
permission back, so this shows that serving needs no write, not that the server cannot write. A macOS sandbox
profile would have shown more; the shell's allowlist refused `sandbox-exec`, and it was not tried another way.

## What was built

| | |
|---|---|
| Scheme | Geographic, `{z}/{x}/{y}`, `y` from the north, `x` from 180° W; 2, 8 and 32 tiles at levels 0 to 2 |
| Tile | 256 px palette PNG, index 0 transparent (land and missing), 254 steps of the ramp |
| `max_zoom` | 2: 2048 x 1024 pixels, the first level finer than the 1440 x 720 grid |
| Resampling | Each pixel takes the cell its centre falls in, at every level |
| Colour ramp | Prototype 01's water temperature ramp, 0 to 30 °C, version `sst-1` |
| Grids | `value.i16` and `err.i16`: little-endian int16 hundredths, -32768 missing, source order, uncompressed |
| Layout | `$OCEAN_DATA_DIR/maps/sst/{day}/{rev}/` |
| Revision | 16 hex of SHA-256 over the raw file's SHA-256 and the rendering, Pillow and zlib versions included |
| Variables | `sst` only; `anom` is accepted by the routes and answers 404 |

This is RFC-011's scheme and count, so RFC-011 and the 42 of RFC-017 agree. At level 2 a cell is one or two pixels
wide. Level 1 has half as many pixels as the grid has cells and level 0 an eighth, so both drop cells rather than
average them.

A revision that is already on disk is rendered again into a temporary directory, compared, and never overwritten;
other bytes under the same revision stop the command with an error.

## Measured

The machine: Apple M4 Pro, 14 cores, 48 GiB. It was busy with other work: `uptime` load averages were between 18
and 41 during the run. **The times are not clean.**

### Storing the days

30 consecutive days, 2026-07-02 to 2026-07-31, all `final`. 29 were fetched by the one-shot command, one at a time
with a second's pause; 2026-07-31 was already on disk with a matching checksum and was not fetched again. 29 files,
44,811,392 B. The whole command took a median of 2.4 s a day (2.1 to 3.1), interpreter start included.

| Day | Bytes | Seconds | State |
|---|---|---|---|
| 07-02 | 1543944 | 3.0 | final |
| 07-03 | 1544244 | 2.4 | final |
| 07-04 | 1543685 | 2.7 | final |
| 07-05 | 1543339 | 2.9 | final |
| 07-06 | 1546210 | 3.1 | final |
| 07-07 | 1545523 | 2.7 | final |
| 07-08 | 1543749 | 2.8 | final |
| 07-09 | 1543439 | 2.2 | final |
| 07-10 | 1547072 | 2.7 | final |
| 07-11 | 1550362 | 2.4 | final |
| 07-12 | 1551053 | 2.2 | final |
| 07-13 | 1552527 | 2.4 | final |
| 07-14 | 1550660 | 2.4 | final |
| 07-15 | 1546491 | 2.8 | final |
| 07-16 | 1548841 | 2.3 | final |
| 07-17 | 1548230 | 2.2 | final |
| 07-18 | 1549439 | 2.4 | final |
| 07-19 | 1548730 | 2.2 | final |
| 07-20 | 1545783 | 2.3 | final |
| 07-21 | 1541230 | 2.2 | final |
| 07-22 | 1535630 | 2.3 | final |
| 07-23 | 1538341 | 2.1 | final |
| 07-24 | 1540016 | 2.2 | final |
| 07-25 | 1542615 | 2.2 | final |
| 07-26 | 1543922 | 2.3 | final |
| 07-27 | 1539208 | 2.4 | final |
| 07-28 | 1542279 | 2.4 | final |
| 07-29 | 1549012 | 2.3 | final |
| 07-30 | 1545818 | 2.2 | final |
| 07-31 | 1545325 | on disk | final |

### Rendering

| Over the 30 days | Median | Range |
|---|---|---|
| `render_files` alone, in one process, into an empty directory | 0.12 s | 0.11 to 0.36 s |
| The command `tiles-render`, interpreter start included | 0.99 s | 0.93 to 2.11 s |

One day (2026-07-15): 44 files, 4,718,535 B.

| Part | Files | Bytes |
|---|---|---|
| Level 0 | 2 | 56,854 |
| Level 1 | 8 | 167,970 |
| Level 2 | 32 | 346,511 |
| All tiles | 42 | 571,335 |
| `value.i16` (gzip -6 would be 791,014) | 1 | 2,073,600 |
| `err.i16` (gzip -6 would be 93,026) | 1 | 2,073,600 |

The same 42 tiles as lossless WebP are 481,618 B, 16 % less than PNG. All 30 days are 1,320 files and
141,464,946 B.

### Routes through Caddy

2026-07-15, 50 calls in a row on one connection, asking `gzip`.

| Route | Size | As sent | p50 | p95 | `Cache-Control` |
|---|---|---|---|---|---|
| 3, the frame | 1,394 B | 791 B gzip | 4.8 ms | 5.6 ms | `max-age=86400, s-maxage=604800` |
| 18, tile 0/0/0 | 30,437 B | not compressed | 5.3 ms | 12.6 ms | `max-age=31536000, immutable` |
| 18, tile 2/3/1 | 14,033 B | not compressed | 3.2 ms | 6.1 ms | the same |
| 19, the value | 956 B | 621 B gzip | 3.5 ms | 4.7 ms | as route 3 |
| 20, the days | 81 B | not compressed | 4.2 ms | 6.0 ms | `max-age=300, s-maxage=900` |

Every one is `public` and carries an `ETag`.

### The 30-day scrub

A script asks for the frame of each day and then the eight tiles of level 1, one request after another: 270
requests, 5,040,706 B of bodies.

| Run | Time |
|---|---|
| First, with Caddy just restarted | 0.76 s |
| At once again | 1.00 s |

Nothing was cached in either run. Caddy as configured stores no answers, the server keeps none, and the script has
no cache. The operating system's file cache was warm both times, since the files had just been written. So the
two runs measure the same thing, and their difference is the machine's noise.

## The schema against TA

Generated from the running code (`create_app(...).openapi()`), the paths under `/api/app/ocean`, compared by a
script with TA §contracts/route-table and §contracts/evidence-record. Names, parameters and nullability were
compared; types were not.

| Route | Difference |
|---|---|
| 3 | `tile_url_template` is in the code and not in TA |
| 5 (step 13) | Missing: `region_name`, `as_of`, `climatology_evidence_id`, `days[]`, `verification[]`, `corrections[]` |
| 5 (step 13) | `lon`, `lat`, `day_count` are nullable in the code and not in TA |
| 8 (step 6) | None; `entries[].kind` is in TA with named values the script does not read |
| 14 (step 11) | None |
| 17 (step 6) | `commit` is nullable in the code and not in TA |
| 18 | None: same path and parameters, `image/png` |
| 19 | `direction` is not served; TA gives it to currents only |
| 20 | None |
| `/oisst/{day}` | The prototype's route, not in TA |
| `Evidence` | None |

Not served, as expected: routes 1, 2, 4, 6, 7, 9 to 13, 15, 16 and 21 to 23.

## What the tiles look like

The level 0 composite of 2026-07-15 and tiles 0/0/0, 1/2/0 and 2/3/1 were opened as pictures over a checked
ground. North is up: the Arctic is at the top and Antarctica at the bottom. The Americas are on the left, Africa
and Europe in the middle, Asia and Australia on the right, and 1/2/0 shows the Mediterranean, the Red Sea and the
Gulf where they belong. The ramp is the right way round: red in the tropics, violet at the poles. Land is
transparent. The bottom rows are transparent because they are Antarctica.

Two things show. Sea under ice (about -1.8 °C) has the same violet as water at 0 °C, and water above 30 °C, common
in July in the tropics, is all one red.

## Decisions for the documents

- **The colour ramp.** RFC-011 names none. Prototype 01's was taken, and it clips at both ends.
- **The tile address.** TA route 3 gives no address, so a page has to build it from the pattern of route 18. The
  frame also gives `tile_url_template`. TA either takes the field or the code drops it.
- **Rights.** A route may return nothing of a dataset with no row or with `show` not `yes`, and nothing wrote such
  a row for OISST. `tiles-render` now adds it at `to_verify`, and a new command `dataset-show` is the operator's.
  It was set to `yes` on the development database, on BA-03 §1.3. The prototype's `/oisst/{day}` checks nothing.
- **Two DOIs.** BA-03's credit cites `10.7289/V5SQ8XB5`; the code's `dataset_doi` and the file's own metadata give
  `10.25921/RE9P-PT57`. One answer carries both.
- **The error estimate.** Route 19 returns `err` from its grid, but the evidence's `variables` still say
  `sst,anom`, and `ocean_observation` has no `err_mean`, although D36 stores it from the first load.
- **Grid compression.** RFC-011 says the grids need compression in blocks for the whole record. These are flat and
  uncompressed, which lets the value call seek to one cell. The format with compression is still to be chosen.
- **Route 18 reads the database** as well as the files, to apply the rights rule and to drop a removed day. TA says
  it reads rendered files.
- **Old revisions** stay on disk and stay served, with no rule yet for removing them.
- **The libraries in the revision.** A Pillow or zlib upgrade renames every revision it renders afterwards.
- **A removed day at either end** of the record moves `first_day` or `last_day` and is not listed as missing:
  route 20 knows no span other than the one it holds.
- **Errors and caching.** A 422 for a parameter out of range carries no `no-store`; the platform writes that
  answer.

## Tests

`ocean/tests/test_maps.py`, 8 tests, offline on a synthetic file. The suite: 49 passed. `curated-import --verify`:
43 files, 79 relations, 0 differences.

## State left behind

The server is stopped and `bathys-stack` is down. Under `ocean/.data/`: 30 raw files (about 46 MB) and 30
rendered days in `maps/` (1,320 files, about 141 MB). The development database is at `ocean_0006_map`, with 30
rows of `ocean_map_day`, 30 of `ocean_evidence`, 60,840 of `ocean_observation`, 1 of `ocean_dataset` (`show` =
`yes`) and 39 of `ocean_run`. No data file, tile or picture is among the repository's changes.

## Not verified

- A phone, a browser drawing the tiles, the engine, a slow link, a shared cache, TLS and a rate limit.
- A read-only mount and a deployment with a separate user for the server.
- A real preliminary file replaced by its final one; only the synthetic test did that.
- A render while the server reads the same day.
- The same bytes on another machine or another version of Pillow or zlib.
- Lossless WebP beyond its size, and whether level 1 or 0 should average instead of sample.
- The anomaly, currents, chlorophyll, route 22 and the whole record.
