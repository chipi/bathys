# OISST storage: measurements behind the calculation

> Research note · 2026-12-22 · Storage
> The calculation and recommendation live in BA-04 §14.3.1; this note
> records what was measured and how.

---

## Measured

| What | Value | How |
|---|---|---|
| NCEI daily global file `oisst-avhrr-v02r01.YYYYMMDD.nc` | 1,547,778 bytes (1.55 MB) | Downloaded one day; compressed NetCDF-4 with `sst`, `anom`, `err`, `ice` |
| ERDDAP `ncdcOisst21Agg_LonPM180`, one global day, `sst` + `anom` as `.nc` | 8,311,228 bytes (8.3 MB) | Downloaded; uncompressed |
| Days in the record | 16,549 | 1981-09-01 to 2026-12-22 |
| Grid | 1440 × 720 = 1,036,800 cells | Dataset metadata |
| Anomaly climatology | 1971–2000 | ERDDAP metadata: "Climatology is based on 1971-2000 OI.v2 SST" |
| Preliminary vs final files | December 2026 directory: final files for the 1st–5th, `_preliminary.nc` for the 6th–20th | NCEI directory listing, 2026-12-22 |

## Assumed (to measure in slice 1)

- Ocean cells: about two-thirds of the grid (~695,000); to be counted from
  the land mask.
- Postgres row size: ~120 bytes with index.
- Daily texture: 0.2–0.6 MB per image.

## Result

Full record about 35–50 GB, growing about 1 GB a year: 25.6 GB raw NCEI
files, ~3.6 GB Postgres (about 100 named regions plus a 5° grid), 3–10 GB
of textures per variable. Slice 1 backfills 365 days (~0.6 GB raw, ~657,000 Postgres rows, about 80 MB).
Fetch NCEI files, not ERDDAP subsets (5× larger).

## Not calculated

Argo, OBIS, WDPA, Coral Reef Watch, the text corpus, 3D assets, backups;
no target server exists yet; the environment is sized once the
solution and its requirements exist (operator, 2026-12-22).
