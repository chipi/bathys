# Engine bake-off: CesiumJS vs MapLibre GL JS

> Working note · 2026-12-23 · Designed by the advisor review, adopted by
> the owner. Planned to decide BA-04 OQ-11 and OQ-33. The owner closed OQ-11 first
> (ADR-001, §5); OQ-33 stays open.

## 0. Pre-conditions

- Both apps frozen at one commit, production builds (`vite preview`), same
  tiles and shared code, shipped defaults (no `?clamp=0`, no `?stock=1`).
- Harness fixed first: Rec records frame times only while flying (settle
  time reported separately); `profile.mjs` throttles before navigation,
  measures first interactive the same way in both apps (navigation start to
  first `tilesLoaded`), samples peak heap; a `webglcontextlost` counter in
  the HUD.

## 1. Elimination gates (fail one and the engine drops)

| # | Gate | Threshold |
|---|------|-----------|
| G1 | Camera inside the water column on all three paths, by animated fly and by hand (drag, pinch, tilt, twist for 20 s), plus hand pinch-through at Gibraltar and the Azores coasts | Ends with floor < alt < 0, within 20% of the requested altitude, in 3 harness runs and on the phone; never pops above 0 by itself; pinch-through within 3 tries |
| G2 | Frame time during each path (iPhone Rec, 3 warm runs; throttled desktop, 3 runs) | Median ≤ 33.3 ms and no frame > 100 ms per path (plan §3.1). If both fail only the max clause, report to the owner; no silent relaxing |
| G2b | Slice and curtain with currents on the iPhone | Same as G2; volume recorded only |
| G3 | iOS Safari stability | No reload or context loss in a 10-minute script; peak JS heap < 300 MB where measurable |
| G4 | First interactive globe, throttled | < 3 s median of 3 |
| G5 | Licence | Only our own hosts; no Cesium ion; no non-commercial data |
| G6 | Globe module size (§10.2) | < 500 KB target, 1 MB critical. Cesium is over the critical line (main JS 1.05 MB gz, more with workers): the owner re-baselines §10.2 or Cesium drops. **Decided 2026-12-23: the owner raised the CesiumJS limit to 1.5 MB** |

## 2. Scores (only if both pass; 1 to 5, weights sum to 100)

| Criterion | Weight | Scored by |
|-----------|--------|-----------|
| Visual quality (seafloor, land, water, sea surface from both sides) | 20 | Owner, on the phone, before seeing numbers |
| Feel (touch, inertia, fly transitions) | 15 | Owner, on the phone |
| Developer cost for V1 (water rendering, patch upkeep, SvelteKit, 2D maps in the same engine) | 20 | Evidence |
| Honesty rules (BA-05 §5.3) | 10 | Evidence |
| Ecosystem and longevity | 10 | Evidence |
| Performance headroom for V1 | 10 | Evidence |
| Bundle and load | 10 | Evidence |
| Offline and mobile (iOS versions, tile caching) | 5 | Evidence |

Tie: a weighted difference under 0.3. Tie-break (plan §3.1): the smaller
bundle, unless the owner prefers the other after seeing both; the owner's
sentence goes into the ADR.

## 3. Protocol

1. Desk: freeze, build, G5 and G6, the owner's G6 decision.
2. Harness: 3 fly runs and 3 throttled profile runs per engine.
3. Phone: engine order by coin flip; per engine a cold load, then the
   owner's script (below); Visual and Feel written straight after.
4. Scorecard, ADR closing OQ-11 and OQ-33, BA-04 rows to LOCKED.

Owner's script, under 10 minutes per engine: time to a draggable globe;
Rec twice (screenshots); each place: under water? 20 s of drag, pinch,
tilt, twist (pops out? stutters?); from Earth, pinch into the Gibraltar and
Azores coasts by hand; Water panel: slice with currents, curtain, volume
(lowest fps); 1x, 5x, 20x; leave the app for 30 s and come back (reloaded?);
rate seven things 1 to 5 and write one sentence.

## 4. Advisor's prior

Leans CesiumJS, moderately: going under water is native, the camera
altitude is real, and V1's later 3D models are its main path. Against:
over the bundle line, heavier on the phone, and 2D analytical maps would
still want MapLibre. Flips to MapLibre if the owner declines the bundle
re-baseline, Cesium fails the phone gates while MapLibre passes, MapLibre
goes under water without patching its minified build, or the owner's
Visual and Feel scores both favour MapLibre by a point or more.

## 5. Owner

- 2026-12-23: also leans slightly towards CesiumJS; raised the CesiumJS
  globe-module limit to 1.5 MB (BA-04 §10.2). The phone tests still decide.
- 2026-12-23: **decided: CesiumJS; MapLibre dropped** (ADR-001), after
  using both on the iPhone and a laptop, before the full protocol ran.
  The elimination gates and the scorecard above did not run in full, so
  this note is a plan, not a result. OQ-11 is closed; OQ-33 (terrain tile
  format) stays open for a V1 spike. 2D analytical maps are OQ-34.
