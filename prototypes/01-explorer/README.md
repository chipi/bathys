# Prototype 01: seafloor and water explorer

Throwaway code, kept as evidence for the engine ADR (BA-04 OQ-11, OQ-33).
Plan: `docs/wip/2026-12-22-prototype-plan.md` §3.1. Spec: BA-04 §19A.

**Question.** CesiumJS or MapLibre GL JS: can each show GEBCO seafloor on a
globe, and put the camera under the sea surface, between the surface and
the floor, at the three fixed places?

**Scope of this stage.** Go/no-go checks plus a global seafloor layer. Not
done: the water column (Copernicus account not ready), the §3.1 thresholds on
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
  drawn from the same height tiles. The imagery tiles must be returned as a
  canvas element: returning `OffscreenCanvas.transferToImageBitmap()` made
  parts of the globe render washed-out white (found by swapping the return
  type; cause not isolated).
- iPhone/Safari: the apps use `OffscreenCanvas`, `createImageBitmap` and
  `convertToBlob`; not checked on iOS.
- `npm run dev -- --host` is configured (`server.host: true`, ports 5173 by
  default); I ran dev servers on 5171/5172 and loaded them from localhost,
  not from another device.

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
| CesiumJS | 1,128.88 kB (4,204.55 kB raw) | CSS 5.38 kB; `Workers/` 63 files 294 kB gz (tar+gzip); `Assets/` 4.6 MB, `Widgets/` 0.65 MB, `ThirdParty/` 1.1 MB raw, loaded on demand | over the critical limit |
| MapLibre GL JS | 264.28 kB (993 kB raw) | worker 144.4 kB gz (507 kB raw), CSS 10.25 kB | about 419 kB with the worker, under 500 KB |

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
cd ../maplibre && npm install && npm run dev -- --host
npm run build                          # per app, for bundle sizes
cd ../harness && npm install && node shoot.mjs cesium http://localhost:5173/   # screenshots -> ../screens
node fly.mjs http://localhost:5173/   # run the animated paths once, report page errors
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
- Engines: CesiumJS (Apache-2.0), MapLibre GL JS (BSD-3-Clause), Vite, puppeteer-core
  (harness only).

## Left to do

0. Run both apps on the iPhone (the LAN test).
1. Water views (needs the owner's Copernicus account): depth slice, curtain, volume.
2. Thresholds on the iPhone 15 Pro over the LAN and on the throttled profile
   (plan §3.1 table), including the animated paths and touch input.
3. Draw TID measured vs interpolated cells.
4. Choose the exaggeration (1x/5x/20x) from the whole-Earth shots.
5. If MapLibre is kept: resolve the camera being lifted above sea level at
   Gibraltar (path 3), and add a sea-surface layer.
6. Quantized-mesh for CesiumJS, only if Cesium stays in the race (needs approval
   for a tiling tool).
