# Heatwave detection, measured against 1991-2020

Detection from 2019-07-01 through 2026-12-24; an event counts if it is alive on or after 2020-01-01. Unless a table says otherwise: 8 neighbours, any shared cell joins two days, no smallest area, no smallest gap.

**Read this first.** No join rule in table B gives events a person would recognise: under every one of them the largest events span ocean basins and last years. An event list built this way should not be published. The values under tables A, C and D are provisional, because another area rule changes which events exist.

An event is *open now* if it is alive within the last 7 days held (final lag 7). *Places covered* counts the 19 places that had a position when the run started. Recommendations are added by hand: running the command again with this stamp removes them.

## Table A. The smallest event kept

Each row drops the events whose largest daily area stays under it; the columns say how many events are left and how much they hold. 3 of our places lie on a land cell and can never be covered.

| smallest peak area, km2 | events | open now | alive on the first shown day | % of heatwave cell-days held | median days | longest days | places covered |
|---|---|---|---|---|---|---|---|
| 0 | 447,621 | 2,433 | 1,570 | 100.0 | 4 | 1,959 | 16 of 19 |
| 1,000 | 257,632 | 1,194 | 952 | 99.4 | 5 | 1,959 | 16 of 19 |
| 10,000 | 92,175 | 501 | 491 | 97.5 | 8 | 1,959 | 16 of 19 |
| 50,000 | 27,115 | 182 | 188 | 92.4 | 12 | 1,959 | 16 of 19 |
| 100,000 | 14,614 | 109 | 116 | 88.9 | 14 | 1,959 | 16 of 19 |
| 500,000 | 3,348 | 31 | 52 | 79.3 | 20 | 1,959 | 16 of 19 |

The same with the join rule `4 f=0`:

| smallest peak area, km2 | events | open now | alive on the first shown day | % of heatwave cell-days held | median days | longest days | places covered |
|---|---|---|---|---|---|---|---|
| 0 | 669,947 | 3,747 | 2,414 | 100.0 | 3 | 1,939 | 16 of 19 |
| 1,000 | 287,058 | 1,369 | 1,082 | 99.0 | 5 | 1,939 | 16 of 19 |
| 10,000 | 96,464 | 528 | 513 | 96.8 | 8 | 1,939 | 16 of 19 |
| 50,000 | 27,964 | 194 | 197 | 91.5 | 12 | 1,939 | 16 of 19 |
| 100,000 | 14,948 | 118 | 120 | 87.8 | 14 | 1,939 | 16 of 19 |
| 500,000 | 3,334 | 33 | 49 | 77.7 | 21 | 1,939 | 15 of 19 |

The same with the join rule `8 f=0.1`:

| smallest peak area, km2 | events | open now | alive on the first shown day | % of heatwave cell-days held | median days | longest days | places covered |
|---|---|---|---|---|---|---|---|
| 0 | 447,620 | 2,433 | 1,570 | 100.0 | 4 | 1,959 | 16 of 19 |
| 1,000 | 257,632 | 1,194 | 952 | 99.4 | 5 | 1,959 | 16 of 19 |
| 10,000 | 92,176 | 501 | 491 | 97.5 | 8 | 1,959 | 16 of 19 |
| 50,000 | 27,115 | 182 | 188 | 92.4 | 12 | 1,959 | 16 of 19 |
| 100,000 | 14,614 | 109 | 116 | 88.9 | 14 | 1,959 | 16 of 19 |
| 500,000 | 3,348 | 31 | 52 | 79.3 | 20 | 1,959 | 16 of 19 |

The same with the join rule `8 f=0.25`:

| smallest peak area, km2 | events | open now | alive on the first shown day | % of heatwave cell-days held | median days | longest days | places covered |
|---|---|---|---|---|---|---|---|
| 0 | 447,609 | 2,433 | 1,570 | 100.0 | 4 | 1,959 | 16 of 19 |
| 1,000 | 257,646 | 1,194 | 952 | 99.4 | 5 | 1,959 | 16 of 19 |
| 10,000 | 92,187 | 501 | 490 | 97.5 | 8 | 1,959 | 16 of 19 |
| 50,000 | 27,116 | 182 | 188 | 92.4 | 12 | 1,959 | 16 of 19 |
| 100,000 | 14,617 | 109 | 116 | 88.9 | 14 | 1,959 | 16 of 19 |
| 500,000 | 3,350 | 31 | 52 | 79.3 | 20 | 1,959 | 16 of 19 |

The same with the join rule `8 f=0.5`:

| smallest peak area, km2 | events | open now | alive on the first shown day | % of heatwave cell-days held | median days | longest days | places covered |
|---|---|---|---|---|---|---|---|
| 0 | 447,525 | 2,430 | 1,570 | 100.0 | 4 | 1,959 | 16 of 19 |
| 1,000 | 257,753 | 1,193 | 951 | 99.4 | 5 | 1,959 | 16 of 19 |
| 10,000 | 92,193 | 501 | 489 | 97.5 | 8 | 1,959 | 16 of 19 |
| 50,000 | 27,111 | 183 | 187 | 92.4 | 12 | 1,959 | 16 of 19 |
| 100,000 | 14,612 | 109 | 116 | 88.9 | 14 | 1,959 | 16 of 19 |
| 500,000 | 3,357 | 31 | 51 | 79.3 | 20 | 1,959 | 16 of 19 |

The same with the join rule `8 f=0 opening`:

| smallest peak area, km2 | events | open now | alive on the first shown day | % of heatwave cell-days held | median days | longest days | places covered |
|---|---|---|---|---|---|---|---|
| 0 | 181,232 | 845 | 452 | 90.8 | 4 | 1,630 | 13 of 19 |
| 1,000 | 175,155 | 818 | 443 | 90.7 | 4 | 1,630 | 13 of 19 |
| 10,000 | 98,399 | 500 | 318 | 89.5 | 6 | 1,630 | 13 of 19 |
| 50,000 | 27,254 | 190 | 136 | 84.5 | 10 | 1,630 | 13 of 19 |
| 100,000 | 14,064 | 102 | 86 | 80.9 | 12 | 1,630 | 13 of 19 |
| 500,000 | 2,910 | 30 | 39 | 71.1 | 19 | 1,630 | 13 of 19 |

**Recommended: 100,000 km2** (provisional). It still holds 88.9 % of all heatwave cell-days, with 14,614 events instead of 447,621.

## Table B. What joins two days

Each row is a rule for which cells make one area and when an area continues yesterday's event (f is the smallest shared fraction of the smaller area; opening cuts bridges under 3 cells wide). The columns count events and what happens to them; shares are of the ocean's area.

| rule | events | events of 100,000 km2 or more | merges | splits | lost their id to a smaller one | largest, km2 | largest, % of ocean | longest, days | events over 1% of ocean | events over 5% | % of cell-days in events over 1% | % of cell-days held |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 8 f=0 | 447,621 | 14,614 | 210,506 | 221,938 | 22,101 | 70,322,151 | 19.31 | 1,959 | 443 | 19 | 62.7 | 100.0 |
| 4 f=0 | 669,947 | 14,948 | 320,010 | 335,554 | 33,164 | 60,388,005 | 16.58 | 1,939 | 432 | 16 | 60.7 | 100.0 |
| 8 f=0.1 | 447,620 | 14,614 | 210,495 | 221,924 | 22,098 | 70,322,151 | 19.31 | 1,959 | 443 | 19 | 62.7 | 100.0 |
| 8 f=0.25 | 447,609 | 14,617 | 210,388 | 221,808 | 22,085 | 70,322,151 | 19.31 | 1,959 | 443 | 19 | 62.7 | 100.0 |
| 8 f=0.5 | 447,525 | 14,612 | 209,062 | 220,442 | 21,935 | 70,322,151 | 19.31 | 1,959 | 443 | 19 | 62.7 | 100.0 |
| 8 f=0 opening | 181,232 | 14,064 | 77,969 | 81,773 | 8,588 | 58,866,406 | 16.16 | 1,630 | 328 | 11 | 53.1 | 90.8 |

### The ten largest events, rule `8 f=0`

Each row is one event: its life, its largest daily area, and where it lay on that day (centre lon, lat; box west, south, east, north).

| start | end | days | peak, million km2 | % of ocean | peak day | centre | box |
|---|---|---|---|---|---|---|---|
| 2024-10-12 | 2026-12-24 | 804 | 70.32 | 19.31 | 2026-11-11 | 9.6, 0.9 | -97.8, -52.0, 127.8, 51.2 |
| 2021-08-14 | 2026-12-24 | 1959 | 60.47 | 16.60 | 2026-10-01 | -128.9, -6.9 | 99.2, -63.8, -66.8, 48.2 |
| 2022-04-28 | 2025-05-26 | 1125 | 43.34 | 11.90 | 2024-02-07 | -21.1, 1.1 | -89.0, -63.8, 50.0, 62.5 |
| 2022-08-17 | 2024-11-11 | 818 | 38.53 | 10.58 | 2024-01-23 | -153.4, -6.6 | 142.0, -49.8, -77.2, 33.0 |
| 2025-10-04 | 2026-04-24 | 203 | 31.79 | 8.73 | 2026-04-24 | -160.6, 21.4 | 144.5, -15.0, -92.0, 55.8 |
| 2024-09-15 | 2025-06-30 | 289 | 28.86 | 7.92 | 2025-05-23 | 127.4, -37.9 | 33.5, -58.5, -122.0, 3.0 |
| 2026-01-24 | 2026-11-09 | 290 | 28.19 | 7.74 | 2026-11-06 | 81.4, -0.6 | 35.5, -39.8, 140.5, 40.2 |
| 2026-08-31 | 2026-12-24 | 116 | 27.79 | 7.63 | 2026-12-07 | 85.4, 4.1 | 38.8, -30.5, 152.8, 44.2 |
| 2026-10-24 | 2026-12-06 | 44 | 26.96 | 7.40 | 2026-12-06 | 84.9, 4.6 | 38.8, -24.0, 152.8, 44.2 |
| 2025-03-18 | 2025-08-08 | 144 | 26.47 | 7.27 | 2025-07-22 | 174.6, -30.1 | 123.8, -68.5, -117.2, 12.0 |

### The ten largest events, rule `4 f=0`

Each row is one event: its life, its largest daily area, and where it lay on that day (centre lon, lat; box west, south, east, north).

| start | end | days | peak, million km2 | % of ocean | peak day | centre | box |
|---|---|---|---|---|---|---|---|
| 2021-09-03 | 2026-12-24 | 1939 | 60.39 | 16.58 | 2026-10-01 | -128.9, -6.9 | 99.2, -63.8, -66.8, 48.2 |
| 2024-06-06 | 2026-12-24 | 932 | 43.65 | 11.98 | 2026-11-08 | -26.4, 2.4 | -97.8, -52.0, 52.5, 49.0 |
| 2022-05-08 | 2025-05-26 | 1115 | 42.26 | 11.60 | 2024-02-06 | -21.6, 0.9 | -89.0, -59.2, 49.8, 62.5 |
| 2022-08-17 | 2024-11-11 | 818 | 38.47 | 10.56 | 2024-01-23 | -153.4, -6.6 | 142.0, -49.8, -77.2, 33.0 |
| 2025-09-22 | 2026-05-29 | 250 | 35.22 | 9.67 | 2026-04-27 | -151.9, 19.4 | 126.8, -16.5, -77.2, 55.8 |
| 2024-09-15 | 2025-09-11 | 362 | 28.67 | 7.87 | 2025-05-23 | 127.4, -37.9 | 33.5, -58.5, -122.0, 2.8 |
| 2026-01-24 | 2026-12-24 | 335 | 28.09 | 7.71 | 2026-11-06 | 81.4, -0.4 | 35.5, -39.8, 140.5, 40.2 |
| 2025-03-18 | 2025-08-12 | 148 | 26.25 | 7.21 | 2025-07-22 | 174.4, -30.1 | 127.8, -68.5, -117.2, 12.0 |
| 2025-11-12 | 2026-04-23 | 163 | 26.03 | 7.15 | 2026-04-21 | -158.1, 10.9 | 151.8, -27.5, -98.5, 38.8 |
| 2020-12-07 | 2021-11-23 | 352 | 24.51 | 6.73 | 2021-11-15 | 168.9, -11.6 | 117.5, -44.5, -101.2, 45.5 |

### The ten largest events, rule `8 f=0.1`

Each row is one event: its life, its largest daily area, and where it lay on that day (centre lon, lat; box west, south, east, north).

| start | end | days | peak, million km2 | % of ocean | peak day | centre | box |
|---|---|---|---|---|---|---|---|
| 2024-10-12 | 2026-12-24 | 804 | 70.32 | 19.31 | 2026-11-11 | 9.6, 0.9 | -97.8, -52.0, 127.8, 51.2 |
| 2021-08-14 | 2026-12-24 | 1959 | 60.47 | 16.60 | 2026-10-01 | -128.9, -6.9 | 99.2, -63.8, -66.8, 48.2 |
| 2022-04-28 | 2025-05-26 | 1125 | 43.34 | 11.90 | 2024-02-07 | -21.1, 1.1 | -89.0, -63.8, 50.0, 62.5 |
| 2022-08-17 | 2024-11-11 | 818 | 38.53 | 10.58 | 2024-01-23 | -153.4, -6.6 | 142.0, -49.8, -77.2, 33.0 |
| 2025-10-04 | 2026-04-24 | 203 | 31.79 | 8.73 | 2026-04-24 | -160.6, 21.4 | 144.5, -15.0, -92.0, 55.8 |
| 2024-09-15 | 2025-06-30 | 289 | 28.86 | 7.92 | 2025-05-23 | 127.4, -37.9 | 33.5, -58.5, -122.0, 3.0 |
| 2026-01-24 | 2026-11-09 | 290 | 28.19 | 7.74 | 2026-11-06 | 81.4, -0.6 | 35.5, -39.8, 140.5, 40.2 |
| 2026-08-31 | 2026-12-24 | 116 | 27.79 | 7.63 | 2026-12-07 | 85.4, 4.1 | 38.8, -30.5, 152.8, 44.2 |
| 2026-10-24 | 2026-12-06 | 44 | 26.96 | 7.40 | 2026-12-06 | 84.9, 4.6 | 38.8, -24.0, 152.8, 44.2 |
| 2025-03-18 | 2025-08-08 | 144 | 26.47 | 7.27 | 2025-07-22 | 174.6, -30.1 | 123.8, -68.5, -117.2, 12.0 |

### The ten largest events, rule `8 f=0.25`

Each row is one event: its life, its largest daily area, and where it lay on that day (centre lon, lat; box west, south, east, north).

| start | end | days | peak, million km2 | % of ocean | peak day | centre | box |
|---|---|---|---|---|---|---|---|
| 2024-10-12 | 2026-12-24 | 804 | 70.32 | 19.31 | 2026-11-11 | 9.6, 0.9 | -97.8, -52.0, 127.8, 51.2 |
| 2021-08-14 | 2026-12-24 | 1959 | 60.47 | 16.60 | 2026-10-01 | -128.9, -6.9 | 99.2, -63.8, -66.8, 48.2 |
| 2022-04-28 | 2025-05-26 | 1125 | 43.34 | 11.90 | 2024-02-07 | -21.1, 1.1 | -89.0, -63.8, 50.0, 62.5 |
| 2022-08-17 | 2024-11-11 | 818 | 38.53 | 10.58 | 2024-01-23 | -153.4, -6.6 | 142.0, -49.8, -77.2, 33.0 |
| 2025-10-04 | 2026-04-24 | 203 | 31.79 | 8.73 | 2026-04-24 | -160.6, 21.4 | 144.5, -15.0, -92.0, 55.8 |
| 2024-09-15 | 2025-06-30 | 289 | 28.86 | 7.92 | 2025-05-23 | 127.4, -37.9 | 33.5, -58.5, -122.0, 3.0 |
| 2026-01-24 | 2026-11-09 | 290 | 28.19 | 7.74 | 2026-11-06 | 81.4, -0.6 | 35.5, -39.8, 140.5, 40.2 |
| 2026-08-31 | 2026-12-24 | 116 | 27.79 | 7.63 | 2026-12-07 | 85.4, 4.1 | 38.8, -30.5, 152.8, 44.2 |
| 2026-10-24 | 2026-12-06 | 44 | 26.96 | 7.40 | 2026-12-06 | 84.9, 4.6 | 38.8, -24.0, 152.8, 44.2 |
| 2025-03-18 | 2025-08-08 | 144 | 26.47 | 7.27 | 2025-07-22 | 174.6, -30.1 | 123.8, -68.5, -117.2, 12.0 |

### The ten largest events, rule `8 f=0.5`

Each row is one event: its life, its largest daily area, and where it lay on that day (centre lon, lat; box west, south, east, north).

| start | end | days | peak, million km2 | % of ocean | peak day | centre | box |
|---|---|---|---|---|---|---|---|
| 2024-10-12 | 2026-12-24 | 804 | 70.32 | 19.31 | 2026-11-11 | 9.6, 0.9 | -97.8, -52.0, 127.8, 51.2 |
| 2021-08-14 | 2026-12-24 | 1959 | 60.47 | 16.60 | 2026-10-01 | -128.9, -6.9 | 99.2, -63.8, -66.8, 48.2 |
| 2022-04-28 | 2025-05-26 | 1125 | 43.34 | 11.90 | 2024-02-07 | -21.1, 1.1 | -89.0, -63.8, 50.0, 62.5 |
| 2022-08-17 | 2024-11-11 | 818 | 38.53 | 10.58 | 2024-01-23 | -153.4, -6.6 | 142.0, -49.8, -77.2, 33.0 |
| 2025-10-04 | 2026-04-24 | 203 | 31.79 | 8.73 | 2026-04-24 | -160.6, 21.4 | 144.5, -15.0, -92.0, 55.8 |
| 2024-09-15 | 2025-06-30 | 289 | 28.86 | 7.92 | 2025-05-23 | 127.4, -37.9 | 33.5, -58.5, -122.0, 3.0 |
| 2026-01-24 | 2026-11-09 | 290 | 28.19 | 7.74 | 2026-11-06 | 81.4, -0.6 | 35.5, -39.8, 140.5, 40.2 |
| 2026-08-31 | 2026-12-24 | 116 | 27.79 | 7.63 | 2026-12-07 | 85.4, 4.1 | 38.8, -30.5, 152.8, 44.2 |
| 2026-10-24 | 2026-12-06 | 44 | 26.96 | 7.40 | 2026-12-06 | 84.9, 4.6 | 38.8, -24.0, 152.8, 44.2 |
| 2025-03-18 | 2025-08-08 | 144 | 26.47 | 7.27 | 2025-07-22 | 174.6, -30.1 | 123.8, -68.5, -117.2, 12.0 |

### The ten largest events, rule `8 f=0 opening`

Each row is one event: its life, its largest daily area, and where it lay on that day (centre lon, lat; box west, south, east, north).

| start | end | days | peak, million km2 | % of ocean | peak day | centre | box |
|---|---|---|---|---|---|---|---|
| 2024-12-06 | 2026-12-24 | 749 | 58.87 | 16.16 | 2026-09-30 | -127.9, -7.4 | 105.8, -61.8, -67.0, 40.5 |
| 2025-01-25 | 2026-12-24 | 699 | 42.70 | 11.72 | 2026-12-06 | -29.1, 4.6 | -97.2, -45.8, 15.0, 54.5 |
| 2021-12-17 | 2025-05-25 | 1256 | 41.39 | 11.36 | 2024-02-06 | -21.9, 0.9 | -89.0, -59.2, 44.5, 61.8 |
| 2022-11-10 | 2024-10-29 | 720 | 37.67 | 10.34 | 2024-01-23 | -153.1, -6.6 | 142.0, -49.2, -77.2, 33.0 |
| 2021-07-11 | 2025-12-26 | 1630 | 32.79 | 9.00 | 2025-01-12 | 138.1, -1.6 | 16.2, -42.5, -119.8, 37.5 |
| 2025-03-15 | 2026-05-29 | 441 | 29.14 | 8.00 | 2026-05-29 | -137.4, 5.9 | 153.2, -17.2, -74.8, 33.5 |
| 2024-06-21 | 2026-12-24 | 917 | 21.58 | 5.93 | 2026-11-10 | 70.6, -4.4 | 38.8, -44.2, 101.5, 29.8 |
| 2020-07-07 | 2023-01-20 | 928 | 21.45 | 5.89 | 2022-09-17 | 160.6, -19.1 | 103.0, -44.0, -114.8, 26.5 |
| 2020-03-03 | 2021-05-11 | 435 | 21.10 | 5.79 | 2020-09-20 | 171.1, 26.6 | 124.8, -20.0, -123.5, 53.2 |
| 2024-07-21 | 2025-10-22 | 459 | 20.78 | 5.71 | 2025-07-23 | 165.6, -26.4 | 127.8, -68.2, -149.5, 12.0 |

**Recommended: none of these; keep `8 f=0` only as a placeholder.** The best case, opening, still has a single event covering 16.2 % of the ocean.

## Table D. One category for an area

Each row is a way to give an area one category, on the day its mean anomaly is largest; the columns count events in categories I to IV, those with no cell above the threshold that day, and the share that differ from the median rule.

Events with a peak of 0 km2 or more:

| rule | I | II | III | IV | none | % differing from median |
|---|---|---|---|---|---|---|
| median | 439,249 | 4,005 | 1,057 | 234 | 3,076 | 0.0 |
| mean_ratio | 438,929 | 4,291 | 1,094 | 231 | 3,076 | 0.2 |
| max | 419,048 | 20,247 | 3,845 | 1,405 | 3,076 | 4.8 |
| p90_cell | 427,057 | 14,576 | 2,223 | 689 | 3,076 | 3.0 |

Events with a peak of 100,000 km2 or more:

| rule | I | II | III | IV | none | % differing from median |
|---|---|---|---|---|---|---|
| median | 14,335 | 245 | 19 | 12 | 3 | 0.0 |
| mean_ratio | 14,286 | 295 | 18 | 12 | 3 | 0.8 |
| max | 7,371 | 5,434 | 1,290 | 516 | 3 | 49.1 |
| p90_cell | 10,985 | 3,261 | 284 | 81 | 3 | 24.0 |

**Recommended: median.** It agrees with the mean ratio in 99.2 % of large events, while the highest cell alone moves 49.1 % of them to another category.

## Table G. How far back detection starts

Each row starts detection on another day; the columns count the events alive on the first shown day, how many of them differ (start, or cells from the first shown day on) from the run that starts earliest, and the earliest start among them.

| detect from | events alive | differ | differ, 100,000 km2 or more | of all shown events, differ | earliest start |
|---|---|---|---|---|---|
| 2019-07-01 | 1,570 | 5 | 5 | 5 | 2019-07-01 |
| 2019-01-01 | 1,570 | 2 | 2 | 2 | 2019-01-01 |
| 2018-01-01 | 1,570 | 0 | 0 | 0 | 2018-10-20 |
| 2016-01-01 | 1,570 | 0 | 0 | 0 | 2018-10-20 |

**Recommended: 2018-01-01.** It gives the same 1,570 events as the run from 2016, with no difference.

## Table H. Events from the stronger cells

Each row builds a day's areas only from cells of at least that category (8 neighbours, any shared cell joins two days). A gap day inside a heatwave keeps the category of the day before. A heatwave cell-day is one cell on one day, of any category; it counts as held when the cell is inside an event of that size on that day.

| cells used, category | % of 60S-60N, 2020 | % of 60S-60N, 2021 | % of 60S-60N, 2022 | % of 60S-60N, 2023 | % of 60S-60N, 2024 | % of 60S-60N, 2025 | % of 60S-60N, 2026 | areas per day, median | events | events of 100,000 km2 or more | largest, % of ocean | largest, km2 | longest, days | events over 1% | events over 5% | % of all heatwave cell-days in events of 100,000 km2 | merges | splits |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| I and up | 14.6 | 13.7 | 16.9 | 26.5 | 30.1 | 21.4 | 32.2 | 1,182.5 | 447,621 | 14,614 | 19.31 | 70,322,151 | 1,959 | 443 | 19 | 88.9 | 210,506 | 221,938 |
| II and up | 0.7 | 1.2 | 1.6 | 3.2 | 4.1 | 2.1 | 7.0 | 377.5 | 241,486 | 4,306 | 8.93 | 32,542,640 | 573 | 23 | 1 | 9.3 | 63,165 | 69,263 |
| III and up | 0.0 | 0.1 | 0.1 | 0.2 | 0.2 | 0.1 | 1.5 | 65.0 | 42,173 | 333 | 4.68 | 17,059,570 | 264 | 3 | 0 | 1.0 | 7,406 | 8,071 |
| II and up, opening | 0.5 | 0.9 | 1.3 | 2.7 | 3.6 | 1.7 | 6.5 | 141.0 | 90,528 | 3,971 | 8.89 | 32,395,208 | 425 | 19 | 1 | 8.3 | 22,963 | 23,873 |

### The ten largest events, category I and up

Peak area and place are of the event's largest day. The sea is a coarse name, read from rough boxes at the centre point alone: a large area reaches beyond it.

| start | end | days | peak, million km2 | sea of the centre | centre | box |
|---|---|---|---|---|---|---|
| 2024-10-12 | 2026-12-24 | 804 | 70.32 | Tropical Atlantic | 9.6, 0.9 | -97.8, -52.0, 127.8, 51.2 |
| 2021-08-14 | 2026-12-24 | 1959 | 60.47 | Tropical Pacific | -128.9, -6.9 | 99.2, -63.8, -66.8, 48.2 |
| 2022-04-28 | 2025-05-26 | 1125 | 43.34 | Tropical Atlantic | -21.1, 1.1 | -89.0, -63.8, 50.0, 62.5 |
| 2022-08-17 | 2024-11-11 | 818 | 38.53 | Tropical Pacific | -153.4, -6.6 | 142.0, -49.8, -77.2, 33.0 |
| 2025-10-04 | 2026-04-24 | 203 | 31.79 | Tropical Pacific | -160.6, 21.4 | 144.5, -15.0, -92.0, 55.8 |
| 2024-09-15 | 2025-06-30 | 289 | 28.86 | South Pacific | 127.4, -37.9 | 33.5, -58.5, -122.0, 3.0 |
| 2026-01-24 | 2026-11-09 | 290 | 28.19 | Indian Ocean | 81.4, -0.6 | 35.5, -39.8, 140.5, 40.2 |
| 2026-08-31 | 2026-12-24 | 116 | 27.79 | Indian Ocean | 85.4, 4.1 | 38.8, -30.5, 152.8, 44.2 |
| 2026-10-24 | 2026-12-06 | 44 | 26.96 | Indian Ocean | 84.9, 4.6 | 38.8, -24.0, 152.8, 44.2 |
| 2025-03-18 | 2025-08-08 | 144 | 26.47 | South Pacific | 174.6, -30.1 | 123.8, -68.5, -117.2, 12.0 |

### The ten largest events, category II and up

Peak area and place are of the event's largest day. The sea is a coarse name, read from rough boxes at the centre point alone: a large area reaches beyond it.

| start | end | days | peak, million km2 | sea of the centre | centre | box |
|---|---|---|---|---|---|---|
| 2026-05-13 | 2026-12-24 | 226 | 32.54 | Tropical Pacific | -106.9, -11.9 | -158.2, -59.2, -69.8, 19.5 |
| 2026-06-19 | 2026-12-24 | 189 | 15.01 | Tropical Atlantic | -29.9, -7.9 | -88.2, -32.2, 15.2, 25.8 |
| 2023-08-23 | 2024-06-06 | 289 | 13.02 | Tropical Atlantic | -29.4, 6.1 | -64.8, -19.2, 3.0, 39.0 |
| 2026-05-15 | 2026-07-18 | 65 | 7.59 | Tropical Pacific | -139.1, 1.6 | -172.0, -7.5, -108.0, 18.0 |
| 2024-02-25 | 2024-04-08 | 44 | 7.08 | Tropical Atlantic | -23.4, -9.6 | -44.5, -23.0, 1.5, 3.0 |
| 2024-02-24 | 2024-03-05 | 11 | 5.99 | Tropical Atlantic | -42.9, 18.1 | -66.2, 0.5, -10.5, 35.2 |
| 2024-03-02 | 2024-03-04 | 3 | 5.86 | Tropical Atlantic | -41.9, 18.6 | -65.0, 0.2, -10.5, 36.2 |
| 2023-09-07 | 2023-10-16 | 40 | 5.71 | Caribbean Sea | -63.6, 17.1 | -94.2, 6.2, -38.2, 29.0 |
| 2024-07-13 | 2025-02-09 | 212 | 5.62 | Caribbean Sea | -62.4, 18.9 | -82.5, 6.2, -43.2, 31.2 |
| 2026-09-02 | 2026-12-21 | 111 | 5.43 | North Atlantic | -56.1, 26.6 | -78.8, 17.8, -32.5, 36.2 |

### The ten largest events, category III and up

Peak area and place are of the event's largest day. The sea is a coarse name, read from rough boxes at the centre point alone: a large area reaches beyond it.

| start | end | days | peak, million km2 | sea of the centre | centre | box |
|---|---|---|---|---|---|---|
| 2026-06-26 | 2026-12-24 | 182 | 17.06 | Tropical Pacific | -103.1, -7.6 | -146.0, -36.5, -70.0, 13.0 |
| 2026-07-10 | 2026-09-25 | 78 | 5.22 | Tropical Pacific | -124.1, -3.6 | -162.2, -11.0, -89.5, 2.2 |
| 2026-10-06 | 2026-10-12 | 7 | 4.41 | Tropical Pacific | -85.6, -16.4 | -104.5, -28.2, -70.0, -2.0 |
| 2026-07-30 | 2026-11-13 | 107 | 2.58 | Tropical Pacific | -102.4, 5.6 | -125.0, -4.2, -79.0, 12.0 |
| 2026-07-24 | 2026-08-31 | 39 | 2.36 | Tropical Pacific | -113.6, -2.9 | -138.5, -6.8, -87.8, 0.2 |
| 2026-11-12 | 2026-12-24 | 43 | 2.10 | Southern Ocean | -86.4, -50.1 | -101.8, -58.0, -73.0, -43.2 |
| 2026-11-22 | 2026-12-24 | 33 | 2.03 | Tropical Atlantic | -9.9, -22.9 | -32.8, -27.8, 11.5, -18.2 |
| 2026-10-02 | 2026-10-04 | 3 | 1.95 | Tropical Pacific | -82.1, -11.4 | -90.2, -22.5, -70.5, -1.8 |
| 2026-11-01 | 2026-11-01 | 1 | 1.70 | Tropical Pacific | -93.1, 4.9 | -107.2, -0.5, -80.5, 8.8 |
| 2024-03-25 | 2024-05-12 | 49 | 1.51 | South Atlantic | 13.4, -49.4 | 2.0, -56.2, 29.0, -40.5 |

### The ten largest events, category II and up, opening

Peak area and place are of the event's largest day. The sea is a coarse name, read from rough boxes at the centre point alone: a large area reaches beyond it.

| start | end | days | peak, million km2 | sea of the centre | centre | box |
|---|---|---|---|---|---|---|
| 2026-05-17 | 2026-12-24 | 222 | 32.40 | Tropical Pacific | -106.9, -11.9 | -157.8, -59.0, -70.0, 19.2 |
| 2023-09-20 | 2024-06-04 | 259 | 12.41 | Tropical Atlantic | -28.4, 6.9 | -64.2, -18.8, 2.2, 39.2 |
| 2026-09-05 | 2026-12-24 | 111 | 10.76 | Tropical Atlantic | -15.1, -17.4 | -43.2, -32.8, 15.8, -1.8 |
| 2024-02-27 | 2024-04-08 | 42 | 7.13 | Tropical Atlantic | -42.6, 20.1 | -71.5, 3.8, -9.2, 36.8 |
| 2026-06-04 | 2026-07-14 | 41 | 5.71 | Tropical Pacific | -143.4, -0.4 | -170.8, -9.0, -109.2, 9.2 |
| 2024-02-28 | 2024-03-04 | 6 | 5.63 | Tropical Atlantic | -41.9, 18.6 | -64.8, 0.2, -10.8, 35.2 |
| 2024-07-19 | 2025-02-20 | 217 | 5.54 | Caribbean Sea | -62.4, 18.9 | -82.5, 6.2, -43.8, 30.0 |
| 2026-09-04 | 2026-12-24 | 112 | 5.36 | North Atlantic | -56.1, 26.6 | -78.5, 17.8, -32.8, 36.2 |
| 2024-04-08 | 2024-04-14 | 7 | 4.96 | Tropical Atlantic | -42.4, 16.1 | -65.5, 2.0, -10.8, 35.8 |
| 2026-09-12 | 2026-10-24 | 43 | 4.89 | Arabian Sea | 75.1, 8.1 | 51.0, -3.8, 96.5, 17.8 |

## Table I. Our places against the whole ocean

26 places have a sea cell. Left out, on a land cell: gray-whales, sardine-run, whoi. A year's figure is the share of days, over places or over the ocean's area (60S-60N).

| year or day | % of places in a heatwave | % of ocean | % of places, II and up | % of ocean, II and up |
|---|---|---|---|---|
| 2020 | 14.4 | 14.6 | 1.0 | 0.7 |
| 2021 | 12.5 | 13.7 | 0.6 | 1.2 |
| 2022 | 19.2 | 16.9 | 2.2 | 1.6 |
| 2023 | 26.7 | 26.5 | 2.5 | 3.2 |
| 2024 | 29.9 | 30.1 | 3.0 | 4.1 |
| 2025 | 20.1 | 21.4 | 1.3 | 2.1 |
| 2026 | 29.4 | 32.2 | 8.1 | 7.0 |
| 2026-12-24 | 34.6 | 36.2 | 15.4 | 16.2 |

Per place: days in a heatwave in each year, then the heatwaves alive since the first shown day.

| place | days 2020 | days 2021 | days 2022 | days 2023 | days 2024 | days 2025 | days 2026 | heatwaves | longest, days | highest category | in one on the newest day |
|---|---|---|---|---|---|---|---|---|---|---|---|
| aldabra | 21 | 14 | 5 | 109 | 215 | 34 | 88 | 24 | 115 | 2 | yes |
| baa-atoll | 88 | 24 | 19 | 119 | 213 | 30 | 139 | 33 | 109 | 2 | no |
| belize-barrier-reef | 71 | 34 | 32 | 145 | 250 | 108 | 89 | 35 | 79 | 2 | yes |
| blue-whales | 40 | 0 | 0 | 185 | 133 | 25 | 215 | 20 | 192 | 2 | yes |
| challenger | 129 | 120 | 91 | 119 | 79 | 112 | 81 | 37 | 163 | 2 | no |
| cocos | 0 | 0 | 0 | 244 | 45 | 18 | 255 | 12 | 255 | 4 | yes |
| florida-reef | 67 | 70 | 98 | 183 | 126 | 82 | 212 | 51 | 75 | 3 | no |
| galapagos-hammerheads | 11 | 5 | 0 | 197 | 59 | 21 | 226 | 19 | 194 | 3 | yes |
| gibraltar | 103 | 31 | 37 | 109 | 102 | 67 | 30 | 36 | 71 | 2 | no |
| grand-congloue | 87 | 29 | 160 | 119 | 109 | 96 | 218 | 51 | 116 | 2 | no |
| great-barrier-reef | 68 | 90 | 199 | 110 | 77 | 189 | 12 | 31 | 94 | 3 | no |
| humpbacks-polynesia | 57 | 6 | 0 | 6 | 34 | 76 | 6 | 16 | 56 | 2 | no |
| lucky | 10 | 67 | 78 | 58 | 191 | 74 | 87 | 22 | 145 | 2 | no |
| marine-iguanas | 0 | 6 | 0 | 220 | 31 | 13 | 269 | 12 | 256 | 3 | yes |
| menez-gwen | 24 | 13 | 91 | 59 | 204 | 50 | 51 | 17 | 144 | 2 | yes |
| new-caledonia-barrier-reef | 12 | 60 | 222 | 48 | 47 | 173 | 23 | 30 | 78 | 2 | no |
| ningaloo | 28 | 45 | 17 | 24 | 100 | 139 | 19 | 21 | 67 | 2 | no |
| phoenix-islands | 0 | 0 | 0 | 123 | 113 | 0 | 207 | 14 | 126 | 2 | yes |
| rainbow | 11 | 43 | 74 | 74 | 197 | 75 | 82 | 28 | 72 | 2 | no |
| raja-ampat | 86 | 119 | 135 | 33 | 105 | 128 | 0 | 42 | 69 | 2 | no |
| ras-mohammed | 119 | 63 | 0 | 27 | 72 | 5 | 7 | 16 | 91 | 2 | no |
| ribbon | 74 | 78 | 190 | 71 | 76 | 165 | 16 | 37 | 88 | 3 | no |
| sargasso-sea | 11 | 64 | 229 | 26 | 62 | 112 | 206 | 22 | 143 | 2 | no |
| southern-residents | 19 | 63 | 53 | 28 | 41 | 40 | 65 | 23 | 63 | 2 | no |
| thistlegorm | 103 | 64 | 0 | 37 | 70 | 0 | 13 | 14 | 88 | 3 | no |
| tubbataha | 130 | 75 | 89 | 60 | 93 | 76 | 120 | 39 | 78 | 2 | yes |

## Table J. Our share beside published figures

Each row is a published figure and our own share, in percent of the area, for the same date or period.

| # | period | what is counted | category | published | ours, 1991-2020, 60S-60N | ours, 1991-2020, all ocean | ours, 1982-2011, 60S-60N | ours, 1982-2011, all ocean |
|---|---|---|---|---|---|---|---|---|
| 1 | 2023-01-01 to 2023-12-31 | mean of daily shares | any | 32 | 26.5 | 25.1 | 34.1 | 32.5 |
| 2 | 2023-01-01 to 2023-12-31 | at least once | any | over 90 | 94.3 | 91.7 | 96.8 | 94.2 |
| 3 | 2025-01-01 to 2025-12-31 | at least once | any | around 90 | 87.8 | 86.7 | 91.9 | 90.4 |
| 4 | 2026-06-01 to 2026-08-31 | highest day | any | 39 | 39.0 | 36.5 | 47.6 | 44.7 |
| 5 | 2026-06-01 to 2026-08-31 | at least once | any | 73 | 72.5 | 69.6 | 80.9 | 77.5 |
| 6 | 2026-06-01 to 2026-08-31 | at least once | II and up | 42 | 29.0 | 28.4 | 36.4 | 35.6 |
| 7 | 2026-11-30 | mean of daily shares | any | 41 | 41.5 | 39.4 | 48.5 | 46.2 |
| 8 | 2026-11-01 to 2026-11-30 | at least once | II and up | 34 (intense: strong and above) | 26.5 | 24.2 | 32.6 | 30.9 |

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

**The problem.** A heatwave here means water unusually warm for that place and day for at least five days. Joining all of it gives "events" as large as 19 % of the ocean that last 1,959 days. Nobody would call that one heatwave. The later baseline makes it smaller, not solved.

**Using only the stronger water helps, but does not fully solve it.** Category II ("strong") means twice as far above normal as the heatwave threshold. Built from category II and up, the largest event covers 8.9 % of the ocean instead of 19.3 %, and the longest lasts 573 days instead of 1,959. With the 3 x 3 opening, which also cuts thin bridges, the longest lasts 425 days and the largest covers 8.9 %. That largest one is still 32 million km2, in 2026, in the eastern Pacific and reaching far south. It is too big to read as a single local thing.

**What events leave out.** A great deal. In 2026, 32.2 % of the ocean (60S-60N) is in a heatwave on an average day, but only 7.0 % at category II and up (6.5 % with opening). Events of at least 100,000 km2 built this way hold 8.3 % of all heatwave water and days (9.3 % without opening). So an event list must never be read as "how much of the ocean is warm".

**Category III is too narrow.** It holds 1.0 % of heatwave water and days, and has 3 events that ever covered more than 1 % of the ocean.

**Our places.** Over a year they paint about the same picture as the whole ocean: the two differ by at most 2.8 points (2026: 29.4 % of places, 32.2 % of ocean). On 24 December 2026 it was 34.6 % of places against 36.2 %; one place is 3.8 points. Three places fall on land cells and are left out. All 26 others reached at least category II at some time, but most of their heatwave days are moderate (in 2023, 91 % of them), and moderate heatwaves have no event under the recommendation.

**Against published figures (table J).** With this baseline our figures for all heatwave water come very close to Mercator's, whose baseline is 1993-2022: highest day of summer 2026 39.0 % against 39 %, 30 November 41.5 % against 41 %, "at least once" in summer 72.5 % against 73 %. For strong heatwaves we are well below (29.0 % against 42 %, 26.5 % against 34 %). The baseline years do not explain that: their later baseline would, if anything, give less. Mercator uses a model product and we use satellite-based observations; whether that is the reason I have not established. For 2023 we are below WMO's 32 %, as expected with a later baseline than the one its page names.

**Recommendation.** Show two separate things and name them differently.

1. How warm the ocean is: the map and the percentage of all heatwave water, every category. No events, nothing hidden.
2. Named events: connected areas of **strong or worse** water, with the 3 x 3 opening, at least 100,000 km2. Call them "strong heatwave areas", not "marine heatwaves", and say on screen that moderate heatwaves are not listed.

A place's own heatwave should come from its cell, not from the event list. The definition of events is the same under both baselines; which baseline to use is a separate choice, and it changes how much is warm by about 8 points in 2026.

**What I am unsure of.**

- Whether the very large 2026 Pacific area is one thing a person would accept. No rule tried here breaks it up.
- Whether the other events match heatwaves people know. I did not compare them with news or published event lists.
- The opening was chosen from one size only (3 x 3 cells). It also removes narrow coastal strips from events.
- No smallest gap between normal and threshold was applied, although table E recommends 0.1 degC. It should be measured with events before anything is fixed.
- Only the 100,000 km2 size was measured for these events.
