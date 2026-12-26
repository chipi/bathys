# Heatwave thresholds: a check of the full build

> An independent recomputation of a sample of the marine heatwave thresholds of both 30-year baselines, 1982 to
> 2011 and 1991 to 2020, dated 26 December 2026. It follows the
> [earlier review](2026-12-26-heatwave-thresholds-review.md), which covers a nine-year trial.

In short: the product is reproduced. For 50 cells, both baselines and both stages, no value of the mean or of the
90th percentile differs from the recomputation by more than 0.000003 degrees, and no cell or day differs by more
than 0.0001. Nothing is left unexplained.

## What is read

- The heatwave method of [RFC-014](../rfc/RFC-014-sources.md), the
  [note on the two papers](2026-12-26-hobday-papers-read.md) and part A of the earlier review.
- The 14,245 daily files of 1 January 1982 to 31 December 2020 and the fetch's manifest of them.
- The product under `ocean/.data/heatwave/hobday2016-v1-draft/`: for each baseline its `manifest.json`, the 365
  unsmoothed files and the 366 smoothed files of the set the manifest names.
- The 50 cells of `ocean/.data/s2-check/reference-cells.json`.

The code that builds the thresholds (`ocean/bathys_ocean/climatology.py`) is not read, before or after: no
difference needs explaining. The scripts of this check are written fresh and are not part of the repository.

## Method

Each file is read once, whole. Its size and SHA-256 are compared with its manifest line, its own date with the
line's day, and `sst` is decoded by netCDF4's own scaling and masking. The 50 cells are pulled into one series,
and every cell of the grid is counted as valid or not.

For each baseline and each day of the year but day 60, the values of the 11 consecutive calendar days centred on
every occurrence of that day are pooled, cut at the baseline's two ends. The mean and the 90th percentile (numpy's
default, linear) are taken in float64. Day 60 is the mean of days 59 and 61. Both curves are then smoothed with a
uniform periodic mean of 31 days.

netCDF4 decodes `sst` to float32, because the file's scale factor is a float32. The values therefore sit up to
0.0000016 from the exact hundredths. The whole comparison is run a second time with the values rounded back to
hundredths.

## The inputs

| Check | Result |
|---|---|
| Lines in the manifest | 14,245, one for each day, all in state `final` |
| Files read, with size and SHA-256 equal to their line | 14,245 of 14,245 |
| Days listed by the product's manifest, 1982-2011 and 1991-2020 | 10,957 and 10,958, the calendar days of the years |
| Sizes and checksums in the product's manifest that differ from the fetch's | 0 |
| Product files that differ from the checksum in the product's manifest | 0 of 731 per baseline |

## Unsmoothed values

The 14 days are 1 to 5, 15, 59, 61, 200 and 362 to 366: 700 comparisons for each quantity and baseline. The last
columns repeat the comparison on all 365 computed days, 18,250 comparisons each.

| Baseline | Mean, 14 days | p90, 14 days | Mean, all days | p90, all days | Cases above 0.0001 |
|---|---|---|---|---|---|
| 1982-2011 | 0.0000016 | 0.0000021 | 0.0000017 | 0.0000023 | none |
| 1991-2020 | 0.0000015 | 0.0000021 | 0.0000017 | 0.0000021 | none |

With the values rounded to hundredths every largest difference is at most 0.00000096, half a float32 step between
16 and 32 degrees: each stored value is the exact statistic rounded to float32. The product has no unsmoothed file
for day 60.

The number of values pooled is 330 on most days. At the baseline's ends it falls day by day to 325 on days 1 and
366, and it is the same for both baselines on the 14 days. No value is missing in any of the 50 cells.

## Smoothed values

All 366 days of the 50 cells are compared: 18,300 comparisons for each quantity and baseline.

| Baseline | Quantity | All days | Day 60 | Day 1 | Day 366 | Cases above 0.0001 |
|---|---|---|---|---|---|---|
| 1982-2011 | mean | 0.0000018 | 0.0000015 | 0.0000016 | 0.0000015 | none |
| 1982-2011 | p90 | 0.0000021 | 0.0000013 | 0.0000015 | 0.0000018 | none |
| 1991-2020 | mean | 0.0000018 | 0.0000014 | 0.0000014 | 0.0000013 | none |
| 1991-2020 | p90 | 0.0000023 | 0.0000014 | 0.0000016 | 0.0000016 | none |

With the values rounded to hundredths the largest is 0.0000014. What is left is the float32 storage of both
stages. The fill of 29 February and the wrap of the year behave as specified.

## The whole grid on days 15 and 200

691,150 cells hold a value in every file of each baseline and 345,650 in none; no cell is valid on some days only.
On these four days of the year and in both stages, no ocean cell lacks a mean or a threshold and no land cell has
one. This is a sanity check of the product's own numbers, not a recomputation.

| Baseline, stage, day | p90 below mean | p90 equal to mean | p90 above by under 0.01 | Mean, range | p90, range |
|---|---|---|---|---|---|
| 1982-2011 unsmoothed 15 | 35 | 78 | 330 | -1.79 to 31.21 | -1.78 to 32.34 |
| 1982-2011 unsmoothed 200 | 15 | 121 | 407 | -1.80 to 32.93 | -1.79 to 34.58 |
| 1982-2011 smoothed 15 | 1 | 0 | 425 | -1.79 to 31.18 | -1.78 to 32.39 |
| 1982-2011 smoothed 200 | 9 | 58 | 462 | -1.79 to 32.87 | -1.78 to 34.39 |
| 1991-2020 unsmoothed 15 | 45 | 76 | 305 | -1.79 to 31.12 | -1.79 to 32.15 |
| 1991-2020 unsmoothed 200 | 18 | 327 | 231 | -1.80 to 33.27 | -1.80 to 34.59 |
| 1991-2020 smoothed 15 | 2 | 0 | 414 | -1.79 to 31.09 | -1.78 to 32.16 |
| 1991-2020 smoothed 200 | 16 | 229 | 278 | -1.80 to 33.21 | -1.79 to 34.47 |

Where the threshold is below the mean, it is below by at most 0.0057 degrees. A percentile can lie under a mean
when a few warm values stand far above many equal cold ones; that these cells are of that kind is not checked. The
method gives a day above such a threshold category I. The cells with a threshold barely above the mean take the
same formula as all others, so a small excess there gives a high category; the earlier review names this.

## Share of days above the threshold

The share of each baseline's days strictly above the recomputed threshold of their day of the year. Day 60 takes
the mean of days 59 and 61.

| Cell (row, column) | 1982-2011 unsmoothed | 1991-2020 unsmoothed | 1982-2011 smoothed | 1991-2020 smoothed |
|---|---|---|---|---|
| 239, 0 | 9.46% | 9.53% | 9.65% | 9.83% |
| 360, 1439 | 9.56% | 9.74% | 10.06% | 10.03% |
| 100, 1273 (Weddell ice edge) | 9.21% | 9.23% | 9.63% | 9.96% |
| 550, 848 | 9.52% | 9.89% | 9.52% | 10.42% |
| 203, 814 | 9.35% | 9.54% | 9.84% | 9.78% |

All are near the 10 percent that a 90th percentile implies.

## The two baselines against each other

For each of the 50 cells, the smoothed climatological mean of 1991-2020 minus that of 1982-2011, averaged over
the 366 days:

- median 0.149 degrees, mean 0.143;
- range -0.068 (row 130, column 870) to 0.475 (row 626, column 1371);
- warmer in the later period in 43 cells, cooler in 7, the Weddell ice edge (-0.062) among them;
- over single days and cells, from -0.224 to 0.778, with a median of 0.140.

This is plausible for a later period that is warmer in most of the ocean. It is a figure for 50 chosen and random
cells, not an area-weighted figure for the ocean.

## Timing

Reading, hashing and decoding the 14,245 files takes 138 seconds, about 10 ms a file, and 147 seconds in all.
Recomputing and comparing takes 21 seconds. The machine is loaded by other work during the run.

## Not checked

- The other 691,100 ocean cells: their values are not recomputed.
- The whole grid beyond days 15 and 200.
- That the fetched files are the provider's: they are compared with the fetch's own manifest.
- A second decoder: netCDF4 and its HDF5 library are one path, and the implementation may share them.
- The key each unsmoothed file carries, the database rows and the stored evidence record.
- The detection of spells, events, categories and areas.
