import * as Cesium from 'cesium';
import 'cesium/Build/Cesium/Widgets/CesiumWidget/CesiumWidget.css';
import { PATHS, EARTH, WATER_CAMS, WATER_AREAS } from '../shared/paths.js';
import { initWater, hudReal } from '../shared/water.js';
import { initRec } from '../shared/rec.js';
import { trackHealth } from '../shared/health.js';
import { Trails } from './trails.js';
import { volumePrimitive } from './volume.js';

window.CESIUM_BASE_URL = '/cesium/';
Cesium.Ion.defaultAccessToken = '';

const manifest = await (await fetch('/tiles/manifest.json')).json();
const GLOBAL_MAX = manifest.geo_global_max ?? manifest.global_max;
const W = 65;
// Detail regions (data/regions.py): imagery to imgMax, terrain heights to terrainMax, inside the box [west, east, south, north].
const regions = manifest.regions;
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

// Global tiles exist to GLOBAL_MAX, detailed ones to the region's terrainMax. Below the finest
// tile that exists, a bilinear window of the ancestor tile is used.
async function heights(x, y, level) {
  const have = maxLevelFor(level, x, y);
  if (level <= have) return (await loadTile(level, x, y)) || new Float32Array(W * W);
  const k = level - have, f = 2 ** k;
  const anc = await loadTile(have, x >> k, y >> k);
  if (!anc) return new Float32Array(W * W);
  const ox = (x % f) / f * (W - 1), oy = (y % f) / f * (W - 1), s = (W - 1) / f;
  const out = new Float32Array(W * W);
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
    const fx = ox + i / (W - 1) * s, fy = oy + j / (W - 1) * s;
    const x0 = Math.min(Math.floor(fx), W - 2), y0 = Math.min(Math.floor(fy), W - 2), tx = fx - x0, ty = fy - y0;
    out[j * W + i] = anc[y0 * W + x0] * (1 - tx) * (1 - ty) + anc[y0 * W + x0 + 1] * tx * (1 - ty) + anc[(y0 + 1) * W + x0] * (1 - tx) * ty + anc[(y0 + 1) * W + x0 + 1] * tx * ty;
  }
  return out;
}

const terrainProvider = new Cesium.CustomHeightmapTerrainProvider({
  callback: heights, width: W, height: W, tilingScheme: new Cesium.GeographicTilingScheme(),
});

// CesiumWidget (the globe alone) instead of Viewer: no toolbar, timeline, geocoder or info box code in the bundle.
// requestRenderMode: a frame is drawn only when something changed (camera, tiles, animation), which saves battery;
// everything that animates calls scene.requestRender() (the particle trails do it on every write).
const viewer = new Cesium.CesiumWidget('app', {
  baseLayer: false, terrainProvider, msaaSamples: 1, requestRenderMode: true, maximumRenderTimeChange: Infinity,
  useBrowserRecommendedResolution: false,
});
const scene = viewer.scene;
// Render at device pixels (iPhone DPR 3), capped at 2 for GPU cost; Cesium defaults to CSS pixels.
viewer.resolutionScale = Math.min(window.devicePixelRatio || 1, 2);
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
// sun from the north-west at about 40 degrees, fixed in the local frame so slopes
// are shaded the same from any view (a headlight, or a camera-relative light, flattens a top-down view)
const SUN_ENU = new Cesium.Cartesian3(0.55, -0.55, -0.63);
scene.preRender.addEventListener(() => {
  const m = Cesium.Transforms.eastNorthUpToFixedFrame(scene.camera.positionWC);
  const d = Cesium.Matrix4.multiplyByPointAsVector(m, SUN_ENU, new Cesium.Cartesian3());
  scene.light.direction = Cesium.Cartesian3.normalize(d, scene.light.direction);
});

// Colour + hillshade imagery is pre-rendered from the full-resolution GEBCO grid (data/prepare.py imagery),
// 256 px WebP tiles in the same geographic scheme: global to IMG_G, each detail region to its imgMax. The region layers start at
// level 0: a layer with minimumLevel > 0 makes Cesium stretch its first level over all coarser views (a visible patch).
// (Drawing it in the browser from the 65x65 terrain heights gave visible squares.)
// Tiles that do not exist (sea tiles above the regions' sea level, land-free tiles) answer 404; Cesium then keeps the coarser tile.
const IMG_G = manifest.img_global_max ?? 8;
const imgOpts = { url: '/tiles/img/{z}/{x}/{y}.webp', tilingScheme: new Cesium.GeographicTilingScheme(), tileWidth: 256, tileHeight: 256, credit: 'GEBCO 2026 Grid' };
viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({ ...imgOpts, maximumLevel: IMG_G }));
for (const r of regions) {
  const [w, e, s, n] = r.box;
  viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({ ...imgOpts, tilingScheme: new Cesium.GeographicTilingScheme(), maximumLevel: r.imgMax, rectangle: Cesium.Rectangle.fromDegrees(w, s, e, n) }));
}

// Sea surface at 0 m: a thin translucent rectangle that follows the view, tessellated finely (0.02 degrees = 0.1 m chord sag
// close up, 0.09 degrees = 2 m at most, which is as coarse as it gets: the view rectangle is limited to 14 degrees, about 1,500 km
// altitude, and the sea is not drawn from further away). The earlier whole-globe sphere had 1.4 degree facets whose chords
// sagged up to 960 m below sea level, so shallow seabed poked through as diamonds; a coarse plane would tint low land in dots.
const SEA_COLOR = Cesium.Color.fromCssColorString('#2a7fbf').withAlpha(0.28);
let sea = null, seaView = null;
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
  seaView = { rect: rectangle, h: Math.max(Math.abs(scene.camera.positionCartographic.height), 1) };
}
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
    const near = c.longitude > r.west + w * 0.3 && c.longitude < r.east - w * 0.3 && c.latitude > r.south + ht * 0.3 && c.latitude < r.north - ht * 0.3;
    if (near && hr < 0.34 && (vr.east - vr.west) < w * 0.8 + 1e-9) return;
  }
  buildSea(seaRect(vr));
}

// Under the sea surface the sky and ground haze would paint over the surface seen from below.
scene.preRender.addEventListener(() => {
  updateSea();
  scene.skyBox.show = scene.camera.positionCartographic.height >= 0;
});

// Close to land the 500 m NASA image gets blurry, so below about 30 km it fades toward a flat muted colour with GEBCO relief
// (tiles/landrel, written by data/prepare.py landrel; alpha = land fraction from GEBCO TID, so only land is covered).
const landFlat = viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({
  url: '/tiles/landrel/{z}/{x}/{y}.webp', tilingScheme: new Cesium.GeographicTilingScheme(), tileWidth: 256, tileHeight: 256,
  minimumLevel: 6, maximumLevel: 8, hasAlphaChannel: true, credit: 'GEBCO 2026 Grid',
}));
landFlat.show = false;
// Inside a Sentinel-2 region (10 m land imagery) the flat colour is not wanted: it fades out over 0.25 degrees inside the box edge.
const s2Boxes = regions.filter((r) => r.s2).map((r) => r.box);
function s2Inside(lon, lat) {
  let d = -1;
  for (const [w, e, s, n] of s2Boxes) d = Math.max(d, Math.min(lon - w, e - lon, lat - s, n - lat));
  const t = Cesium.Math.clamp(d / 0.25, 0, 1);
  return t * t * (3 - 2 * t);
}
scene.preRender.addEventListener(() => {
  const c = scene.camera.positionCartographic, alt = c.height, t = Cesium.Math.clamp((35_000 - alt) / 20_000, 0, 1);
  landFlat.alpha = 0.88 * t * t * (3 - 2 * t) * (1 - s2Inside(Cesium.Math.toDegrees(c.longitude), Cesium.Math.toDegrees(c.latitude)));
  landFlat.show = landFlat.alpha > 0.005;
});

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
let flying = false;
function jump(pi, wi) { viewer.camera.cancelFlight(); viewer.camera.setView(view((pi === -1 ? EARTH : pi === -2 ? WATER_CAMS : PATHS[pi]).waypoints[wi])); }
function fly(pi) {
  const wps = PATHS[pi].waypoints;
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

const ui = document.getElementById('ui');
{ const b = document.createElement('button'); b.textContent = 'Earth'; b.onclick = () => jump(-1, 0); ui.append(b); }
PATHS.forEach((p, i) => { const b = document.createElement('button'); b.textContent = p.label; b.onclick = () => fly(i); ui.append(b); });
[1, 5, 20].forEach((k) => { const b = document.createElement('button'); b.textContent = `${k}x`; b.dataset.x = k; b.onclick = () => exaggeration(k); ui.append(b); });
exaggeration(1);

// ---- water views (see shared/water.js) ----
const waterPrims = scene.primitives.add(new Cesium.PrimitiveCollection());
const trails = scene.primitives.add(new Trails(scene));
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
const water = await initWater({
  volumeKind: 'raymarch',
  clear() { waterPrims.removeAll(); trails.show = false; scene.requestRender(); },
  sliceShow(a, canvas, rect, depth, k) { waterPrims.add(imagePrimitive(rectOf(rect, -depth * k), canvas)); scene.requestRender(); },
  volumeShow(a, slices, rect, k, vol) { waterPrims.add(volumePrimitive(vol, k)); scene.requestRender(); },
  curtainShow(a, canvas, line, dmax, k) {
    const g = new Cesium.WallGeometry({ positions: Cesium.Cartesian3.fromDegreesArray([line[0][0], line[0][1], line[1][0], line[1][1]]), maximumHeights: [0, 0], minimumHeights: [-dmax * k, -dmax * k], vertexFormat: fmt, granularity: Cesium.Math.RADIANS_PER_DEGREE * 0.05 });
    waterPrims.add(imagePrimitive(g, canvas)); scene.requestRender();
  },
  particles(a, p, depth, k, trail) { trailsFor(a, trail); trails.write(trail, k, depth); },
  curtainParticles(a, p, k, trail) { trailsFor(a, trail); trails.write(trail, k); },
  goto(area, mode) { jump(-2, WATER_AREAS.indexOf(area) * 2 + (mode === 'curtain' ? 1 : 0)); },
}, () => scene.verticalExaggeration);

const hud = document.getElementById('hud');
let frames = 0, last = performance.now(), fps = 0;
const dts = [];
let lastT = performance.now();
scene.postRender.addEventListener(() => {
  const n = performance.now(); dts.push(n - lastT); lastT = n; frames++;
  if (dts.length > 2000) dts.shift();
});
const health = trackHealth(scene.canvas);
scene.renderError.addEventListener((s, err) => health.onError(err?.message ?? err));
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
  };
}
setInterval(() => {
  const n = performance.now(); fps = frames / ((n - last) / 1000); frames = 0; last = n;
  const s = state(), r = hudReal(s.alt, s.floor, s.exaggeration);
  const heap = s.heapMB == null ? 'heap n/a (Chrome only)' : `heap ${s.heapMB.toFixed(0)} MB`;
  hud.textContent = `${heap}   alt ${r.alt.toFixed(0)} m   floor ${r.floor == null ? '-' : r.floor.toFixed(0)} m (real)   x${s.exaggeration}   ${fps.toFixed(0)} fps   ${health.text()}`;
}, 500);
// resetStats clears the frame history; in request-render mode a frame is only drawn when something changed
const resetStats = () => { dts.length = 0; lastT = performance.now(); scene.requestRender(); };
{ const b = document.createElement('button'); b.textContent = 'Legend'; b.onclick = () => { const l = document.getElementById('legend'); l.style.display = l.style.display === 'block' ? 'none' : 'block'; }; ui.append(b); }
initRec({ container: ui, paths: PATHS, fly, resetStats, state });
window.__proto = { look: (wp) => { viewer.camera.cancelFlight(); viewer.camera.setView(view(wp)); }, water, WATER_AREAS, get sea() { return sea; }, jump, fly, exaggeration, state, viewer, resetStats };
window.__ready = true;
