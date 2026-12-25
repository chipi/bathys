# OceanCanvas and a private dive app: overlap with Bathys

> Research note · 2026-12-22 · Repo analysis
> Read-only look at `chipi/oceancanvas` and a private repository of the operator's by a Sonnet subagent: READMEs, data-sources doc, directory listings, git logs.
> Saved verbatim from the session's analysis report; not re-verified
> since; the name of the private repository is left out. Outcome: OceanCanvas ingestion code is copied (no history) into `bathys-ocean`, minus Prefect; the dive app contributes ideas only.

---

**OceanCanvas: strong overlap with Bathys. The dive app: little overlap.**

## chipi/oceancanvas

- **Purpose:** "Generative ocean art that the data performs daily." A daily 06:00 UTC pipeline fetches open ocean data and renders it through authored YAML "recipes". It accumulates one PNG per recipe per day, and some recipes run back to 1981 (README.md).
- **Stack:**
  - `pipeline/` is Python with Prefect, in 6 tasks: discover, fetch, process, payload, render, manifest. It uses dlt for REST ingestion, xarray/NetCDF, and Puppeteer + p5.js for rendering (`sketches/`: field, particles, scatter, composite, coastline).
  - `gallery/` is a React/Vite app with deck.gl/MapLibre and Observable Plot. It is served by Caddy and run with Docker Compose.
  - There is no database, only files (ADR-005).
  - Generative audio is also implemented (ADR-026 to ADR-028).
- **Data sources:**
  - Live: NOAA OISST SST, Argo floats, OBIS whale-shark biologging, GEBCO bathymetry (`docs/data-sources.md`, `data/gebco`).
  - Planned Phase 2, 15 sources specced in OC-03: sea level, salinity, chlorophyll, sea ice, OSCAR currents, Coral Reef Watch, NDBC, WOA23, HadSST4.
  - Phase 3 is public hosting on Cloudflare R2.
- **UI surfaces:** Dashboard, Recipe Editor, Gallery (timeline scrubber), Video Editor (mixer, EQ, tension-arc). There are 18 recipes in `recipes/`.
- **Docs:**
  - `docs/concept/` has OC-00 to OC-05.
  - `docs/adr/` has ADR-001 to ADR-031.
  - There are PRD-001 to PRD-006, RFCs, UXS, and a mkdocs site.
  - `IMPLEMENTATION.md`, `AGENTS.md` and `CHANGELOG.md` are at the repo root.
- **Git:**
  - 232 commits, 2026-04-26 to 2026-10-16.
  - Last commit: "fix(e2e): realign the local e2e gate (#115)".
  - Only `main` locally; `local worktrees` is empty.
- **Overlap with Bathys:**
  - It is the best candidate for ocean data ingestion (OISST, Argo, GEBCO, OBIS) and the daily-render pipeline.
  - OBIS whale-shark tracks fit the Bathys flora and fauna tab.
  - The deck.gl/MapLibre gallery and the p5 sketches suit the globe and science tabs.
  - The "authorship and accumulation" storytelling model, and the generative audio, could feed expeditions and Cousteau narratives.
  - The data layer (processed JSON, render payload ADR-008/015/019) could be reused without taking the recipe or art layer.

## The private dive app

A private iOS app of the operator's for dive planning and learning.
Its overlap with Bathys is the Lab (decompression, gas and exposure)
and dive-physics encyclopedia content: ideas and content transfer, its
Swift code does not. Details of the private repo are not published.

## Not covered

- I did not read the full concept, ADR or PRD files beyond the README, `data-sources.md` and directory listings.
- I did not build or run either repo, and I did not check test or CI state.
- I did not inspect the Bathys concept docs, so the overlap claims are inferred from your tab list.
- I did not check the `oceancanvas/main/docs/concept/04-*` filename mismatch (README says `04-pipeline-architecture.md`, but the directory has `04-technical-architecture.md`).
- I did not check the licences' compatibility. OceanCanvas is MIT; I did not read the dive app's licence.
- I did not check whether OceanCanvas's Phase 2 sources have landed since the README. The commit range runs to October 2026.
