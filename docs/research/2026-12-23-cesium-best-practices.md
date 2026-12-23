# CesiumJS best practices for Bathys

> Research note · 2026-12-23 · Web research, read-only on the repo
> Sources are official Cesium reference docs (1.148.1), the CesiumJS change log, the Cesium community forum, WebKit and Apple bug threads, and web3dsurvey. Each claim carries a link. A claim marked **unverified** has no source I could open, or the source did not confirm it. Nothing here was measured on a device. Many forum posts are from older Cesium versions and are marked as such where it matters.

Bathys context: CesiumJS 1.148.x, `CesiumWidget`, `CustomHeightmapTerrainProvider` (65x65 PNG tiles), self-hosted WebP imagery in a geographic scheme, no Cesium ion, camera below the sea surface with collision detection off, custom primitives and shaders, `requestRenderMode`, Vite, a 1.5 MB gzipped budget (prototype 01 is at 1.05 MB gzipped, see the prototype README, item B10), target phone iPhone 15 Pro. Scope widened to all smartphones and browsers: Android Chrome on mid-range phones (Galaxy A54 class), Samsung Internet, Firefox (desktop and Android), desktop Safari, Chrome, Edge.

## How to read this note

Each topic gives: the practice, why, a source, and **Applies to Bathys**. The ranked change list is at the end, followed by the testing matrix.

---

## 1. Performance on phones (all browsers)

### 1.1 `requestRenderMode` with explicit render requests

- **Practice.** Keep `requestRenderMode: true`. Call `scene.requestRender()` only when a visible property changed. Set `maximumRenderTimeChange` to `Infinity` when nothing depends on the clock; the default is 0, so any clock change requests a frame.
- **Why.** Idle CPU use fell from about 25% to 3% in Cesium's own laptop measurement. Code in `preRender` and `postRender` does not run while the scene is idle, and `preUpdate`/`postUpdate` run at the target frame rate.
- **Source.** [Cesium blog: scene rendering performance (2018)](https://cesium.com/blog/2018/01/24/cesium-scene-rendering-performance/), [Scene reference](https://cesium.com/learn/cesiumjs/ref-doc/Scene.html), [CesiumWidget reference](https://cesium.com/learn/cesiumjs/ref-doc/CesiumWidget.html). The 1.134 change log fixed geometry entities under `requestRenderMode`: [CHANGES.md](https://raw.githubusercontent.com/CesiumGS/cesium/main/CHANGES.md).
- **Applies to Bathys: yes, already done.** Risk to check: `updateSea()` and the light direction run in `preRender`, so they only run on a drawn frame. That is correct for a view that follows the camera (camera movement requests a frame), but any animation that is not a camera move must call `requestRender()` (the trails do).

### 1.2 `resolutionScale` and device pixel ratio

- **Practice.** The widget default is `useBrowserRecommendedResolution = true`: the browser pixel ratio is ignored and 1.0 is used, so Cesium renders in CSS pixels. `resolutionScale` still applies on top. Values below 1 help weak devices.
- **Why.** Pixel count is the main fill-rate cost; Cesium staff and users name `resolutionScale` as the first lever on phones. One mobile user ran 0.45 together with a high tileset error.
- **Source.** [CesiumWidget reference](https://cesium.com/learn/cesiumjs/ref-doc/CesiumWidget.html), [forum: improving FPS](https://community.cesium.com/t/improving-fps/8135), [forum: performance of geometries on iOS](https://community.cesium.com/t/performance-of-geometries-on-ios/2527), [forum: mobile with low RAM](https://community.cesium.com/t/error-when-loading-cesium3dtileset-on-mobile-devices-with-lower-ram/21057).
- **Applies to Bathys: how.** The prototype sets `min(devicePixelRatio, 2)`. That is a sharpness choice, not a performance one: on a phone the water volume (ray-marched fragment shader) and the translucent layers are fill-rate bound. Make it a quality tier set at start and changed at run time (section 8).

### 1.3 `maximumScreenSpaceError` and the terrain tile cache

- **Practice.** Globe defaults: `maximumScreenSpaceError` 2, `tileCacheSize` 100 tiles, `preloadAncestors` true, `preloadSiblings` false, `loadingDescendantLimit` 20. Raising the error loads fewer, coarser tiles; a larger cache costs memory and restores detail faster after zooming back.
- **Why.** These are the main terrain/imagery request and memory controls. A forum thread calls `maximumScreenSpaceError` "the main tuning control for tile requests".
- **Source.** [Globe reference](https://cesium.com/learn/cesiumjs/ref-doc/Globe.html), [forum: excessive tile requests](https://community.cesium.com/t/how-to-control-excessive-tile-requests-when-using-imageprovider-and-terrainprovider/44790).
- **Applies to Bathys: yes.** Concrete values for a phone (for example 4 to 8) are **unverified**: I found no source with measured values for globe terrain. Treat them as a starting range to test. Note that Bathys uses a heightmap callback, so each tile is a JavaScript call plus a PNG decode on the main thread; fewer tiles (higher error) saves more than it does with quantized-mesh. Do not raise `tileCacheSize` on phones without a memory measurement.
- **Fog and culling.** The globe docs list `showSkirts` (hidden when the camera is underground or translucent) and `backFaceCulling` (off underground). Bathys already disables fog, ground atmosphere and sky atmosphere. **Applies: already done.**

### 1.4 MSAA

- **Practice.** `msaaSamples` defaults to 4 and only applies to WebGL 2 contexts that support multisample render targets; 1 disables it.
- **Source.** [CesiumWidget reference](https://cesium.com/learn/cesiumjs/ref-doc/CesiumWidget.html), [Scene reference](https://cesium.com/learn/cesiumjs/ref-doc/Scene.html).
- **Applies to Bathys: yes, already 1.** Whether MSAA 4 is affordable on a mid-range Android GPU is **unverified**; the prototype sets 1. A cheap option for V1 is FXAA (`scene.postProcessStages.fxaa`) or a tier that turns MSAA on only on strong GPUs. FXAA cost and quality on phones: **unverified**.

### 1.5 Memory limits and WebGL context loss

- **Practice.** Assume a context can be lost at any time and recreate it: Cesium has no built-in recovery. Forum replies say to listen for `webglcontextlost` / `webglcontextrestored` on the canvas and destroy and re-create the widget; staff call graceful handling an open issue. 1.148 fixed contexts not being released when a `Viewer` or `CesiumWidget` is destroyed.
- **iOS facts.**
  - Safari's memory limit is not a fixed number; it depends on device RAM and system load ([Apple forum](https://developer.apple.com/forums/thread/741624)).
  - WebKit reports a "total canvas memory use exceeds the maximum limit" case; setting the canvas width and height to 0 before dropping a canvas helps ([WebKit bug 195325 and related, search result](https://bugs.webkit.org/show_bug.cgi?id=195325)).
  - Resizing an on-screen WebGL canvas leaks memory on iOS ([Apple forum](https://developer.apple.com/forums/thread/668999)).
  - On iOS 18.2 to 18.5, several older devices (iPhone SE 2020/2022, iPhone 11 family, XR, iPhone 12, some iPads) lose the context shortly after Cesium starts. WebKit's explanation is a GPU command-buffer hang from a large batch of work; the suggested workaround is `gl.flush()` to split command buffers. No fix confirmed in the thread ([Cesium forum](https://community.cesium.com/t/crashing-on-ios-18-2-and-18-3-on-specific-devices/39615)).
  - An iOS 18.6 iPad failed in the `Scene` constructor (`aliasedLineWidthRange[0]` null); it went away on iPadOS 26.2, cause unconfirmed ([Cesium forum](https://community.cesium.com/t/webgl-issue-constructing-cesiumwidget-ios-18-6/43520)).
  - Backgrounding Safari or locking the phone can lose the context; WebKit fixed a case in 17.1.x ([Apple forum](https://developer.apple.com/forums/thread/737042)).
  - Other threads: [Cesium on iPhone SE](https://community.cesium.com/t/cesium-crashes-iphone-se-context-lost-webgl/16961), [handling context lost](https://community.cesium.com/t/what-is-the-right-way-to-handle-webgl-context-lost/12558).
- **Source for testing.** `WEBGL_lose_context` can simulate loss and restore ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_lose_context)).
- **Applies to Bathys: yes, high priority.** The prototype only counts context losses (`trackHealth`). The custom `DrawCommand` for trails and the ray-march volume keep GPU buffers that must be rebuilt after a restore. Android and Firefox behaviour on context loss is **unverified** from a source; the same destroy-and-recreate path should be tested on all of them. Whether Cesium on an iPhone 15 Pro is affected by the 18.2 to 18.5 issue: **unverified** (reports name older devices).

### 1.6 Thermal throttling and low-power mode

- **Practice.** Not documented by Cesium. Detect by frame time, not by flags (section 8).
- **Source.** None found. That iOS Low Power Mode caps requestAnimationFrame near 30 fps, that Chrome on Android throttles under thermal pressure, and that no browser exposes either reliably, are from general knowledge: **unverified**.
- **Applies to Bathys: how.** A frame-time governor covers it; `requestRenderMode` also lowers sustained load, which delays throttling.

---

## 2. Terrain

### 2.1 Quantized-mesh versus heightmap

- **Practice.** Cesium describes quantized-mesh as a much better format than the old heightmap-1.0 file format, which is deprecated. `CustomHeightmapTerrainProvider` has no water mask, no vertex normals and no availability, and its docs say "a full-fledged TerrainProvider subclass is better suited" for sophisticated cases. Returning `undefined` from the callback makes the globe draw the parent tile.
- **Quantized-mesh facts.** A quadtree of gzip-compressed meshes, little-endian; 16-bit u/v/height with delta and zig-zag coding; 16-bit or 32-bit indices; edge vertex lists so the client can build skirts. Extensions: oct-encoded normals (id 1), water mask (id 2), metadata (id 4). The spec page does not mention a 65x65 grid (that number is the usual grid of the heightmap path, not the mesh path).
- **Source.** [CustomHeightmapTerrainProvider reference](https://cesium.com/learn/cesiumjs/ref-doc/CustomHeightmapTerrainProvider.html), [quantized-mesh spec](https://github.com/CesiumGS/quantized-mesh), [forum: heightmap deprecation](https://community.cesium.com/t/deprecated-heightmap-terrain-support/7992), [forum: offline quantized-mesh](https://community.cesium.com/t/how-to-obtain-pre-built-quantized-mesh-terrain-tiles-for-offline-local-serving-with-cesiumjs/45858).
- **Applies to Bathys: how.** Heightmap is fine for the prototype. For V1 the reasons to move are normals (real lighting instead of baked hillshade), fewer triangles per tile for the same relief (a 65x65 grid is 8,192 triangles per tile regardless of terrain; a mesh adapts), and no per-tile JavaScript callback on the main thread. Reasons to stay: no tiling toolchain, and the bilinear fallback to ancestor tiles already works. **Unverified:** the actual mobile frame-time gain; it needs a measurement on the A54-class and iPhone targets.
- **Water mask.** Not needed for Bathys: the sea is drawn as its own surface. The water-mask extension only affects the globe shader's specular water look.

### 2.2 Tools that make quantized-mesh without ion

| Tool | What | Licence (GitHub API, 2026-12-23) | State | Fit for Bathys |
|------|------|----------------------------------|-------|----------------|
| [cesium-terrain-builder](https://github.com/geo-data/cesium-terrain-builder) (CTB) and the [ahuarte47 fork](https://github.com/ahuarte47/cesium-terrain-builder) with quantized-mesh | C++ and GDAL tiler, `ctb-tile` | **NOASSERTION**: GitHub could not match a standard licence; read the repo's licence file before adoption (unverified) | geo-data last push 2023-03; ahuarte47 fork pushed 2026-10 | Only open-source option named in the forum thread; "tricky to get working"; one user got flat output. Not affiliated with Cesium |
| [tumgis/ctb-quantized-mesh](https://hub.docker.com/r/tumgis/ctb-quantized-mesh) | Docker image of the fork | Follows the fork | Docker Hub page: updated over 2 years ago, GDAL 2.1.2 base | Usable to try, old base |
| [tin-terrain](https://github.com/heremaps/tin-terrain) | GeoTIFF to tiled meshes, can output quantized-mesh | MIT | **archived**, last push 2023-03 | Works, unmaintained |
| [mapbox/martini](https://github.com/mapbox/martini) | RTIN mesh generation in JavaScript | ISC | pushed 2026-06 | Library, not a tiler |
| [pydelatin](https://github.com/kylebarron/pydelatin) | Python bindings to `hmm` (Delaunay terrain meshes) | MIT | pushed 2026-12 | Library, not a tiler; one would write the quantized-mesh encoder |
| [cesium-martini](https://github.com/mlim15/cesium-martini) | Cesium `TerrainProvider` that meshes raster elevation tiles in the browser | not read (the GitHub API call returned 404; check the repo) | **unverified** | Meshes in the browser from the 65x65-style tiles Bathys already has: worth a spike |
| Cesium ion Self-Hosted | Commercial | Commercial | n/a | Out of scope |

Whether pydelatin and tin-terrain output decode correctly in Cesium for negative heights: **unverified**; test with the Challenger Deep tile.

### 2.3 Negative heights, exaggeration, translucency

- **Negative heights.** `scene.verticalExaggeration` defaults to 1.0 and `verticalExaggerationRelativeHeight` to 0.0, which exaggerates relative to the ellipsoid surface. The 1.145 change log made models and tilesets with existing scale exaggerate proportionally. **Applies: already used.** The prototype scales the camera's under-water altitude by the exaggeration; that is correct for a relative height of 0. Keep the sea surface at height 0, which stays fixed under this rule. Primitives built from geometry (curtains, slices) must be built with exaggerated depths, which the prototype does (`-depth * k`).
- **Underground camera.** `enableCollisionDetection = false` is the documented way to go below the surface ([forum](https://groups.google.com/g/cesium-dev/c/PT4Lmz3XRAg)). When the camera is underground, terrain back faces are drawn, skirts are hidden, and `globe.undergroundColor` (default black, blended by camera distance, `undergroundColorAlphaByDistance`) paints the globe's back side ([Globe reference](https://cesium.com/learn/cesiumjs/ref-doc/Globe.html)).
- **Globe translucency.** `globe.translucency.enabled` (default false), `frontFaceAlpha`, `backFaceAlpha`, the `...ByDistance` variants and a `rectangle`; underground, front and back are swapped ([GlobeTranslucency reference](https://cesium.com/learn/cesiumjs/ref-doc/GlobeTranslucency.html)). A forum thread says 3D Tiles under the surface may stay hidden unless `depthTestAgainstTerrain` is false ([forum](https://community.cesium.com/t/viewing-tiles-under-surface-imagery-obscures-tiles/9290)); an old thread reported `backFaceAlpha` oddities in 1.70 ([forum](https://community.cesium.com/t/translucency-alphas/9951)).
- **Applies to Bathys: how.** Translucency is for seeing underground objects through a translucent globe, not for a water surface; the prototype's own sea rectangle is the right idea. Do try `undergroundColor` as the "looking at the seabed from below the floor" fix and as a cheap alternative to custom back-face handling. Whether globe translucency costs extra render passes on phones: **unverified** (it adds a translucent globe pass; measure).

---

## 3. Imagery

- **Formats and sizes.** `UrlTemplateImageryProvider` defaults to 256 px tiles and a web-mercator scheme, and accepts a geographic scheme ([reference](https://cesium.com/learn/cesiumjs/ref-doc/UrlTemplateImageryProvider.html)). WebP: no Cesium source addresses it. WebP decoding is browser-native (Safari 14+, all current Chromium and Firefox): from general knowledge, **unverified**. Bathys already ships 256 px WebP tiles in 9 levels; the real cost is count (about 175,000 files), not format.
- **KTX2 / Basis.** **Unconfirmed.** A CI-coverage listing of `ImageryProvider.js` shows a `.ktx2` URL regex, so some KTX2 handling exists in the code, but I did not find documentation that imagery layers upload Basis-transcoded textures. The 1.130 to 1.148 change log has no KTX2 imagery item (only an ETC2 detection fix in 1.148). Do not plan on it; test one KTX2 tile if the idea matters.
- **Geographic versus web-mercator.** Geographic tiles match the globe's own tiling, so no reprojection is needed; mercator imagery is reprojected on the GPU into the geographic terrain tiles ([general behaviour, forum/docs not opened](https://cesium.com/learn/cesiumjs-learn/cesiumjs-imagery/); **unverified** in detail). Geographic tiles over-sample towards the poles (each tile is 256 px for a fixed angle span). For an ocean product with data to 90 degrees that is acceptable.
- **Layer count.** Each imagery layer adds texture samples per terrain tile and per-tile texture requests. No source quantifies this on phones: **unverified**. The prototype adds one global layer, one layer per area (rectangle-limited) and one land-fade layer. Keep area layers limited by `rectangle`, which Cesium already uses to skip tiles outside. For V1, merge area detail into the global tileset where a single pyramid can hold it, so the layer count stays at two.
- **Seams and anisotropy.** The prototype README reports a visible edge where area level-9 meets global level-8, and a "minimumLevel > 0 stretches the first level" behaviour. Anisotropic filtering (`ImageryLayer`/`Globe.maximumAnisotropy`) can sharpen grazing views: availability and default **unverified**; check the 1.148 API before relying on it. The camera under the sea looks along the seafloor at grazing angles, so this matters.
- **Applies to Bathys:** yes, as above.

---

## 4. Custom rendering

- **Primitive vs Entity.** Primitives are the low-level, faster API; Entities add per-object overhead and updates through the data-source pipeline. 1.135 sped up primitive removal ([CHANGES.md](https://raw.githubusercontent.com/CesiumGS/cesium/main/CHANGES.md)). General guidance, not re-sourced. **Applies: yes**, Bathys already uses primitives.
- **Many points and lines.** Cesium added experimental `BufferPointCollection`, `BufferPolylineCollection` and `BufferPolygonCollection` in 1.140, `blendOption` in 1.142, and batch `setPositions` for animating many primitives in 1.146 ([CHANGES.md](https://raw.githubusercontent.com/CesiumGS/cesium/main/CHANGES.md)). **Applies: how.** The prototype writes its own instanced `DrawCommand` trails because `PolylineCollection` rebuilds vertex data on each change. The new buffer collections target this need but are experimental; run a spike with 5,000 segments on the A54-class phone before deciding. Keep the custom path until the spike proves parity, and note it uses private API (`Cesium.Buffer`, `DrawCommand`): pin the Cesium version and run the harness on every upgrade.
- **Shaders.** `CustomShader` is for models and 3D Tiles, `Material` (Fabric) for primitives and the globe, `PostProcessStage` for full-screen effects. 1.139 changed unsigned-integer metadata handling in custom shaders and 1.148 trimmed shader compilation. A `PostProcessStage` can read the scene depth texture, but forum posts disagree on precision (one reports 1 byte) and `czm_globeDepthTexture` is the globe-only depth ([PostProcessStage reference](https://cesium.com/learn/cesiumjs/ref-doc/PostProcessStage.html), [forum](https://community.cesium.com/t/where-did-the-czm-globedepthtexture-go/26624)). **Applies: how.** Bathys' ray-marched volume is a custom primitive; if its depth test against the seabed needs the scene depth, test precision on a phone (mediump/highp differences are **unverified**).
- **Voxels.** `VoxelPrimitive` is **experimental** ("subject to change without Cesium's standard deprecation policy"); provider `Cesium3DTilesVoxelProvider`, custom shader supported. Voxel rendering requires WebGL 2 (1.134); the megatexture moved to `Texture3D` to reduce memory (1.138); `pickVoxel` was fixed in 1.148 ([VoxelPrimitive reference](https://cesium.com/learn/cesiumjs/ref-doc/VoxelPrimitive.html), [CHANGES.md](https://raw.githubusercontent.com/CesiumGS/cesium/main/CHANGES.md)). **Applies: no for V1, spike later.** Experimental status and the lack of a stated shape list (the page does not list supported shapes) argue for keeping the own ray-march; revisit for the V2 volume.
- **Depth testing against terrain.** `depthTestAgainstTerrain` is false by default and can make primitives flicker through numerical noise or LOD switches ([Globe reference](https://cesium.com/learn/cesiumjs/ref-doc/Globe.html)). The prototype sets it true. `logarithmicDepthBuffer` allows fewer frustums and more speed ([Scene reference](https://cesium.com/learn/cesiumjs/ref-doc/Scene.html)). **Applies: how.** Camera at -9,400 m near a seabed at -9,884 m is a small near-plane problem; test log-depth on and off for z-fighting between the sea surface, slices and terrain. Result: **unverified**.
- **Billboards, labels.** 1.137 to 1.140 deprecated then made breaking billboards and labels on WebGL 1 devices without required support. What this implies for a WebGL 1 fallback: **unverified**; assume WebGL 2 (section 9).

---

## 5. Bundle size and build

- **Practice.** Cesium's blog setup for Vite: copy `ThirdParty`, `Workers`, `Assets`, `Widgets` from `node_modules/cesium/Build/Cesium` with `vite-plugin-static-copy`, and set `CESIUM_BASE_URL` through `define` with `JSON.stringify` ([Cesium blog, 2024](https://cesium.com/blog/2024/02/13/configuring-vite-or-webpack-for-cesiumjs)). Community plugins: [vite-plugin-cesium-engine](https://cdn.jsdelivr.net/npm/vite-plugin-cesium-engine@1.6.0/README.md) (zero config for `@cesium/engine`), [vite-plugin-cesium-build](https://cdn.jsdelivr.net/npm/vite-plugin-cesium-build@0.7.4/README.md). The prototype's own `mountsPlugin` already copies the four folders and sets `window.CESIUM_BASE_URL`.
- **Tree shaking.** The official modular-structure post recommends importing source modules from `@cesium/engine` so the build tool can shake ([blog](https://cesium.com/blog/2022/12/07/modular-structure-in-cesiumjs/)); community reports are mixed and mention the `exports` field ([forum](https://community.cesium.com/t/webpack-cesium-mobile-desktop/17529)). **Measured in this repo:** importing from `@cesium/engine` gave 1,047,602 bytes gzipped against 1,047,250 with `cesium` (no gain); CesiumWidget instead of Viewer saved 6.4% (prototype README, item B10).
- **Version-specific.** 1.146 moved math, geometry and time classes into `@cesium/core` (engine imports deprecated, removal in 1.150); 1.147 moved private glTF utilities to `@cesium/gltf`; 1.148 builds target **ES2022** and ships ES-module typings; 1.148.1 deprecated `Cesium3DTileset.fromGltf` ([CHANGES.md](https://raw.githubusercontent.com/CesiumGS/cesium/main/CHANGES.md)).
- **Applies to Bathys: how.**
  - Stay on the `cesium` package with `CesiumWidget`; engine gives no gain.
  - The ES2022 target means class fields: the oldest supported browsers must be listed (section 9) and Vite's `build.target` must not down-level Cesium in a way that breaks it. The minimum versions of Safari, Samsung Internet and Firefox for ES2022 are **unverified** here.
  - Lazy-load: ship the SvelteKit shell and load Cesium with a dynamic `import()` on the explorer route, so the shell is not charged the 1.05 MB. Cesium's Web Workers (`Workers/`) load by `CESIUM_BASE_URL`, so they are not part of the main bundle but are part of the transfer; the 1.5 MB budget should state whether it includes them. **Unverified:** the size of the copied `Workers`/`ThirdParty` folders for the initial load.
  - Pin an exact Cesium version; the removal dates above (1.150, 1.151, 1.152) land within a few months.
  - Serve with Brotli or gzip, long-cache hashed assets, and the `.wasm`/worker files with the right MIME types (the prototype's plugin does this for dev only).

---

## 6. Camera and UX

- **Practice.** `ScreenSpaceCameraController` inertia defaults: spin 0.9, translate 0.9, zoom 0.8 (range [0, 1), 0 disables). Pinch is bound to zoom and tilt by default ([reference, 1.133](https://cesium.com/downloads/cesiumjs/releases/1.133/Build/Documentation/ScreenSpaceCameraController.html)). An Android thread reports no inertia after pinch and points to pinch-end handling and a pull request about not leaving pinch until all fingers lift ([forum](https://community.cesium.com/t/help-with-android-pinch-inertia/44092)). No official mobile-tuning guide was found.
- **flyTo.** `camera.flyTo` with `duration`, `easingFunction`, `complete` and `cancel` callbacks is what the prototype uses. Behaviour when the destination is below the surface with collision off works in headless tests (README, 3 paths, 0 errors); the motion has not been judged on a device.
- **Applies to Bathys: how.** All touch input is untested (README "Not verified"). Test one-finger pan, two-finger pinch zoom, two-finger tilt and rotate on the iPhone and an Android phone; verify that `minimumZoomDistance = 1` is not blocking and that zoom inertia does not overshoot into the seabed with collision off. Consider custom limits on camera height and a `preRender` clamp at the seabed (terrain height under the camera is available via `globe.getHeight`), since collision is off. Larger touch targets for the UI buttons are standard mobile practice (not Cesium-specific).

---

## 7. Licence and attribution

- **Licence.** CesiumJS is Apache-2.0, copyright "2011-2026 CesiumJS Contributors"; third-party components keep their own licences. Obligations of Apache 2.0 section 4: include a copy of the licence, mark modified files, keep notices, include the NOTICE content if there is one; section 6 grants no trademark rights beyond describing the origin ([LICENSE.md](https://github.com/CesiumGS/cesium/blob/main/LICENSE.md)). I am not a lawyer.
- **Logo and credits.** A Cesium staff reply on the forum says that without ion the logo is appreciated but not required; the ion attribution is for ion, ion-served data, or third-party data with its own requirement ([forum: Cesium without ion](https://community.cesium.com/t/cesium-without-ion/8980), [forum: logo removal](https://community.cesium.com/t/cesium-ion-logo-removal/8979)). This is forum text from staff, not the terms of service, which I did not find. Third-party data credits (GEBCO, NASA, Copernicus Marine, CEDA) are required by those providers. The widget has a `creditContainer` option.
- **Applies to Bathys: yes.** Ship a licences page with Cesium's Apache-2.0 notice and the third-party notices from `ThirdParty/`; show data credits on screen (the prototype passes `credit` strings to imagery and terrain). Keep the Cesium logo credit if it costs nothing in the layout; it is optional without ion. Check the terms of service text before launch (**unverified** here).

---

## 8. Capability detection and runtime quality scaling (all devices)

- **What Cesium offers.** `resolutionScale` (live), `scene.globe.maximumScreenSpaceError` and `tileCacheSize` (live), `msaaSamples` (creation time; **unverified** whether it can change live), `targetFrameRate` (default render loop), `requestRenderMode`. Context options go through `contextOptions` at creation ([CesiumWidget reference](https://cesium.com/learn/cesiumjs/ref-doc/CesiumWidget.html)).
- **What the platform offers** (general web-platform knowledge; none of it re-sourced here, so **unverified** for each browser):
  - `gl.getParameter` for `MAX_TEXTURE_SIZE`, `MAX_3D_TEXTURE_SIZE`, `MAX_TEXTURE_IMAGE_UNITS`, `MAX_RENDERBUFFER_SIZE`, `MAX_SAMPLES`; `getExtension('EXT_color_buffer_float')`.
  - `WEBGL_debug_renderer_info` for the GPU name; it may be masked in Safari and Firefox by anti-fingerprinting.
  - `navigator.deviceMemory` (Chromium only, coarse), `navigator.hardwareConcurrency`, `matchMedia('(prefers-reduced-motion)')`.
  - No browser exposes Low Power Mode or thermal state reliably.
- **Practice.** (a) Pick a start tier from the capability probe plus device pixel ratio and viewport pixel count. (b) Run a frame-time governor on drawn frames: rolling median of the last 60 to 120 frames from `postRender` (the prototype already collects `dts`). Step down one tier when the median is above the budget for 2 seconds, step up only after a long calm period, never more than one step per few seconds, and stop stepping after a floor is reached. (c) Because of `requestRenderMode`, measure only while the camera moves or an animation runs; idle gaps are not slow frames. (d) Persist the tier in `localStorage`.
- **Tier knobs for Bathys** (ordered by cheapest quality loss first): particle count and trail length; ray-march step count and volume resolution; `resolutionScale` (for example 1.0 down to 0.6); `maximumScreenSpaceError`; imagery detail cap; drop the land-fade layer; MSAA/FXAA off; slices instead of volume.
- **Source for the approach.** The forum advice on `resolutionScale` plus a larger tile error ([forum](https://community.cesium.com/t/error-when-loading-cesium3dtileset-on-mobile-devices-with-lower-ram/21057)); the governor design itself is mine, not from a source.
- **Applies to Bathys: yes, high priority.**

---

## 9. Browser support matrix for what Bathys uses

Data: [web3dsurvey WebGL2 support](https://web3dsurvey.com/webgl2) (share of reporting clients with the API): WebGL 2 overall 97.57%; by platform Android 99.2%, iOS 98.09%, Windows 99.03%, macOS 96.51%, Linux 82.9%, ChromeOS 99.92%; by browser Chrome/Chromium 97.59%, Firefox 97.2%, Safari 94.91%, Samsung Internet 100%. These are survey shares of reporting clients (the site is a self-selected sample of its visitors), not market shares. The platform and browser tables are separate; there is no per-combination figure.

| Feature Bathys uses | Chrome / Edge (desktop) | Safari desktop | Safari iOS | Chrome Android | Samsung Internet | Firefox (desktop, Android) | Evidence |
|---------------------|-------------------------|----------------|------------|----------------|------------------|-----------------------------|----------|
| WebGL 2 (needed for MSAA targets, voxels, 3D textures) | 97.6% of Chromium clients | 94.9% of Safari clients | iOS 98.1% | Android 99.2% | 100% | 97.2% | web3dsurvey |
| `MAX_TEXTURE_SIZE` >= 8192 | 98% overall | not split | 100% of iOS | 77% of Android | not split | not split | [web3dsurvey](https://web3dsurvey.com/webgl2/parameters/MAX_TEXTURE_SIZE) |
| `MAX_TEXTURE_SIZE` >= 16384 | 85% overall | not split | 96% of iOS | 3 to 4% of Android | not split | not split | same |
| `MAX_3D_TEXTURE_SIZE` >= 2048 | 100% (1024 and 2048 at 100%) | | | | | | [web3dsurvey](https://web3dsurvey.com/webgl2/parameters/MAX_3D_TEXTURE_SIZE): 4096 at 9%, 8192 at 8% |
| `EXT_color_buffer_float` | | 100% of Safari | 100% of iOS | not split | not split | not split | [web3dsurvey](https://web3dsurvey.com/webgl2/extensions/EXT_color_buffer_float), [caniuse](https://caniuse.com/wf-ext-color-buffer-float) |
| `EXT_float_blend` | | | 54% of iOS (current iOS lacks it) | not split | not split | not split | [web3dsurvey](https://web3dsurvey.com/webgl2/extensions/EXT_float_blend), [WebKit bug 247240](https://bugs.webkit.org/show_bug.cgi?id=247240) |
| `OES_texture_float_linear` | | | iOS 16.4 and earlier report it wrongly | | | | WebKit bug 247240 |
| MSAA render targets | WebGL 2: expected | WebGL 2: expected | **unverified** | **unverified** (mid-range Mali/Adreno cost) | **unverified** | **unverified** | none |
| `OffscreenCanvas`, `createImageBitmap`, `convertToBlob` (prototype tile and heights code) | **unverified per browser** | | prototype README: not checked on iOS | | | | none |
| ES2022 (Cesium 1.148 build target) | **unverified minimum versions** | | | | | | [CHANGES.md](https://raw.githubusercontent.com/CesiumGS/cesium/main/CHANGES.md) |
| Context loss recovery | tested by none | | known issues (section 1.5) | **unverified** | **unverified** | **unverified** | |

What this means:

- **Do not read `MAX_3D_TEXTURE_SIZE` or `EXT_color_buffer_float` as a restriction for a volume under 256 voxels per side.** Bathys' volumes are small (areas of a few hundred cells); 2048 is available on 100% of reporting clients.
- **Bathys' 65x65 terrain tiles and 256 px imagery tiles are far under any texture limit.** Limits matter only for any plan that uploads large atlases or float textures: on Android, plan for 8192 (77%), not 16384 (3 to 4%).
- **Floating-point blending** must not be assumed on iOS; do not render particle accumulation into a float target that needs blending. Use 8-bit or half-float targets or a non-blended pass.
- **Fallbacks.**
  - No WebGL 2: Cesium 1.134 requires WebGL 2 for voxels and 1.140 made WebGL 1 billboards/labels breaking; a full WebGL 1 path is **unverified**. Recommend showing a static explainer page (pre-rendered images, the fixed paths as video) rather than a degraded globe, since about 2.4% of reporting clients lack WebGL 2 (survey, so the real share may differ).
  - Missing `EXT_color_buffer_float` or blend: switch the volume to the slices mode.
  - Context creation failure on iOS (the 18.6 `aliasedLineWidthRange` error): catch the exception from `new CesiumWidget`, then show the static fallback.

---

## 10. Testing matrix

Real devices, in priority order. Everything marked "emulate" is a stand-in for functional checks only; none of it reproduces GPU speed, memory pressure or thermals.

| # | Device and browser | Why | Checks |
|---|--------------------|-----|--------|
| 1 | iPhone 15 Pro, Safari (current iOS) | Target phone | Frame rate, heap, touch, context loss on background and lock, thermal after 10 minutes |
| 2 | An older iPhone (iPhone 11, 12 or SE 2/3 class) on iOS 18.x | The reported 18.2 to 18.5 context-loss population | Start-up without context loss; `gl.flush()` workaround |
| 3 | Galaxy A54 class (mid-range Android) in Chrome | Weakest realistic target (GPU name for the A54: **unverified** here) | Fill rate (`resolutionScale`), 8192 texture ceiling, memory |
| 4 | Same phone in Samsung Internet | Different Chromium build and defaults (survey: WebGL 2 at 100%) | Rendering parity, touch, context loss |
| 5 | An Android phone in Firefox | Gecko WebGL backend | Rendering parity, context loss, `OffscreenCanvas` |
| 6 | A flagship Android (Pixel or Galaxy S class) in Chrome | Upper tier for the governor | Governor steps up |
| 7 | An iPad (Safari) | Large viewport, iOS limits | Pixel count; iPadOS memory |
| 8 | macOS Safari, Windows Chrome, Edge, Firefox on an integrated GPU laptop | Desktop matrix; Linux has only 82.9% WebGL 2 in the survey | Parity; software-GL fallback detection |

What can be emulated or automated:

- **Chromium DevTools** (device mode, CPU throttle, network throttle): layout, touch events, load time under 4G; it does not throttle the GPU. The prototype's throttled profile (`harness/profile.mjs`: CPU 4x slowdown, 4G) is of this kind.
- **Headless Chromium with SwiftShader** (the prototype harness): functional correctness and screenshots only; "software GL says nothing about frame rate" (prototype README).
- **Context loss**: `WEBGL_lose_context.loseContext()` and `restoreContext()` on every browser, in CI ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_lose_context)).
- **Remote debugging** of the real devices: Safari Web Inspector from a Mac to the iPhone by cable, `chrome://inspect` to Android Chrome, Firefox remote debugging to Firefox Android. These give heap and frame timings from the real GPU.
- **Cloud device farms** can cover rows 2 to 5 if no device is at hand; GPU performance on them is real, but thermal and memory conditions differ.
- **Cannot be emulated:** thermal throttling, Low Power Mode, Safari's per-tab memory kill, the GPU driver's behaviour on Mali and Adreno.
- Matrix of configurations per device: tier forced low, medium, high; exaggeration 1x and 20x; each of the three water modes; background/foreground; rotation.

---

## Ranked changes

### Prototype 01 (cheap, do first)

1. **Context-loss handling.** Listen for `webglcontextlost` and `webglcontextrestored` on the canvas; on restore destroy and re-create the `CesiumWidget`, rebuild trails and volume, restore the camera. Add a `loseContext()` test to the harness (sections 1.5, 10).
2. **Quality tiers plus frame-time governor.** One function that sets `resolutionScale`, `maximumScreenSpaceError`, particle count, volume steps and MSAA from a tier; start tier from a capability probe, then adapt (section 8).
3. **Measure on real phones** with the Rec/profile tool: iPhone 15 Pro, an older iPhone, a Galaxy A54-class phone, with Chrome, Samsung Internet and Firefox, before fixing any number (sections 1, 10).
4. **Test `globe.undergroundColor`** (and `translucency` if needed) against the custom two-sphere/rectangle sea surface and the view from below the seabed (section 2.3).
5. **Try `maximumScreenSpaceError` 4 to 8 and `tileCacheSize` changes** on the phone and compare frame time and visible quality (section 1.3).

### V1

6. **Move terrain to quantized-mesh** or spike `cesium-martini`: gains normals, adaptive triangles and no per-tile callback. Check the licence of each tool first (CTB reports no standard licence to GitHub; tin-terrain is MIT but archived; pydelatin MIT; martini ISC) (section 2).
7. **Lazy-load Cesium** with a dynamic import on the explorer route in SvelteKit, pin the exact Cesium version, set `CESIUM_BASE_URL` with `define` and copy assets as in the Cesium blog, and state in the budget whether workers and assets count toward the 1.5 MB (section 5).
8. **WebGL 2 gate and static fallback**; catch widget construction errors; feature-gate the volume on `EXT_color_buffer_float` and 3D-texture limits; plan Android for 8192 textures (section 9).
9. **Spike the buffer primitives** (`BufferPolylineCollection` plus batch `setPositions`, 1.140 to 1.146) against the private-API trails for 5,000 segments on a mid-range phone; keep the custom path until it matches (section 4).
10. **Touch and camera pass:** device-test pinch, tilt and inertia; clamp the camera above the seabed in `preRender` (collision is off); judge `flyTo` motion on a phone; check imagery anisotropy and merge area imagery layers into the global pyramid where possible (sections 3, 6).

Also: ship a licences page (Apache-2.0 notice, third-party notices, data credits) (section 7).

## Not covered

- No measurement of any kind was made; every number from the survey is a share of reporting clients, not of the market.
- Android Chrome, Samsung Internet and Firefox: no source on context-loss behaviour, MSAA cost or `OffscreenCanvas` support was found; those cells are marked unverified.
- No source on WebP in Cesium imagery, KTX2 in imagery layers (code hint only), imagery layer cost, anisotropy defaults, or Cesium's terms of service text.
- Low Power Mode, thermal throttling and device-memory detection are from general knowledge, not from a source.
- The GPU and memory of the Galaxy A54 are not stated in any source I opened.
- The Cesium change log fetch covered the first 100,000 characters of a 590,896-character file; entries from 1.130 to 1.148 were extracted by a summarizer, not read line by line.
