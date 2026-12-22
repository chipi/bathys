import * as Cesium from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';
import { PATHS, EARTH, WATER_CAMS, WATER_AREAS } from './paths.js';
import { initWater } from './water.js';

window.CESIUM_BASE_URL = '/cesium/';
Cesium.Ion.defaultAccessToken = '';

const manifest = await (await fetch('/tiles/manifest.json')).json();
const GLOBAL_MAX = manifest.geo_global_max ?? manifest.global_max;
const MAXL = manifest.geo_maxlevel;
const W = 65;
const areas = Object.values(manifest.areas).map((a) => a.bounds);
const cache = new Map();

function intersects(level, x, y) {
  const span = 180 / 2 ** level;
  const west = -180 + x * span, north = 90 - y * span;
  return areas.some(([w, s, e, n]) => west <= e && west + span >= w && north >= s && north - span <= n);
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

// Global tiles exist to GLOBAL_MAX, detailed ones to MAXL inside the three areas. Below the finest
// tile that exists, a bilinear window of the ancestor tile is used.
async function heights(x, y, level) {
  const have = intersects(level, x, y) ? MAXL : GLOBAL_MAX;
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

const viewer = new Cesium.Viewer('app', {
  baseLayer: false, baseLayerPicker: false, geocoder: false, homeButton: false, sceneModePicker: false,
  navigationHelpButton: false, animation: false, timeline: false, fullscreenButton: false, infoBox: false,
  selectionIndicator: false, terrainProvider, msaaSamples: 1,
});
const scene = viewer.scene;
// Render at device pixels (iPhone DPR 3), capped at 2 for GPU cost; Cesium defaults to CSS pixels.
viewer.useBrowserRecommendedResolution = false;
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
// 256 px WebP tiles in the same geographic scheme: global to IMG_G, the three areas to IMG_D. The area layers start at
// level 0: a layer with minimumLevel > 0 makes Cesium stretch its first level over all coarser views (a visible patch).
// (Drawing it in the browser from the 65x65 terrain heights gave visible squares.)
const IMG_G = manifest.img_global_max ?? 8, IMG_D = manifest.img_detail_max ?? 9;
const imgOpts = { url: '/tiles/img/{z}/{x}/{y}.webp', tilingScheme: new Cesium.GeographicTilingScheme(), tileWidth: 256, tileHeight: 256, credit: 'GEBCO 2026 Grid' };
viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({ ...imgOpts, maximumLevel: IMG_G }));
for (const b of areas) viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({ ...imgOpts, tilingScheme: new Cesium.GeographicTilingScheme(), maximumLevel: IMG_D, rectangle: Cesium.Rectangle.fromDegrees(...b) }));

// sea surface at 0 m, translucent, seen from above and from below
// One sphere seen from outside (back faces culled), one seen from inside (front faces culled);
// a single double-sided sphere drew both and doubled the tint over half the globe.
function seaSphere(cullFace) {
  return scene.primitives.add(new Cesium.Primitive({
    geometryInstances: new Cesium.GeometryInstance({
      geometry: new Cesium.EllipsoidGeometry({ radii: Cesium.Ellipsoid.WGS84.radii, slicePartitions: 256, stackPartitions: 128, vertexFormat: Cesium.PerInstanceColorAppearance.FLAT_VERTEX_FORMAT }),
      attributes: { color: Cesium.ColorGeometryInstanceAttribute.fromColor(Cesium.Color.fromCssColorString('#2a7fbf').withAlpha(0.28)) },
    }),
    appearance: new Cesium.PerInstanceColorAppearance({
      flat: true, translucent: true,
      renderState: { blending: Cesium.BlendingState.PRE_MULTIPLIED_ALPHA_BLEND, depthTest: { enabled: true }, depthMask: false, cull: { enabled: true, face: cullFace } },
    }),
    asynchronous: false,
  }));
}
const sea = seaSphere(Cesium.CullFace.BACK);
const seaInside = seaSphere(Cesium.CullFace.FRONT);
seaInside.show = false;

// Under the sea surface the sky and ground haze would paint over the surface seen from below.
scene.preRender.addEventListener(() => {
  const under = scene.camera.positionCartographic.height < 0;
  sea.show = !under && scene.camera.positionCartographic.height < 2.5e6; // far away it only tinted land grey (z-fighting with coarse terrain) seaInside.show = under; scene.skyBox.show = !under;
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
  const sc = (a) => (Math.abs(a) < 100_000 ? a * k : a);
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
function exaggeration(k) { scene.verticalExaggeration = k; window.__water?.rerender(); document.querySelectorAll('[data-x]').forEach((b) => b.classList.toggle('on', +b.dataset.x === k)); }

const ui = document.getElementById('ui');
{ const b = document.createElement('button'); b.textContent = 'Earth'; b.onclick = () => jump(-1, 0); ui.append(b); }
PATHS.forEach((p, i) => { const b = document.createElement('button'); b.textContent = p.label; b.onclick = () => fly(i); ui.append(b); });
[1, 5, 20].forEach((k) => { const b = document.createElement('button'); b.textContent = `${k}x`; b.dataset.x = k; b.onclick = () => exaggeration(k); ui.append(b); });
exaggeration(1);

// ---- water views (see water.js) ----
const waterPrims = scene.primitives.add(new Cesium.PrimitiveCollection());
const dots = scene.primitives.add(new Cesium.PointPrimitiveCollection());
const fmt = Cesium.MaterialAppearance.MaterialSupport.TEXTURED.vertexFormat;
function imagePrimitive(geometry, canvas) {
  return new Cesium.Primitive({
    geometryInstances: new Cesium.GeometryInstance({ geometry }),
    appearance: new Cesium.MaterialAppearance({ material: Cesium.Material.fromType('Image', { image: canvas }), translucent: true, closed: false, flat: true, materialSupport: Cesium.MaterialAppearance.MaterialSupport.TEXTURED }),
    asynchronous: false,
  });
}
const rectOf = (r, h) => new Cesium.RectangleGeometry({ rectangle: Cesium.Rectangle.fromDegrees(...r), height: h, vertexFormat: fmt, granularity: Cesium.Math.RADIANS_PER_DEGREE * 0.2 });
const water = await initWater({
  clear() { waterPrims.removeAll(); dots.removeAll(); },
  sliceShow(a, canvas, rect, depth, k) { waterPrims.add(imagePrimitive(rectOf(rect, -depth * k), canvas)); },
  volumeShow(a, slices, rect, k) { for (const s of slices) waterPrims.add(imagePrimitive(rectOf(rect, -s.depth * k), s.canvas)); },
  curtainShow(a, canvas, line, dmax, k) {
    const g = new Cesium.WallGeometry({ positions: Cesium.Cartesian3.fromDegreesArray([line[0][0], line[0][1], line[1][0], line[1][1]]), maximumHeights: [0, 0], minimumHeights: [-dmax * k, -dmax * k], vertexFormat: fmt, granularity: Cesium.Math.RADIANS_PER_DEGREE * 0.05 });
    waterPrims.add(imagePrimitive(g, canvas));
  },
  particles(a, p, depth, k) {
    const n = p.length / 2;
    if (dots.length !== n) { dots.removeAll(); for (let i = 0; i < n; i++) dots.add({ position: Cesium.Cartesian3.ZERO, pixelSize: 3, color: Cesium.Color.WHITE.withAlpha(0.9) }); }
    for (let i = 0; i < n; i++) dots.get(i).position = Cesium.Cartesian3.fromDegrees(p[i * 2], p[i * 2 + 1], -depth * k);
  },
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
function state() {
  const c = Cesium.Cartographic.fromCartesian(viewer.camera.positionWC);
  const floor = scene.globe.getHeight(c);
  const sorted = [...dts].sort((a, b) => a - b);
  return {
    engine: 'cesium', lon: Cesium.Math.toDegrees(c.longitude), lat: Cesium.Math.toDegrees(c.latitude), alt: c.height,
    floor: floor ?? null, tilesLoaded: scene.globe.tilesLoaded, exaggeration: scene.verticalExaggeration, flying,
    medianFrameMs: sorted.length ? sorted[sorted.length >> 1] : null, maxFrameMs: sorted.length ? sorted[sorted.length - 1] : null,
    heapMB: performance.memory ? performance.memory.usedJSHeapSize / 1e6 : null,
  };
}
setInterval(() => {
  const n = performance.now(); fps = frames / ((n - last) / 1000); frames = 0; last = n;
  const s = state();
  const heap = s.heapMB == null ? 'heap n/a (Chrome only)' : `heap ${s.heapMB.toFixed(0)} MB`;
  hud.textContent = `${heap}   alt ${s.alt.toFixed(0)} m   floor ${s.floor == null ? '-' : s.floor.toFixed(0)} m   x${s.exaggeration}   ${fps.toFixed(0)} fps`;
}, 500);
window.__proto = { look: (wp) => { viewer.camera.cancelFlight(); viewer.camera.setView(view(wp)); }, water, WATER_AREAS, sea, jump, fly, exaggeration, state, viewer, resetStats: () => { dts.length = 0; } };
window.__ready = true;
