import * as Cesium from 'cesium';
import 'cesium/Build/Cesium/Widgets/CesiumWidget/CesiumWidget.css';
import { PATHS, EARTH, WATER_CAMS, WATER_AREAS } from '../shared/paths.js';
import { initWater, hudReal, quality } from '../shared/water.js';
import { initRec } from '../shared/rec.js';
import { trackHealth } from '../shared/health.js';
import { createTiers, TIERS } from '../shared/tier.js';
import { Trails } from './trails.js';
import { volumePrimitive } from './volume.js';
import { hasWebGL2, showFallback } from './fallback.js';
import { FX_NAMES, parseFx, writeFx, attachFx, waterAppearance, mipmapWater, FX_TIER } from './fx.js';

window.CESIUM_BASE_URL = '/cesium/';
Cesium.Ion.defaultAccessToken = '';

const W = 65;
const params = new URLSearchParams(location.search);
// Detail regions (data/regions.py): imagery to imgMax, terrain heights to terrainMax, inside the box [west, east, south, north].
let manifest, GLOBAL_MAX, regions, IMG_G, s2Boxes, cart = null;
const fxSet = parseFx();
const cache = new Map();

// finest terrain level that exists for the tile: the regions' terrainMax where the tile overlaps a box, else the global level
function maxLevelFor(level, x, y) {
  const span = 180 / 2 ** level;
  const west = -180 + x * span, north = 90 - y * span;
  let m = GLOBAL_MAX;
  for (const r of regions) {
    const [w, e, s, n] = r.box;
    if (west < e && west + span > w && north > s && north - span < n) m = Math.max(m, r.terrainMax);
  }
  return m;
}

async function loadTile(level, x, y) {
  const key = `${level}/${x}/${y}`;
  if (cache.has(key)) return cache.get(key);
  const p = (async () => {
    const r = await fetch(`/tiles/geo/${key}.png`);
    if (!r.ok) return null;
    const bmp = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const c = new OffscreenCanvas(W, W);
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(bmp, 0, 0);
    const d = g.getImageData(0, 0, W, W).data;
    const out = new Float32Array(W * W);
    for (let i = 0; i < W * W; i++) out[i] = d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768;
    return out;
  })();
  cache.set(key, p);
  return p;
}

// Catmull-Rom weights for the four samples around a fractional position t (0..1 between the middle two). The curve passes through
// the samples, so two virtual tiles that meet on an ancestor sample get the same height there (no cracks).
function cr(t, o) {
  const t2 = t * t, t3 = t2 * t;
  o[0] = -0.5 * t3 + t2 - 0.5 * t; o[1] = 1.5 * t3 - 2.5 * t2 + 1; o[2] = -1.5 * t3 + 2 * t2 + 0.5 * t; o[3] = 0.5 * t3 - 0.5 * t2;
}
const wx = new Float64Array(4), wy = new Float64Array(4);

// Global tiles exist to GLOBAL_MAX, detailed ones to the region's terrainMax. Below the finest tile that exists, a window of the
// ancestor tile is upsampled with a bicubic (Catmull-Rom) filter: smooth slopes where bilinear gave flat facets with creases
// (the blocky seabed under 10 km). No detail is invented; the surface is the source's, interpolated.
async function heights(x, y, level) {
  const have = maxLevelFor(level, x, y);
  if (level <= have) return (await loadTile(level, x, y)) || new Float32Array(W * W);
  const k = level - have, f = 2 ** k;
  const anc = await loadTile(have, x >> k, y >> k);
  if (!anc) return new Float32Array(W * W);
  const ox = (x % f) / f * (W - 1), oy = (y % f) / f * (W - 1), s = (W - 1) / f;
  const out = new Float32Array(W * W);
  const at = (i, j) => anc[Math.min(W - 1, Math.max(0, j)) * W + Math.min(W - 1, Math.max(0, i))];
  for (let j = 0; j < W; j++) {
    const fy = oy + j / (W - 1) * s, y0 = Math.floor(fy);
    cr(fy - y0, wy);
    for (let i = 0; i < W; i++) {
      const fx = ox + i / (W - 1) * s, x0 = Math.floor(fx);
      cr(fx - x0, wx);
      let v = 0;
      for (let b = 0; b < 4; b++) {
        const jj = y0 - 1 + b;
        v += wy[b] * (wx[0] * at(x0 - 1, jj) + wx[1] * at(x0, jj) + wx[2] * at(x0 + 1, jj) + wx[3] * at(x0 + 2, jj));
      }
      out[j * W + i] = v;
    }
  }
  return out;
}

// The scene-bound state is rebuilt by build(): at start and after a lost WebGL context (M2).
let viewer, scene, sea = null, seaView = null, landFlat, waterPrims, trails, health, water, tiers, fx = null, craftLayers = [], craftGlobal = null;
let prevH = null;
let flying = false, recovering = false, recoveries = 0, totalFrames = 0, floorClamp = params.get('clamp') !== '0';
const dts = [];
let lastT = performance.now();
const snap = { pos: new Cesium.Cartesian3(), dir: new Cesium.Cartesian3(), up: new Cesium.Cartesian3(), ok: false };

// Colour + hillshade imagery is pre-rendered from the full-resolution bathymetry (data/prepare_q10.py), 256 px WebP tiles in
// the same geographic scheme: global to IMG_G, each detail region to its imgMax. The region layers start at level 0: a layer with
// minimumLevel > 0 makes Cesium stretch its first level over all coarser views (a visible patch). Tiles that do not exist
// (sea tiles beyond the regions' sea level, land-free tiles) answer 404; Cesium then keeps the coarser tile.
// Imagery sampler (read from Cesium 1.148 ImageryLayer): LINEAR magnification, LINEAR_MIPMAP_LINEAR minification, anisotropy up to
// the GPU's maximum; imagery.show('sampler') in __proto reports the live values.
const SEA_COLOR = Cesium.Color.fromCssColorString('#2a7fbf').withAlpha(0.28);
const SUN_ENU = new Cesium.Cartesian3(0.55, -0.55, -0.63);
const FLOOR_MARGIN = 3;
const clampC = new Cesium.Cartographic();

function build() {
  const terrainProvider = new Cesium.CustomHeightmapTerrainProvider({
    callback: heights, width: W, height: W, tilingScheme: new Cesium.GeographicTilingScheme(),
  });
  // CesiumWidget (the globe alone) instead of Viewer: no toolbar, timeline, geocoder or info box code in the bundle.
  // requestRenderMode: a frame is drawn only when something changed (camera, tiles, animation), which saves battery;
  // everything that animates calls scene.requestRender() (the particle trails do it on every write).
  // showRenderLoopErrors off: a lost context is handled below, not by Cesium's error dialog.
  viewer = new Cesium.CesiumWidget('app', {
    baseLayer: false, terrainProvider, msaaSamples: 1, requestRenderMode: true, maximumRenderTimeChange: Infinity,
    useBrowserRecommendedResolution: false, showRenderLoopErrors: false,
  });
  scene = viewer.scene;
  sea = null; seaView = null;
  scene.screenSpaceCameraController.enableCollisionDetection = false;
  scene.screenSpaceCameraController.minimumZoomDistance = 1;
  scene.globe.enableLighting = false;
  scene.globe.showGroundAtmosphere = false;
  scene.fog.enabled = false;
  scene.skyAtmosphere.show = false;
  scene.globe.depthTestAgainstTerrain = true;
  scene.globe.baseColor = Cesium.Color.fromCssColorString('#0a2a4a');
  scene.highDynamicRange = false;
  scene.light = new Cesium.DirectionalLight({ direction: new Cesium.Cartesian3(1, 0, 0), intensity: 2.5 });
  applyUnderground(params.get('ug') || 'tint');
  // sun from the north-west at about 40 degrees, fixed in the local frame so slopes
  // are shaded the same from any view (a headlight, or a camera-relative light, flattens a top-down view)
  scene.preRender.addEventListener(() => {
    const m = Cesium.Transforms.eastNorthUpToFixedFrame(scene.camera.positionWC);
    const d = Cesium.Matrix4.multiplyByPointAsVector(m, SUN_ENU, new Cesium.Cartesian3());
    scene.light.direction = Cesium.Cartesian3.normalize(d, scene.light.direction);
  });

  const imgOpts = { url: '/tiles/img/{z}/{x}/{y}.webp', tilingScheme: new Cesium.GeographicTilingScheme(), tileWidth: 256, tileHeight: 256, credit: 'GEBCO 2026 Grid' };
  viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({ ...imgOpts, maximumLevel: IMG_G }));
  for (const r of regions) {
    const [w, e, s, n] = r.box;
    viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({ ...imgOpts, tilingScheme: new Cesium.GeographicTilingScheme(), maximumLevel: r.imgMax, rectangle: Cesium.Rectangle.fromDegrees(w, s, e, n) }));
  }

  // Under the sea surface the sky and ground haze would paint over the surface seen from below.
  scene.preRender.addEventListener(() => {
    updateSea();
    fx.update();
    mipmapWater(fx.seaMaterial, scene);
    scene.skyBox.show = scene.camera.positionCartographic.height >= 0;
  });

  // Close to land the 500 m NASA image gets blurry, so below about 30 km it fades toward a flat muted colour with relief
  // (tiles/landrel, written by data/prepare.py landrel; alpha = land fraction, so only land is covered).
  landFlat = viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({
    url: '/tiles/landrel/{z}/{x}/{y}.webp', tilingScheme: new Cesium.GeographicTilingScheme(), tileWidth: 256, tileHeight: 256,
    minimumLevel: 6, maximumLevel: 8, hasAlphaChannel: true, credit: 'GEBCO 2026 Grid',
  }));
  landFlat.show = false;
  scene.preRender.addEventListener(() => {
    const c = scene.camera.positionCartographic, alt = c.height, t = Cesium.Math.clamp((35_000 - alt) / 20_000, 0, 1);
    landFlat.alpha = 0.88 * t * t * (3 - 2 * t) * (1 - s2Inside(Cesium.Math.toDegrees(c.longitude), Cesium.Math.toDegrees(c.latitude)));
    landFlat.show = landFlat.alpha > 0.005;
  });

  // S2: stop the camera above the seabed (or the land). Collision detection is off so the camera can go under the sea, which also
  // lets pinch inertia push it through the floor; the clamp puts it back FLOOR_MARGIN above the surface the globe draws.
  scene.preRender.addEventListener(() => {
    const cam = scene.camera;
    if (snap.ok === false || !recovering) { Cesium.Cartesian3.clone(cam.positionWC, snap.pos); Cesium.Cartesian3.clone(cam.directionWC, snap.dir); Cesium.Cartesian3.clone(cam.upWC, snap.up); snap.ok = true; }
    const c = Cesium.Cartographic.fromCartesian(cam.positionWC, scene.globe.ellipsoid, clampC);
    if (!floorClamp) { prevH = null; return; }
    const floor = scene.globe.getHeight(c);
    if (floor === undefined || !Number.isFinite(floor)) return;
    // only a descent is stopped: right after a jump (prevH reset) or while a coarse tile still says "land" over an island the
    // camera must not be lifted; that would also leave it at the wrong altitude for good
    const descending = prevH !== null && c.height < prevH - 1e-6;
    prevH = c.height;
    if (descending && c.height < floor + FLOOR_MARGIN) {
      cam.setView({ destination: Cesium.Cartesian3.fromRadians(c.longitude, c.latitude, floor + FLOOR_MARGIN, scene.globe.ellipsoid), orientation: { heading: cam.heading, pitch: cam.pitch, roll: cam.roll } });
      prevH = floor + FLOOR_MARGIN;
    }
  });

  fx = attachFx(scene, { set: fxSet, clarity: Number(params.get('clarity') ?? 0.01), debug: Number(params.get('fxdebug') ?? 0) });
  setCraft(fxSet.has('craft'));
  waterPrims = scene.primitives.add(new Cesium.PrimitiveCollection());
  trails = scene.primitives.add(new Trails(scene));

  scene.postRender.addEventListener(() => {
    const n = performance.now(), dt = n - lastT; dts.push(dt); lastT = n; totalFrames++;
    if (dts.length > 2000) dts.shift();
    if (!(fx && fx.animationOnly(n))) tiers?.frame(dt, n);
  });
  health = trackHealth(scene.canvas);
  // an error thrown in the frame that meets a lost context (before its event arrives) is part of the loss, not a render bug
  scene.renderError.addEventListener((s, err) => { if (!recovering && !scene.canvas.getContext('webgl2')?.isContextLost()) health.onError(err?.message ?? err); else if (!recovering) onContextLost(); });
  scene.canvas.addEventListener('webglcontextlost', onContextLost);
  scene.canvas.addEventListener('webglcontextrestored', onContextRestored);
  if (tiers) applyTier(TIERS[tiers.tier], tiers.tier);
}

// Map craft (data/prepare_cart.py): cartographic seabed imagery. Stack: old global layer, craft global layer (levels 0-8, every tile),
// the old region layers (they hide the craft global layer inside their boxes, so the other four regions keep their old finest detail),
// then a craft layer per focus region (levels 0 up to the region's finest; a layer with minimumLevel > 0 stretches its first level over
// coarser views), then the muted-land overlay. The region tiles above `contextMax` exist only in the focus boxes; a missing tile answers
// 404 and the coarser one stays.
function setCraft(on) {
  if (!viewer) return;
  for (const l of craftLayers) viewer.imageryLayers.remove(l, true);
  craftLayers = []; craftGlobal = null;
  if (!on || !cart) { scene.requestRender(); return; }
  const base = { url: '/tiles/imgc/{z}/{x}/{y}.webp', tileWidth: 256, tileHeight: 256, credit: 'GEBCO 2026 Grid' };
  const at = () => viewer.imageryLayers.indexOf(landFlat);
  craftGlobal = viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({ ...base, tilingScheme: new Cesium.GeographicTilingScheme(), maximumLevel: cart.globalMax }), 1);
  craftLayers.push(craftGlobal);
  for (const f of cart.focus) {
    const r = regions.find((q) => q.name === f.region); if (!r) continue;
    const [w, e, s, n] = r.box;
    craftLayers.push(viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({ ...base, tilingScheme: new Cesium.GeographicTilingScheme(), maximumLevel: r.imgMax, rectangle: Cesium.Rectangle.fromDegrees(w, s, e, n) }), at()));
  }
  scene.requestRender();
}

// S3: the view from below the seabed. 'tint' blends the seabed to a dark blue with distance so the underside is not black or
// see-through; 'black' is Cesium's default; 'off' leaves the globe as it is (undefined colour).
function applyUnderground(v) {
  const g = scene.globe;
  if (v === 'black') {
    g.undergroundColor = Cesium.Color.BLACK;
    g.undergroundColorAlphaByDistance = new Cesium.NearFarScalar(Cesium.Ellipsoid.WGS84.maximumRadius / 1000, 0, Cesium.Ellipsoid.WGS84.maximumRadius / 5, 1);
  } else if (v === 'off') {
    g.undergroundColor = undefined;
  } else {
    g.undergroundColor = Cesium.Color.fromCssColorString('#06223f');
    g.undergroundColorAlphaByDistance = new Cesium.NearFarScalar(30, 0.15, 3000, 0.97);
  }
  scene.requestRender();
}

function applyTier(t, idx) {
  { const dpr = window.devicePixelRatio || 1; viewer.resolutionScale = Math.min(dpr, t.dprCap) / dpr; } // Cesium multiplies by DPR when useBrowserRecommendedResolution is false: this gives min(dpr, cap) device pixels per CSS pixel
  scene.globe.maximumScreenSpaceError = t.mse;
  fx?.apply(idx ?? 2, (window.devicePixelRatio || 1) * viewer.resolutionScale);
  if (seaView && fx) seaView.rev = -1;
  quality.particles = t.particles; quality.steps = t.steps;
  scene.requestRender();
  water?.rerender();
}

// M2: context loss. The browser may drop the WebGL context (memory pressure on phones, GPU reset). On loss: keep the context
// restorable (preventDefault, done in trackHealth too), stop drawing and the particle writes. On restore, or after 4 s without
// one, destroy the widget, build a new one, put the camera and the exaggeration back and rebuild trails and volume from the water state.
let restoreTimer = 0;
function onContextLost() {
  recovering = true;
  try { viewer.useDefaultRenderLoop = false; } catch { /* already gone */ }
  clearTimeout(restoreTimer);
  restoreTimer = setTimeout(() => { if (recovering) recover('timeout'); }, 4000);
}
function onContextRestored() { recover('restored'); }
let rebuilding = false;
function recover(how) {
  if (rebuilding) return;
  rebuilding = true; clearTimeout(restoreTimer);
  const k = scene.verticalExaggeration, cam = { pos: snap.pos.clone(), dir: snap.dir.clone(), up: snap.up.clone() };
  try { viewer.destroy(); } catch { /* the lost context can make destroy throw; the canvas is removed below anyway */ }
  document.getElementById('app').replaceChildren();
  try {
    build();
    scene.verticalExaggeration = k;
    prevH = null;
    viewer.camera.cancelFlight();
    viewer.camera.setView({ destination: cam.pos, orientation: { direction: cam.dir, up: cam.up } });
    flying = false; recovering = false; recoveries++;
    document.querySelectorAll('[data-x]').forEach((b) => b.classList.toggle('on', +b.dataset.x === k));
    water?.rerender();
    scene.requestRender();
    window.__recovered = how;
  } catch (e) {
    console.error(e);
    showFallback('The graphics context was lost and could not be restored.');
  }
  rebuilding = false;
}

// Sea surface at 0 m: a thin translucent rectangle that follows the view, tessellated finely (0.02 degrees = 0.1 m chord sag
// close up, 0.09 degrees = 2 m at most, which is as coarse as it gets: the view rectangle is limited to 14 degrees, about 1,500 km
// altitude, and the sea is not drawn from further away). The earlier whole-globe sphere had 1.4 degree facets whose chords
// sagged up to 960 m below sea level, so shallow seabed poked through as diamonds; a coarse plane would tint low land in dots.
function seaRect(r) {
  const west = r.west, east = r.east < r.west ? r.east + Cesium.Math.TWO_PI : r.east;
  const padx = (east - west) * 0.5, pady = (r.north - r.south) * 0.5;
  return { west: west - padx, east: east + padx, south: Math.max(r.south - pady, -Cesium.Math.PI_OVER_TWO + 1e-3), north: Math.min(r.north + pady, Cesium.Math.PI_OVER_TWO - 1e-3) };
}
function buildSea(v) {
  const wrap = (x) => (x > Math.PI ? x - Cesium.Math.TWO_PI : x);
  const rectangle = new Cesium.Rectangle(Math.max(wrap(v.west), -Math.PI), v.south, Math.min(wrap(v.east), Math.PI), v.north);
  if (wrap(v.east) < wrap(v.west) || v.east - v.west >= Cesium.Math.TWO_PI) { rectangle.west = -Math.PI; rectangle.east = Math.PI; }
  const gran = Math.max((rectangle.east - rectangle.west) / 160, Cesium.Math.RADIANS_PER_DEGREE * 0.02);
  if (sea) scene.primitives.remove(sea);
  const widthM = (rectangle.east - rectangle.west) * Math.cos(Math.min(Math.abs((rectangle.north + rectangle.south) / 2), 1.4)) * 6378137;
  const water = wantWater(widthM);
  if (water) {
    // sea fx: the built-in Water material (see fx.js). Normals need the full vertex format; there is no per-instance colour.
    const wa = waterAppearance(widthM, fx.tier.seaFps);
    fx.seaMaterial = wa.material;
    sea = scene.primitives.add(new Cesium.Primitive({
      geometryInstances: new Cesium.GeometryInstance({ geometry: new Cesium.RectangleGeometry({ rectangle, height: 0, granularity: gran, vertexFormat: Cesium.MaterialAppearance.MaterialSupport.ALL.vertexFormat }) }),
      appearance: wa.appearance, asynchronous: false,
    }));
  } else if (fxSet.has('hero')) {
    // with the ground atmosphere on, the globe fades into haze with distance and a constant-colour sheet would show its far edge:
    // same colour and blend as the flat sheet below, faded out between 25 and 90 km from the eye
    fx.seaMaterial = null;
    const material = new Cesium.Material({ translucent: true, fabric: { type: 'BathysSeaFade', uniforms: { color: SEA_COLOR.clone() }, source: `
      czm_material czm_getMaterial(czm_materialInput m) {
        czm_material mat = czm_getDefaultMaterial(m);
        float f = 1.0 - smoothstep(25000.0, 90000.0, length(m.positionToEyeEC));
        mat.diffuse = color.rgb * f; mat.alpha = color.a * f; return mat;
      }` } });
    const appearance = new Cesium.MaterialAppearance({ material, translucent: true, flat: true, closed: false, materialSupport: Cesium.MaterialAppearance.MaterialSupport.BASIC,
      renderState: { blending: Cesium.BlendingState.PRE_MULTIPLIED_ALPHA_BLEND, depthTest: { enabled: true }, depthMask: false, cull: { enabled: false } } });
    sea = scene.primitives.add(new Cesium.Primitive({
      geometryInstances: new Cesium.GeometryInstance({ geometry: new Cesium.RectangleGeometry({ rectangle, height: 0, granularity: gran, vertexFormat: Cesium.MaterialAppearance.MaterialSupport.BASIC.vertexFormat }) }),
      appearance, asynchronous: false,
    }));
  } else {
    fx.seaMaterial = null;
    sea = scene.primitives.add(new Cesium.Primitive({
      geometryInstances: new Cesium.GeometryInstance({
        geometry: new Cesium.RectangleGeometry({ rectangle, height: 0, granularity: gran, vertexFormat: Cesium.PerInstanceColorAppearance.FLAT_VERTEX_FORMAT }),
        attributes: { color: Cesium.ColorGeometryInstanceAttribute.fromColor(SEA_COLOR) },
      }),
      appearance: new Cesium.PerInstanceColorAppearance({
        flat: true, translucent: true,
        renderState: { blending: Cesium.BlendingState.PRE_MULTIPLIED_ALPHA_BLEND, depthTest: { enabled: true }, depthMask: false, cull: { enabled: false } },
      }),
      asynchronous: false,
    }));
  }
  seaView = { rect: rectangle, h: Math.max(Math.abs(scene.camera.positionCartographic.height), 1), water };
}
// Water material only above the sea, with a sheet under about 3 degrees wide (float precision of st * frequency; beyond that the waves are sub-pixel anyway) and on a tier that animates
function wantWater(widthM) { return fxSet.has('sea') && fx.tier.seaFps > 0 && scene.camera.positionCartographic.height >= 0 && widthM < 330_000; }
// rebuilt when the camera leaves the middle of the padded rectangle or the altitude changes by a third
function updateSea() {
  const c = scene.camera.positionCartographic, h = Math.max(Math.abs(c.height), 1);
  // under water there is no horizon: the surface overhead is drawn for 1.5 degrees around the camera
  const d = Cesium.Math.toRadians(0.75);
  const vr = (c.height < 0 ? new Cesium.Rectangle(c.longitude - d, c.latitude - d, c.longitude + d, c.latitude + d) : scene.camera.computeViewRectangle(scene.globe.ellipsoid))
    ?? new Cesium.Rectangle(-Math.PI, -Cesium.Math.PI_OVER_TWO, Math.PI, Cesium.Math.PI_OVER_TWO);
  if (vr.east - vr.west > Cesium.Math.toRadians(14) || vr.east < vr.west) { if (sea) sea.show = false; return; }
  if (sea) sea.show = true;
  if (seaView) {
    const r = seaView.rect, w = r.east - r.west, ht = r.north - r.south, hr = Math.abs(h - seaView.h) / Math.max(seaView.h, 1);
    // the sheet is kept while the whole view rectangle still lies inside it; the earlier test (camera in the middle 40 % of the sheet)
    // never held at a low angle, where the camera sits at the near edge of the view rectangle, and rebuilt the sheet in every frame
    const near = vr.west > r.west && vr.east < r.east && vr.south > r.south && vr.north < r.north;
    const widthM = w * Math.cos(Math.min(Math.abs((r.north + r.south) / 2), 1.4)) * 6378137;
    if (near && hr < 0.34 && (vr.east - vr.west) < w * 0.8 + 1e-9 && seaView.water === wantWater(widthM) && seaView.rev !== -1) return;
  }
  buildSea(seaRect(vr));
}

// Inside a Sentinel-2 region (10 m land imagery) the flat colour is not wanted: it fades out over 0.25 degrees inside the box edge.
function s2Inside(lon, lat) {
  let d = -1;
  for (const [w, e, s, n] of s2Boxes) d = Math.max(d, Math.min(lon - w, e - lon, lat - s, n - lat));
  const t = Cesium.Math.clamp(d / 0.25, 0, 1);
  return t * t * (3 - 2 * t);
}

function enu(from, to) {
  const o = Cesium.Cartesian3.fromDegrees(...from), t = Cesium.Cartesian3.fromDegrees(...to);
  const m = Cesium.Transforms.eastNorthUpToFixedFrame(o);
  const inv = Cesium.Matrix4.inverseTransformation(m, new Cesium.Matrix4());
  const l = Cesium.Matrix4.multiplyByPoint(inv, t, new Cesium.Cartesian3());
  const h = Math.hypot(l.x, l.y);
  return { destination: o, heading: Math.atan2(l.x, l.y), pitch: Math.atan2(l.z, h) };
}
// Heights are exaggerated about sea level, so an under-water camera keeps its place
// relative to the (exaggerated) floor only if its altitude is scaled as well.
function view(wp) {
  const k = scene.verticalExaggeration;
  const sc = (a) => (a < 0 ? a * k : a);
  const v = enu([wp.from[0], wp.from[1], wp.fixedFrom ? wp.from[2] : sc(wp.from[2])], [wp.to[0], wp.to[1], sc(wp.to[2])]);
  return { destination: v.destination, orientation: { heading: v.heading, pitch: v.pitch, roll: 0 } };
}
function jump(pi, wi) { prevH = null; viewer.camera.cancelFlight(); viewer.camera.setView(view((pi === -1 ? EARTH : pi === -2 ? WATER_CAMS : PATHS[pi]).waypoints[wi])); }
function fly(pi) {
  const wps = PATHS[pi].waypoints;
  prevH = null;
  viewer.camera.cancelFlight();
  viewer.camera.setView(view(wps[0]));
  flying = true;
  return new Promise((resolve) => {
    let i = 1;
    const step = () => {
      if (i >= wps.length) { flying = false; resolve(); return; }
      const w = wps[i++];
      viewer.camera.flyTo({ ...view(w), duration: w.seconds, easingFunction: Cesium.EasingFunction.QUADRATIC_IN_OUT, complete: step, cancel: () => { flying = false; resolve(); } });
    };
    step();
  });
}
function exaggeration(k) { scene.verticalExaggeration = k; scene.requestRender(); window.__water?.rerender(); document.querySelectorAll('[data-x]').forEach((b) => b.classList.toggle('on', +b.dataset.x === k)); }

const fmt = Cesium.MaterialAppearance.MaterialSupport.TEXTURED.vertexFormat;
function imagePrimitive(geometry, canvas) {
  return new Cesium.Primitive({
    geometryInstances: new Cesium.GeometryInstance({ geometry }),
    appearance: new Cesium.MaterialAppearance({ material: Cesium.Material.fromType('Image', { image: canvas }), translucent: true, closed: false, flat: true, materialSupport: Cesium.MaterialAppearance.MaterialSupport.TEXTURED }),
    asynchronous: false,
  });
}
const rectOf = (r, h) => new Cesium.RectangleGeometry({ rectangle: Cesium.Rectangle.fromDegrees(...r), height: h, vertexFormat: fmt, granularity: Cesium.Math.RADIANS_PER_DEGREE * 0.2 });
function trailsFor(area, trail) {
  if (trails.n !== trail.n || trails.len !== trail.len || trails.areaId !== area.id) { trails.setup(trail.n, trail.len, [(area.rect[0] + area.rect[2]) / 2, (area.rect[1] + area.rect[3]) / 2]); trails.areaId = area.id; }
  trails.show = true;
}

const camC = new Cesium.Cartographic();
function state() {
  const c = Cesium.Cartographic.fromCartesian(viewer.camera.positionWC, scene.globe.ellipsoid, camC);
  const floor = scene.globe.getHeight(c);
  const sorted = [...dts].sort((a, b) => a - b);
  return {
    engine: 'cesium', lon: Cesium.Math.toDegrees(c.longitude), lat: Cesium.Math.toDegrees(c.latitude), alt: c.height,
    floor: floor ?? null, tilesLoaded: scene.globe.tilesLoaded, exaggeration: scene.verticalExaggeration, flying,
    medianFrameMs: sorted.length ? sorted[sorted.length >> 1] : null, maxFrameMs: sorted.length ? sorted[sorted.length - 1] : null,
    heapMB: performance.memory ? performance.memory.usedJSHeapSize / 1e6 : null, contextLost: health.contextLost, renderErrors: health.errors,
    fx: [...fxSet], hdr: scene.highDynamicRange, animTicks: fx?.animTicks ?? 0, waterSea: !!fx?.seaMaterial,
    frames: totalFrames, recoveries, recovering, tier: tiers.tier, tierName: TIERS[tiers.tier].name, clamp: floorClamp,
  };
}

async function boot() {
  manifest = await (await fetch('/tiles/manifest.json')).json();
  GLOBAL_MAX = manifest.geo_global_max ?? manifest.global_max;
  regions = manifest.regions;
  IMG_G = manifest.img_global_max ?? 8;
  s2Boxes = regions.filter((r) => r.s2).map((r) => r.box);

  try { const r = await fetch('/tiles/imgc/cart.json'); cart = r.ok ? await r.json() : null; } catch { cart = null; }
  tiers = createTiers(applyTier);
  build();
  tiers.start();

  const ui = document.getElementById('ui');
  { const b = document.createElement('button'); b.textContent = 'Earth'; b.onclick = () => jump(-1, 0); ui.append(b); }
  PATHS.forEach((p, i) => { const b = document.createElement('button'); b.textContent = p.label; b.onclick = () => fly(i); ui.append(b); });
  [1, 5, 20].forEach((k) => { const b = document.createElement('button'); b.textContent = `${k}x`; b.dataset.x = k; b.onclick = () => exaggeration(k); ui.append(b); });
  exaggeration(1);
  {
    // experiment toggles (fx.js): the URL keeps the state, nothing is stored in the browser
    const row = document.createElement('span'); row.id = 'fxrow'; row.style.cssText = 'display:contents';
    FX_NAMES.forEach((n) => {
      const b = document.createElement('button'); b.textContent = `fx ${n}`; b.dataset.fx = n; b.classList.toggle('on', fxSet.has(n));
      if (n === 'craft' && !cart) { b.disabled = true; b.title = 'tiles/imgc not rendered'; }
      b.onclick = () => {
        if (fxSet.has(n)) fxSet.delete(n); else fxSet.add(n);
        b.classList.toggle('on', fxSet.has(n)); writeFx(fxSet);
        if (n === 'craft') setCraft(fxSet.has('craft'));
        fx.apply(tiers.tier, (window.devicePixelRatio || 1) * viewer.resolutionScale);
        if (n === 'sea' && seaView) seaView.rev = -1;
        scene.requestRender();
      };
      row.append(b);
    });
    ui.append(row);
  }

  // ---- water views (see shared/water.js) ----
  // The adapter reads `scene`, `waterPrims` and `trails` when it is called, so it keeps working after build() ran again.
  water = await initWater({
    volumeKind: 'raymarch',
    clear() { if (recovering) return; waterPrims.removeAll(); trails.show = false; scene.requestRender(); },
    sliceShow(a, canvas, rect, depth, k) { if (recovering) return; waterPrims.add(imagePrimitive(rectOf(rect, -depth * k), canvas)); scene.requestRender(); },
    volumeShow(a, slices, rect, k, vol) { if (recovering) return; waterPrims.add(volumePrimitive(vol, k, undefined, quality.steps)); scene.requestRender(); },
    curtainShow(a, canvas, line, dmax, k) {
      if (recovering) return;
      const g = new Cesium.WallGeometry({ positions: Cesium.Cartesian3.fromDegreesArray([line[0][0], line[0][1], line[1][0], line[1][1]]), maximumHeights: [0, 0], minimumHeights: [-dmax * k, -dmax * k], vertexFormat: fmt, granularity: Cesium.Math.RADIANS_PER_DEGREE * 0.05 });
      waterPrims.add(imagePrimitive(g, canvas)); scene.requestRender();
    },
    particles(a, p, depth, k, trail) { if (recovering) return; trailsFor(a, trail); trails.write(trail, k, depth); },
    curtainParticles(a, p, k, trail) { if (recovering) return; trailsFor(a, trail); trails.write(trail, k); },
    goto(area, mode) { jump(-2, WATER_AREAS.indexOf(area) * 2 + (mode === 'curtain' ? 1 : 0)); },
  }, () => scene.verticalExaggeration);
  water.rerender();

  const hud = document.getElementById('hud');
  let frames = 0, last = performance.now(), fps = 0;
  scene.postRender.addEventListener(() => { frames++; });
  setInterval(() => {
    const n = performance.now(); fps = frames / ((n - last) / 1000); frames = 0; last = n;
    if (recovering) { hud.textContent = 'graphics context lost, restoring...'; return; }
    const s = state(), r = hudReal(s.alt, s.floor, s.exaggeration);
    const heap = s.heapMB == null ? 'heap n/a (Chrome only)' : `heap ${s.heapMB.toFixed(0)} MB`;
    hud.textContent = `${heap}   alt ${r.alt.toFixed(0)} m   floor ${r.floor == null ? '-' : r.floor.toFixed(0)} m (real)   x${s.exaggeration}   ${fps.toFixed(0)} fps   Q ${s.tierName}   ${health.text()}`;
  }, 500);
  // resetStats clears the frame history; in request-render mode a frame is only drawn when something changed
  const resetStats = () => { dts.length = 0; lastT = performance.now(); scene.requestRender(); };
  { const b = document.createElement('button'); b.textContent = 'Legend'; b.onclick = () => { const l = document.getElementById('legend'); l.style.display = l.style.display === 'block' ? 'none' : 'block'; }; ui.append(b); }
  {
    const b = document.createElement('button'); b.id = 'tierbtn'; b.textContent = `Q: ${TIERS[tiers.tier].name}`;
    b.onclick = () => tiers.set((tiers.tier + 1) % TIERS.length);
    tiers.listeners.push(() => { b.textContent = `Q: ${TIERS[tiers.tier].name}`; });
    ui.append(b);
  }
  initRec({ container: ui, paths: PATHS, fly, resetStats, state });
  window.__proto = {
    Cesium, look: (wp) => { prevH = null; viewer.camera.cancelFlight(); viewer.camera.setView(view(wp)); }, water, WATER_AREAS, jump, fly, exaggeration, state, resetStats, tiers, applyUnderground,
    get sea() { return sea; }, get fx() { return fx; }, fxSet, setCraft, FX_TIER, get viewer() { return viewer; }, get scene() { return scene; }, get health() { return health; },
    setClamp: (on) => { floorClamp = on; }, waterPrimCount: () => waterPrims.length, trailsShown: () => trails.show && trails.command != null,
    samplerInfo: () => {
      const ctx = scene.context, ss = Object.values(ctx.cache.imageryLayerMipmapSamplers || {});
      return { maxAnisotropyGPU: ctx.maximumTextureFilterAnisotropy, mipmapSamplers: ss.map((s) => ({ min: s.minificationFilter, mag: s.magnificationFilter, anisotropy: s.maximumAnisotropy })), maxTexture: Cesium.ContextLimits.maximumTextureSize };
    },
  };
  // Animation timer for the sea (fx.animate): wakes at the animation rate only while the water sheet is shown, otherwise twice a second.
  (function animLoop() {
    let wait = 500;
    if (fx && !recovering) { fx.animate(performance.now()); wait = fx.seaMaterial && fx.tier.seaFps > 0 ? 1000 / fx.tier.seaFps : 500; }
    setTimeout(animLoop, wait);
  })();
  window.__ready = true;
}

if (!hasWebGL2()) showFallback('This browser or device does not offer WebGL 2, which the 3D view needs.');
else boot().catch((e) => { console.error(e); showFallback('The 3D view could not start.'); });
