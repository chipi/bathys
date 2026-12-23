## MapLibre fixes (review items A3, A4, A6, A7, B3, B4, B6, B9, B11)

All numbers: headless chromium, SwiftShader (software GL), so frame times say nothing about a phone. Altitudes are
derived from the camera state (MapLibre v6 has no camera readout); the formula agreed with the library's own camera
altitude to 0.4 m in a debug run at the Gibraltar waypoint (derived -72.4 m, library -72.8 m).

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
