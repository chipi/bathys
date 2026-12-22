# Prototype 01: seafloor and water explorer

Throwaway code, kept as evidence for the engine ADR (BA-04 OQ-11, OQ-33).
Plan: `docs/wip/2026-12-22-prototype-plan.md` §3.1. Spec: BA-04 §19A.

**Question.** CesiumJS or MapLibre GL JS: can each show GEBCO seafloor on a
globe, and put the camera under the sea surface, between the surface and
the floor, at the three fixed places?

**Scope of this stage.** Go/no-go checks only. Not done: the water column
(Copernicus account not ready), the §3.1 thresholds on the iPhone 15 Pro
and the throttled profile, the TID measured/interpolated drawing.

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
| Sea surface seen from below | PASS, with a fix | A translucent ellipsoid at 0 m is drawn from both sides, but the sky atmosphere painted over it; the app now hides sky, sky box and ground haze when the camera height is below 0 |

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

- The animated `fly` (button) path was never run in either engine; only
  instant `jump` to each waypoint, screenshots after tiles loaded.
- No touch, drag, pinch or wheel input was tested; nothing on the iPhone.
- Frame rate, first-interactive time, heap: not measured (software GL).
  `results.json` holds `medianFrameMs` and `heapMB` from SwiftShader; do not
  read them as thresholds.
- Which exaggeration (1x, 5x, 20x) makes ridges readable from the globe: not
  judged, because the globe has relief only inside the three cuts (below).
- Cesium `ElevationRamp` material gave a near-uniform colour in this build; I
  did not find out why and replaced it with a hypsometric imagery layer
  drawn from the same height tiles.
- `npm run dev -- --host` is configured (`server.host: true`, ports 5173 by
  default); I ran dev servers on 5171/5172 and loaded them from localhost,
  not from another device.

## Known limits of the data

- Only three cuts exist. Everywhere else the terrain is a flat -3000 m plane
  (`NODATA_M`), so from the globe you see three patches on blue. There is a
  cliff at each cut edge. A global overview needs a coarse global grid.
- Heights between cut edge tiles and flat fill are not blended.
- Cesium uses heightmaps from PNG, not quantized-mesh (the tiling tool for
  quantized-mesh is a new dependency, asked for before use, BA-04 OQ-33).

## Sizes

Bundles (`npm run build`, then gzip):

| Engine | Main JS gz | Other gz | Compare with §10.2 globe module (< 500 KB, critical 1 MB) |
|--------|-----------|----------|----------------------------------------------------------|
| CesiumJS | 1,128.67 kB (4,204 kB raw) | CSS 5.38 kB; `Workers/` 63 files 294 kB gz (tar+gzip); `Assets/` 4.6 MB, `Widgets/` 0.65 MB, `ThirdParty/` 1.1 MB raw, loaded on demand | over the critical limit |
| MapLibre GL JS | 263.73 kB (992 kB raw) | worker 144.4 kB gz (507 kB raw), CSS 10.25 kB | about 408 kB with the worker, under 500 KB |

Data (`data/`, not committed): raw GEBCO GeoTIFF 7.1 MB for the three cuts plus TID
and docs (azores 4.17 MB, challenger 0.88 MB, gibraltar 1.06 MB, bathymetry
GeoTIFF only); generated tiles 21 MB: Terrarium XYZ 256 px z0-9, 206 tiles, 16.1 MB
(z9: 125 tiles, 11.8 MB; z8: 40, 3.2 MB); Cesium geographic 65x65 levels 0-9, 527
tiles, 3.7 MB (level 9: 354 tiles, 2.7 MB). Per-zoom numbers are in
`data/tiles/manifest.json`. Finest GEBCO cell is 15 arc-seconds (about 460 m).

## How to run

```
cd data && uv venv .venv && uv pip install --python .venv/bin/python numpy rasterio pillow
.venv/bin/python prepare.py            # fetch GEBCO cuts (no account) + write tiles, about 30 s
cd ../cesium   && npm install && npm run dev -- --host   # http://<lan-ip>:5173
cd ../maplibre && npm install && npm run dev -- --host
npm run build                          # per app, for bundle sizes
cd ../harness && npm install && node shoot.mjs cesium http://localhost:5173/   # screenshots -> ../screens
```

Both apps: three camera buttons (paths from the plan), 1x/5x/20x exaggeration,
HUD with camera altitude, floor and fps. Under exaggeration the camera altitude
is scaled by the same factor so it keeps its place against the floor.
`window.__proto` exposes `jump(path, waypoint)`, `fly(path)` and `state()` for the
harness. Camera paths live in `paths.js` (duplicated per app).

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

1. Water views (needs the owner's Copernicus account): depth slice, curtain, volume.
2. Thresholds on the iPhone 15 Pro over the LAN and on the throttled profile
   (plan §3.1 table), including the animated paths and touch input.
3. Draw TID measured vs interpolated cells.
4. Decide on a global coarse grid so ridges can be judged from the globe, then
   choose the exaggeration (1x/5x/20x).
5. If MapLibre is kept: resolve the camera being lifted above sea level at
   Gibraltar (path 3), and add a sea-surface layer.
6. Quantized-mesh for CesiumJS, only if Cesium stays in the race (needs approval
   for a tiling tool).
