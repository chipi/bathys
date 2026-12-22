# Prototype 01: seafloor and water explorer

Throwaway code, kept as evidence for the engine ADR (BA-04 OQ-11, OQ-33).
Plan: `docs/wip/2026-12-22-prototype-plan.md` §3.1. Spec: BA-04 §19A.

**Question.** CesiumJS or MapLibre GL JS: can each show GEBCO seafloor on a
globe, and put the camera under the sea surface, between the surface and
the floor, at the three fixed places?

**Scope of this stage.** Go/no-go checks, a global seafloor layer and three
water views from Copernicus Marine. Not done: the §3.1 thresholds on
the iPhone 15 Pro and the throttled profile, the TID measured/interpolated
drawing (skipped: the full-grid zip has no TID, only the three cuts do).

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
- Salinity not fetched.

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
- Particles are dots, not flow lines, and show currents at the slice depth only; no particles on the curtain.
- Volume is still a stack of translucent slices, hazy rather than a true volume.
- Some small diamond-shaped light patches appear on the seabed in the Cesium shots (visible in `cesium-water-currents-azores-slice-x5.png` and `fix-cesium-dogger150km-shallow-after.png`); I did not find the cause.
- GEBCO is 15 arc-seconds: on broad shelves (Gulf of Cadiz, Dogger Bank) the seabed is smooth in the data, so sand waves are not resolvable; shelf edges, channels and banks now read, the flat shelf interior does not.
- MapLibre tiles are z0-8 and overzoomed beyond that, so it is blurry at DPR 3 below about 100 km; a tile-edge colour step is visible in the Gibraltar MapLibre shot.
- Water views are only for the three areas, one day.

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
| CesiumJS | 1,132.59 kB (4,214.08 kB raw; water views, with five layers, added 3.7 kB gz in all) | CSS 5.38 kB; `Workers/` 63 files 294 kB gz (tar+gzip); `Assets/` 4.6 MB, `Widgets/` 0.65 MB, `ThirdParty/` 1.1 MB raw, loaded on demand | over the critical limit |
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

Raw data (not committed): GEBCO 2026 zip 4.24 GB, unzipped GeoTIFFs 7.0 GB,
mosaic and pyramid 12 GB (`data/raw/global/pyr`), small cuts 7.1 MB. Finest
GEBCO cell is 15 arc-seconds (about 460 m).

## How to run

```
cd data && uv venv .venv && uv pip install --python .venv/bin/python numpy rasterio pillow
# put the 4 GB GEBCO zip at data/raw/global/gebco_2026_geotiff.zip and unzip the .tif files into data/raw/global/tif/
.venv/bin/python prepare.py            # small cuts (no account), mosaic + pyramid, then tiles: about 4 min, 28 processes
cd ../cesium   && npm install && npm run dev -- --host   # http://<lan-ip>:5173
cd ../data && .venv/bin/python prepare_water.py   # after the copernicusmarine subsets are in raw/cmems
cd ../maplibre && npm install && npm run dev -- --host
npm run build                          # per app, for bundle sizes
cd ../harness && npm install && node shoot.mjs cesium http://localhost:5173/   # screenshots -> ../screens
node fly.mjs http://localhost:5173/   # run the animated paths once, report page errors
node shootwater.mjs cesium http://localhost:5173/   # 9 water views at 5x; for MapLibre use http://localhost:5173/?clamp=0
# probe.mjs / probe2.mjs / probe3.mjs / probe4.mjs: one-off debug helpers (screenshot or evaluate after a JS snippet)
```

Both apps: three camera buttons (paths from the plan), 1x/5x/20x exaggeration,
HUD with camera altitude, floor and fps. Under exaggeration the camera altitude
is scaled by the same factor so it keeps its place against the floor.
`window.__proto` exposes `jump(path, waypoint)` (path -1 = whole Earth), `fly(path)` and
`state()` for the harness. The HUD shows JS heap and fps; heap needs Chrome
(`performance.memory`), so on iPhone Safari it shows fps only. Camera paths live in `paths.js` (duplicated per app).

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
- Engines: CesiumJS (Apache-2.0), MapLibre GL JS (BSD-3-Clause), Vite, puppeteer-core
  (harness only).

## Left to do

0. Run both apps on the iPhone (the LAN test).
1. Water views: tune on the iPhone; salinity; a better volume rendering (ray-marched) if wanted.
2. Thresholds on the iPhone 15 Pro over the LAN and on the throttled profile
   (plan §3.1 table), including the animated paths and touch input.
3. Draw TID measured vs interpolated cells.
4. Choose the exaggeration (1x/5x/20x) from the whole-Earth shots.
5. If MapLibre is kept: resolve the camera being lifted above sea level at
   Gibraltar (path 3), and add a sea-surface layer.
6. Quantized-mesh for CesiumJS, only if Cesium stays in the race (needs approval
   for a tiling tool).
