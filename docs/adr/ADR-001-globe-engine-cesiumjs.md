# ADR-001: CesiumJS renders the globe and the seafloor and water explorer

- Status: Accepted
- Date: 2026-12-23
- Decider: the owner
- Closes: BA-04 OQ-11 (engine). OQ-33 (terrain tile format) is narrowed to
  CesiumJS formats and stays open.

## Context

Bathys's 3D is a globe you dive into: GEBCO seafloor, satellite land, and
Copernicus water layers at depth (BA-04 §19A). Prototype 01
(`prototypes/01-explorer/`) built the same scene in CesiumJS 1.148.1 and
MapLibre GL JS 6.23.1. The bake-off design is in
`docs/wip/2026-12-23-engine-bake-off.md`. The owner decided before the full
phone protocol ran, after using both apps on an iPhone 15 Pro and a laptop.

What the prototype showed (headless Chromium with software GL unless
noted; no phone frame times were recorded):

| | CesiumJS | MapLibre GL JS |
|---|---|---|
| Camera inside the water column | Native (collision off); all three paths | Works with `centerClampedToGround: false`; a library patch was tried and removed (no measurable effect); no terrain drawn when looking up (pitch > 90°) |
| Sea surface | Engine primitive, seen from both sides | Custom layer |
| Camera altitude | Read from the engine | Derived by formula |
| Globe module, gzipped | 1.05 MB main JS, more with workers | ~0.42 MB |
| Throttled profile (CPU ×4, 4G, software GL) | First interactive 7.2 s, heap 113 MB | First interactive 5.8 s, heap 91 MB |
| Later 3D models (wrecks, sites, vessels, BA-04 §19) | Main path (glTF, 3D Tiles) | Custom layer work |

## Decision

CesiumJS is the engine for the globe and the explorer. MapLibre GL JS is
dropped from the explorer. The owner raised the CesiumJS globe-module limit
to 1.5 MB gzipped on 2026-12-23 (BA-04 §10.2). No Cesium ion: terrain and
imagery are self-hosted.

## Consequences

- BA-04 §2.2, §3.1 and §19A name CesiumJS; OQ-11 is closed.
- OQ-33 stays open: terrain stays as heightmap tiles through
  `CustomHeightmapTerrainProvider` for now; quantized-mesh is the candidate
  for V1 and needs a tiler (a new dependency, to approve).
- Whether 2D analytical maps (BA-04 §3.4) use MapLibre separately is a
  separate question, still open.
- Phone frame times are not yet measured; the Rec button and
  `harness/profile.mjs` measure them, and the §10.2 numbers are checked on
  the first SvelteKit build.
- Rollback: the MapLibre app stays in `prototypes/01-explorer/maplibre/` as
  evidence.
