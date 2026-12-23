# Prototype plan and mock-up approach

> Working note · 2026-12-22 · Decisions taken with the owner by survey,
> reviewed by the advisor the same day. Slice 1 follows these prototypes
> (scope v0.4 §7).

## 1. What 3D means in Bathys

3D in Bathys is the ocean itself: a seafloor and water explorer for the
whole planet, like a map of the world above the sea, but below it. You
zoom from the globe down into the sea and see ridges, valleys, trenches
and shelves, with the water's temperature and currents above them, at
every depth (BA-04 §19A).

Later, chosen locations get richer, in this order: sites and wrecks
(detailed terrain, models the owner points to), then vessels and
habitats, then animals. Detailed locations and models are added to the
mock-up at the end, after the basics are locked; animals are not in the
first mock-up.

## 2. Ground rules

- Each prototype lives in `prototypes/NN-name/` with a README: the
  question, the thresholds set before building, what was measured, the
  verdict. Throwaway code, kept as evidence for ADRs.
- Packages install inside the prototype folder only (npm per folder, a
  Python venv per folder), never globally. A tool outside that (for
  example a terrain tiler in a container) is asked for first.
- Bathys is for everyone (owner, 2026-12-23): every result must hold on
  all current smartphones and browsers (iOS Safari, Android Chrome on
  mid-range devices, Samsung Internet, Firefox, desktop Safari, Chrome,
  Edge), not only the owner's phone. The owner's iPhone 15 Pro is one
  test device among several.
- Gating device: mid-range Android, Galaxy A54 class, in Chrome (BA-04
  §10.2). Test matrix: iPhone 15 Pro (Safari), an older iPhone, mid-range
  Android in Chrome and Samsung Internet, Firefox, and desktop Safari,
  Chrome and Edge. No Android handset is at hand yet (owner, 2026-12-23):
  desktop Chrome throttled to the §10.2 targets (Galaxy A54-class CPU,
  4G) stands in for repeatable numbers, and the iPhone over the local
  network is the real-device check.

## 3. Prototypes

| # | Prototype | Question | Order |
|---|-----------|----------|-------|
| 01 | Seafloor and water explorer | Was: CesiumJS or MapLibre GL JS (decided: CesiumJS, ADR-001; BA-04 OQ-11 closed). Still open: terrain tile format (OQ-33). Can a phone show seafloor terrain with Copernicus temperature and currents at depth? | First |
| 02 | Data on the platform | Can a Bathys extension fetch one day of NOAA OISST (slice 1's data) into the platform and serve it from one API route? | First |
| 03 | Dive transition | Does the surface-to-abyss colour shift (BA-05 §4.4) carry the feel? | After the moodboard |

### 3.1 Prototype 01

> Status 2026-12-23: the owner chose CesiumJS and dropped MapLibre
> (ADR-001) after using both apps on an iPhone and a laptop, before the
> full protocol below ran. The MapLibre checks, the "both engines"
> thresholds and the engine verdict are kept as the plan, not as results.
> OQ-11 is closed. OQ-33 (terrain tile format) stays open: prototype 01
> used Terrarium heightmaps; the V1 candidates are quantized-mesh or
> in-browser meshing, decided by a V1 spike (BA-04 §19.5).

**Go/no-go checks first** (about an hour per engine, before any data
work). Each is unverified until run:

- MapLibre: terrain renders under globe projection; the camera can sit
  below sea level, between the surface and a seafloor at −4,000 m; the
  camera does not clamp to the terrain in a way that blocks this.
- CesiumJS: runs with no Cesium ion token and no ion assets (self-hosted
  terrain only); the camera can go below the surface (collision off,
  translucent globe surface). Cesium ion's own terms are read only if ion
  turns out to be needed.

An engine that fails its checks drops out, and the owner is told.

**Camera paths** (fixed, the same in both engines):

1. Globe to the Mid-Atlantic Ridge rift valley near the Azores, down to
   2,000 m along the ridge flank.
2. Globe to the Challenger Deep, down to the floor, looking along the
   trench axis.
3. Globe to the Strait of Gibraltar sill, where Atlantic and
   Mediterranean water meet in layers.

**Seafloor:** GEBCO 2026 cuts of the three areas (download app), tiled
per engine: quantized-mesh for CesiumJS, terrain-RGB or Terrarium for
MapLibre (prototype 01 built Terrarium 65x65 heightmaps for CesiumJS;
see OQ-33). The tiling tool is chosen and asked for before use. Record
tile count and MB per area and zoom. Vertical exaggeration tested at
1×, 5× and 20×; record which makes ridges readable from the globe.
Measured and interpolated cells (GEBCO TID grid) drawn differently.

**Water:** Copernicus Marine physics cuts of the three areas, one day,
all 50 levels (owner's Copernicus account, created 2026-12-22; licence read the same
day: derived images and tiles allowed with the §2.4 credit and DOI
10.48670/moi-00016, BA-03 §1.2). Three
views, owner's choice:

1. Depth slice: temperature at one depth with current particles, a
   slider from the surface to the deepest model level (5,727.92 m).
2. Vertical curtain: temperature from surface to seafloor along a line
   (for example across the ridge).
3. True 3D volume: experimental; may fail on a phone, and that is a
   valid result.

Record MB per cut and compare with the estimate in BA-03 §1.2.

**Thresholds** (set now, from BA-04 §10.2):

| Measure | Pass |
|---------|------|
| First interactive globe | < 3 s on the throttled profile |
| Frame rate during each camera path | median ≥ 30 fps, no frame over 100 ms |
| Peak JS heap | < 300 MB |
| Engine bundle, gzipped | Recorded against the §10.2 globe-module row (first set < 500 KB; the owner re-baselined it to 1.5 MB for CesiumJS, 2026-12-23) |
| Depth slice and curtain | Run within the frame-rate threshold on the gating device and the iPhone |
| 3D volume | Recorded only; no pass needed |

**Verdict (as planned):** the engine that passes every threshold on the
test devices; if both pass, the smaller bundle, unless the owner prefers
the other after seeing both. If neither passes, report and stop.

**Verdict (as it happened, 2026-12-23):** CesiumJS, chosen by the owner
before the full protocol ran (ADR-001; `2026-12-23-engine-bake-off.md`
§5). The thresholds above are still to be measured on the gating device
and the matrix, for CesiumJS only. Open: that measurement.

### 3.2 Prototype 02

One day of OISST fetched by a job of a minimal `ocean` extension,
stored with its evidence, served from one read route of the platform.
Pass: the route returns the day's values for one region with the
dataset, version and retrieval time attached. Copernicus is not part of
02; it is not an MVP platform source yet (BA-04 §3.3, §14.1).

### 3.3 Prototype 03

After the moodboard. A scroll from surface to abyss with the BA-05
registers shifting; judged by the owner on feel, with the reduced-motion
version checked (BA-05 §10.4).

## 4. Moodboard

I gather 15 to 20 references: ocean data sites, 3D science sites, scroll
stories and nature documentary titles. Each gets a screenshot and one
line on what to take from it. The owner marks keep or drop. The kept set
drives the look: tokens, type, motion and texture.

## 5. Mock-up of V1

A clickable HTML mock-up in `web/mockup/` of every surface (Globe,
Pulse, Stories, Atlas, Science, Lab, Data) with real sample data, built
on the tokens agreed after the moodboard. Before building it, we agree
in this order: references, visual feel, UX approach, tokens. It becomes
the reference for the real app.

## 6. Order

1. In parallel: moodboard (the owner reacts while I build), prototype
   01, prototype 02.
2. After the moodboard: prototype 03, then tokens and the mock-up.
3. At the end: detailed locations and 3D models in the mock-up.
4. Then slice 1, in CesiumJS (ADR-001).
