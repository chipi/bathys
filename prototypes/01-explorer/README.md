# Prototype 01: seafloor and water explorer

Throwaway code, kept as evidence for the engine ADR (BA-04 OQ-11, OQ-33).
Plan: `docs/wip/2026-12-22-prototype-plan.md` §3.1. Spec: BA-04 §19A.

**Question.** CesiumJS or MapLibre GL JS: can each show GEBCO seafloor on a
globe, and put the camera under the sea surface, between the surface and
the floor, at the three fixed places?

**Scope of this stage.** Go/no-go checks, a global seafloor layer and three
water views from Copernicus Marine. Not done: the §3.1 thresholds on
the iPhone 15 Pro. A throttled profile exists (see "Review fixes"); the TID
measured/interpolated drawing is done in the three areas (the global TID grid
is now downloaded from CEDA).

## Results of the go/no-go checks

Measured in headless `/usr/bin/chromium` with software WebGL (SwiftShader),
900x600, by `harness/shoot.mjs`. Software GL says nothing about frame rate.
Altitudes are metres relative to sea level; "floor" is the terrain height
the engine reports under the camera. Screenshots: `screens/` (gitignored,
regenerate with the harness); raw numbers: `screens/<engine>-results.json`.

### CesiumJS 1.148.1

| Check | Result | Evidence |
|-------|--------|----------|
| Runs with no ion token and no ion assets | PASS | `Ion.defaultAccessToken = ''`, `baseLayer: false`; every request in dev and in the built `vite preview` goes to localhost (`harness/hosts.mjs`: `[ 'localhost:5171' ]`, `[ 'localhost:5181' ]`) |
| Self-hosted terrain | PASS | `CustomHeightmapTerrainProvider` fed from our own PNG tiles (`/tiles/geo`); tiles are Terrarium-encoded heights, 65x65 |
| Camera can go below the surface, collision off | PASS | `enableCollisionDetection = false`; camera set to alt -9400 m: `{"alt":-9400,"floor":-9884}` |
| Camera between surface and floor, Azores ridge | PASS | `alt -2000, floor -3494` (`cesium-p1-w2-x1.png`) |
| Camera between surface and floor, Challenger Deep | PASS | `alt -9400, floor -9884` (`cesium-p2-w2-x1.png`) |
| Camera between surface and floor, Gibraltar | PASS | `alt -150, floor -337` (`cesium-p3-w2-x1.png`) |
| Sea surface seen from below | PASS, with a fix | Two translucent spheres at 0 m (one culled for outside, one for inside, switched on camera height < 0). The sky atmosphere and ground haze are switched off always, and the star sky box when under water, because they painted over the surface seen from below |

### MapLibre GL JS 6.23.1 (the plan said "latest v5"; v6 is current)

| Check | Result | Evidence |
|-------|--------|----------|
| Terrain renders under globe projection | PASS | `projection: {type:'globe'}` + `terrain` + raster-dem (Terrarium); `maplibre-p1-w0-x1.png` shows the cuts on the sphere, `maplibre-p2-w1-x5.png` shows the trench relief |
| Camera below sea level, between surface and floor | PARTIAL | See below |
| Camera does not clamp in a way that blocks this | FAIL as set up | See below |

MapLibre v6 has no camera-position readout (`getFreeCameraOptions` is gone and
`map.transform` is not public), so camera altitude is **derived** from centre,
zoom, pitch, bearing and centre elevation. The derived lon/lat matches the
request to 0.0003 degrees (`142.0003, 11.2503` for `142.0, 11.25`), which
checks the formula horizontally only; the altitude is not independently
verified.

| Path, final waypoint, 1x | Requested alt | Derived alt | Floor under camera |
|--------------------------|---------------|-------------|--------------------|
| 1 Azores | -2000 | -1972 | -3495 |
| 2 Challenger Deep | -9400 | -8910 | -9907 |
| 3 Gibraltar | -150 | **+51** | -336 |

- Paths 1 and 2: camera ends below sea level and above the floor, but the
  terrain constraint moves it (490 m up in path 2).
- Path 3 (shallow strait): the camera ends **above** sea level (+51 m at 1x,
  +319 m at 5x, +1274 m at 20x, against requested -150, -750, -3000 m).
  Seen in `maplibre-p3-w2-x1.png`. Cause not isolated; MapLibre keeps the camera
  above terrain, and the centre is clamped to the ground by default.
- With `centerClampedToGround: false` (`?clamp=0`) the camera is still adjusted
  (pitch 87.7 to 83.3, derived alt -6771 against -9400 requested), so it
  does not simply follow the request either.
- Looking along the trench needs pitch near 88 degrees; the default `maxPitch`
  of 60 blocks it. The app sets `maxPitch: 100` (documented by MapLibre as
  experimental above 60).
- MapLibre has no sea-surface plane: there is nothing to be "under"; a
  custom layer would be needed for a water surface.

## Not verified

- Screenshots use instant `jump` to each waypoint, after tiles loaded. The
  animated `fly()` ran once per path in each engine (`harness/fly.mjs`):
  `path 1: fly() resolved after 11108 ms, final alt -2000 floor -3494 flying=false`
  ... `errors: 0 []` (Cesium); `errors: 0 []` (MapLibre, final alts -1972,
  -8910, +51). It shows no page error; it does not show the motion looked right.
- No touch, drag, pinch or wheel input was tested; nothing on the iPhone.
- Frame rate, first-interactive time, heap: not measured (software GL).
  `results.json` holds `medianFrameMs` and `heapMB` from SwiftShader; do not
  read them as thresholds.
- Which exaggeration (1x, 5x, 20x) makes ridges readable from the globe: the
  whole-Earth shots exist (`screens/*-earth-x{1,5,20}.png`) for the owner to
  judge; I have not. In MapLibre, 20x shows only at the limb (colour is
  unexaggerated); in Cesium the baked hillshade is weak, so relief hardly shows.
- Cesium `ElevationRamp` material gave a near-uniform colour in this build; I
  did not find out why and replaced it with a hypsometric imagery layer
  (first drawn in the browser, now pre-rendered tiles, see the imagery fix section).
- iPhone/Safari: the apps use `OffscreenCanvas`, `createImageBitmap` and
  `convertToBlob`; not checked on iOS.
- `npm run dev -- --host` is configured (`server.host: true`, ports 5173 by
  default); I ran dev servers on 5171/5172 and loaded them from localhost,
  not from another device.

## Water column (Copernicus Marine)

**Product.** GLOBAL_ANALYSISFORECAST_PHY_001_024, DOI 10.48670/moi-00016, dataset version 202406 (from `copernicusmarine describe`):
- `cmems_mod_glo_phy-thetao_anfc_0.083deg_P1D-m`: `thetao`, potential temperature, degrees_C.
- `cmems_mod_glo_phy-cur_anfc_0.083deg_P1D-m`: `uo`, `vo`, eastward and northward velocity, m/s.
- 1/12 degree, daily mean, 50 depth levels from 0.49 m to 5,727.92 m. The exact level list is in `data/tiles/water/manifest.json` (gitignored; provider data is not reproduced in this repo). The model stops at 5,728 m, so the Challenger Deep floor (below 10 km) is below the data.
- Time range in the catalogue: 2022-06-01 to 2026-12-31 (the end is forecast). The day used is **2026-12-20**.
- Salinity, oxygen and chlorophyll were added later (below). Vertical velocity `wo` (`cmems_mod_glo_phy-wcur_anfc_0.083deg_P1D-m`, same grid, 1.2-6.8 mm/s at most in the three boxes) is packed as a fourth variable (x1e6, up positive) in `<area>.bin`; the manifest says `vertical: true`.
- Analysis or forecast: `describe` has no flag, only the time axis, which ends 2026-12-31 (9 days after the run). 2026-12-20 is two days before the run day, so it is labelled "analysis" in the captions and the manifest (`run`). That label is inferred from the date, not read from the catalogue.

**Download.** One day, three boxes (same as the seafloor cuts), all depths, with `copernicusmarine subset`, written to `data/raw/cmems/` (gitignored). Dry-run before download: output files 0.70 + 1.38 MB (Azores), 0.17 + 0.32 MB (Challenger), 0.19 + 0.37 MB (Gibraltar) for temperature and currents; server read ("data_transfer_size") 204 + 408, 204 + 408, 54 + 109 MB = about 1.39 GB, under the 2 GB stop line. On disk: 3.2 MB (`du -sh data/raw/cmems`). `data/prepare_water.py` packs them into `data/tiles/water/<area>.bin` plus `manifest.json`: 1.6 MB total, loaded at runtime only.

**Views** (panel at top right of both apps; `window.__water`; same colour scale 0 to 30 degrees C and legend in both):
1. Slice: temperature at one of the 50 levels, slider 0-49, at its real depth times the vertical exaggeration, so seamounts and islands poke through it. 700 current particles on the slice; their motion is sped up 30,000 times.
2. Curtain: temperature from the surface to the deepest valid model level along one fixed line per area (Azores E-W, Challenger across the trench, Gibraltar W-E; coordinates in `data/prepare_water.py`). Below the seafloor the curtain is hidden by the terrain depth test and by missing model cells, not by an explicit mask against GEBCO.
3. Volume (experiment): 25 stacked translucent slices (every second level, alpha 0.14).

**Results per view and engine** (headless chromium, software GL, 5x; screenshots `screens/<engine>-water-<area>-<mode>-x5.png`, gitignored and not for the repo; setup time per view 3.4-7 s there, not a device number):

| View | CesiumJS | MapLibre |
|---|---|---|
| Slice + particles | works: the slice sits under island tops; particles move (positions change by 0.01-0.09 degrees in 2 s, `__water.parts()`) | works: same, 0.006-0.047 degrees in 2 s |
| Curtain | works in all three areas | works with `?clamp=0` (below); with default centre clamping the camera is moved into the terrain in the Challenger shot |
| Volume | partial: the stacked slices read as a hazy layer rather than a volume | partial: same look |

- Curtains are thin slivers at the area scale: about 3 km of water over a 500 km Azores line, even at 5x; the curtain cameras are placed close.
- The curtain hangs in mid-water over the Challenger Deep, because the model ends at 5,728 m.
- MapLibre: the custom layer (`maplibre/waterlayer.js`, about 110 lines of WebGL) draws through MapLibre's `projectTileFor3D`, so it works under globe projection and is occluded by terrain. With `centerClampedToGround` at its default the camera is pushed off the requested position when the target is under water but above the exaggerated ground (Challenger curtain: derived altitude -9,492 m against +25,000 m requested). The water shots use `http://<host>:5172/?clamp=0`, where the derived altitude was 24,813 m. Use that URL on the iPhone for the water views.
- Cesium: slices and curtain are plain `Primitive` objects with image materials (rectangle and wall geometry); no custom shaders.
- No provider data is in any committed file: the apps and scripts load the packed grids from `data/tiles/` at runtime.

## Cesium imagery fix (blocky seafloor on iPhone)

Cause, confirmed from before/after screenshots at DPR 3 (`screens/fix-cesium-*-before.png` vs `-after2.png`): the colour and hillshade imagery was drawn in the browser from the 65x65 terrain height samples of each tile. Outside the three areas that data stopped at level 6 (about 0.044 degrees per sample, roughly 10x coarser than GEBCO's 15 arc-seconds), and beyond level 9 it was an upsampled ancestor, so the squares were the height samples. MapLibre computes colour and shading from DEM tiles on the GPU and was already smooth (`fix-maplibre-*-before.png`); it was not changed.

Fix: `data/prepare.py imagery 8 9` pre-renders 256 px hypsometric-tint plus hillshade WebP tiles (quality 82) from the full-resolution grid, in Cesium's geographic scheme: global levels 0-8 (level 8 is 0.0027 degrees per pixel, about GEBCO's native 0.0042), the three areas to level 9. Cesium loads them with `UrlTemplateImageryProvider` (one global layer, one per area). Terrain geometry: `data/prepare.py geo 7 8` raised the global heightmap level from 6 to 8.

| Tiles, bytes (data/tiles, gitignored) | Count | MB |
|---|---|---|
| imagery levels 0-5 | 2,730 | 11.1 |
| imagery level 6 | 8,192 | 28.1 |
| imagery level 7 | 32,768 | 102.1 |
| imagery level 8 | 131,072 | 306.6 |
| imagery level 9 (areas only) | 354 | 1.3 |
| terrain heightmap level 7 (new) | 32,733 | 148.5 |
| terrain heightmap level 8 (new) | 130,972 | 513.3 |

New data about 1.1 GB (`du` reports more for the imagery, 865 MB, because of file-system blocks for about 175,000 small files). Under the 3 GB line. Level 9 global imagery was not generated (about 4x level 8). Seam: where an area's level-9 imagery meets the global level-8 imagery there is a visible edge in the Mariana view (lower left of `fix-cesium-mariana1170km-after2.png`).

## Land from NASA Blue Marble (replaces the green/brown height tint)

**Source and terms.** NASA Blue Marble: Next Generation, topography version, **July 2004** (chosen: northern summer, little snow cover in the temperate north; it is one of twelve 2004 months), 500 m per pixel, from `science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography/`. Eight 21,600 px JPEGs, 354 MB, in `data/raw/bmng/` (gitignored); with its mosaic and pyramid the folder is 15 GB. Terms read on 2026-12-22: the NASA page says "Anyone using or republishing Blue Marble: Next Generation please credit "NASA Earth Observatory."" and NASA's media guidelines say its imagery is generally not subject to copyright in the United States, with NASA acknowledged as the source and no implied endorsement. Nothing there forbids this use. Credit on screen in both apps: "Land: NASA Earth Observatory, Blue Marble: Next Generation (July 2004)."

**Compositing** (`data/prepare.py bmng`, `imagery 8 9`, `land 8`): land = GEBCO elevation above 0 m (GEBCO and Blue Marble are both 15 arc-second grids, so no coast mask beyond GEBCO's own was needed); the mask gets a 3x3 box blur, about one pixel of feather. Land takes the Blue Marble colour; ocean keeps the depth tint plus hillshade. The topography version already carries baked relief, so no GEBCO hillshade is added on land (`LAND_HS = 0`; a test at 0.8 changed little). The same code makes every Cesium level.

- Cesium: `data/tiles/img/{z}/{x}/{y}.webp`, global 0-8, areas to 9. Bytes per level (MB): 0.03, 0.07, 0.24, 0.79, 2.73, 9.63, 33.68, 114.63, 310.67 (level 8), 1.29 (level 9, areas only); `du` 864 MB.
- MapLibre: land-only RGBA web-mercator tiles `data/tiles/land/{z}/{x}/{y}.webp`, z0-8, tiles with no land are not written: 42,241 files, about 158 MB of data (`du` 253 MB), as a raster layer between the ocean colour-relief and the hillshade. The ocean colour-relief now fades out above sea level.
- Level 9 seam fixed: the area layers had `minimumLevel` 9, and Cesium stretches a layer's first level over all coarser views, which made the sharp rectangle. The area layers now start at level 0.
- A bug found on the way: the translucent sea sphere tinted the land grey from far away (z-fighting with the coarse terrain); it is now hidden above 2,500 km.

**How the land looks** (screenshots `fix-*-land-before.png`, `-land-after.png`, DPR 3):
- 1,170 km (Mariana) and whole Earth: good; the globe reads as a satellite picture. Tropical islands come out very dark green.
- 100 km (Gibraltar): good, both coasts and mountains read as real land.
- 50 km (Azores): soft but acceptable; the island is a smooth dark green blob with little relief.
- 20 km (`fix-cesium-azores20km-land-after.png`): breaks down; at DPR 3 one 500 m source pixel covers more than 30 screen pixels, so the island is a blur with no detail. Below about 50 km altitude the land is soft, below about 20 km it has no usable detail.
- Seams and edges: in MapLibre there are dark halos at coasts (the hillshade layer shades the coastline over land) and faint tile-edge steps in the land colour. Shallow water is still pale next to the new land, as before.
- Coastal pixels at coarse zoom mix dark ocean colour into the land colour (the pyramid averages whole pixels).

## Shallow water and more water layers

**Shallow ocean tint.** New depth steps (metres): shelf 0-200 m runs turquoise (150,226,204) at 1 m to (52,172,206) at 200 m, 200-1,000 m runs (52,172,206) to (44,128,190), deeper water goes to navy; nothing is near-white now. Hillshade vertical scale per depth band: 10x above 20 m, 7x at 200 m, 4x at 1,000 m, 2x below 3,000 m (it was 2x everywhere). Coast feather kept. Screenshots: `fix-cesium-{gibraltar100km,azores50km,dogger150km}-shallow-after.png` (and `fix-maplibre-...`). "Before" for Gibraltar and Azores are `fix-cesium-gibraltar100km-land-after.png` and `fix-cesium-azores50km-land-after.png` (and the MapLibre pair); there is no before for the Dogger Bank shot, because the old tiles were replaced before I took it.

**MapLibre uses the same composite as Cesium.** The colour-relief, hillshade and land layers are gone; one raster layer shows web-mercator tiles made by the same `compose()` function as the Cesium tiles (`data/prepare.py mimg 8`, z0-8, 87,381 tiles, 434 MB on disk; bytes per level in MB: 0.01, 0.03, 0.1, 0.32, 1.07, 3.79, 13.38, 46.28, 155.79). That removed the dark coast halos (they came from the hillshade layer over land). Cesium imagery rebuilt with the same code (`imagery 8 9`, `du` 860 MB; per level MB: 0.02, 0.07, 0.21, 0.71, 2.49, 8.94, 31.72, 109.14, 299.52, 1.35).

**New layers** (picker in the Water panel in both apps; each has slice with depth slider, curtain and volume; legend with unit, depth and date, ticks in the layer's own scale):
- Currents: speed 0-1 m/s on a square-root colour scale, plus the particles from `uo`/`vo` (motion x30,000). Slider levels are the physics levels. Particles are dots, not flow lines.
- Salinity `so`, dataset `cmems_mod_glo_phy-so_anfc_0.083deg_P1D-m` (version 202406, same product and DOI 10.48670/moi-00016), 34-39 PSU.
- Oxygen `o2`, dataset `cmems_mod_glo_bgc-bio_anfc_0.25deg_P1D-m` (version 202311), 50-300 mmol/m3.
- Chlorophyll `chl`, dataset `cmems_mod_glo_bgc-pft_anfc_0.25deg_P1D-m` (version 202311), 0.01-3 mg/m3, log scale.
- Biogeochemistry product GLOBAL_ANALYSISFORECAST_BGC_001_028, DOI 10.48670/moi-00015, 1/4 degree, 50 levels (the same 0.49-5,727.92 m as the physics product), daily, catalogue time range to 2026-12-31. Same day as before: **2026-12-20**, available for both.
- On-screen credit now: "Generated using E.U. Copernicus Marine Service Information; DOI 10.48670/moi-00016, 10.48670/moi-00015."

**Download sizes.** Dry-run for salinity (3 areas): output 0.70 + 0.16 + 0.19 MB, server read 204 + 204 + 54 MB. Dry-run for oxygen and chlorophyll (Azores only): output 0.09 MB each, server read 190.89 MB each; for the other areas I assumed the same upper bound without dry-running. Estimated total server read at most about 1.6 GB, under the 2 GB stop line (the actual transferred bytes were not measured). Output on disk: 4.7 MB in `data/raw/cmems`, packed 2.2 MB in `data/tiles/water`. Screenshots: `screens/<engine>-water-<layer>-<area>-<slice|curtain|volume>-x5.png`, 45 per engine.

**Weak points.**
- The 1/4 degree oxygen and chlorophyll grids are very coarse: Gibraltar has 13 x 9 cells, Challenger 11 x 9. The slices look like smooth blobs, and the curtains are a few columns wide.
- Chlorophyll below the euphotic zone is near zero everywhere (the log scale then shows only the dark end); useful only in the top ~100 m.
- The model's own seafloor is coarser than GEBCO, so slices and curtains have gaps near the bottom and in straits.
- (Fixed later, see "Review fixes": flow-line trails, particles on the curtain, a ray-marched volume in Cesium, and the diamond patches, which came from the sea sphere's 1.4 degree facets.)
- GEBCO is 15 arc-seconds: on broad shelves (Gulf of Cadiz, Dogger Bank) the seabed is smooth in the data, so sand waves are not resolvable; shelf edges, channels and banks now read, the flat shelf interior does not.
- MapLibre tiles are z0-8 and overzoomed beyond that, so it is blurry at DPR 3 below about 100 km; a tile-edge colour step is visible in the Gibraltar MapLibre shot.
- Water views are only for the three areas, one day.

## Review fixes (2026-12-22 and 23)

Findings of the advisor review (item ids A1.. C), Cesium, shared code and data. MapLibre-specific changes and numbers are in
the **MapLibre** section below. Screenshots are in `screens/` (gitignored);
"before" files carry `-before`, "after" files `-after`. Evidence lines are command output from this session.

**Shared code** (`shared/`, imported by both apps): `water.js`, `paths.js`, `rec.js` (Rec button), `health.js` (WebGL context losses and
render errors for the HUD). `maplibre/water.js` and `maplibre/paths.js` are one-line re-exports.

| Item | Status | Evidence |
|---|---|---|
| A1 sea surface and sky under water | done | `harness/check.mjs`: above sea `{"seaShow":true,"skyBoxShow":true}`, at -1800 m `{"seaShow":true,"skyBoxShow":false}` (before the fix `seaShow` was false there); `fix-cesium-underLookUp-after.png` shows the blue surface overhead |
| A2 diamond patches | done | the 256x128 sea sphere (1.4 degree facets, up to ~960 m chord sag) is replaced by a rectangle that follows the view: 0.02 degree tessellation close up (0.1 m sag), at most 0.09 degrees (2 m), hidden when the view is wider than 14 degrees (about 1,500 km altitude); `fix-cesium-azores50km-after.png`. No before shot of a diamond area exists, so "gone" rests on the cause, not on a side-by-side |
| A3 HUD in real metres | done | `hudReal()` in `shared/water.js`; at x5: raw floor -16,132 m, HUD "floor -3226 m (real)"; under water raw alt -9,000 m, HUD "alt -1800 m" (`check.mjs` output). `state()` keeps the raw values |
| A7 altitude scaling | done | `sc = a => a < 0 ? a * k : a` in `cesium/main.js` (above-water altitudes are no longer scaled) |
| B1 1/4 degree layers | done | nearest-neighbour cells by default, checkbox "smooth 1/4 degree" for the old look; `case-cesium-oxygen-gibraltar-slice-after.png` shows the cells |
| B2 chlorophyll depth | done | slider, curtain and volume stop at 200 m; the caption says why |
| B3 flow-line trails | done in both (MapLibre: see its section) | `cesium/trails.js`: one instanced draw call of screen-space quads (2.2 px, fading tail), 14 samples per particle; `case-cesium-oxygen-gibraltar-slice-after.png` (white strokes). Curtain particles use `wo`; `case-cesium-currents-azores-curtain-after.png` was spoiled by a page reload and is not re-taken, so curtain particles are **not verified visually** (the case runs without errors: `errors 0`) |
| B4 volume | done in both (ray-marched; MapLibre: see its section) | `cesium/volume.js`: material on the back faces of a box; 72 steps per pixel along the ray, 48 layers (spaced in sqrt of depth) packed into one atlas texture, trilinear, cells without data are transparent; `case-cesium-temperature-{azores,challenger}-volume-after.png`, `case-cesium-salinity-gibraltar-volume-after.png`, no shader errors. Weak: at near-horizontal views the volume turns opaque within the top layers, so it reads as a flat coloured sheet; opacity (`tau`) is untuned; the ray does not stop at terrain in front of the camera |
| B8 curtain bottom | done | values are held to the lower interface of the deepest valid level; nothing is extrapolated sideways |
| B9 land fade | done in Cesium | `data/prepare.py landrel`: RGBA overlay (flat colour with GEBCO hillshade, alpha = land fraction), levels 6-8, 50,518 tiles, 288 MB; the layer fades in between 35 km and 15 km altitude (max 0.88). `fix-cesium-shallowGibraltar-after.png` (3 km altitude) |
| B10 CesiumWidget | done, small gain | `main.js` gz 1,118,722 -> 1,047,250 bytes (-6.4%), CSS 5,386 -> 632 bytes (`gzip -c dist/assets/*.js \| wc -c`). Importing from `@cesium/engine` instead of `cesium` gave 1,047,602 bytes (no gain; also it is not a declared dependency), so it was reverted. Cesium's engine is most of the 4 MB and does not tree-shake further |
| requestRenderMode | done | on; the flights, particles and slider all redraw (Rec run below: 17-19 ms median per frame at DPR 1 in software GL during a flight). Not verified on a phone for battery |
| scratch objects | done | no per-particle allocations in `sample()` and in the trail write |
| B11 Rec button + throttled profile | done | `shared/rec.js` + `harness/profile.mjs`, numbers below. MapLibre calls `initRec` too |
| C TID measured vs interpolated | done in the three areas | `compose()` desaturates TID 40-47 seabed (60 %) inside the area boxes at levels 7-9 only (elsewhere the flag is not meaningful: most of the open ocean is TID 40+); `fix-cesium-azoresTid20km-after.png` shows muted blocks; legend line behind the "Legend" button |
| C land mask by TID 0 | **partly** | the global TID grid (CEDA `.../gebco_2026/type_identifier_grid/geotiff/gebco_2026_tid_geotiff.zip`, 96 MB) is the mask now, with a feathered coast. **It does not fix the Netherlands polders**: in a 20x20 cell window at Haarlemmermeer GEBCO's TID is 0 for 68 cells and 44 for 329 cells, so below-sea-level polders are mostly not TID 0 and are still drawn with the shallow seabed colour (`fix-cesium-netherlands150km-after.png` still shows turquoise speckle over Flevoland and Holland). Over a 3-6 E, 50.8-53.6 N window TID 0 and h>0 differ in 17,806 cells (land at or below 0 m) and 343 cells (h>0, not TID 0); the Caspian and Dead Sea windows differ in a few hundred cells. A fix needs another land source (not done) |
| ZF_DEPTH legend | done | one legend line (hillshade scale 2x deep to 10x at the coast) behind the "Legend" button |
| Captions: analysis or forecast | done | see the water section: "(analysis)" is inferred from the date, `describe` has no flag |
| prepare_water.py | done | date read from the data, grid assertions, unused fields removed, `wo` added; reruns clean (`{'azores': 1430800, ...}`) |
| A5 tiles/land | done | `data/tiles/land/` deleted (42,241 files); `du -sh data/tiles` now says 4.0 GB (it includes the MapLibre agent's tiles and the new 288 MB landrel overlay) |

**Rec button and profile.** `shared/rec.js` runs every `fly()` path with the frame statistics reset before each, records the frame
statistics the moment the flight resolves (so idle time under request-render mode does not inflate the maximum), counts tile
requests (`/tiles/` resource timing) and times the wait for the tiles after the flight. `harness/profile.mjs` applies the CPU
slowdown (4x), 4G (9 Mbit/s, 170 ms) and no cache before navigation, uses the production build (`npm run build`, `npx vite
preview --host --port 5181`), and measures first interactive (navigation start to the first `tilesLoaded === true`), peak JS
heap (every 500 ms), the Rec table, WebGL context losses and render errors. Software GL only (no GPU in this shell: renderer
"SwiftShader"), so the frame times are CPU-bound and say nothing about an iPhone GPU.

Cesium, production build, CPU x4, 4G, DPR 3 viewport, software GL (`node profile.mjs cesium http://localhost:5181/ 4`):
first interactive 7.2 s, peak heap 113 MB, context losses 0, render errors 0.

| Path | Median ms | Max ms | Tile files | KB | Flight s | Settle after flight |
|---|---|---|---|---|---|---|
| 1 Mid-Atlantic Ridge | 278.1 | 833.4 | 729 | 2,008 | 11.3 | not settled in 20 s |
| 2 Challenger Deep | 270.5 | 425.3 | 897 | 2,837 | 11.4 | not settled in 20 s |
| 3 Strait of Gibraltar | 277.7 | 545.0 | 767 | 2,091 | 11.9 | not settled in 20 s |

Without throttling (dev server, DPR 1, same software GL): median 17-19 ms, max 66-94 ms. The throttled numbers are 15x worse, which
shows how CPU-bound the software renderer is; do not read them as phone numbers. "Not settled" means `globe.tilesLoaded` stayed false
for 20 s after the last waypoint (the heightmap tiles at level 9 are being fetched and decoded on the throttled main thread).
MapLibre's numbers: see its section. What the MapLibre side has to wire: `initRec` from `shared/rec.js` (same arguments as in
`cesium/main.js`, `state()` needs `medianFrameMs`, `maxFrameMs`, `tilesLoaded`, `flying`, and a `resetStats()`), `trackHealth(map.getCanvas())`
from `shared/health.js` with `map.on('error', e => health.onError(e.error?.message))` and `health.text()` in the HUD, the `volumeKind`/`trail`
adapter members documented at the top of `shared/water.js`, and `window.__ready`, `window.__proto.state()`, `window.__rec` for `profile.mjs`.

**Imagery re-render.** `python prepare.py landmask` (TID pyramid), `imagery 8 9`, `landrel`; pool size 8 (`WORKERS`), tiles already
rendered after the mask are skipped. Cesium imagery is 877 MB (levels 0-9).

## MapLibre

All numbers: headless chromium, SwiftShader (software GL), so frame times say nothing about a phone. Altitudes are
derived from the camera state (MapLibre v6 has no camera readout); the formula agreed with the library's own camera
altitude to 0.4 m in a debug run at the Gibraltar waypoint (derived -72.4 m, library -72.8 m).

> **Update 2026-12-23: the patch is removed.** The measurements below showed it changed nothing in `fly()` and at most ~40 m in a scripted zoom; `centerClampedToGround: false` is what lets the camera go under. Stock maplibre-gl 6.23.1 reaches -2009 / -9496 / -162 m on the three fly paths (`harness/fly.mjs`, 0 errors). The text below is kept as the evidence.

**Camera below sea level (A4).** `maplibre/patches/maplibre-gl+6.23.1.patch` (patch-package, applied by `npm install` through
the `postinstall` script) makes the library's terrain lift skip cameras whose altitude is below 0. `?stock=1` switches
the patch off at run time (`globalThis.__mlStockCamera`). The other half of the cause was `centerClampedToGround`
(public option): with it on, a look-at point under the floor lifts the camera, so it is now off by default (`?clamp=1`
turns it on).

| Gibraltar path, final waypoint, request -150 m | Derived altitude |
|---|---|
| before (clamp on, stock library) | +51 m |
| clamp on, patched | +64 m (the clamp, not the library) |
| clamp off, stock library, first jump | -72 m (lifted by parent-tile terrain) |
| clamp off, patched (new default) | -162 m (the option solver's own result; nothing lifts it) |

The three animated paths now end at -2009, -9496 and -162 m (requests -2000, -9400, -150; before: -1972, -8910, +51).
`flyTo` and `easeTo` ignore the `elevation` option, so `fly()` lerps every camera field itself and jumps each frame.
Cost of the patch: +51 bytes raw, +23 bytes gzipped in the app bundle (the patch file is 495 KB because the library ships as one minified line).
Looking up (pitch above 90) draws no terrain at all in this library, with or without the patch (`ml-azoresUnder-stock.png`).

**Sea surface.** `SeaLayer` in `waterlayer.js`: a translucent plane at 0 m, re-meshed around the camera (128 x 128 cells,
at most 0.2 degrees across, chord sag about 10 m), bluer and a little stronger from below. Dropped by terrain.

**Real metres (A3, A7).** The HUD uses the shared `hudReal`; exaggeration scales negative altitudes only.
`state()` keeps the raw numbers and adds `altReal` and `floorReal`.

**Imagery and DEM parity (A6, B6).** `data/prepare_mimg.py` writes 512 px web-mercator imagery z0-8 (`tiles/mimg512`,
the same `compose()` as Cesium; z8 at 512 px is 0.00275 degrees per pixel, Cesium's level 8) and the global z7 DEM
(0.011 degrees per sample, Cesium's heightmap level 8). The map renders at `min(devicePixelRatio, 2)`.
`terr://` runs in `demworker.js`: tiles finer than the data are resampled from the ancestor with a one pixel halo
from the neighbouring tiles (no seams) and re-encoded in the worker, not on the main thread.

| New tiles (gitignored) | Files | Size |
|---|---|---|
| `tiles/mimg512` z0-8 | 87,381 | 601 MB of data, 782 MB on disk (`du`) |
| `tiles/terrarium/7` (global) | 16,384 | 692 MB of data |

The superseded 256 px `tiles/mimg` (434 MB) was deleted.

**Land fade (B9).** A `color-relief` layer over land (DEM above 0 m) fades in a flat muted colour from 35 km altitude to
15 km, 0.88 at most, smoothstep: the same numbers as `cesium/main.js`. Difference: Cesium's flat colour carries GEBCO
relief, this one is flat, and its coast follows the 0.011 degree DEM.

**Currents trails, volume (B3, B4).** Trails are GL_LINES drawn from the shared ring buffer (14 samples, faded);
point size is multiplied by the pixel ratio. The volume is a WebGL2 3D texture (the shared atlas, 48 layers in sqrt(depth))
ray-marched in a fragment shader (72 steps, jittered, front to back), from outside (depth-tested) and from inside the box.
The old stacked-slice order problem is gone because there are no slices. Limits: the ray is straight in volume
coordinates, which bends away from the true straight line over several degrees of globe; the march has not been timed on a phone.

**Rec (B11).** The shared `initRec`. Local run (software GL, three paths): median frame 0.2-1.8 s, 5-14 tiles per path.

**Bundle** (`vite build`, gzipped): app 270,699 bytes with the patch, 270,676 without; library worker 143,986; CSS 10,104; DEM worker 1,129.
A clean `npm ci` in a scratch copy applied the patch (one `__mlStockCamera` hit in the installed library) and built a byte-identical bundle.

**Weak spots.** Camera altitude is derived with a mercator formula, so far-out globe views are approximate (a 78 km view read
475 m lower than requested). No near-plane hole protection under water (a cliff can clip). Volume and trails untested on iOS.

**Throttled profile** (`nice -n 19 node harness/profile.mjs maplibre http://localhost:5182/ 4`: production build on `vite preview`, CPU x4, 4G,
430x800 at DPR 3, software GL (SwiftShader); first interactive 5.8 s, peak JS heap 91 MB, context losses 0, page errors none):

| Path | median ms | max ms | tiles | KB | flight s |
|---|---|---|---|---|---|
| 1 Mid-Atlantic Ridge | 42.6 | 950.2 | 7 | 63 | 11.3 |
| 2 Challenger Deep | 49.2 | 1075.1 | 16 | 151 | 11.7 |
| 3 Strait of Gibraltar | 65.0 | 502.2 | 10 | 112 | 11.2 |

The tile and KB columns undercount for MapLibre: they come from the page's resource-timing observer, and MapLibre (and the DEM worker) fetch tiles in workers, which it does not see.
Not a phone number; no GPU.

**Patch decision (evidence).** `?stock=1` (library as released) against the patched default, clamp off and clamp on, three `fly()` paths and a scripted mouse
sequence at the Gibraltar waypoint (5 wheel zoom-ins, a pan, 3 zoom-outs; derived real altitude in m after each step):

| Setup | fly() final altitudes | gesture: start, zoom-ins, zoom-outs |
|---|---|---|
| patched, clamp off (default) | -2009, -9496, -162 | -150; -201 -242 -275 -301 -321; -301 -275 -242 |
| stock, clamp off | -2009, -9496, -162 | -150; -201 -242 -275 -274 -300; -274 -242 -200 |
| patched, clamp on | -1972, -8910, +51 | +64; +11 -33 -76 -128 -170; -130 -80 -16 |
| stock, clamp on | -1972, -8910, +51 | +64; +11 -33 -78 -130 -171; -132 -82 -19 |

The patch changes nothing in `fly()` and at most about 40 m in a gesture; `centerClampedToGround` is what matters (+51 against -162). Recommendation: **drop the patch**
(keep clamp off by default): it is a 495 KB patch of a minified line for a gain I could not show, and it adds an install step. The right-button pitch drags in the same script
gave unusable altitudes in all four setups (pitch past 90 degrees, where the derived altitude is not valid), so pitch gestures are not compared.

## Sharper coast, seabed and land (2026-12-23)

The owner found the Cesium result rough: stair-stepped coasts (cut from the 15 arc-second GEBCO land mask), flat cyan shallows and soft
land (500 m Blue Marble). Three source upgrades, Cesium only (MapLibre is dropped, ADR-001). All source data and every derived tile is
in gitignored paths (`data/raw/`, `data/tiles/`); the new scripts are `data/regions.py`, `prepare_osm.py`, `prepare_emodnet.py`,
`prepare_eox.py`, plus new stages in `prepare.py` (`upg-terrain`, `upg-imagery <lo>-<hi>`, `upg-landrel`, `manifest`). Regions (boxes, finest
levels) are in `data/regions.py` and reach the app through `tiles/manifest.json` (`regions`). The MapLibre-only tiles were deleted by the
owner; the `mimg`/Terrarium code in `prepare.py` is left in place and not run.

| Region | Box (W, E, S, N) | EMODnet / GEBCO | Sentinel-2 | Finest imagery / terrain level |
|---|---|---|---|---|
| adriatic | 12.5, 20.0, 40.0, 46.0 | EMODnet | yes | 13 / 11 |
| azores | -32.0, -24.8, 36.0, 40.0 | EMODnet | yes | 13 / 11 |
| gibraltar | -7.5, -4.4, 35.0, 37.2 | EMODnet | yes | 13 / 11 |
| dogger | 1.0, 5.0, 53.0, 56.0 | EMODnet | no | 11 / 11 |
| mariana | 143.8, 146.4, 12.9, 20.7 | GEBCO | yes | 13 / 9 |
| challenger | 141.0, 143.5, 10.5, 12.5 | GEBCO | no | 9 / 9 |

Levels 9-11 exist for every tile in a box; level 12 only for tiles that touch land; level 13 only for land tiles within 3 tiles (about 7 km)
of a coast tile. A missing tile answers 404 and Cesium keeps the coarser one.

### 1. Coastline: OpenStreetMap land polygons

- Source: `https://osmdata.openstreetmap.de/download/land-polygons-split-4326.zip` (934,585,611 bytes, 880,031 polygons, data date 2026-12-22T08:00:00Z).
- Licence (osmdata.openstreetmap.de/info/license.html, read 2026-12-23): "Data for download on this site is derived from OpenStreetMap data and Copyright OpenStreetMap contributors. As required by this license all files containing data directly based on the original OpenStreetMap data are available under the same license as the original OpenStreetMap data, the Open Database License (ODbL)." Mentioning the site is welcome, not required. Credit on screen: "Coast: (c) OpenStreetMap contributors (ODbL)", linked to openstreetmap.org/copyright.
- How we comply: we use the polygons only as an input to rasterize imagery tiles (a produced work). No coastline vector data is in the repo or in the tiles; the shapefile and the 5-degree cache (`data/raw/osm_land/`) are gitignored and never served. The rasterized land fraction is baked into pixels of the WebP tiles, which carry the credit. We do not publish the polygons or any derived database. If the polygons or a derivative were ever published (for example vector tiles), that derived database would have to be offered under ODbL (share-alike) with the same credit; that has not been done.
- Method: `prepare_osm.land_fraction()` rasterizes the polygons at 4x4 supersampling per pixel (17 coverage levels) for each tile at its own pixel size, from geographic level 7 (0.0055 degrees, finer than GEBCO's cell) up. Levels 0-6 keep the GEBCO TID mask (pixels are larger than a GEBCO cell). GEBCO TID is still used for the measured/interpolated seabed tint in the three original GEBCO areas.
- Side effect, checked: the TID mask drew polders as seabed; OSM does not (the Netherlands view was not re-shot, so this is untested visually).

### 2. Seabed: EMODnet Bathymetry DTM 2024

- Source: EMODnet Digital Bathymetry (DTM 2024), 1/16 arc-minute (0.0010417 degrees, about 115 m), ERDDAP griddap `bathymetry_dtm_2024` (variable `elevation`, lat 15..90 N, lon -36..43 E, 72,000 x 75,840 cells). The portal page (emodnet.ec.europa.eu/en/bathymetry) lists 2024 as the current release. Fetched in 233 chunks of 2.5 x 2.5 degrees, 2 requests at a time: the Mediterranean (-6..36.5 E, 30..46.5 N), North Sea, Channel and Celtic Sea (-12..10 E, 48..62 N), Iberia and Biscay (-20..-5.5 E, 34..48 N), Azores and the ridge (-32..-20 E, 36..40.5 N); 5,378 MB transferred (1,456 square degrees).
- Licence (emodnet.ec.europa.eu/en/terms-use-emodnet-online-services-data-and-data-products, read 2026-12-23): "Unless indicated otherwise, data products created by EMODnet are owned by the EU and therefore licensed under Creative Commons CC-BY 4.0." Acknowledgement text for a product: "This data product was created by EMODnet (https://emodnet.ec.europa.eu/en/), and is owned by the EU and licensed under the Creative Commons Attribution 4.0 International (CC BY 4.0) license." Citation (portal page): EMODnet Bathymetry Consortium (2024), EMODnet Digital Bathymetry (DTM 2024), doi:10.12770/cf51df64-56f9-4a99-b1aa-36b8d7b743a1. All of this is in the on-screen credit. The ERDDAP metadata says the grid "should not be used for navigation or any purpose relating to safety at sea" (same warning as GEBCO).
- Vertical datum: the DTM is referenced to LAT, GEBCO to mean sea level; the difference (metres in tidal seas) is not corrected. It is only visible in the 0-10 m tint steps.
- Method: `prepare_emodnet.py` keeps a sparse float32 mosaic (`raw/emodnet/f1.npy`, 21 GB apparent, 7.0 GB on disk with the pyramid) and an area-mean pyramid (f2..f16, with valid fractions). The DTM has no value on land (550 million NaN cells in the chunks); those cells are treated as missing and GEBCO stays in charge there. The blend weight is 0 at the edge of the fetched coverage and 1 about 16 km inside (`w16.npy`), so there is no seam where EMODnet ends. `prepare.elev()` feeds the imagery hillshade and depth tint and the terrain heightmaps. EMODnet's cell edges coincide with GEBCO's (4 x 4 EMODnet cells per GEBCO cell).
- Shading: the hillshade of tiles from this pipeline uses heights clipped at 0 m, so the coast shades as a beach and not as the slope of the land behind it.

### 3. Land: EOX Sentinel-2 cloudless 2016

- Terms read from EOX (cloudless.eox.at/documentation/faq.html and the WMTS capabilities at tiles.maps.eox.at/wmts/1.0.0/WMTSCapabilities.xml, 2026-12-23). Layer `s2cloudless` (EPSG:4326, TileMatrixSet `WGS84`) abstract: "Sentinel-2 cloudless layer for 2016 by EOX ... (Contains modified Copernicus Sentinel data 2016) released under Creative Commons Attribution 4.0 International License." FAQ: "the 2016 vintage is published under the CC BY 4.0 license. You may use this data as an embedded basemap in commercial mobile apps, B2B portals, video templates, and websites, provided you: Comply with the required attribution. Accept that the free public tile endpoint offers no uptime Service Level Agreement (SLA). Do not resell or redistribute the raw source tiles as a standalone GIS dataset. Accept that a Fair Use Policy applies." and "2016 Layer: Commercial apps may access the free 2016 endpoint under CC BY 4.0, provided traffic is reasonable." and "cache tiles on your own CDN or device, and spread out your requests rather than sending large batches all at once". Later vintages (2018+) are CC BY-NC-SA 4.0 or paid; none was used. Attribution (required): "EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)"; on screen.
- Harvesting: the terms do not forbid caching, they ask for reasonable traffic spread over time, and EOX publishes no numeric limit ("Fair Use Policy applies", not defined). Judgement, not an explicit permission for bulk: we fetched 49,241 tiles (619 MB) from the four regions over about 2.5 hours, 3 requests in flight with a pause after each (about 10 tiles/s), identifying as `bathys-prototype`, only tiles that touch land (OSM polygons), no retries storm (one failure, a PNG "no data" answer, handled). The raw JPEGs stay in `data/raw/eox/` and are never served; the app serves only our composites (land from EOX blended with Blue Marble, sea from bathymetry, WebP). If EOX objects to this volume, the fix is their paid regional Exploitation Starter (from 1,500 EUR) or a rate cut; before production use, ask `cloudless@eox.at`.
- Method: the EOX `WGS84` matrix is the same 256 px geographic grid as Cesium's, so a tile is pixel-aligned with ours at the same level and needs no resampling. The land colour is Blue Marble blended into Sentinel-2 with a weight that is 0 at the region box edge and 1 at 0.25 degrees inside (smoothstep), so the join to the Blue Marble outside is soft. Levels 6-13 are fetched. The flat muted-land overlay (`landrel`, fades in below 35 km) would wash out the new detail, so `cesium/main.js` fades it out inside the Sentinel-2 boxes; its alpha now also comes from the OSM polygons (levels 7-8).

### Numbers

Downloaded: OSM 934.6 MB + EMODnet 5,378 MB + EOX 619 MB (second run; 632 MB on disk in total) = about 6.9 GB, under the 10 GB stop line. New tiles (files newer than the run stamp; `data/tiles` is 1.8 GB apparent in total):

| Level | Imagery tiles | MB | Terrain tiles | MB | Muted-land overlay tiles | MB |
|---|---|---|---|---|---|---|
| 6 | 36 | 0.3 | | | | |
| 7 | 4,945 | 32.9 | | | 10,288 | 37.6 |
| 8 | 13,039 | 69.1 | 3,081 | 28.6 | 36,816 | 117.0 |
| 9 | 1,100 | 6.6 | 1,100 | 9.9 | | |
| 10 | 3,211 | 19.3 | 3,179 | 26.1 | | |
| 11 | 12,438 | 63.3 | 12,381 | 94.0 | | |
| 12 | 17,088 | 140.9 | | | | |
| 13 | 26,525 | 155.5 | | | | |
| Total | 78,382 | 487.9 | 19,741 | 158.5 | 47,104 | 154.6 |

801 MB of new tiles in all, against the 15 GB stop line. At levels 7 and 8 only tiles that the OSM coast crosses or that EMODnet or Sentinel-2 touches were rewritten (the rest are unchanged). Average tile: 8.2 KB at level 12, 5.9 KB at level 13 (WebP quality 82). Tile MB fetched for one cold jump to each view (headless Chromium, DPR 3, 430 x 700, cache off; `harness/shootupg.mjs`; production build on 5181 for "after", dev server 5171 for "before"):

| View | Before MB (files) | After MB (files) |
|---|---|---|
| Dalmatian coast, 270 km | 0.47 (60) | 0.80 (89) |
| Dalmatian coast, 50 km | 0.19 (29) | 0.56 (57) |
| Gibraltar, 100 km | 0.62 (73) | 0.73 (73) |
| Azores, 50 km | 0.66 (106) | 0.83 (122) |
| Dogger Bank, 150 km | 0.49 (106) | 0.66 (135) |

These count tile files only (not the 4 MB script or the Cesium assets). Every view stays under 1 MB of tiles; no 404 occurred.

Screenshots (gitignored, `screens/upg-<view>-before.png` and `-after.png`, DPR 3): `dalmatia270km`, `dalmatia50km`, `gibraltar100km`, `azores50km`, `dogger150km`; extra close-up `upg-split8km-after.png`; byte counts in `upg-bytes-before.json` and `upg-bytes-after.json`.

### What is still weak

- Close to the sea (below about 10 km) the seabed is blocky: imagery stops at level 11 for sea tiles (EMODnet is 115 m), the heightmap at level 11, and Cesium magnifies them (`upg-split8km-after.png`). Land there is crisp.
- Shallow water colour is the same turquoise ramp as before; EMODnet adds relief, not new colour range. At 270 km the Adriatic shelf still reads cyan.
- A vertical seam in the Gibraltar 100 km view (`upg-gibraltar100km-mid.png` and `-after.png`): not reproduced top-down at 30 km, no missing tile (0 x 404). Cause not isolated; it looks like a terrain level-of-detail step under oblique drape.
- The 270 km and 100 km views at a few levels show Sentinel-2 mosaic tone steps between EOX scene seams.
- Sentinel-2 2016 is a 10 m, 2016 snapshot (some coast has changed), tone-mapped and sharpened by EOX, so its colours differ from Blue Marble; the 0.25 degree feather hides, not removes, that.
- Only the regions in the table have EMODnet and Sentinel-2; everywhere else the land and the seabed are as before, and the GEBCO coast above level 6 comes from OSM only at levels 7 and above.
- Heights from EMODnet are LAT-referenced (see above); the interpolated/measured tint still comes from GEBCO TID only in the three original GEBCO areas, and it does not know EMODnet's own interpolation flag.
- Not tested: iPhone, Android, Firefox, Safari. WebP and no WebGL extension beyond what Cesium already used; the new code is plain tile requests.
- Credit text is long (seven lines at 9 px on a phone); the HUD moves up with it.

## 10 km quality and close-out (2026-12-23)

Goal from the owner: "get to 10 km down and make it look great from there". Cesium only. Phone limits assumed throughout: 8,192 px
maximum texture, 4G, no WebGL extension without a fallback. Everything below was measured headless (Chromium, SwiftShader software GL,
430 x 700 CSS px, DPR 3 and 2, `?tier=2` pinned); nothing was run on a phone, Android, Firefox or Safari (**not verified** there).
Screenshots are in `screens/` (gitignored): `q10-<view>-dpr<3|2>-<before|after>.png`, byte counts in `screens/q10-bytes-*.json`, made by
`harness/shootq10.mjs`. Views: Dalmatian coast at Split from 10, 8 and 3 km (`split10km`, `split8km`, `split3km`), `gibraltar10km`,
`azores10km`, `dalmatiaUnder30m` (camera at -30 m in the channel between Brac and Hvar, floor -81 m), `gibraltar100km` (the seam) and
`azores50km` (the streaks).

### Status

| Item | Status | Evidence |
|---|---|---|
| 1 sharp sea at 10 km | done for the four EMODnet regions and Mariana/Challenger; **not verified on a phone** | before/after `q10-split10km-*`, `-split8km-*`, `-split3km-*`, `-gibraltar10km-*`, `-azores10km-*`; the stair-step blocks in the sea are gone; see below |
| 2 shallow ramp | done | three bands 0-20, 20-50, 50-200 m; `q10-split10km-dpr2-after.png` against `-before.png`; levels 0-8 re-rendered where the shelf shows |
| 3 Gibraltar seam | cause found, fixed | tile edges, see below; column-step ratio at the seam 1.65 before, no peak after (1.27, same as the rest of the row) |
| 4 Azores streaks | cause found, fixed | grey desaturation of GEBCO's "interpolated" flag over EMODnet heights, see below |
| 5 Sentinel-2 / Blue Marble colour | done | per-region tone curves; numbers below |
| 6 LAT to mean sea level | **not done: the dataset has no offset**; documented, 16 km feather kept | ERDDAP metadata, see below |
| M2 context-loss recovery | done | `harness/check.mjs`: 14 PASS lines for slice and volume mode, ends with errors 0 and 16-21 frames drawn |
| M3 WebGL 2 check and guard | done | `harness/fallbackcheck.mjs` PASS (WebGL disabled, and the manifest request failing); `screens/q10-fallback-nowebgl.png`, `q10-fallback-failedstart.png` |
| S1 quality tiers | done | `harness/tiercheck.mjs` PASS; the tier is **not** saved (owner decision OQ-18: no browser storage), it is detected on every visit |
| S2 floor clamp | done | `check.mjs`: without the clamp the scripted zoom ends 11,000 m below the floor, with it 3.0 m above |
| S3 underground colour | done, small effect | see below; pair `screens/q10-underground-black.png` / `-tint.png` |

### 1. Sea at 10 km

At 10 km on a phone (60 degree horizontal field, DPR 2) a screen pixel is about 13 m at the nadir; Cesium asks for terrain level 13
(geometric error 19 m) and imagery level 12-13. Before, sea tiles stopped at level 11 (38 m pixel, 152 m height sample) and were
magnified with straight bilinear filtering, which gave flat blocks with hard creases.
- **Imagery.** New renderer `data/prepare_q10.py` (`render`, `luts`, `manifest`; reruns with `.venv/bin/python prepare_q10.py render 0-13`). Sea imagery now covers the whole box to level 12 in the four EMODnet regions (Adriatic, Azores, Gibraltar, Dogger Bank), to level 11 in Mariana and Challenger, and level 13 in the sea within 3 tiles (about 7 km) of the Sentinel-2 land tiles. Where a tile pixel is finer than the source (EMODnet 115 m, GEBCO 463 m, i.e. from level 10 / level 7), the heights are read on the source lattice, the hillshade is computed there with central differences at the source's own spacing, and both are upsampled with a cubic spline (`scipy.ndimage.map_coordinates`, order 3). Land is clipped to 0 before the spline so a cliff does not ring into the sea colour. The relief is the source's; nothing is invented.
- **Terrain.** Heightmap files stay at level 11 (level 9 in Mariana and Challenger). Beyond that the app now upsamples the ancestor tile with a Catmull-Rom (bicubic) filter instead of bilinear (`heights()` in `cesium/main.js`); the curve passes through the samples, so neighbouring virtual tiles agree on shared edges. This costs no disk. Not done: heightmaps at level 12 (would be 152 m to 76 m, finer than EMODnet's 115 m); the visible blocks were the interpolation, not the sample spacing.
- **Texture filtering.** Read from `ImageryLayer.js` and confirmed live (`window.__proto.samplerInfo()` in `check.mjs`): magnification LINEAR, minification LINEAR_MIPMAP_LINEAR, `maximumAnisotropy` = the GPU's maximum (16 in this run). The sampler is not bicubic and Cesium has no switch for that, which is why smoothness comes from the baked tiles.
- **Largest texture the app makes:** 256 px imagery tiles; the water atlas is 511 x 343 px (7 x 7 layers of 73 x 49). Nothing comes near 8,192.

Tile MB for one cold load of the view (cache off, fresh page, DPR 3 / DPR 2; includes files that answered 404):

| View | Before MB (files, 404) DPR 3 | After MB (files, 404) DPR 3 | Before / after MB DPR 2 |
|---|---|---|---|
| Split 10 km | 1.03 (109, 3) | 0.98 (109, 0) | 1.03 / 0.98 |
| Split 8 km | 1.04 (107, 3) | 0.97 (107, 0) | 1.02 / 0.94 |
| Split 3 km | 1.18 (119, 3) | 1.09 (119, 0) | 1.14 / 1.09 |
| Gibraltar 10 km | 1.12 (116, 4) | 1.03 (116, 0) | 1.12 / 1.03 |
| Azores 10 km | 0.99 (112, 3) | 0.92 (112, 0) | 0.99 / 0.92 |
| Under water -30 m (Brac channel) | 2.47 (275, 11) | 2.31 (272, 0) | 2.04 / 2.31 |
| Gibraltar 100 km | 0.97 (99, 0) | 0.90 (99, 0) | 0.97 / 0.90 |
| Azores 50 km | 1.05 (148, 0) | 1.04 (148, 0) | 1.05 / 1.04 |

Every view is about 1 MB of tiles, so 10 km is no heavier on 4G than 100 km (no new download time budget measured on a throttled link in this round).

Disk written this round (files newer than the run stamp, `data/tiles/img`; no new source downloads, so nothing counts against the 10 GB stop line; `du -sh data/tiles` 3.0 GB, 2.9 GB before):

| Level | Tiles written | MB |
|---|---|---|
| 0-5 | 2,730 | 11.7 |
| 6 | 8,192 | 29.8 |
| 7 | 19,142 | 62.0 |
| 8 | 68,278 | 163.3 |
| 9 | 1,100 | 5.7 |
| 10 | 4,049 | 17.8 |
| 11 | 15,777 | 53.7 |
| 12 | 48,831 | 152.2 |
| 13 (land plus the sea band) | 34,655 | 136.0 |
| Total | 202,754 | about 632 |

Level 12 was 17,088 land tiles (140.9 MB) and is now 48,831; level 13 was 26,525 (155.5 MB) and is now 34,655. About 0.6 GB written, 20 minutes at 8 workers, nice 19.

### 2. Shallow shelf ramp

`STOPS` in `data/prepare.py`: 0-20 m pale aqua (184,230,204) to turquoise (86,198,206), 20-50 m to azure (54,158,210), 50-200 m to cobalt (40,118,194), darkening monotonically below 200 m; hillshade vertical scale 8x at 200 m and 12x at 20 m and shallower (was 7x and 10x). The three bands read as three tones in `q10-split10km-dpr2-after.png`; the sea no longer reads as one cyan sheet. Re-rendered: all levels 0-6, and at levels 7-8 every tile with seabed above -4,000 m, a coast, EMODnet coverage or Sentinel-2.

### 3. The Gibraltar seam

Cause: Cesium clamps each imagery tile's texture to its edge and magnifies it, so the border pixel of one tile is shown flat for a pixel and then steps to the border pixel of the next tile; our tiles had pixel centres half a pixel inside the edge, so neighbouring border pixels were two different samples. The step is the normal pixel-to-pixel difference, but it is a hard line at every tile edge. It was only visible at x = -5.625 degrees (a level-5 tile edge, so also an edge at every finer level) because the Sentinel-2 land there is sharp. Evidence: (a) `screens/q10-gibraltar100km-dpr3-before.png` shows it at x = 605-609 px; (b) it persists with terrain flattened (`verticalExaggeration` 0), with the global layer off and with the Gibraltar layer off, so it is not geometry and not one layer; (c) the tile files hold the same colours across the edge as the raw EOX tiles (mean step 11.3 against 8.4 inside the tile) and the overlay layer was not shown at 100 km; (d) a simulation with 3.2x bilinear magnification of the two real tiles gave a maximum step of 10.3 with per-tile clamping and 3.2 with continuous sampling (median 2.5), the same ratio as on screen. Fix: tiles in `prepare_q10.py` are edge-aligned, pixel i at west + i * span / 255, so the border pixels of neighbours are the same point; Sentinel-2 is resampled from the 3 x 3 neighbouring EOX tiles. After: step across the tile edge 3.8 against 3.7/4.6 inside (level 8), column jump at the seam 3.1-3.3 against a row median of 2.6 (before 6.3-9.2 against 5.6). Content moves by at most half a pixel. Levels 7-8 tiles that were not re-rendered (land far from any region, deep sea) keep the old alignment; seams there are not checked.

### 4. The Azores streaks

Cause: the grey parallelograms at about -26.1 to -26.4 E, 38.8 to 39.7 N are the 60 % desaturation that `compose()` applies where GEBCO's type grid says "interpolated" (TID 40-47), inside the original Azores box (east edge -26.0 E). The sounding-track pattern of that flag draws as streaks, and it had no meaning once the heights come from EMODnet. Evidence: the mask from `interp_frac` and the grey in tile 9/437/144 coincide shape for shape (compared as images during the session, the picture was not kept); in the 50 km view the streaks stay when the global layer or the Azores layer is switched off alone and when the sea surface is removed. Fix: the desaturation is multiplied by (1 - EMODnet weight). After: tile 9/437/144 has saturation mean 132.6, standard deviation 5.5, 10th percentile 128; no grey in `q10-azores50km-dpr3-after.png`. It still applies in Challenger and Mariana (GEBCO only). EMODnet's own `interpolation_flag` is not used.

### 5. Sentinel-2 against Blue Marble

`prepare_q10.py luts` fits a per-region, per-channel quantile map from the Sentinel-2 land colours onto Blue Marble's (level-8 land pixels, OSM land only; `raw/eox/lut_<region>.npy`, gitignored) and `compose2()` applies it before the feather. Mean of S2 / Blue Marble over region land (R,G,B), before then after the map:

| Region | S2 mean before | Blue Marble | S2 mean after | Signed bias S2 - BM in the 0.25 degree edge band before / after | Mean abs difference in that band before / after |
|---|---|---|---|---|---|
| Adriatic | 50 65 52 | 57 63 29 | 57 63 29 | -4.6 4.5 25.5 / 2.5 2.1 2.3 | 15.8 / 9.7 |
| Gibraltar | 120 105 78 | 102 89 52 | 102 89 52 | 20.5 16.3 23.8 / 0.3 -0.9 -2.8 | 23.6 / 11.0 |
| Azores | 57 78 62 | 39 54 17 | 39 54 17 | 28.4 31.9 50.2 / 9.8 10.2 5.0 | 37.0 / 10.6 (161 pixels only) |
| Mariana | 84 101 86 | 44 58 22 | 44 58 22 | 11.5 30.1 46.8 / -0.8 6.7 -1.2 | 29.7 / 6.9 (19 pixels only) |

The map also lowers the standard deviation of Sentinel-2 where it was higher than Blue Marble's (Gibraltar red 45 to 30), so the 10 m land is calmer than EOX's own rendering. The residual difference is real land-cover difference (July 2004 against the 2016 mosaic). The Azores and Mariana curves rest on a few thousand land pixels. Not checked by eye at the box edge in all four regions.

### 6. EMODnet depth reference

The ERDDAP dataset `bathymetry_dtm_2024` has the variables `elevation`, `value_count`, `cdi_index`, `interpolation_flag`, `elevation_max`, `elevation_min`, `stdev`; `elevation` is "Elevation relative to Lowest Astronomical Tide datum" and no LAT-to-MSL surface is offered. Not corrected; the 16 km feather between EMODnet and GEBCO stays. The difference (metres in tidal seas, centimetres in the Mediterranean) only matters in the 0-10 m steps.

### Close-out code

- **M2.** `cesium/main.js` builds the widget in `build()`. On `webglcontextlost` it keeps the context restorable (preventDefault), stops the render loop and the particle writes; on `webglcontextrestored` (or after 4 s without it) it destroys the widget, builds a new one, restores camera, exaggeration and tier, and calls `water.rerender()` so trails and volume are rebuilt. A render error thrown in the frame that meets the loss is not counted. `harness/check.mjs` (`node check.mjs http://127.0.0.1:5171/ --norec`): `loseContext()` then `restoreContext()` in slice mode (trails) and volume mode both gave `recoveries` +1 by "restored", camera moved 0.00 m, primitives 1 to 1, render errors 0, a frame drawn afterwards. Not tested: a real device context loss, loss during a flight, a context that never comes back (the fallback path for a failed rebuild is coded, not exercised).
- **M3.** `cesium/fallback.js`, markup `#fallback` in `index.html`, image `cesium/public/fallback.svg`: no WebGL 2, or any exception while booting, shows the image and a line of text. Tested with Chromium `--disable-gpu --disable-3d-apis` and with the manifest request answered 500.
- **S1.** `shared/tier.js`, three tiers (low / medium / high): resolution cap 1 / 1.5 / 2 x CSS pixel, `maximumScreenSpaceError` 6 / 3 / 2, particle scale 0.4 / 0.7 / 1, ray-march steps 32 / 48 / 72. Start tier from `MAX_TEXTURE_SIZE` (below 16,384 caps at medium, below 4,096 at low), the renderer name when `WEBGL_debug_renderer_info` exists (software renderers start at low), cores, memory and pixel count; a drop of one tier when the median of the last 2 s of drawn frames is above 33 ms (gaps over 500 ms count as idle); the "Q:" button cycles by hand; `?tier=n` pins one. No browser storage (OQ-18), so the choice is not remembered. `tiercheck.mjs`: software GL starts at low; a hand-set high dropped to low with medians of 77 ms; knobs applied. The thresholds (33 ms, the tier rows) are untuned on any real phone. Because the harness machine is software GL, every run without `?tier=` ends at low.
- **S2.** Preventing descent only: a frame in which the camera went down and ended less than 3 m above `globe.getHeight` is put back at floor + 3 m. Jumps, flights' first frame and the restore reset the check: a first version lifted the camera to 6 m when a coarse tile still said "island" over the Brac channel at load. `?clamp=0` or `__proto.setClamp(false)` turns it off. Not tested with a real pinch or touch inertia.
- **S3.** `globe.undergroundColor` with `undergroundColorAlphaByDistance` (30 m: 15 %, 3 km: 97 %, colour #06223f), switchable with `?ug=black|tint|off`. In the one view tried (camera 220 m under the Azores seabed looking up, clamp off) the pair `q10-underground-black.png` and `-tint.png` differ only slightly: `tint` is darker and calmer, `black` is Cesium's default. Kept `tint`. With the clamp on the camera cannot get there, so for users this changes nothing yet.

### What is still weak

- Open sea beyond the regions and everywhere outside them is unchanged: at 10 km there the tiles are level 8 at best.
- The DTM itself has data artefacts: survey-track lines and rectangular patches (visible in the Split sea) are now drawn sharper and smoother, not removed.
- Small harbours in the OSM polygons show as grey-blue patches (`q10-split10km-dpr2-after.png`, at the quay) where the polygon and the EOX photo disagree.
- The deep sea next to the regions is only as sharp as GEBCO (463 m); Mariana and Challenger have no level 12.
- Sentinel-2 detail is calmer after the tone map; some may prefer EOX's contrast.
- The Gibraltar seam fix is checked by numbers and one screenshot pair; other tile edges were not each checked.
- Phone, Android, Firefox and Safari: not verified. Frame times here are software GL.
- `prepare.py` also holds `elev_s`, `compose_tile`, `eox_tile`, `build_s2match` and the stages `s2match`, `q-imagery`, `q-terrain` from a parallel attempt that was stopped; they are not used and are superseded by `prepare_q10.py`. Its `data/raw/s2match.json` is unused.

## Visual experiments (2026-12-23)

Three experiments the owner picked from `docs/research/2026-12-23-why-other-globes-look-better.md`, CesiumJS only, each a toggle so
before and after can be compared: hero pass and map craft, under-water look, living sea surface. Code: `cesium/fx.js` (new),
`cesium/main.js`, `data/prepare_cart.py` (new). Everything measured here is headless Chromium on software GL (SwiftShader), 430 x 700 CSS
px at DPR 3, `?tier=n` pinned. **SwiftShader is a CPU rasteriser: frame times below are good for the ratio between settings, not for what an
iPhone or an Android GPU does. Nothing was run on a phone, Firefox or Safari.** Screenshots and raw numbers are in `screens/` (gitignored).

### How to switch them

`?fx=hero,craft,under,sea` (any subset, or `fx=all`; no `fx` is the state before these experiments). The four buttons "fx hero / craft /
under / sea" in the button row do the same and keep the URL in step (`history.replaceState`); nothing is stored in the browser (OQ-18).
Extra URL flags: `?clarity=1` (under-water visibility scale, see below), `?fxdebug=1..4` (path length, transmittance, lit scene, veil).
`window.__proto.fx` and `__proto.fxSet` are exposed for the harness. The effects follow the quality tier (`FX_TIER` in `fx.js`):

| Tier | Hero pass | Under-water stage | Sea surface |
|---|---|---|---|
| low (0) | sky atmosphere only | on, cheap grade off | flat sheet as before, no animation |
| medium (1) | sky and ground atmosphere, grade stage, FXAA when the canvas has under 2 pixels per CSS pixel | on, with the depth grade | Water material, 8 frames/s while visible |
| high (2) | as medium plus HDR with the Modified Reinhard tonemapper | as medium | Water material, 15 frames/s while visible |

No effect needs a WebGL extension without a fallback: HDR is only turned on when `scene.highDynamicRangeSupported` (float or half-float
colour target plus depth texture; Cesium's own setter refuses otherwise), the stages need WebGL 2 which the app already requires, and a
failed texture-mipmap call on the sea normals is caught (the waves would only shimmer).

### 1. Hero pass and map craft

**Hero (`hero`).** Sky atmosphere and ground atmosphere (`globe.showGroundAtmosphere`) are on only while the camera is at or above 0 m
(set every frame from the camera height, so the haze never paints over the sea surface seen from below), HDR (`scene.highDynamicRange`) with
a tonemapper, FXAA, and one colour-grade `PostProcessStage` (vibrance, a gentle S curve, cool shadows and warm lights, a 22 % vignette).
Two decisions from the runs. (a) Cesium's default tonemapper PBR Neutral subtracts 0.04 from every channel and took the blue of the land
in the Split view from 40 to 17 (mean over a land patch, 8-bit); Modified Reinhard returned 40.0, so it is used: it leaves the baked,
unlit mid-tones alone and only rolls off highlights above 1. (b) With the ground atmosphere on, the globe fades into haze with distance
and the translucent sea sheet (constant colour) showed its far edge; in `hero` mode the flat sheet uses a small material that fades its
alpha out between 25 and 90 km from the eye. FXAA is switched on only where the canvas has fewer than 2 pixels per CSS pixel (a desktop at
DPR 1): on a DPR 3 phone the canvas already hides stair-steps, and FXAA was the most expensive single part of the pass in software GL.

**Craft (`craft`).** New imagery written to `data/tiles/imgc/` (gitignored) by `data/prepare_cart.py`, next to the old tiles, which are not
touched. It reuses `compose2()` of `prepare_q10.py` (land, OSM coast, Sentinel-2, edge-aligned pixels) and replaces only the sea:
- *Multi-directional hillshade.* Six light azimuths (225 to 15 degrees, weighted toward the north-west) averaged, plus a slope tone (steep
  ground a little darker) and a curvature tone (ridges lighter, hollows darker). Same vertical stretch as before (`ZF_DEPTH`: 2x deep,
  up to 12x in the shallows), so the exaggeration shown in the legend still holds.
- *Per-zoom generalisation.* The heights the shading is computed from are median filtered (3 x 3, up to level 11) and Gaussian smoothed
  with a width in source cells that shrinks with the level (1.4 cells at levels 7-8, 1.1 at level 10, 0.7 at level 12, 0.5 at level 13;
  global levels 0-6 are smoothed by 0.8 pixel). Survey-track lines and rectangular patches (one to three cells wide) are gone at low and
  mid zoom and only show once the pixels are small enough to resolve them. This only removes detail: no value finer than the source is
  drawn (BA-05 5.3). The smoothing is a function of zoom only; there is no mask of where EMODnet really is that fine (the DTM's own
  flags were not fetched), so clean data is softened too.
- *Art-directed ramp.* 15 stops in OKLCH (aqua shallows, blue shelf, indigo to violet in the hadal zone), lightness monotone with depth
  (`cart-ramp.png` shows old above, new below, on a square-root depth axis).

Rendered: levels 0-8 for every tile (174,762 tiles, 431 MB; levels 7-8 took 1,277 s with 8 workers at nice 19, levels 0-6 about 2 minutes), and in the two focus boxes (Split and the
Azores around Sao Miguel, `FOCUS` in the script) levels 9-11 over the whole region box and levels 12-13 over the focus box, 17,311 tiles, 73 MB.
In the app the layers are stacked: old global, craft global (0-8), old region layers, one craft layer per focus region, muted-land overlay.
Outside the two regions the old finest imagery stays, so craft only changes what the evidence views show. `data/prepare_cart.py render 0-13`
rewrites it; about 2 hours more would cover levels 9-13 for all six regions.

### 2. Under-water look (`under`)

A `PostProcessStage` (`bathys_under` in `fx.js`), enabled only while the camera height is below 0 m. For each pixel it rebuilds the eye-space
position from the depth buffer (raw depth into `czm_windowToEyeCoordinates`, which unpacks the logarithmic depth itself; `czm_readDepth`
gave garbage here), takes the real water path length from the camera to that point (clipped where the ray meets the surface; the
exaggeration stretches heights only, so the path is shortened by the same factor), and computes per colour channel
`J = scene x light(depth) x exp(-K x path) + veil x (1 - exp(-K x path))`, in linear colour (`czm_srgbToLinear` unless HDR is on).
- *Coefficients.* Diffuse attenuation of clear ocean water, K = a_w + b_w / 2 per channel, in 1/m: red (630 nm) 0.2921, green (550 nm)
  0.0575, blue (465 nm) 0.0121. a_w is Pope and Fry 1997, Applied Optics 36, 8710 (pure-water absorption, table downloaded from
  omlc.org/spectra/water/data/pope97.txt: 0.2916, 0.0565, 0.0101 /m); b_w is Morel 1974, 0.00288 (lambda / 500 nm)^-4.32 /m (0.0011, 0.0019,
  0.0039 /m), half of it backscattered. Check: the same sum at 490 nm is 0.0166 /m, the usual figure for the clearest ocean water (Kd(490),
  Jerlov type I, Morel and Maritorena 2001; **quoted from memory, not re-read**). It is a clearest-water bound: real water is murkier, and
  this prototype has no turbidity input (Kd490 from NASA ocean colour would be the next step, as the research note says).
- *Light with depth.* The scene colour is multiplied by exp(-K x depth of the point), never below 40 % (a "visibility lamp": the seabed colours
  are baked, unlit data colours, and physically nothing is lit below a few hundred metres). A depth-driven grade (towards a cool grey with
  depth, full at 600 m) and a gain (x1 at 15 m rising to x3.2 at 300 m, "eye adaptation") come on top.
- *Fog (veil).* The scattered light along the ray, a few percent of the surface light at the mean depth, blue never below 15 % of it.
- **Visibility scale 0.01 (a display choice, not physics).** With the physical coefficients the blue path transmittance is 1 % at 380 m, so
  from 500 m up the seabed, a few kilometres away, is black and the view is useless as a data view. The path term of the formula therefore uses
  K x 0.01 (blue visible to about 8 km, green 1.7 km, red 340 m: "red first, then green, blue deepest" holds, only on a longer length scale).
  The depth terms (light at the seabed, light seen through the surface) use the physical K. `?clarity=1` shows the physical result.
- *Do the translucent sea primitives write depth?* No. Evidence (`harness/depthprobe.mjs`, `screens/fx-depthprobe.json`): the sheets'
  render state has `depthMask: false`; at -30 m looking up at the sheet `scene.pickPosition` at the screen centre is undefined; with
  `?fxdebug=1` the stage's no-geometry flag is set at that pixel (blue channel 255) although the sheet is drawn there (without the stage that
  pixel is (12, 35, 53), the sheet over the underground colour). Handling: the stage does not rely on depth for the surface. A ray that
  points up meets the 0 m plane analytically (`tExit`), the pixel then shows the sky colour seen through the surface (physical K on the way
  up), and rays that find neither geometry nor the surface get the veil only. The ray-marched volume and the particle trails are translucent
  too and are absorbed like everything else, using the depth of what is behind them.

### 3. Living sea surface (`sea`)

On the view-following sea rectangle (above the sea only, and only while it is narrower than 330 km) the flat translucent sheet is replaced by
a `MaterialAppearance` with Cesium's built-in `Water` material: `waterNormals.jpg` from Cesium's own assets (already served from `/cesium/`),
frequency chosen so one texture repeat is about 5 m (capped at 24,000 for float precision of `st x frequency`), amplitude 2.5, specular
intensity 0.8, `fadeFactor` set so the normals are flat beyond about 3 km, and the normal map gets mipmaps and a trilinear, anisotropic
sampler once it is loaded (a private-field hack, `mipmapWater`, so the waves do not shimmer toward the horizon). The sun glint comes from
`scene.light`, which is the fixed north-west sun the prototype already uses (so the glint is strongest when the camera looks toward the north-west).
Below 0 m the old flat sheet is used.

**How the animation is throttled.** The built-in material animates by `czm_frameNumber x animationSpeed`, i.e. per drawn frame, and
`requestRenderMode` draws nothing while nothing changes. A timer (`fx.animate`, polled by a `setTimeout` loop that wakes at the animation
period while the water is shown and twice a second otherwise) calls `scene.requestRender()` at 8 frames per second on medium and 15 on high,
only if all of these hold: the `sea` flag is on, the Water sheet is the one on screen, the camera is above the sea and below 30 km, the tab is
visible. Otherwise nothing is requested, so an idle phone draws nothing, as before. `animationSpeed` is 0.6 / rate, so the wave speed is
about the same at 8 and 15 frames per second; a frame drawn for the camera adds one more step, so the waves run faster while the user moves
the view (the price of using the built-in material). The frame-time governor in `tier.js` ignores frames that only the animation asked for,
otherwise an 8 frames/s animation would look like a 125 ms frame and drop the tier. Low tier keeps the flat sheet: no animation, no
extra per-fragment work. **Not measured: battery or heat on a phone.** The only numbers are request rates (`animprobe.mjs`,
`screens/fx-anim.json`, software GL, idle camera).

Found on the way: `updateSea()` rebuilt the sheet geometry in every frame whenever the camera sat at the near edge of the view
rectangle, which is the normal case at a low angle (the old test wanted the camera in the middle 40 % of the sheet). With the flat sheet
nobody saw it; with the Water material it meant the normal map could never finish loading. Changed to: keep the sheet while the whole
view rectangle lies inside it. This also stops the per-frame rebuild in the baseline at low angles.

### Cost per effect, per tier

Median interval between drawn frames (ms) with `requestRenderMode` off, 12 frames after 2 warm-up frames, one page per cell, DPR 3 phone
viewport. **SwiftShader on a shared 32-core machine (load average about 30): single cells vary by 10 to 30 %; read the ratios, not the
milliseconds.** The canvas is 1290 x 2100 px at low, 1935 x 3150 at medium and 2580 x 4200 at high on a DPR 3 viewport (see "Open"
below), so the tiers also differ in pixels. Source: `harness/fxcost.mjs`, `screens/fx-cost-run1.json` (low tier, and craft, sea, under at
every tier) and `fx-cost-run2.json` (hero and all at medium and high, measured after the FXAA rule and the sky change); table in
`screens/fx-cost-table.md`. `craft` was measured before the global craft layer was added to the stack; its cost is mostly tile bytes, not frame time.

Each cell is the median in ms and the ratio to the same view and tier with no flag. The `none` row is run 2 for medium and high; the ratios of craft, sea and under use the `none` of run 1 (their own run), which is where they differ from a plain division by this row.

**split10km**

| config | low (tier 0) | medium (1) | high (2) |
|---|---|---|---|
| none | 63 | 183 | 251 |
| craft | 71 (1.12x) | 172 (1.15x) | 333 (1.18x) |
| hero | 81 (1.28x) | 249 (1.37x) | 634 (2.53x) |
| sea | 64 (1.01x) | 246 (1.66x) | 419 (1.49x) |
| all | 116 (1.82x) | 374 (2.05x) | 802 (3.19x) |

**earth**

| config | low (tier 0) | medium (1) | high (2) |
|---|---|---|---|
| none | 66 | 111 | 201 |
| craft | 66 (1.01x) | 139 (1.05x) | 230 (1.13x) |
| hero | 72 (1.11x) | 269 (2.42x) | 643 (3.21x) |
| all | 96 (1.46x) | 308 (2.78x) | 716 (3.57x) |

**dalmatia30m**

| config | low (tier 0) | medium (1) | high (2) |
|---|---|---|---|
| none | 121 | 224 | 382 |
| under | 164 (1.35x) | 342 (1.45x) | 626 (1.45x) |
| all | 184 (1.52x) | 480 (2.14x) | 1008 (2.64x) |

**seaLow**

| config | low (tier 0) | medium (1) | high (2) |
|---|---|---|---|
| none | 128 | 252 | 451 |
| sea | 122 (0.95x) | 284 (1.12x) | 571 (1.20x) |
| hero | 152 (1.19x) | 367 (1.45x) | 876 (1.94x) |
| all | 191 (1.49x) | 589 (2.34x) | 1035 (2.30x) |

Parts of the hero pass on `split10km`, each alone, measured before the FXAA rule and with a per-fragment sky (`harness/fxparts.mjs`, `screens/fx-parts.json`):

| ms | none | sky | ground atmosphere | FXAA | grade | HDR + tonemapper | all |
|---|---|---|---|---|---|---|---|
| medium | 172 | 203 | 209 | 321 | 190 | 320 | 554 |
| high | 277 | 561 (per-fragment sky, since removed) | 381 | 685 | 377 | 553 | 1,267 |

Reading: HDR (float colour target and the tonemap pass) and the ground atmosphere are what make hero expensive on the high tier (about 2.5 to 3.2x a
plain frame there, 1.4 to 2.4x on medium, 1.1 to 1.3x on low where only the sky is drawn); the sky and the grade stage are cheap; `craft` costs
nothing at run time beyond noise (it changes tile bytes: about a second set of tiles inside the two region boxes); `under` is one extra full-screen
pass (1.35 to 1.45x a plain frame at every tier); `sea` is free on low (flat sheet kept) and 1.1 to 1.7x on medium and high, which is the Water
material shaded per fragment over the whole sheet, plus one extra drawn frame per animation tick. `all` is roughly the sum of its parts.

Animation request rate, idle camera, 6 s (`screens/fx-anim.json`): none-near-sea: 0 requests/s, 0 frames drawn; sea tier 0 (low): 0 requests/s, 0 frames drawn; sea tier 1 (medium): 8 requests/s, 48 frames drawn; sea tier 2 (high): 15 requests/s, 88 frames drawn; sea tier 2, camera at 50 km: 0 requests/s, 26 frames drawn; sea tier 2, camera at 12 km: 15.2 requests/s, 91 frames drawn. The frame counts are what software GL managed (it cannot always keep up); a camera at 50 km gets no animation, and the low tier and a build without the flag get none.

Reproduce: `cd data && nice -n 19 .venv/bin/python prepare_cart.py render 0-13` (craft tiles; `swatch` writes the ramp picture),
`cd cesium && npm run build && npx vite preview --port 5192`, then in `harness/`: `node shootfx.mjs <url> <label> <flags|none> [views] [dpr] [tier]`
(shots), `node fxcost.mjs <url>` (cost table, `CFG=` and `OUT=` env), `node fxparts.mjs`, `node animprobe.mjs`, `node depthprobe.mjs`;
`probefx.mjs` runs a snippet in the page before a shot (one-off).

### Evidence

`screens/fx-<view>-<label>.png`, 430 x 700 CSS px at DPR 3 (1290 x 2100 px files), tier 2 pinned, headless software GL. Views: `split10km`, `split50km`
(Split, 50 km, looking north from the south), `azores50km`, `earth` (20,000 km), `dalmatia30m` (camera at -30 m in the Brac channel, floor -81 m),
`azores500m` (camera at -500 m south of Sao Miguel, floor -2,117 m), `seaLow` (25 m above the sea off Split, 8 degrees down). Labels:
`before` (no flags), `e1` (`hero,craft`), `craft`, `hero`, `e2` (`under`), `e3` (`sea`), `all` (all four). Pairs to compare:

| Experiment | before | after | single parts |
|---|---|---|---|
| 1 Hero and craft | `fx-split10km-before`, `fx-split50km-before`, `fx-azores50km-before`, `fx-earth-before` | `...-e1` | `fx-split10km-craft`, `-hero`, `fx-split50km-craft`, `-hero` |
| 2 Under water | `fx-dalmatia30m-before`, `fx-azores500m-before` | `...-e2` | `fx-depthprobe-*.png` (the depth check) |
| 3 Sea surface | `fx-seaLow-before` | `fx-seaLow-e3` | `...-all` for the combination in all seven views |

Other files: `cart-ramp.png`, `fx-cost*.json|md|log`, `fx-parts.json`, `fx-anim.json`, `fx-depthprobe.json`. `check.mjs` with `?fx=all` passes (context loss and
restore with the stages attached, floor clamp: "CHECK PASS", 2026-12-23).

### Status and an honest view

| Experiment | Status | Clearly better? |
|---|---|---|
| 1 Hero and craft | done (hero: all five parts; craft: two focus regions plus levels 0-8 everywhere, not the whole pyramid) | **Hero: yes** at the horizon and from orbit (`fx-earth-e1`, `fx-azores50km-e1`, `fx-seaLow-all`: the sky and rim read like the examples in the research note). **Craft: only a little**, a calmer, more readable shelf edge at the Azores; at Split 10 km the old translucent sheet decides the look. |
| 2 Under water | done as specified, with a display scale that is not physics (0.01); the physical result is one URL flag away | **Partly.** It looks like a water column (blue gradient, light from above, haze, red gone first), more credible than the flat cyan; but at -30 m the floor is a flat blue and at -500 m the seabed is a faint relief in dark navy, so as a data view it is not better than the old tint, and I would not call it clearly better until the owner has judged the clarity choice. |
| 3 Sea surface | done; battery and heat on a phone not measured | **Yes** at low angle (`fx-seaLow-e3`: ripples and glint instead of a flat sheet), and visible as fine texture at 10 km; from 100 km up the flat sheet returns. |

### What is still weak

- **craft** at 10 km and 50 km changes the look less than the numbers suggest: the pastel shallows are softer and the relief calmer, but the
  existing translucent sea sheet already tints and veils the seabed in every view, and that dominates. At the Azores the shelf edge reads better.
  Styles differ at the edge of a focus box above level 8 (a few kilometres of magnified level-8 tile outside the boxes at 10 km altitude). The
  smoothing is by zoom, not by data quality. The ramp turns violet below 4 km, which is a taste decision.
- **hero**: the gain is at the horizon and from orbit (the sky, the rim, the haze); seen straight down at 10 km the grade and tonemap are a
  small change. The grade stage and its vignette are a taste decision. The sea sheet's fade in `hero` mode is a patch for the globe's haze, not
  a proper atmosphere on the sheet. Ground atmosphere with `enableLighting = false` uses the prototype's fixed north-west light, not a clock sun.
- **under**: the visibility scale is a display choice (0.01 of physical) and the seabed lamp (40 %) and veil floor (blue 15 %) are not physics;
  the model has no Snell window, no turbidity, no caustics (parked by the owner), no scattering from particles, and treats the sky through the surface as one colour.
  At -500 m the result is a dark navy, as the real sea is; relief shows only close to the camera. Whether that is better for a data view than the
  old translucent tint is the owner's call. Depth precision at very large exaggeration is not tested.
- **sea**: Cesium's `Water` is an old normal-map shader: no foam, no sky reflection, a broad Phong glint (shininess is fixed at 10), no waves
  from wind data. The speed depends on the number of drawn frames. Only sheets under 330 km wide use it, so from above 100 km the flat sheet comes back.
- **Open: the tier's resolution scale.** `applyTier` sets `viewer.resolutionScale = min(devicePixelRatio, dprCap)`, and Cesium multiplies that by
  the device pixel ratio when `useBrowserRecommendedResolution` is false. On a DPR 3 phone the high tier therefore draws a 6x canvas (2580 x 4200 for a
  430 x 700 view) and the low tier 3x. That is how the harness numbers above were taken, and it is probably not what "DPR cap" meant. Not
  changed (not asked), but it multiplies the cost of every full-screen stage here; worth a decision before judging the hero pass on a phone.
- Everything is software GL: no phone, no Android, no Firefox or Safari. The throttle is checked as a request rate, not as battery.

## Owner's places, the antimeridian and the coast (2026-12-24)

**Six new detail boxes** (`data/regions.py`), seabed from GEBCO like Mariana (sea to level 11, Sentinel-2 land to 13, heightmaps to 9):
Raja Ampat, Galápagos, Cocos Island, the northern Red Sea (Sinai, Ras Mohammed, Hurghada, the Gulf of Aqaba; the whole sea is about
ten times the Sentinel-2 tiles) and Fiji as two boxes, `fiji_w` and `fiji_e`, because a box cannot cross 180 degrees. Sentinel-2 for
them: 28,204 tiles, 292 MB, 0 failures. Rendered with `--only`, so the global levels and the other regions stay as they were:

```
bash data/render_regions.sh raja_ampat,galapagos,cocos,red_sea_n,fiji_w,fiji_e      # luts, imagery 7-13, heightmaps 9, manifest
NEW=1 bash data/render_regions.sh <regions>                                          # re-render tiles already written tonight
```

`--only=<regions>` is accepted by `prepare_eox.py fetch`, `prepare_q10.py luts` and `render`, and the new `prepare.py region-terrain`.
A plain `prepare.py` (no stage) still deletes `tiles/` before rebuilding; `data/build_raw.sh` builds the raw pyramids without it.

**Antimeridian.** Three faults, each with a check:

| Fault | Cause | Fix | Check |
|---|---|---|---|
| Light line along 180 degrees at levels 7-8 (Taveuni) | `prepare_osm.geoms()` skipped OSM cells past +-180, so an edge pixel counted half its land | cells wrap, polygons shifted by 360 | `check_seam.py`: edge step +21.8 before; after, the worst row is between 3.8 and 5.8 depending on the run's other fixes (limit 6), a thin margin on one level-8 row |
| Sentinel-2 faded out at 180 degrees (box edge) | both Fiji boxes faded Sentinel-2 out at their 180 degree edge | `regions.edge_distance()` ignores box edges on +-180; `fiji_e` borrows `fiji_w`'s tone curve (`lut="fiji_w"`) | none of its own: EOX has no Sentinel-2 in a 10-13 km strip at 180 degrees at Taveuni's latitude anyway (next row), so there the land is Blue Marble on both sides |
| Colour step at the 180 degree join | `s2_resampled` did not wrap its neighbour tiles; EOX fills places its 2016 mosaic does not cover with pure white JPEG, which the tone curve turned flat green; one side of 180 had Sentinel-2 to the line and the other none | neighbours wrap; `gap_free()` masks bright connected areas (every channel 250 or more) of at least 1,500 pixels of which at least 75 % are exactly 255 (plus 6 px of JPEG fringe), and neighbours EOX answered "no data" for; Sentinel-2 fades to Blue Marble over 24 px before them | `check_antimeridian_join.py`: join difference 23.1 before, 0.0 after (limit 4); `check_gap_mask.py`: the white part of four gap tiles (levels 9 and 12, both sides of 180) is masked (Sentinel-2 kept 0.00 to 0.01) and two overexposed desert tiles in the Red Sea box keep all of it (1.00) |

The mask took three tries, each caught by a check or a screenshot. The first was a colour threshold (all channels 250 or more). The P1 review found it also removed real
overexposed desert in the Red Sea box (it kept 0.57 and 0.80 of two tiles), and that the "gap on the Gulf of Suez coast" it was
written for does not exist: desert there reaches 255 only in areas up to about 4,200 pixels, the gaps measure 40,000 to 61,000. The second
counted only exactly-255 areas of 15,000 pixels or more, which missed the gap at level 9 (fewer, larger pixels) and where JPEG
noise breaks the white into 250-254: Taveuni's land east of 180 came out flat grey (`screens/places-r5`). The third rule above uses
brightness, purity and a small size, and `screens/places-r8/fiji-close.png` shows Taveuni green throughout. The
white pixels had also skewed Fiji's tone curve: its edge bias fell from +12.4 to +2.6 once they were left out. **Cocos Island** is
mostly gap fill in EOX (about 35 % of its land at level 12), so the island is mostly Blue Marble.

Not fixed: a faint pale line in the sea just north of Taveuni at 180 degrees (`screens/places-r4/fiji-close.png`). The tiles join
there (renderer join 0.04-0.06 at levels 9-11), so the review's reading is the app: each region is its own imagery layer clipped to
its box (`cesium/main.js`), and where `fiji_w` and `fiji_e` meet at 180 a sub-pixel gap shows the lighter global layer beneath.
Tried and reverted: one layer for the pair with a rectangle crossing 180 (west > east); with it Cesium drew wrong imagery on
Taveuni, so the cause of the line is still open. Faint grey tints also remain on the small islands just north of Taveuni.

**The Vis coast spots** (owner's fix D). EMODnet's 115 m land cells reach past the OSM coast; shaded as flat 0 m squares they draw a
ring of dark-and-light dimples just offshore. `prepare_q10.sea_filled()` gives those cells the depth of the nearest sea cell, for the
sea shading only and only where EMODnet is the source; the heightmaps are not touched. On the same renderer it cuts the speckle within
300 m of the coast by 14 % (8.81 to 7.56). **D is on the tiles** since 2026-12-24 (`data/render_emod_d.sh`: the four EMODnet regions' imagery,
after fetching their 49,498 Sentinel-2 tiles here). On disk the Vis coast tile's speckle fell from 10.69 to 9.45 (-12 %), and
`screens/places-r9/vis-close.png` still shows the dimples along the south shore, slightly softer: D is a partial fix. D applies only where the tile pixel is finer than
EMODnet's cell (levels 10 and up), so level 9 keeps the spots and the change shows as a pop between levels 9 and 10; GEBCO regions
never get it, though the mechanism is the same there at 463 m. Smoothing lone near-shore shoals as well cuts the speckle to 6.87 but
also smooths real rocks. Both are the owner's choices (plan C1, C4). `check_coast_spots.py` compares a new render with an older
WebP tile from another renderer and fails at -29 % against its -30 % target; it is not a sound measure of D, and replacing it is a
change to a check, left for the owner.

**Stamps.** `NEW=1` rewrites the global `tiles/q10_stamp`, so a later full `prepare_q10.py render` without `--only` re-renders every
tile older than that run. `region-terrain` uses `tiles/upg_stamp` and has no `--new`, so a terrain change inside a region needs that
stamp touched first. The whole x = 0 and x = max columns at levels 7-8 were rewritten by `fix_antimeridian.py`.

## Known limits of the data

- Global layer: mercator z0-6 and geographic levels 0-6 cover the whole
  Earth from the full GEBCO 2026 grid (area-mean pyramid, so ridges survive
  downsampling). At z0-6 heights are rounded to whole metres (smaller PNGs).
  Land is included. Detailed tiles z7-9 / levels 7-9 exist only inside the three
  area boxes; elsewhere the apps overzoom the z6 tile (bilinear on decoded
  heights), so zooming in away from the three places gets blurry.
- The three cuts from the download app are the same data as the global grid
  (`cut vs global, challenger: max abs diff 0`); detailed tiles are cut from
  the full-resolution global grid, so there is no cliff at the area edges.
  The cuts stay in `data/raw/<area>/` for their TID grids.
- Cesium uses heightmaps from PNG, not quantized-mesh (the tiling tool for
  quantized-mesh is a new dependency, asked for before use, BA-04 OQ-33).

## Sizes

Bundles (`npm run build`, then gzip):

| Engine | Main JS gz | Other gz | Compare with §10.2 globe module (< 500 KB, critical 1 MB) |
|--------|-----------|----------|----------------------------------------------------------|
| CesiumJS | 1,047.25 kB after the review fixes (3,972.79 kB raw; it was 1,118.72 kB gz before, see "Review fixes") | CSS 0.63 kB; `Workers/` 63 files 294 kB gz (tar+gzip); `Assets/` 4.6 MB, `Widgets/` 0.65 MB, `ThirdParty/` 1.1 MB raw, loaded on demand | over the critical limit |
| MapLibre GL JS | 269.99 kB (1,007.75 kB raw; water views, with five layers, added 5.7 kB gz in all) | worker 144.4 kB gz (507 kB raw), CSS 10.25 kB | about 424 kB with the worker, under 500 KB |

Tiles (`data/tiles/`, not committed; `du -sh`: 409 MB; PNG bytes below):

| Zoom / level | Terrarium (MapLibre) tiles, MB | Cesium geographic 65x65 tiles, MB |
|---|---|---|
| 0 | 1, 0.1 | 2, 0.02 |
| 1 | 4, 0.37 | 8, 0.06 |
| 2 | 16, 1.36 | 32, 0.22 |
| 3 | 64, 4.99 | 128, 0.81 |
| 4 | 256, 17.98 | 512, 3.06 |
| 5 | 1,024, 63.38 | 2,048, 11.41 |
| 6 | 4,096, 217.55 | 8,192, 41.72 |
| 7 (areas only) | 17, 2.57 | 35, 0.36 |
| 8 (areas only) | 40, 5.75 | 100, 0.99 |
| 9 (areas only) | 125, 16.78 | 354, 3.37 |
| Total | 5,643 tiles, 330.8 MB | 11,411 tiles, 62.0 MB |

The global part alone is 393 MB over both engines, above the 100-300 MB aim:
z6 Terrarium is 217.6 MB. Stopping the global layer at z5 would give about
104 MB for both (88 + 16), at the cost of a blurrier globe near the surface.
A phone fetches only visible tiles; the 393 MB is disk, not download.

2026-12-25: the raw downloads under `data/raw/` were deleted from the development laptop; the built tiles stay.
They are fetched again when tiles are rebuilt (owner's decision D86). The paths and sizes of this file are of the
runs it records.

Raw data (not committed): GEBCO 2026 zip 4.24 GB, unzipped GeoTIFFs 7.0 GB,
mosaic and pyramid 12 GB (`data/raw/global/pyr`), small cuts 7.1 MB. Finest
GEBCO cell is 15 arc-seconds (about 460 m).

## How to run

```
cd data && uv venv .venv && uv pip install --python .venv/bin/python numpy rasterio pillow
# put the 4 GB GEBCO zip at data/raw/global/gebco_2026_geotiff.zip and unzip the .tif files into data/raw/global/tif/
# the global TID grid (land mask): unzip gebco_2026_tid_geotiff.zip from CEDA (.../gebco_2026/type_identifier_grid/geotiff/) into data/raw/global_tid/tif/
.venv/bin/python prepare.py            # small cuts (no account), mosaic + pyramid, then tiles: about 4 min, 8 processes
.venv/bin/python prepare.py landmask   # TID land mask pyramid
.venv/bin/python prepare.py imagery 8 9 && .venv/bin/python prepare.py landrel   # Cesium imagery, muted-land overlay
# sharper sources (see "Sharper coast, seabed and land"): uv pip install --python .venv/bin/python shapely pyogrio scipy
.venv/bin/python prepare_osm.py build && .venv/bin/python prepare_emodnet.py fetch && .venv/bin/python prepare_emodnet.py pyramid
.venv/bin/python prepare_eox.py plan && .venv/bin/python prepare_eox.py fetch
.venv/bin/python prepare.py upg-terrain && .venv/bin/python prepare.py upg-landrel
# 10 km round (replaces `upg-imagery`): .venv/bin/python prepare_q10.py luts && .venv/bin/python prepare_q10.py render 0-13 --new && .venv/bin/python prepare_q10.py manifest
cd ../cesium   && npm install && npm run dev -- --host   # http://<lan-ip>:5173
cd ../data && .venv/bin/python prepare_water.py   # after the copernicusmarine subsets are in raw/cmems
cd ../maplibre && npm install && npm run dev -- --host
npm run build                          # per app, for bundle sizes
cd ../harness && npm install && node shoot.mjs cesium http://localhost:5173/   # screenshots -> ../screens
node fly.mjs http://localhost:5173/   # run the animated paths once, report page errors and frame times
node profile.mjs cesium http://localhost:5181/ 4   # throttled run on the production build (vite preview), first interactive, peak heap, Rec table
node shootwater.mjs cesium http://localhost:5173/   # 9 water views at 5x; for MapLibre use http://localhost:5173/?clamp=0
# probe.mjs / probe2.mjs / probe3.mjs / probe4.mjs: one-off debug helpers (screenshot or evaluate after a JS snippet)
```

Both apps: three camera buttons (paths from the plan), 1x/5x/20x exaggeration,
HUD with camera altitude, floor and fps. Under exaggeration the camera altitude
is scaled by the same factor so it keeps its place against the floor.
`window.__proto` exposes `jump(path, waypoint)` (path -1 = whole Earth), `fly(path)` and
`state()` for the harness. The HUD shows JS heap and fps; heap needs Chrome
(`performance.memory`), so on iPhone Safari it shows fps only. Camera paths live in `shared/paths.js` (one copy; `maplibre/paths.js` re-exports it).

## Data sources and credit

- Seafloor: GEBCO Compilation Group (2026). GEBCO 2026 Grid.
  doi:10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa. Public domain, credit
  required, not to be used for navigation or safety at sea (BA-03 §1.1). The
  credit is on screen in both apps.
- Fetched with the GEBCO download app's public API (`https://download.gebco.net/api/queue`,
  `/queue/status/<id>`, `/queue/download/<id>`): no account, no email; one
  small basket per area. This is the endpoint the web app itself calls, not a
  documented API; it can change.
- Water: Generated using E.U. Copernicus Marine Service Information; DOI 10.48670/moi-00016 (on screen in both apps next to the GEBCO credit). Credentials stay in `~/.copernicusmarine`, not in this folder.
- Land imagery: NASA Earth Observatory, Blue Marble: Next Generation, July 2004 (credit wording as requested by NASA). Not redistributed; tiles are derived, gitignored and loaded at runtime.
- Land detail in four regions: EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016), CC BY 4.0.
- Coast: (c) OpenStreetMap contributors, ODbL (land polygons from osmdata.openstreetmap.de); used only to rasterize tiles, no coastline data is stored in the repo.
- European seabed: EMODnet Bathymetry Consortium (2024), EMODnet Digital Bathymetry (DTM 2024), doi:10.12770/cf51df64-56f9-4a99-b1aa-36b8d7b743a1; created by EMODnet, owned by the EU, CC BY 4.0.
- Engines: CesiumJS (Apache-2.0), MapLibre GL JS (BSD-3-Clause), Vite, puppeteer-core
  (harness only).

## Left to do

0. Run both apps on the iPhone (the LAN test).
1. Water views: tune on the iPhone (the Cesium volume's opacity in particular).
2. Thresholds on the iPhone 15 Pro over the LAN and on the throttled profile
   (plan §3.1 table), including the animated paths and touch input.
3. (Done in the three areas, see "Review fixes".)
4. Choose the exaggeration (1x/5x/20x) from the whole-Earth shots.
5. If MapLibre is kept: resolve the camera being lifted above sea level at
   Gibraltar (path 3), and add a sea-surface layer.
6. Quantized-mesh for CesiumJS, only if Cesium stays in the race (needs approval
   for a tiling tool).

## Map use cases for the mockup (2026-12-24)

The mockup's review page `uses.html` shows fifteen uses of the seafloor and water maps. Its pictures are built here into
`img/uc/` of the pictures folder; neither the mock-up nor the pictures are in this repository (`scripts/roots.py`):

```bash
# with the dev server on 127.0.0.1:5173
PICTURES=$(python3 ../../scripts/roots.py pictures)
node harness/usecases.cjs "http://127.0.0.1:5173/?tier=2" "$PICTURES/img/uc"   # renders, UI hidden, plus callout positions
data/.venv/bin/python data/sections.py "$PICTURES/img/uc"                      # side-on profiles of salinity and temperature
python3 harness/make_uses.py                                                    # writes uses.html into the mock-up
```

The profiles take water values from the Copernicus Marine fields in `data/tiles/water` and cut sea and land by the GEBCO
2026 grid of each area in `data/raw/<area>`. The model's own seabed is 1/12 degree steps, so GEBCO draws the seafloor.

### Small islands: no craters, no black land (2026-12-24)

Big Brother (Red Sea) drew as a crater with a black sliver in it. Two causes, both fixed and guarded by `data/check_islands.py`:

- **Height.** EMODnet has no value on land, and there the heights fell back to GEBCO, whose 460 m cells see the island as
  sea at about -200 m: a hole inside a ring of EMODnet reef. Land without an EMODnet value now keeps GEBCO only at or above
  0 m (`prepare.elev`).
- **Colour.** Sentinel-2 has no tile that far offshore, so the island's land colour came from Blue Marble, whose 500 m
  pixels there are sea, nearly black. Land colour that Blue Marble gives as water now takes the nearest Blue Marble land
  colour in the tile, or a plain dry-land tone (`prepare_q10.no_water`); snow and ice keep their colour.

All regions are re-rendered with both fixes (`FORCE=1` rewrites a region's tiles even when they are newer than the stamps).

### Australian reefs and fifteen Coral Triangle and Mexican Pacific sites (2026-12-24)

Seventeen regions are added to `data/regions.py` and rendered.

- **The Great Barrier Reef and Ningaloo:** Sentinel-2 to level 13, 90,974 tiles fetched. The seafloor is GEBCO.
  - The Great Barrier Reef 30 m model (Beaman 2017) is CC BY 4.0, but an Australian Hydrographic Service notice forbids
    copying it without consent, so it is not used.
- **Komodo, Bunaken and Lembeh, Wakatobi, Alor, Banda, Tubbataha, Anilao and Verde Island, Sipadan, Kimbe Bay, Milne
  Bay:** 6,932 Sentinel-2 tiles across these and the five Mexican sites below. The seafloor is GEBCO to level 9.
  - Indonesia's finer BATNAS grid is not used; its licence was not found.
- **Cabo Pulmo, La Paz, the Midriff Islands, Revillagigedo, Guadalupe:** fetched with the Coral Triangle sites above.

Tubbataha is an atoll with no level-8 pixel that is all land, so it has no Sentinel-2 tone curve, and its few land pixels
keep the colours as fetched. `build_luts` now skips such a region instead of failing.

Offshore reefs are photographed too (owner, 2026-12-24). In the 17 reef regions (`regions.REEFS`), Sentinel-2 is also
fetched for tiles whose GEBCO seafloor is shallower than 25 m (41,287 more tiles). It is drawn over shallow sea only:
fully at 5 m, fading out by 25 m, and only where the image itself is bright. Where GEBCO sees a shoal that the image
shows as deep water, the depth colour stays. The ribbon reefs, Tubbataha's rim and Wakatobi's reef flats now show as
photographed.

All 29 regions were re-rendered on 24 December with the island fixes, D at every level (the owner's C4) and the reef
imagery, in three batches each under two hours (`FORCE=1 bash render_regions.sh …`).

The mockup's Globe page shows, below the surface, the water column under the viewer (owner's choice C12, 2026-12-24):
`data/water_column.py -29.0 36.3 1800 "$PICTURES/img/uc/globe-column.svg"` draws the model's temperature from the
surface to the GEBCO seabed at that point.

### A NOAA wreck model on our seafloor (2026-12-24)

`harness/wreck_model.cjs` loads NOAA Ocean Exploration's photogrammetry model of USS Muskallunge (SS-262), published as
Cesium 3D Tiles on Construkted Reality, straight into the prototype, with no conversion. It sets the model on the seafloor
at the position in NOAA's EX2103 dive 11 summary (39.71468° N, 71.71521° W; the summary marks the dive as restricted
underwater cultural heritage but prints the fix). The tileset has an identity transform, local metres around its own
origin, so it is placed on an east-north-up frame at that point, on the seafloor height the globe draws (−609 m on GEBCO;
NOAA gives 635 m). It is the deepest tier of a place of interest (RFC-010), shown working. Interim use for this
non-commercial work, credited "NOAA Ocean Exploration" (owner, 2026-12-24). Of NOAA's 15 models only this one has a
position from NOAA itself; five are withheld to protect the wrecks (docs/research, NOAA Ocean Exploration note).

## One day from one file (cesium/day.html)

A proof of the day file (`docs/wip/findings/day-file.md`): one day of sea surface temperature fetched as one file,
coloured and read under the cursor in the browser. It needs the extension serving on port 18770 (`ocean/README.md`,
"Day files"; `OCEAN_SERVER` names another address) and none of the generated tiles.

```bash
npm run dev    # in cesium/, then open /day.html
```

