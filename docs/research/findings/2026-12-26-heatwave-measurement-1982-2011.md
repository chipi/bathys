# Heatwave detection, measured against 1982-2011

Detection from 2019-07-01 through 2026-12-24; an event counts if it is alive on or after 2020-01-01. Unless a table says otherwise: 8 neighbours, any shared cell joins two days, no smallest area, no smallest gap.

**Read this first.** No join rule in table B gives events a person would recognise: under every one of them the largest events span ocean basins and last years. An event list built this way should not be published. The values under tables A, C and D are provisional, because another area rule changes which events exist.

An event is *open now* if it is alive within the last 7 days held (final lag 7). *Places covered* counts the 19 places that had a position when the run started. Recommendations are added by hand: running the command again with this stamp removes them.

## Table A. The smallest event kept

Each row drops the events whose largest daily area stays under it; the columns say how many events are left and how much they hold. 3 of our places lie on a land cell and can never be covered.

| smallest peak area, km2 | events | open now | alive on the first shown day | % of heatwave cell-days held | median days | longest days | places covered |
|---|---|---|---|---|---|---|---|
| 0 | 340,529 | 1,381 | 1,216 | 100.0 | 4 | 2,360 | 16 of 19 |
| 1,000 | 252,441 | 935 | 909 | 99.7 | 5 | 2,360 | 16 of 19 |
| 10,000 | 94,164 | 399 | 488 | 98.5 | 7 | 2,360 | 16 of 19 |
| 50,000 | 28,994 | 153 | 213 | 94.7 | 11 | 2,360 | 16 of 19 |
| 100,000 | 16,076 | 78 | 134 | 92.2 | 12 | 2,360 | 16 of 19 |
| 500,000 | 4,260 | 22 | 56 | 85.3 | 17 | 2,360 | 16 of 19 |

The same with the join rule `4 f=0`:

| smallest peak area, km2 | events | open now | alive on the first shown day | % of heatwave cell-days held | median days | longest days | places covered |
|---|---|---|---|---|---|---|---|
| 0 | 429,038 | 1,652 | 1,353 | 100.0 | 3 | 2,421 | 16 of 19 |
| 1,000 | 276,122 | 1,011 | 951 | 99.7 | 5 | 2,421 | 16 of 19 |
| 10,000 | 98,760 | 426 | 502 | 98.3 | 7 | 2,421 | 16 of 19 |
| 50,000 | 29,984 | 152 | 217 | 94.5 | 11 | 2,421 | 16 of 19 |
| 100,000 | 16,539 | 82 | 137 | 91.8 | 12 | 2,421 | 16 of 19 |
| 500,000 | 4,238 | 22 | 56 | 84.8 | 17 | 2,421 | 16 of 19 |

The same with the join rule `8 f=0.1`:

| smallest peak area, km2 | events | open now | alive on the first shown day | % of heatwave cell-days held | median days | longest days | places covered |
|---|---|---|---|---|---|---|---|
| 0 | 340,531 | 1,381 | 1,216 | 100.0 | 4 | 2,360 | 16 of 19 |
| 1,000 | 252,443 | 935 | 909 | 99.7 | 5 | 2,360 | 16 of 19 |
| 10,000 | 94,166 | 399 | 488 | 98.5 | 7 | 2,360 | 16 of 19 |
| 50,000 | 28,994 | 153 | 213 | 94.7 | 11 | 2,360 | 16 of 19 |
| 100,000 | 16,076 | 78 | 134 | 92.2 | 12 | 2,360 | 16 of 19 |
| 500,000 | 4,260 | 22 | 56 | 85.3 | 17 | 2,360 | 16 of 19 |

The same with the join rule `8 f=0.25`:

| smallest peak area, km2 | events | open now | alive on the first shown day | % of heatwave cell-days held | median days | longest days | places covered |
|---|---|---|---|---|---|---|---|
| 0 | 340,545 | 1,381 | 1,216 | 100.0 | 4 | 2,360 | 16 of 19 |
| 1,000 | 252,462 | 935 | 909 | 99.7 | 5 | 2,360 | 16 of 19 |
| 10,000 | 94,173 | 399 | 488 | 98.5 | 7 | 2,360 | 16 of 19 |
| 50,000 | 28,994 | 153 | 213 | 94.7 | 11 | 2,360 | 16 of 19 |
| 100,000 | 16,076 | 78 | 134 | 92.2 | 12 | 2,360 | 16 of 19 |
| 500,000 | 4,259 | 22 | 56 | 85.3 | 17 | 2,360 | 16 of 19 |

The same with the join rule `8 f=0.5`:

| smallest peak area, km2 | events | open now | alive on the first shown day | % of heatwave cell-days held | median days | longest days | places covered |
|---|---|---|---|---|---|---|---|
| 0 | 340,553 | 1,380 | 1,216 | 100.0 | 4 | 2,360 | 16 of 19 |
| 1,000 | 252,501 | 934 | 909 | 99.7 | 5 | 2,360 | 16 of 19 |
| 10,000 | 94,160 | 398 | 488 | 98.5 | 7 | 2,360 | 16 of 19 |
| 50,000 | 28,961 | 152 | 214 | 94.7 | 11 | 2,360 | 16 of 19 |
| 100,000 | 16,067 | 79 | 135 | 92.2 | 12 | 2,360 | 16 of 19 |
| 500,000 | 4,259 | 22 | 56 | 85.3 | 17 | 2,360 | 16 of 19 |

The same with the join rule `8 f=0 opening`:

| smallest peak area, km2 | events | open now | alive on the first shown day | % of heatwave cell-days held | median days | longest days | places covered |
|---|---|---|---|---|---|---|---|
| 0 | 174,393 | 630 | 510 | 94.1 | 4 | 2,299 | 13 of 19 |
| 1,000 | 173,237 | 615 | 508 | 94.1 | 4 | 2,299 | 13 of 19 |
| 10,000 | 103,634 | 418 | 380 | 93.3 | 5 | 2,299 | 13 of 19 |
| 50,000 | 30,161 | 158 | 178 | 89.4 | 9 | 2,299 | 13 of 19 |
| 100,000 | 16,172 | 83 | 114 | 86.7 | 11 | 2,299 | 13 of 19 |
| 500,000 | 3,839 | 29 | 44 | 79.3 | 15 | 2,299 | 13 of 19 |

**Recommended: 100,000 km2** (provisional). It still holds 92.2 % of all heatwave cell-days, with 16,076 events instead of 340,529.

## Table B. What joins two days

Each row is a rule for which cells make one area and when an area continues yesterday's event (f is the smallest shared fraction of the smaller area; opening cuts bridges under 3 cells wide). The columns count events and what happens to them; shares are of the ocean's area.

| rule | events | events of 100,000 km2 or more | merges | splits | lost their id to a smaller one | largest, km2 | largest, % of ocean | longest, days | events over 1% of ocean | events over 5% | % of cell-days in events over 1% | % of cell-days held |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 8 f=0 | 340,529 | 16,076 | 159,932 | 172,921 | 15,966 | 87,821,347 | 24.11 | 2,360 | 867 | 73 | 73.0 | 100.0 |
| 4 f=0 | 429,038 | 16,539 | 199,820 | 217,359 | 18,230 | 87,632,011 | 24.06 | 2,421 | 802 | 60 | 71.8 | 100.0 |
| 8 f=0.1 | 340,531 | 16,076 | 159,921 | 172,913 | 15,964 | 87,821,347 | 24.11 | 2,360 | 867 | 73 | 73.0 | 100.0 |
| 8 f=0.25 | 340,545 | 16,076 | 159,833 | 172,866 | 15,942 | 87,821,347 | 24.11 | 2,360 | 867 | 73 | 73.0 | 100.0 |
| 8 f=0.5 | 340,553 | 16,067 | 159,355 | 172,345 | 15,903 | 87,821,347 | 24.11 | 2,360 | 865 | 73 | 73.0 | 100.0 |
| 8 f=0 opening | 174,393 | 16,172 | 81,350 | 86,051 | 8,606 | 77,983,980 | 21.41 | 2,299 | 626 | 34 | 65.5 | 94.1 |

### The ten largest events, rule `8 f=0`

Each row is one event: its life, its largest daily area, and where it lay on that day (centre lon, lat; box west, south, east, north).

| start | end | days | peak, million km2 | % of ocean | peak day | centre | box |
|---|---|---|---|---|---|---|---|
| 2020-07-09 | 2026-12-24 | 2360 | 87.82 | 24.11 | 2024-01-13 | 147.9, -10.1 | 29.8, -56.5, -77.2, 53.5 |
| 2021-06-05 | 2026-12-24 | 2029 | 82.89 | 22.76 | 2026-11-12 | 9.9, 2.6 | -97.8, -52.0, 157.8, 56.2 |
| 2024-04-10 | 2025-04-16 | 372 | 66.67 | 18.30 | 2024-11-15 | 133.4, 5.6 | 38.8, -65.0, -121.5, 47.2 |
| 2023-10-06 | 2024-01-09 | 96 | 58.44 | 16.04 | 2024-01-09 | -175.1, 4.4 | 99.2, -45.2, -80.8, 47.0 |
| 2019-07-01 | 2020-12-22 | 541 | 44.63 | 12.25 | 2020-08-25 | 168.1, 9.9 | 99.2, -55.0, -123.5, 50.5 |
| 2026-02-28 | 2026-12-24 | 300 | 41.55 | 11.41 | 2026-12-17 | 98.4, 6.6 | 37.8, -35.5, -156.0, 44.5 |
| 2024-04-16 | 2024-10-14 | 182 | 40.44 | 11.10 | 2024-10-13 | 164.1, 25.4 | 100.0, -25.2, -121.8, 54.0 |
| 2023-12-13 | 2024-06-14 | 185 | 40.34 | 11.07 | 2024-05-02 | 97.1, -1.6 | 38.2, -64.2, -136.5, 49.0 |
| 2022-09-08 | 2023-09-21 | 379 | 39.65 | 10.89 | 2023-04-01 | -163.1, -23.4 | 120.5, -70.5, -70.5, 23.5 |
| 2021-04-03 | 2022-07-22 | 476 | 38.45 | 10.56 | 2022-06-21 | 155.6, -24.4 | 72.5, -63.2, -92.5, 29.0 |

### The ten largest events, rule `4 f=0`

Each row is one event: its life, its largest daily area, and where it lay on that day (centre lon, lat; box west, south, east, north).

| start | end | days | peak, million km2 | % of ocean | peak day | centre | box |
|---|---|---|---|---|---|---|---|
| 2020-05-09 | 2026-12-24 | 2421 | 87.63 | 24.06 | 2024-01-12 | 147.6, -9.9 | 30.0, -56.2, -77.2, 53.2 |
| 2021-06-18 | 2026-12-24 | 2016 | 81.57 | 22.39 | 2026-11-12 | 9.9, 2.6 | -97.8, -52.0, 157.8, 56.2 |
| 2023-10-06 | 2024-01-11 | 98 | 56.59 | 15.54 | 2024-01-09 | -174.4, 4.9 | 99.2, -39.0, -80.8, 47.0 |
| 2019-07-01 | 2020-12-22 | 541 | 43.85 | 12.04 | 2020-08-25 | 167.1, 10.1 | 99.2, -55.0, -123.5, 50.5 |
| 2025-10-20 | 2026-04-20 | 183 | 43.79 | 12.02 | 2026-04-15 | -166.9, 19.9 | 105.5, -25.8, -99.2, 64.8 |
| 2026-02-28 | 2026-12-24 | 300 | 41.12 | 11.29 | 2026-12-17 | 98.6, 7.1 | 37.8, -35.5, -156.0, 44.5 |
| 2023-12-20 | 2024-06-17 | 181 | 39.67 | 10.89 | 2024-05-01 | 96.6, -0.1 | 38.2, -57.2, -136.5, 49.0 |
| 2022-09-07 | 2023-09-21 | 380 | 39.26 | 10.78 | 2023-04-01 | -162.6, -23.1 | 123.0, -70.5, -70.5, 23.5 |
| 2021-06-29 | 2022-08-03 | 401 | 36.70 | 10.08 | 2022-06-21 | 155.6, -24.4 | 72.5, -63.2, -92.5, 29.0 |
| 2026-08-02 | 2026-11-10 | 101 | 36.02 | 9.89 | 2026-11-05 | 83.1, -1.1 | 35.5, -36.2, 154.0, 40.2 |

### The ten largest events, rule `8 f=0.1`

Each row is one event: its life, its largest daily area, and where it lay on that day (centre lon, lat; box west, south, east, north).

| start | end | days | peak, million km2 | % of ocean | peak day | centre | box |
|---|---|---|---|---|---|---|---|
| 2020-07-09 | 2026-12-24 | 2360 | 87.82 | 24.11 | 2024-01-13 | 147.9, -10.1 | 29.8, -56.5, -77.2, 53.5 |
| 2021-06-05 | 2026-12-24 | 2029 | 82.89 | 22.76 | 2026-11-12 | 9.9, 2.6 | -97.8, -52.0, 157.8, 56.2 |
| 2024-04-10 | 2025-04-16 | 372 | 66.67 | 18.30 | 2024-11-15 | 133.4, 5.6 | 38.8, -65.0, -121.5, 47.2 |
| 2023-10-06 | 2024-01-09 | 96 | 58.44 | 16.04 | 2024-01-09 | -175.1, 4.4 | 99.2, -45.2, -80.8, 47.0 |
| 2019-07-01 | 2020-12-22 | 541 | 44.63 | 12.25 | 2020-08-25 | 168.1, 9.9 | 99.2, -55.0, -123.5, 50.5 |
| 2026-02-28 | 2026-12-24 | 300 | 41.55 | 11.41 | 2026-12-17 | 98.4, 6.6 | 37.8, -35.5, -156.0, 44.5 |
| 2024-04-16 | 2024-10-14 | 182 | 40.44 | 11.10 | 2024-10-13 | 164.1, 25.4 | 100.0, -25.2, -121.8, 54.0 |
| 2023-12-13 | 2024-06-14 | 185 | 40.34 | 11.07 | 2024-05-02 | 97.1, -1.6 | 38.2, -64.2, -136.5, 49.0 |
| 2022-09-08 | 2023-09-21 | 379 | 39.65 | 10.89 | 2023-04-01 | -163.1, -23.4 | 120.5, -70.5, -70.5, 23.5 |
| 2021-04-03 | 2022-07-22 | 476 | 38.45 | 10.56 | 2022-06-21 | 155.6, -24.4 | 72.5, -63.2, -92.5, 29.0 |

### The ten largest events, rule `8 f=0.25`

Each row is one event: its life, its largest daily area, and where it lay on that day (centre lon, lat; box west, south, east, north).

| start | end | days | peak, million km2 | % of ocean | peak day | centre | box |
|---|---|---|---|---|---|---|---|
| 2020-07-09 | 2026-12-24 | 2360 | 87.82 | 24.11 | 2024-01-13 | 147.9, -10.1 | 29.8, -56.5, -77.2, 53.5 |
| 2021-06-05 | 2026-12-24 | 2029 | 82.89 | 22.76 | 2026-11-12 | 9.9, 2.6 | -97.8, -52.0, 157.8, 56.2 |
| 2024-04-10 | 2025-04-16 | 372 | 66.67 | 18.30 | 2024-11-15 | 133.4, 5.6 | 38.8, -65.0, -121.5, 47.2 |
| 2023-10-06 | 2024-01-09 | 96 | 58.44 | 16.04 | 2024-01-09 | -175.1, 4.4 | 99.2, -45.2, -80.8, 47.0 |
| 2019-07-01 | 2020-12-22 | 541 | 44.63 | 12.25 | 2020-08-25 | 168.1, 9.9 | 99.2, -55.0, -123.5, 50.5 |
| 2026-02-28 | 2026-12-24 | 300 | 41.55 | 11.41 | 2026-12-17 | 98.4, 6.6 | 37.8, -35.5, -156.0, 44.5 |
| 2024-04-16 | 2024-10-14 | 182 | 40.44 | 11.10 | 2024-10-13 | 164.1, 25.4 | 100.0, -25.2, -121.8, 54.0 |
| 2023-12-13 | 2024-06-14 | 185 | 40.34 | 11.07 | 2024-05-02 | 97.1, -1.6 | 38.2, -64.2, -136.5, 49.0 |
| 2022-09-08 | 2023-09-21 | 379 | 39.65 | 10.89 | 2023-04-01 | -163.1, -23.4 | 120.5, -70.5, -70.5, 23.5 |
| 2021-04-03 | 2022-07-22 | 476 | 38.45 | 10.56 | 2022-06-21 | 155.6, -24.4 | 72.5, -63.2, -92.5, 29.0 |

### The ten largest events, rule `8 f=0.5`

Each row is one event: its life, its largest daily area, and where it lay on that day (centre lon, lat; box west, south, east, north).

| start | end | days | peak, million km2 | % of ocean | peak day | centre | box |
|---|---|---|---|---|---|---|---|
| 2020-07-09 | 2026-12-24 | 2360 | 87.82 | 24.11 | 2024-01-13 | 147.9, -10.1 | 29.8, -56.5, -77.2, 53.5 |
| 2021-06-05 | 2026-12-24 | 2029 | 82.89 | 22.76 | 2026-11-12 | 9.9, 2.6 | -97.8, -52.0, 157.8, 56.2 |
| 2024-04-10 | 2025-04-16 | 372 | 66.67 | 18.30 | 2024-11-15 | 133.4, 5.6 | 38.8, -65.0, -121.5, 47.2 |
| 2023-10-06 | 2024-01-09 | 96 | 58.44 | 16.04 | 2024-01-09 | -175.1, 4.4 | 99.2, -45.2, -80.8, 47.0 |
| 2019-07-01 | 2020-12-22 | 541 | 44.63 | 12.25 | 2020-08-25 | 168.1, 9.9 | 99.2, -55.0, -123.5, 50.5 |
| 2026-02-28 | 2026-12-24 | 300 | 41.55 | 11.41 | 2026-12-17 | 98.4, 6.6 | 37.8, -35.5, -156.0, 44.5 |
| 2024-04-16 | 2024-10-14 | 182 | 40.44 | 11.10 | 2024-10-13 | 164.1, 25.4 | 100.0, -25.2, -121.8, 54.0 |
| 2023-12-13 | 2024-06-14 | 185 | 40.34 | 11.07 | 2024-05-02 | 97.1, -1.6 | 38.2, -64.2, -136.5, 49.0 |
| 2022-09-08 | 2023-09-21 | 379 | 39.65 | 10.89 | 2023-04-01 | -163.1, -23.4 | 120.5, -70.5, -70.5, 23.5 |
| 2021-04-03 | 2022-07-22 | 476 | 38.45 | 10.56 | 2022-06-21 | 155.6, -24.4 | 72.5, -63.2, -92.5, 29.0 |

### The ten largest events, rule `8 f=0 opening`

Each row is one event: its life, its largest daily area, and where it lay on that day (centre lon, lat; box west, south, east, north).

| start | end | days | peak, million km2 | % of ocean | peak day | centre | box |
|---|---|---|---|---|---|---|---|
| 2020-09-08 | 2026-12-24 | 2299 | 77.98 | 21.41 | 2024-01-12 | 148.1, -15.4 | 30.8, -56.2, -81.8, 34.2 |
| 2025-07-16 | 2026-12-24 | 527 | 70.20 | 19.27 | 2026-07-27 | -137.6, 5.1 | 124.0, -61.2, -70.0, 51.8 |
| 2025-10-11 | 2026-07-03 | 266 | 61.89 | 16.99 | 2026-06-17 | -141.6, 6.6 | 121.8, -38.8, -73.0, 47.5 |
| 2023-08-29 | 2026-12-24 | 1214 | 56.86 | 15.61 | 2024-11-14 | 128.4, 11.6 | 39.0, -39.2, -121.5, 47.0 |
| 2022-02-28 | 2025-06-03 | 1192 | 49.41 | 13.56 | 2024-02-20 | -20.6, -0.6 | -87.5, -63.2, 54.5, 66.0 |
| 2024-11-15 | 2026-12-24 | 770 | 48.72 | 13.38 | 2026-12-17 | -27.4, 11.1 | -97.2, -45.8, 139.5, 88.5 |
| 2023-12-10 | 2024-02-25 | 78 | 46.89 | 12.87 | 2024-01-27 | -151.1, -0.1 | 139.5, -50.8, -77.2, 48.0 |
| 2023-03-23 | 2023-11-03 | 226 | 42.58 | 11.69 | 2023-09-25 | -141.9, 3.4 | 105.8, -34.8, -70.0, 50.0 |
| 2019-07-01 | 2021-05-28 | 698 | 40.08 | 11.00 | 2020-09-19 | 171.1, 23.1 | 104.2, -27.8, -114.0, 60.8 |
| 2025-03-09 | 2026-10-07 | 578 | 39.26 | 10.78 | 2026-09-09 | -34.4, 10.9 | -97.8, -49.8, 18.2, 78.2 |

**Recommended: none of these; keep `8 f=0` only as a placeholder.** The best case, opening, still has a single event covering 21.4 % of the ocean.

## Table C. Days shown before an event

Each row is a lead-in length; the columns give the share of events whose mean over the first day's cells was already above the threshold on a lead-in day, the share whose lead-in holds a day at or under the normal (so the rise is seen), and the day rows stored.

Events with a peak of 0 km2 or more:

| lead-in, days | events | % already above the threshold | % where the rise is seen | rows stored |
|---|---|---|---|---|
| 7 | 340,529 | 66.5 | 6.3 | 5,054,109 |
| 14 | 340,529 | 74.8 | 13.7 | 7,437,742 |
| 30 | 340,529 | 83.0 | 28.8 | 12,886,035 |

Events with a peak of 100,000 km2 or more:

| lead-in, days | events | % already above the threshold | % where the rise is seen | rows stored |
|---|---|---|---|---|
| 7 | 16,076 | 80.1 | 3.7 | 505,316 |
| 14 | 16,076 | 84.8 | 7.9 | 617,778 |
| 30 | 16,076 | 89.5 | 17.4 | 874,823 |

Events that did not split off another event:

| lead-in, days | events | % already above the threshold | % where the rise is seen | rows stored |
|---|---|---|---|---|
| 7 | 167,307 | 31.8 | 12.4 | 2,692,837 |
| 14 | 167,307 | 48.8 | 23.3 | 3,863,916 |
| 30 | 167,307 | 65.4 | 41.5 | 6,540,657 |

**Recommended: 30 days.** Among events that did not split off another, the rise is seen in 41.5 % at 30 days against 23.3 % at 14.

## Table D. One category for an area

Each row is a way to give an area one category, on the day its mean anomaly is largest; the columns count events in categories I to IV, those with no cell above the threshold that day, and the share that differ from the median rule.

Events with a peak of 0 km2 or more:

| rule | I | II | III | IV | none | % differing from median |
|---|---|---|---|---|---|---|
| median | 330,230 | 4,512 | 1,200 | 1,289 | 3,298 | 0.0 |
| mean_ratio | 329,772 | 4,919 | 1,224 | 1,316 | 3,298 | 0.4 |
| max | 307,570 | 21,818 | 4,410 | 3,433 | 3,298 | 7.3 |
| p90_cell | 316,054 | 16,504 | 2,398 | 2,275 | 3,298 | 4.7 |

Events with a peak of 100,000 km2 or more:

| rule | I | II | III | IV | none | % differing from median |
|---|---|---|---|---|---|---|
| median | 15,621 | 379 | 33 | 43 | 0 | 0.0 |
| mean_ratio | 15,526 | 476 | 30 | 44 | 0 | 1.1 |
| max | 7,301 | 6,085 | 1,777 | 913 | 0 | 53.9 |
| p90_cell | 11,286 | 4,259 | 389 | 142 | 0 | 28.6 |

**Recommended: median.** It agrees with the mean ratio in 98.9 % of large events, while the highest cell alone moves 53.9 % of them to another category.

## Table E. The smallest gap between normal and threshold

Each row gives no category to a cell whose threshold is closer to its normal than the gap; the columns say what that removes, and in which latitude bands the removed heatwave cell-days lie.

| gap, degC | % of ocean cell-days of the year under it | % of heatwave cell-days losing their category | % of III and IV removed | % of removed in 90S-60S | % of removed in 60S-30S | % of removed in 30S-30N | % of removed in 30N-60N | % of removed in 60N-90N |
|---|---|---|---|---|---|---|---|---|
| none | 0.00 | 0.00 | 0.00 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| 0.05 | 1.93 | 3.69 | 38.98 | 1.4 | 0.0 | 0.0 | 0.0 | 98.5 |
| 0.1 | 7.47 | 9.17 | 67.31 | 2.8 | 0.1 | 0.0 | 0.0 | 97.2 |
| 0.2 | 11.08 | 10.98 | 75.59 | 5.5 | 0.3 | 0.0 | 0.4 | 93.8 |
| 0.3 | 13.50 | 11.51 | 77.42 | 7.3 | 0.6 | 0.0 | 0.5 | 91.6 |
| 0.5 | 17.31 | 13.12 | 79.01 | 10.0 | 6.5 | 0.7 | 0.7 | 82.1 |

**Recommended: 0.1 degC.** It removes 67 % of the category III and IV cell-days, with 97 % of what it removes north of 60 N; going to 0.2 adds only 8 points.

## Table F. The band of the ocean share

Each row is the part of the ocean counted; the columns are the percent of its area in a heatwave on five days and as a yearly mean.

| band | 2020-01-01 | 2021-07-01 | 2023-08-01 | 2024-04-01 | 2026-12-24 | mean 2020 | mean 2021 | mean 2022 | mean 2023 | mean 2024 | mean 2025 | mean 2026 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 60S-60N | 24.7 | 16.7 | 39.4 | 40.0 | 42.1 | 23.3 | 19.9 | 23.4 | 34.1 | 38.4 | 29.4 | 40.0 |
| all ocean | 25.2 | 15.5 | 37.0 | 37.9 | 40.4 | 22.7 | 19.1 | 22.5 | 32.5 | 36.3 | 28.8 | 38.3 |

Largest difference on one day (all ocean less 60S-60N): -3.66 points on 2026-10-23.

**Recommended: 60S-60N.** It differs from the whole ocean by at most 3.66 points, and leaves out the latitudes where table E finds the thresholds nearly equal to the normal.

## Table G. How far back detection starts

Each row starts detection on another day; the columns count the events alive on the first shown day, how many of them differ (start, or cells from the first shown day on) from the run that starts earliest, and the earliest start among them.

| detect from | events alive | differ | differ, 100,000 km2 or more | of all shown events, differ | earliest start |
|---|---|---|---|---|---|
| 2019-07-01 | 1,216 | 10 | 10 | 10 | 2019-07-01 |
| 2019-01-01 | 1,216 | 6 | 6 | 6 | 2019-01-01 |
| 2018-01-01 | 1,216 | 2 | 2 | 2 | 2018-01-01 |
| 2016-01-01 | 1,216 | 0 | 0 | 0 | 2016-03-05 |

**Recommended: none yet.** 2018 still differs from 2016 in 2 events, and no earlier start was run to show that 2016 is enough; one run from an earlier day is needed.

## Table H. Events from the stronger cells

Each row builds a day's areas only from cells of at least that category (8 neighbours, any shared cell joins two days). A gap day inside a heatwave keeps the category of the day before. A heatwave cell-day is one cell on one day, of any category; it counts as held when the cell is inside an event of that size on that day.

| cells used, category | % of 60S-60N, 2020 | % of 60S-60N, 2021 | % of 60S-60N, 2022 | % of 60S-60N, 2023 | % of 60S-60N, 2024 | % of 60S-60N, 2025 | % of 60S-60N, 2026 | areas per day, median | events | events of 100,000 km2 or more | largest, % of ocean | largest, km2 | longest, days | events over 1% | events over 5% | % of all heatwave cell-days in events of 100,000 km2 | merges | splits |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| I and up | 23.3 | 19.9 | 23.4 | 34.1 | 38.4 | 29.4 | 40.0 | 1,010.0 | 340,529 | 16,076 | 24.11 | 87,821,347 | 2,360 | 867 | 73 | 92.2 | 159,932 | 172,921 |
| II and up | 2.3 | 1.9 | 2.7 | 4.9 | 6.1 | 3.8 | 9.4 | 619.0 | 337,212 | 6,775 | 9.34 | 34,029,734 | 692 | 55 | 2 | 16.9 | 100,139 | 109,168 |
| III and up | 0.1 | 0.1 | 0.1 | 0.3 | 0.3 | 0.2 | 1.5 | 212.0 | 72,382 | 658 | 4.41 | 16,050,759 | 338 | 10 | 0 | 5.2 | 16,197 | 17,457 |
| II and up, opening | 1.9 | 1.6 | 2.3 | 4.3 | 5.4 | 3.2 | 8.6 | 217.0 | 130,325 | 6,343 | 9.21 | 33,536,991 | 387 | 48 | 2 | 15.3 | 37,197 | 38,773 |

### The ten largest events, category I and up

Peak area and place are of the event's largest day. The sea is a coarse name, read from rough boxes at the centre point alone: a large area reaches beyond it.

| start | end | days | peak, million km2 | sea of the centre | centre | box |
|---|---|---|---|---|---|---|
| 2020-07-09 | 2026-12-24 | 2360 | 87.82 | Tropical Pacific | 147.9, -10.1 | 29.8, -56.5, -77.2, 53.5 |
| 2021-06-05 | 2026-12-24 | 2029 | 82.89 | Tropical Atlantic | 9.9, 2.6 | -97.8, -52.0, 157.8, 56.2 |
| 2024-04-10 | 2025-04-16 | 372 | 66.67 | Tropical Pacific | 133.4, 5.6 | 38.8, -65.0, -121.5, 47.2 |
| 2023-10-06 | 2024-01-09 | 96 | 58.44 | Tropical Pacific | -175.1, 4.4 | 99.2, -45.2, -80.8, 47.0 |
| 2019-07-01 | 2020-12-22 | 541 | 44.63 | Tropical Pacific | 168.1, 9.9 | 99.2, -55.0, -123.5, 50.5 |
| 2026-02-28 | 2026-12-24 | 300 | 41.55 | Bay of Bengal | 98.4, 6.6 | 37.8, -35.5, -156.0, 44.5 |
| 2024-04-16 | 2024-10-14 | 182 | 40.44 | Northwest Pacific | 164.1, 25.4 | 100.0, -25.2, -121.8, 54.0 |
| 2023-12-13 | 2024-06-14 | 185 | 40.34 | Indian Ocean | 97.1, -1.6 | 38.2, -64.2, -136.5, 49.0 |
| 2022-09-08 | 2023-09-21 | 379 | 39.65 | South Pacific | -163.1, -23.4 | 120.5, -70.5, -70.5, 23.5 |
| 2021-04-03 | 2022-07-22 | 476 | 38.45 | South Pacific | 155.6, -24.4 | 72.5, -63.2, -92.5, 29.0 |

### The ten largest events, category II and up

Peak area and place are of the event's largest day. The sea is a coarse name, read from rough boxes at the centre point alone: a large area reaches beyond it.

| start | end | days | peak, million km2 | sea of the centre | centre | box |
|---|---|---|---|---|---|---|
| 2026-04-16 | 2026-12-24 | 253 | 34.03 | Tropical Pacific | -107.1, -9.9 | -155.8, -59.5, -70.0, 47.2 |
| 2026-05-28 | 2026-12-24 | 211 | 20.77 | Tropical Atlantic | -29.9, -3.6 | -88.5, -33.2, 16.0, 33.8 |
| 2023-08-27 | 2024-07-03 | 312 | 15.98 | Tropical Atlantic | -29.9, 4.6 | -80.2, -24.5, 8.2, 39.0 |
| 2026-08-22 | 2026-12-21 | 122 | 14.00 | Tropical Atlantic | -13.4, -14.6 | -45.2, -35.0, 16.2, 6.2 |
| 2023-11-08 | 2024-02-29 | 114 | 8.93 | Tropical Atlantic | -13.6, -9.4 | -47.8, -32.0, 14.0, 6.5 |
| 2024-03-05 | 2024-04-02 | 29 | 8.30 | Tropical Atlantic | -15.6, -10.1 | -39.8, -26.5, 6.8, 4.8 |
| 2024-03-06 | 2024-03-09 | 4 | 7.28 | Tropical Atlantic | -16.9, -9.4 | -39.5, -26.0, 2.2, 4.8 |
| 2023-06-21 | 2024-02-09 | 234 | 7.03 | Indian Ocean | 56.6, -6.6 | 42.0, -34.5, 75.5, 22.5 |
| 2025-07-27 | 2026-02-15 | 204 | 6.86 | Northeast Pacific | -145.1, 37.4 | 179.8, 23.2, -124.5, 60.2 |
| 2026-06-11 | 2026-07-14 | 34 | 6.80 | Tropical Pacific | -146.4, 1.4 | -171.5, -9.0, -109.8, 16.8 |

### The ten largest events, category III and up

Peak area and place are of the event's largest day. The sea is a coarse name, read from rough boxes at the centre point alone: a large area reaches beyond it.

| start | end | days | peak, million km2 | sea of the centre | centre | box |
|---|---|---|---|---|---|---|
| 2026-06-13 | 2026-12-24 | 195 | 16.05 | Tropical Pacific | -102.4, -7.6 | -142.5, -29.5, -70.0, 16.2 |
| 2025-09-16 | 2026-05-19 | 246 | 4.52 | Arctic | 173.6, 80.9 | 53.0, 66.5, -101.8, 85.5 |
| 2020-06-16 | 2021-05-19 | 338 | 4.14 | Arctic | 169.4, 80.6 | 59.2, 66.5, -102.0, 85.5 |
| 2026-07-16 | 2026-10-13 | 90 | 4.07 | Tropical Pacific | -119.4, -3.6 | -146.8, -8.5, -90.2, 1.0 |
| 2023-10-21 | 2024-05-19 | 212 | 4.03 | Arctic | 172.4, 80.1 | 63.5, 66.5, -102.0, 85.5 |
| 2022-10-23 | 2023-05-19 | 209 | 4.02 | Arctic | 172.4, 80.1 | 63.8, 66.5, -102.2, 85.5 |
| 2021-10-23 | 2022-05-19 | 209 | 4.00 | Arctic | 172.4, 80.1 | 63.5, 66.5, -102.2, 85.5 |
| 2019-09-02 | 2020-05-23 | 265 | 4.00 | Arctic | 172.4, 80.1 | 63.5, 66.5, -102.2, 85.5 |
| 2024-10-22 | 2025-05-19 | 210 | 3.99 | Arctic | 172.4, 80.4 | 63.5, 66.5, -102.2, 85.5 |
| 2026-11-10 | 2026-11-12 | 3 | 3.87 | Tropical Pacific | -105.6, 7.4 | -131.2, 0.8, -81.5, 18.5 |

### The ten largest events, category II and up, opening

Peak area and place are of the event's largest day. The sea is a coarse name, read from rough boxes at the centre point alone: a large area reaches beyond it.

| start | end | days | peak, million km2 | sea of the centre | centre | box |
|---|---|---|---|---|---|---|
| 2026-05-08 | 2026-12-24 | 231 | 33.54 | Tropical Pacific | -106.9, -11.6 | -158.0, -59.2, -70.0, 21.5 |
| 2026-05-12 | 2026-08-18 | 99 | 18.79 | Tropical Pacific | -122.1, 2.6 | -169.0, -18.2, -75.0, 18.8 |
| 2023-08-26 | 2024-07-01 | 311 | 15.02 | Tropical Atlantic | -29.6, 4.6 | -74.2, -22.2, 8.0, 37.2 |
| 2026-09-04 | 2026-12-24 | 112 | 13.84 | Tropical Atlantic | -13.4, -14.6 | -45.0, -34.8, 16.2, 6.0 |
| 2024-03-04 | 2024-04-02 | 30 | 8.67 | Tropical Atlantic | -47.4, 19.1 | -84.0, -0.2, -9.5, 36.8 |
| 2023-11-09 | 2024-02-07 | 91 | 8.66 | Tropical Atlantic | -13.6, -9.4 | -47.5, -31.8, 13.8, 6.2 |
| 2024-03-05 | 2024-03-12 | 8 | 8.26 | Tropical Atlantic | -48.1, 17.9 | -83.2, -0.5, -12.0, 36.0 |
| 2023-12-22 | 2024-03-01 | 71 | 8.11 | Tropical Atlantic | -21.6, -3.1 | -50.0, -16.0, 3.2, 12.2 |
| 2019-07-01 | 2020-01-12 | 196 | 6.86 | Northeast Pacific | -146.6, 27.9 | -176.5, 11.5, -123.8, 47.2 |
| 2026-06-13 | 2026-12-24 | 195 | 6.82 | North Atlantic | -54.9, 28.6 | -80.5, 18.2, -31.2, 41.2 |

## Table I. Our places against the whole ocean

26 places have a sea cell. Left out, on a land cell: gray-whales, sardine-run, whoi. A year's figure is the share of days, over places or over the ocean's area (60S-60N).

| year or day | % of places in a heatwave | % of ocean | % of places, II and up | % of ocean, II and up |
|---|---|---|---|---|
| 2020 | 23.8 | 23.3 | 3.2 | 2.3 |
| 2021 | 19.9 | 19.9 | 1.2 | 1.9 |
| 2022 | 24.7 | 23.4 | 3.7 | 2.7 |
| 2023 | 36.1 | 34.1 | 3.6 | 4.9 |
| 2024 | 39.9 | 38.4 | 5.3 | 6.1 |
| 2025 | 30.2 | 29.4 | 2.1 | 3.8 |
| 2026 | 36.3 | 40.0 | 11.2 | 9.4 |
| 2026-12-24 | 57.7 | 42.1 | 19.2 | 19.7 |

Per place: days in a heatwave in each year, then the heatwaves alive since the first shown day.

| place | days 2020 | days 2021 | days 2022 | days 2023 | days 2024 | days 2025 | days 2026 | heatwaves | longest, days | highest category | in one on the newest day |
|---|---|---|---|---|---|---|---|---|---|---|---|
| aldabra | 52 | 34 | 5 | 162 | 259 | 49 | 131 | 28 | 166 | 2 | yes |
| baa-atoll | 142 | 44 | 42 | 156 | 259 | 35 | 152 | 35 | 119 | 2 | yes |
| belize-barrier-reef | 88 | 60 | 75 | 179 | 264 | 160 | 112 | 40 | 81 | 3 | yes |
| blue-whales | 66 | 6 | 5 | 218 | 175 | 67 | 218 | 27 | 194 | 3 | yes |
| challenger | 211 | 252 | 152 | 156 | 184 | 215 | 122 | 44 | 166 | 3 | no |
| cocos | 7 | 0 | 0 | 255 | 98 | 44 | 256 | 15 | 256 | 4 | yes |
| florida-reef | 112 | 109 | 172 | 234 | 160 | 135 | 224 | 57 | 78 | 3 | yes |
| galapagos-hammerheads | 5 | 8 | 0 | 199 | 65 | 20 | 228 | 19 | 197 | 3 | yes |
| gibraltar | 127 | 43 | 49 | 134 | 108 | 112 | 37 | 35 | 77 | 2 | no |
| grand-congloue | 167 | 90 | 245 | 222 | 163 | 214 | 272 | 52 | 152 | 3 | yes |
| great-barrier-reef | 91 | 97 | 213 | 136 | 117 | 200 | 16 | 34 | 94 | 2 | no |
| humpbacks-polynesia | 142 | 35 | 0 | 37 | 53 | 123 | 29 | 26 | 83 | 2 | no |
| lucky | 45 | 82 | 93 | 69 | 231 | 92 | 109 | 27 | 180 | 2 | yes |
| marine-iguanas | 0 | 6 | 0 | 214 | 29 | 7 | 260 | 11 | 231 | 3 | yes |
| menez-gwen | 47 | 34 | 108 | 76 | 232 | 101 | 59 | 28 | 176 | 2 | yes |
| new-caledonia-barrier-reef | 23 | 68 | 240 | 61 | 48 | 180 | 31 | 32 | 146 | 2 | no |
| ningaloo | 42 | 49 | 17 | 25 | 101 | 139 | 24 | 23 | 67 | 2 | no |
| phoenix-islands | 0 | 0 | 0 | 151 | 168 | 0 | 227 | 15 | 173 | 2 | yes |
| rainbow | 32 | 65 | 96 | 137 | 230 | 129 | 136 | 31 | 104 | 2 | no |
| raja-ampat | 119 | 169 | 158 | 68 | 155 | 186 | 15 | 51 | 89 | 2 | no |
| ras-mohammed | 149 | 105 | 7 | 131 | 135 | 44 | 46 | 31 | 139 | 3 | no |
| ribbon | 110 | 114 | 207 | 104 | 111 | 187 | 31 | 43 | 88 | 3 | no |
| sargasso-sea | 96 | 136 | 279 | 72 | 108 | 223 | 277 | 33 | 150 | 3 | yes |
| southern-residents | 63 | 77 | 63 | 43 | 75 | 83 | 131 | 38 | 64 | 2 | yes |
| thistlegorm | 135 | 86 | 11 | 94 | 133 | 27 | 54 | 24 | 125 | 3 | no |
| tubbataha | 197 | 117 | 105 | 90 | 136 | 94 | 186 | 48 | 89 | 3 | yes |

## Table J. Our share beside published figures

Each row is a published figure and our own share, in percent of the area, for the same date or period.

| # | period | what is counted | category | published | ours, 1982-2011, 60S-60N | ours, 1982-2011, all ocean | ours, 1991-2020, 60S-60N | ours, 1991-2020, all ocean |
|---|---|---|---|---|---|---|---|---|
| 1 | 2023-01-01 to 2023-12-31 | mean of daily shares | any | 32 | 34.1 | 32.5 | 26.5 | 25.1 |
| 2 | 2023-01-01 to 2023-12-31 | at least once | any | over 90 | 96.8 | 94.2 | 94.3 | 91.7 |
| 3 | 2025-01-01 to 2025-12-31 | at least once | any | around 90 | 91.9 | 90.4 | 87.8 | 86.7 |
| 4 | 2026-06-01 to 2026-08-31 | highest day | any | 39 | 47.6 | 44.7 | 39.0 | 36.5 |
| 5 | 2026-06-01 to 2026-08-31 | at least once | any | 73 | 80.9 | 77.5 | 72.5 | 69.6 |
| 6 | 2026-06-01 to 2026-08-31 | at least once | II and up | 42 | 36.4 | 35.6 | 29.0 | 28.4 |
| 7 | 2026-11-30 | mean of daily shares | any | 41 | 48.5 | 46.2 | 41.5 | 39.4 |
| 8 | 2026-11-01 to 2026-11-30 | at least once | II and up | 34 (intense: strong and above) | 32.6 | 30.9 | 26.5 | 24.2 |

1. WMO press release, <https://wmo.int/media/press-release/climate-change-indicators-reached-record-levels-2023-wmo>, read 2026-12-26. "The global ocean experienced an average daily marine heatwave coverage of 32%, well above the previous record of 23% in 2016." Baseline: 1982-2011. Dataset: NOAA daily OISST v2.1; area: global ocean (both as WMO's *State of the Global Climate 2023*, WMO-No. 1347, states them, <https://india.un.org/sites/default/files/2024-03/WMO's%20State%20of%20the%20Global%20Climate%20Report%20Full%20Report.pdf>).
2. WMO press release, <https://wmo.int/media/press-release/climate-change-indicators-reached-record-levels-2023-wmo>, read 2026-12-26. "Towards the end of 2023, over 90% of the ocean had experienced heatwave conditions at some point during the year." Baseline: 1982-2011. Dataset: NOAA daily OISST v2.1; area: global ocean (both as WMO's *State of the Global Climate 2023*, WMO-No. 1347, states them, <https://india.un.org/sites/default/files/2024-03/WMO's%20State%20of%20the%20Global%20Climate%20Report%20Full%20Report.pdf>).
3. WMO press release, <https://wmo.int/media/press-release/earths-climate-swings-increasingly-out-of-balance>, read 2026-12-26. "Despite La Niña conditions, around 90% of the ocean surface area experienced at least one marine heatwave in 2025." Baseline: not stated. Dataset: not stated.
4. Mercator Ocean bulletin, <https://www.mercator-ocean.eu/bulletin/ocean-temperature-bulletin-summer-2026/>, read 2026-12-26. "During the summer of 2026, the total surface increased from 29% to 38% between June and August 2026 with a peak at 39% late August." Baseline: 1993-2022. Dataset: Mercator Ocean GLO12 analysis against a GLORYS12 reanalysis climatology (model products, not OISST); 60S-60N.
5. Mercator Ocean bulletin, <https://www.mercator-ocean.eu/bulletin/ocean-temperature-bulletin-summer-2026/>, read 2026-12-26. "73% of the global ocean was affected by MHW during the summer of 2026." Baseline: 1993-2022. Dataset: Mercator Ocean GLO12 analysis against a GLORYS12 reanalysis climatology (model products, not OISST); 60S-60N.
6. Mercator Ocean bulletin, <https://www.mercator-ocean.eu/bulletin/ocean-temperature-bulletin-summer-2026/>, read 2026-12-26. "Focusing on strong or higher category MHW events, 42% of the global ocean was affected by such MHWs, the widest extent ahead of 2024 (39%)." Baseline: 1993-2022. Dataset: Mercator Ocean GLO12 analysis against a GLORYS12 reanalysis climatology (model products, not OISST); 60S-60N.
7. Mercator Ocean bulletin, <https://www.mercator-ocean.eu/bulletin/ocean-temperature-bulletin-november-2026/>, read 2026-12-26. "On the 30th of November, 41% of the global ocean (between 60°S and 60°N) was affected by marine heatwaves (MHW)." Baseline: 1993-2022. Dataset: Mercator Ocean GLO12 analysis against a GLORYS12 reanalysis climatology (model products, not OISST); 60S-60N.
8. Mercator Ocean bulletin, <https://www.mercator-ocean.eu/bulletin/ocean-temperature-bulletin-november-2026/>, read 2026-12-26. "Intense marine heatwaves affected 34% of the global ocean for at least one day, far above the previous November record of 26% in 2023." Baseline: 1993-2022. Dataset: Mercator Ocean GLO12 analysis against a GLORYS12 reanalysis climatology (model products, not OISST); 60S-60N.

Rows 1 and 2 were corrected on 2026-12-26 after the review of the science article on baselines.

## What this says

**The problem.** A heatwave here means water unusually warm for that place and day for at least five days. Joining all of it gives "events" as large as 24 % of the ocean that last 2,360 days. Nobody would call that one heatwave.

**Using only the stronger water helps, but does not fully solve it.** Category II ("strong") means twice as far above normal as the heatwave threshold. Built from category II and up, the largest event covers 9.3 % of the ocean instead of 24.1 %, and the longest lasts 692 days instead of 2,360. With the 3 x 3 opening, which also cuts thin bridges, the longest lasts 387 days and the largest covers 9.2 %. That largest one is still 34 million km2, in 2026, from the far south Pacific to the north Pacific. It is too big to read as a single local thing.

**What events leave out.** A great deal. In 2026, 40.0 % of the ocean (60S-60N) is in a heatwave on an average day, but only 9.4 % at category II and up (8.6 % with opening). Events of at least 100,000 km2 built this way hold 15.3 % of all heatwave water and days (16.9 % without opening). So an event list must never be read as "how much of the ocean is warm".

**Category III is too narrow.** It holds 5.2 % of heatwave water and days. Much of its top-ten list is one Arctic area that returns every winter. Under ice the threshold sits almost on the normal, so a very small warming counts as "severe" (table E). I did not inspect those cells one by one.

**Our places.** Over a year they paint about the same picture as the whole ocean: the two differ by at most 3.6 points (2026: 36.3 % of places, 40.0 % of ocean). A single day can differ far more: on 24 December 2026 it was 57.7 % of places against 42.1 % of the ocean, and one place is 3.8 points of that. Three places fall on land cells and are left out. All 26 others reached at least category II at some time, but most of their heatwave days are moderate (in 2023, 90 % of them), and moderate heatwaves have no event under the recommendation.

**Against published figures (table J).** For 2023 WMO gives 32 %; we get 34.1 % (60S-60N) or 32.5 % (all ocean) with the same baseline years. Its "over 90 %" and "around 90 %" also agree, loosely. Mercator's figures are lower than ours here, except the two for strong heatwaves; the 1991-2020 table is much closer to Mercator, whose baseline is 1993-2022. WMO's 2023 figures use our dataset (NOAA daily OISST v2.1), the same baseline years and the whole ocean, so the figure to set beside its 32 % is our 32.5 %; the others are not confirmed to use our dataset.

**Recommendation.** Show two separate things and name them differently.

1. How warm the ocean is: the map and the percentage of all heatwave water, every category. No events, nothing hidden.
2. Named events: connected areas of **strong or worse** water, with the 3 x 3 opening, at least 100,000 km2. Call them "strong heatwave areas", not "marine heatwaves", and say on screen that moderate heatwaves are not listed.

A place's own heatwave should come from its cell, not from the event list.

**What I am unsure of.**

- Whether the very large 2026 Pacific area is one thing a person would accept. No rule tried here breaks it up.
- Whether the other events match heatwaves people know. I did not compare them with news or published event lists.
- The opening was chosen from one size only (3 x 3 cells). It also removes narrow coastal strips from events.
- No smallest gap between normal and threshold was applied, although table E recommends 0.1 degC. It should be measured with events before anything is fixed.
- Only the 100,000 km2 size was measured for these events. That is still thousands of events over seven years.
