# ADR-001 — CesiumJS renders the globe and the seafloor and water explorer

> **Status** · Accepted  
> **Date** · 2026-12-23  
> **Decider** · the owner  
> **TA anchor** · TA §components/globe-engine · TA §stack  
> **Related RFC** · none  
> **Closes** · BA-04 OQ-11 (engine). OQ-33 (terrain tile format) is narrowed to CesiumJS formats and stays open.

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

## Rationale

The explorer needs the camera to go below the sea surface and look at the
seafloor from inside the water. CesiumJS does this natively, with the sea
surface as an engine primitive visible from both sides and the camera
altitude read from the engine. MapLibre reaches it only with a
configuration flag, a custom layer and a formula, and draws no terrain
when the camera looks up. CesiumJS is also the main path for the later 3D
models. The owner chose it after using both prototypes on a phone and a
laptop.

## Alternatives considered

- MapLibre GL JS: set aside for the explorer. Its camera, sea surface and
  altitude all need workarounds, and a library patch tried for the camera
  had no measurable effect. Its smaller bundle (about 0.42 MB against
  1.05 MB) and faster throttled start (5.8 s against 7.2 s) did not
  outweigh that.
- Three.js: the earlier lock for the globe. The owner unlocked it on
  2026-12-22 in favour of an engine built for terrain streaming (BA-04
  §2.2). It was not part of the bake-off.

## Consequences

Positive:

- The camera passes below the sea natively, on all three water paths
  (slice, curtain, volume).
- Wrecks, sites and vessels have a main path through glTF and 3D Tiles.
- BA-04 §2.2, §3.1 and §19A name CesiumJS; OQ-11 is closed.

Negative:

- A larger bundle: 1.05 MB main JS gzipped, more with workers, against the
  earlier 500 KB budget, which the owner raised to 1.5 MB.
- A heavier throttled profile: 7.2 s to first interactive and 113 MB of
  heap against 5.8 s and 91 MB for MapLibre (software GL, not a phone).
- OQ-33 stays open: terrain stays as heightmap tiles through
  `CustomHeightmapTerrainProvider` for now; quantized-mesh is the
  candidate for V1 and needs a tiler (a new dependency, to approve).
- Whether 2D analytical maps (BA-04 §3.4) use MapLibre separately is a
  separate question, still open (OQ-34).
- Phone frame times are not yet measured; the Rec button and
  `harness/profile.mjs` measure them, and the §10.2 numbers are checked on
  the first SvelteKit build.

## Implementation notes

The explorer lives in `prototypes/01-explorer/cesium/`. Rollback: the
MapLibre app stays in `prototypes/01-explorer/maplibre/` as evidence.
