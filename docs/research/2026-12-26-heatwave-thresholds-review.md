# Heatwave thresholds: an independent review

> A review of the marine heatwave method of [RFC-014](../rfc/RFC-014-sources.md) and of the build of its
> thresholds, dated 26 December 2026. It recomputes a sample from the specification, then reads the code.

In short: the trial values are reproduced, and no wrong mean, percentile or spell is found. The faults are in
what the build trusts on a rerun, in what its check can see, and in behaviours that no test holds. One
open point of the method itself matters: a threshold barely above the mean makes a small excess a category IV.

The code reviewed is that of commit `7165328`: `ocean/bathys_ocean/heatwave_method.py`,
`ocean/bathys_ocean/climatology.py` and their two test files. The specification is RFC-014, "The heatwave
method", and the [note on the two papers](2026-12-26-hobday-papers-read.md).

## Part A: recomputed from the specification

### Method

The script is written before the implementation is read. It reads `sst` with netCDF4's own scaling and masking,
for the 50 reference cells and every day from 1 January 1982 to 31 December 1990, and checks each of the 3,287
files against its line in the fetch's manifest (size and SHA-256). Per cell and per day of year it pools the
window's values, takes the mean and the 90th percentile by linear interpolation in float64, and counts them.

The window admits two readings. The papers write `j-5` to `j+5` in days of year; RFC-014 says "11 consecutive
calendar days". With 29 February numbered 60 in every year, the two differ only beside it.

| Reading | Window of day 59 in a non-leap year | Samples, day 59, 1982-1990 |
|---|---|---|
| Calendar days | 23 February to 5 March, 11 days | 99 |
| Day-of-year numbers 54 to 64 | 23 February to 4 March, 10 days | 92 |

### Numbers against the trial values

| Day of year | Reading | Largest difference, mean | Largest difference, p90 | Cells above 1e-4 | Samples |
|---|---|---|---|---|---|
| 15 | either | 0.0000052 | 0.0000015 | 0 of 50 | 99 |
| 59 | calendar days | 0.0000053 | 0.0000013 | 0 of 50 | 99 |
| 59 | day-of-year numbers | 0.0657 | 0.0940 | 50 of 50 | 92 |
| 200 | either | 0.0000057 | 0.0000015 | 0 of 50 | 99 |

Verdict: **reproduced**. The differences left are the trial file's rounding to five decimals. The implementation
follows the calendar reading, which is what RFC-014 states.

Under the calendar reading no cell and day differs by more than 1e-4. Under the other reading every one of the 50
cells does, on day 59 only; its numbers are the evidence that the choice matters, not that the code is wrong. Two
of the largest, with the trial value first:

| Row, column | Mean: trial, recomputed | p90: trial, recomputed | Samples |
|---|---|---|---|
| 512, 1180 | 18.82030, 18.88598 | 20.516, 20.537 | 92 |
| 669, 120 | -1.13899, -1.14413 | -0.266, -0.360 | 92 |

Beyond the trial's three days, the implementation's `window_days` and `climatology`, run on the same series,
agree with the recomputation on all 365 computed days for the 50 cells to 0.000002 (mean) and 0.000002 (p90),
with equal sample counts. This covers days 1 to 5 and 362 to 366. After filling day 60 and smoothing 31 days,
the two still agree to 0.000002.

### Days above the unsmoothed threshold, 1982-1990

Day 60 takes the mean of the thresholds of days 59 and 61. The comparison is strict. There are 3,287 days.

| Cell (row, column) | Days above | Share | Share under the other reading |
|---|---|---|---|
| 239, 0 | 300 | 9.13% | 9.13% |
| 512, 1180 (Gulf Stream) | 305 | 9.28% | 9.31% |
| 100, 1273 (Weddell ice edge) | 279 | 8.49% | 8.49% |
| 360, 1040 | 326 | 9.92% | 9.95% |
| 550, 848 | 317 | 9.64% | 9.71% |

## Part B: findings, most severe first

No finding changes a number that the code computes today from unchanged inputs and unchanged code.

### 1. A rerun trusts stage 1 files made by other statistics (high)

`climatology.py:164`, `_inputs_key`. The key holds the method version, the baseline, the day of year and the
inputs' checksums. It holds neither the percentile nor the interpolation nor the code that computes them. A
draft version is rebuilt in place (RFC-014), so a change to `heatwave_method.climatology` or to `PERCENTILE`
leaves every file "up to date". Stage 2 then writes `percentile` from the new constant into the rows and the
manifest, over values from the old one.

Failing example, on a made-up three-year baseline: build, set `PERCENTILE` to 95, build again. The second build
writes 0 files and the p90 of day 100 is unchanged.

Fix: put the window half-width, the percentile and a revision number of the statistics into the key and the
manifest, and raise the revision with every change to the computation.

### 2. An interrupted stage 2 leaves a mixed folder that nothing flags (medium)

`climatology.py:297-324`. Each file is atomic; the set of 366 is not. Stage 2 overwrites `clim/` file by file in
place, then writes `manifest.json`, then the database rows. A stop part way leaves new files beside old ones,
under the old manifest and the old rows, whose checksums no longer match.

Failing example: build at width 31, rebuild at width 5, stop after 100 writes. `clim/` holds 366 files of two
widths, the manifest says 31, and `check()` reports `missing 0`.

A later complete run repairs it. The risk is a reader, or the detection job, that opens `clim/` files by name.

Fix: write stage 2 into a new folder and swap it in whole, or remove the manifest first and have every reader
verify each file's checksum against its row.

### 3. The check passes stale and mixed builds (medium)

`climatology.py:388`, `check`. It verifies the raw files, then loads the stage files without their keys
(`_held` with no key) and never compares `clim/` with `unsmoothed/`, the manifest or the rows.

Failing example: after stage 1, replace one raw file and its manifest line. `check()` reports `missing 0`, while
stage 2 refuses with "lacks 11 days of year built from these inputs".

Fix: check each unsmoothed file's key against the inputs, and each `clim/` file against what stage 2 makes of
the unsmoothed files, or against its row's checksum.

### 4. A threshold barely above the mean gives category IV (medium, a gap in the specification)

`heatwave_method.py:173-175`. The guard covers a threshold at or below the mean. A threshold just above it makes
the unit of the category tiny: with `p90 - mean` under 0.01, the smallest excess the data can show (0.01) is
already more than one multiple, and 0.03 is category IV.

On the trial files (unsmoothed, 691,150 ocean cells), `0 < p90 - mean < 0.01` holds for 1,005 cells on day 15,
42 on day 59 and 523 on day 200. The smoothed grids are not measured. The code does what RFC-014 and Oliver's
formula say.

Fix: a decision for the method, for example a smallest unit below which a day above the threshold is category I,
made from measured smoothed grids and written into RFC-014.

### 5. Exactly 2, 3 and 4 multiples often take the lower category (low)

`heatwave_method.py:172-175`. RFC-014 gives exact multiples the higher category. With float32 inputs that are
exact in decimals, the ratio often falls a hair short.

Failing example: `category(20.72, mean=20.0, p90=20.36)` returns 1; the specification says 2. Over 200,000
random exact ties, the lower category comes out in 28% (2 multiples), 34% (3) and 39% (4). Real smoothed
thresholds rarely tie exactly, so few cell-days are touched.

Fix: add a tolerance far below the data's resolution before the floor, such as 1e-4 of a multiple, or state that
ties are decided by float arithmetic.

### 6. The fetch skips a file it never listed (low)

`scripts/baseline_fetch.py:32`. A day counts as on disk when its file exists and exceeds 100,000 bytes. A stop
between the file's write and the manifest line leaves a whole file with no line. Every rerun skips it, and the
build refuses that day until a person removes the file. The result is a refusal, not a wrong number.

Fix: skip only a day that has a manifest line whose size matches.

### 7. Smaller points (low)

- `climatology.py:114`, `verify_inputs`, does not check that a file's own date is the manifest line's day, nor
  its latitudes and longitudes. A line that names another day's file passes.
- `manifest.json` records the window, percentile and smoothing width, but not the interpolation, the rule for
  29 February, the rule at the baseline's ends or a code revision.
- Stage 2 takes the first manifest line of a day (`_listed`), stage 1 the first that verifies. If they differ in
  checksum, stage 2 refuses the fresh stage 1 files on every run.

### What holds

- Every input of the requested baselines is verified against the manifest before stage 1 computes anything, and
  a missing day refuses the build. The fetch never replaces a file, so a verified file does not change later.
- Each write is a temporary file and a rename. A truncated stage 1 file is computed again. There is no flush to
  disk before the rename.
- The two baselines give the same stage 1 bytes alone as together. They share the reading of days and the ocean
  mask, and a bad day of one blocks a joint run.
- The evidence manifest lists every day of the baseline's years with name, URL, size, checksum, state and
  retrieval time. Output checksums are in the rows.
- Window, day numbering, 29 February, strict comparison, the spell rule, the category formula, periodic
  smoothing and land behave as specified. `spells` agrees with a second implementation of the rule on 12,000
  random series.

## Tests

The 48 tests of `test_heatwave_method.py` pass. To see what the tests hold, single faults are put into a copy of
the package and both test files are run without their two database tests.

### Tests that cannot fail

- `test_a_value_at_the_threshold_is_not_above_it` (`test_heatwave_method.py:145`). Its comment says that 2.73 as
  float32 lies below 2.73 as float64. It lies above (2.7300000190734863), so the test passes with a float64
  comparison too: with `exceeds` changed to float64, every test passes. A value that does round down, such as
  0.01, makes the test bite.
- `test_category_counts_multiples_of_the_gap_from_the_mean` cannot see the cap at 4. Its largest case, 4.5
  multiples from the mean, is category 4 with or without it. Without the cap, every test passes. A case of 6
  multiples closes this.

### Behaviour with no test

- A cell with some, not all, samples missing. With `nanmean` in place of `mean`, every test passes.
- The smoothing width the job uses. With `SMOOTH_WIDTH` 29, every test run here passes; a database test, not run,
  asserts 31 in the manifest.
- A change of the statistics between two builds (finding 1), a stop during stage 2 (finding 2), and `check` on
  stale files (finding 3).
- The category's higher side of a tie for values other than 20 and 21 (finding 5).

### Faults that no test catches

Each of these, put into the copy alone, leaves every test run here passing.

| Fault | What it leaves unheld |
|---|---|
| Stage 2 accepts a stage 1 file built from other inputs | The refusal of stale files; only missing files are tested |
| The method version leaves the key | A new version rebuilds stage 1 |
| A file is written in place, without the rename | Atomic writes |
| A preliminary line is preferred over a final one, or the oldest line over the newest | The choice among a day's manifest lines |
| The check of int16 packing and fill value is off | The refusal of another packing |
| `check` reads no raw file's checksum | The check's verification of its inputs |
| `check` counts no `p90 < mean`, or no shortfall | Two of the check's reported figures |

A size check that is off also passes, which costs nothing: the checksum covers it. The test of `check`'s
exceedance only asks that one cell's share lies between the smallest and the largest.

## Attributions

| Claim | Verdict |
|---|---|
| The window beside 29 February is 11 consecutive calendar days, "Oliver's way" | Supported by the source |
| Oliver cuts only at the ends of the series it is given | Supported by the source |
| Cut at the baseline's two ends, "a convention of heatwaveR" | Supported by the source |
| 29 February from 28 February and 1 March; uniform periodic smoothing of both curves | Supported by the source |
| Linear percentile, strict comparison, chained joins, `floor` | Supported by the source |
| "The papers say nothing on 29 February or on the edges of the baseline years" (`heatwave_method.py:7`) | Not on the edges: the note records that the 2016 paper names a bootstrapping procedure for them |
| "the reference implementation uses 31, because it requires an odd width" (`heatwave_method.py:100`) | Half: the source requires an odd width, and gives no reason for 31 |
| The paper's window, percentile, five days, gap of two days, gap days without a category | Supported by the note |

The attribution said to rest on recollection is now read. In
[marineHeatWaves.py](https://github.com/ecjoliver/marineHeatWaves), master branch, read on 26 December 2026, the
climatology loop takes the positions of the days whose day of year is `d` inside the climatology years, adds
each offset from -5 to 5 to those positions in the daily series, and drops only positions before the first or
after the last element. These are consecutive calendar days, 29 February among them in leap years.

For heatwaveR, `R/clim_spread.R`, `R/clim_calc.R`, `src/clim_calc.cpp` and `R/ts2clm.R` of
[heatwaveR](https://github.com/robwschlegel/heatwaveR), master branch, are read the same day: the series is cut
to the climatology period, the days before the first year and after the last are empty, and empty values are
left out. Beside 29 February heatwaveR does something else again: it fills that day in every non-leap year and
takes the window by day of year.

## Not checked

- No stage file of a full 30-year baseline; none exists. Runtime and memory are not measured.
- The whole grid: part A covers 50 cells. The trial files are read in full only for `p90 - mean`.
- The database tests, the migration, the rows and the evidence record as stored. They are read, not run.
- The detection job, events, areas and the share of ocean: not written.
- `category` answers for any day above the threshold, in a spell or not; the job that must mask it does not
  exist yet. A series that starts on 1 January 2020 also cuts a spell that began before it.
- Ties between a smoothed threshold and a value.
- The published, typeset 2016 paper. The reference implementations are read, not run.
