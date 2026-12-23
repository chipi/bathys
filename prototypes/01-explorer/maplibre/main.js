import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { PATHS, EARTH, WATER_CAMS, WATER_AREAS } from './paths.js';
import { initWater, hudReal } from './water.js';
import { initRec } from '../shared/rec.js';
import { trackHealth } from '../shared/health.js';
import { WaterLayer, SeaLayer } from './waterlayer.js';

const qs = new URLSearchParams(location.search);
// Stock maplibre-gl: centerClampedToGround off is what lets the camera sit below sea level; a library patch
// was tried and changed nothing measurable (README, MapLibre section).

maplibregl.setWorkerUrl(workerUrl);
const manifest = await (await fetch('/tiles/manifest.json')).json();

// DEM: global tiles to z7 (0.011 deg per sample = Cesium's heightmap level 8), z8-9 only in the three areas.
const DEM_GLOBAL_MAX = 7;
const areas = Object.values(manifest.areas).map((a) => a.bounds);
function tileBounds(z, x, y) {
  const n = 2 ** z, lon = (i) => (i / n) * 360 - 180, lat = (j) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * j / n))) * 180) / Math.PI;
  return [lon(x), lat(y + 1), lon(x + 1), lat(y)];
}
function inArea(z, x, y) {
  const [w, s, e, n] = tileBounds(z, x, y);
  return areas.some(([aw, as, ae, an]) => w <= ae && e >= aw && s <= an && n >= as);
}
// Tile fetch, decode and resampling run in a worker; the protocol handler only forwards.
const demWorker = new Worker(new URL('./demworker.js', import.meta.url), { type: 'module' });
const pending = new Map(); let seq = 0;
demWorker.onmessage = (e) => { const p = pending.get(e.data.id); pending.delete(e.data.id); if (e.data.error) p.reject(new Error(e.data.error)); else p.resolve({ data: e.data.data }); };
maplibregl.addProtocol('terr', (params) => {
  const [z, x, y] = params.url.replace('terr://', '').split('/').map(Number);
  const have = inArea(z, x, y) ? manifest.merc_maxzoom : DEM_GLOBAL_MAX;
  return new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject }); demWorker.postMessage({ id, z, x, y, have }); });
});

const demSource = { type: 'raster-dem', tiles: ['terr://{z}/{x}/{y}'], tileSize: 256, maxzoom: manifest.merc_maxzoom, encoding: 'terrarium' };
const map = new maplibregl.Map({
  container: 'app',
  attributionControl: false,
  pixelRatio: Math.min(window.devicePixelRatio, 2),
  maxPitch: 100,
  centerClampedToGround: qs.get('clamp') === '1',
  center: [-29, 37], zoom: 2,
  style: {
    version: 8,
    projection: { type: 'globe' },
    sources: { dem: demSource, demc: { ...demSource }, base: { type: 'raster', tiles: [location.origin + '/tiles/mimg512/{z}/{x}/{y}.webp'], tileSize: 512, maxzoom: 8 } },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': '#02060f' } },
      { id: 'base', type: 'raster', source: 'base', paint: { 'raster-fade-duration': 0 } },
      // Land is a 500 m satellite mosaic: it goes soft up close. Above sea level this layer fades in a flat muted colour
      // over it as the camera drops below LAND_FADE_FROM (opacity set from the camera altitude, see updateLandFade).
      { id: 'landfade', type: 'color-relief', source: 'demc', paint: {
        'color-relief-opacity': 0,
        'color-relief-color': ['interpolate', ['linear'], ['elevation'], 0, 'rgba(112,118,98,0)', 3, 'rgba(112,118,98,1)'],
      } },
    ],
    terrain: { source: 'dem', exaggeration: 1 },
  },
});
map.touchPitch?.enable?.();
const health = trackHealth(map.getCanvas());
map.on('error', (e) => health.onError(e.error?.message));
window.__map = map;

// MapLibre v6 exposes no camera-position readout, so altitude is derived from the
// camera state with the mercator pixel-distance formula (fov 36.87 deg, 512 px tiles).
function camState() {
  const c = map.getCenter(), z = map.getZoom(), pitch = (map.getPitch() * Math.PI) / 180, bearing = (map.getBearing() * Math.PI) / 180;
  const h = map.getContainer().clientHeight, ctc = 0.5 / Math.tan(0.6435 / 2) * h;
  const mpp = (40075016.686 * Math.cos((c.lat * Math.PI) / 180)) / (512 * 2 ** z);
  const dist = ctc * mpp, elev = map.getCenterElevation?.() ?? 0;
  const horiz = dist * Math.sin(pitch), alt = elev + dist * Math.cos(pitch);
  const dLat = (-horiz * Math.cos(bearing)) / 111320, dLon = (-horiz * Math.sin(bearing)) / (111320 * Math.cos((c.lat * Math.PI) / 180));
  return { lon: c.lng + dLon, lat: c.lat + dLat, alt, altDerived: true, center: [c.lng, c.lat], zoom: z, pitch: map.getPitch(), bearing: map.getBearing(), centerElevation: elev };
}

let k = 1;
// Vertical exaggeration scales only what is below sea level (A7): the scene is a scaled sea floor under an unscaled sky.
// Terrain heights are scaled by the terrain exaggeration, so the floor readout divides by k to show real metres.
const sc = (a) => (a < 0 ? a * k : a);
function opts(wp) {
  return map.calculateCameraOptionsFromTo(new maplibregl.LngLat(wp.from[0], wp.from[1]), (wp.fixedFrom ? wp.from[2] : sc(wp.from[2])), new maplibregl.LngLat(wp.to[0], wp.to[1]), sc(wp.to[2]));
}
function exaggeration(v) {
  k = v;
  map.setTerrain({ source: 'dem', exaggeration: v });
  window.__water?.rerender();
  document.querySelectorAll('[data-x]').forEach((b) => b.classList.toggle('on', +b.dataset.x === v));
}
let flying = false;
function jump(pi, wi) { map.stop(); map.jumpTo(opts((pi === -1 ? EARTH : pi === -2 ? WATER_CAMS : PATHS[pi]).waypoints[wi])); }
// map.flyTo and easeTo drop the `elevation` option (the centre elevation stays 0), so an under-water end point is not
// reached; this animation lerps every camera field itself, elevation included, and jumps each frame.
function animate(o1, ms) {
  const c0 = map.getCenter(), o0 = { lng: c0.lng, lat: c0.lat, zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing(), elevation: map.getCenterElevation?.() ?? 0 };
  const db = ((o1.bearing - o0.bearing + 540) % 360) - 180, t0 = performance.now();
  return new Promise((res) => {
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms), e = t * t * (3 - 2 * t), l = (a, b) => a + (b - a) * e;
      map.jumpTo({ center: [l(o0.lng, o1.center.lng), l(o0.lat, o1.center.lat)], zoom: l(o0.zoom, o1.zoom), pitch: l(o0.pitch, o1.pitch), bearing: o0.bearing + db * e, elevation: l(o0.elevation, o1.elevation) });
      if (t < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
}
async function fly(pi) {
  const wps = PATHS[pi].waypoints;
  map.stop(); map.jumpTo(opts(wps[0])); flying = true;
  for (let i = 1; i < wps.length; i++) await animate(opts(wps[i]), wps[i].seconds * 1000);
  flying = false;
}

const ui = document.getElementById('ui');
{ const b = document.createElement('button'); b.textContent = 'Earth'; b.onclick = () => jump(-1, 0); ui.append(b); }
PATHS.forEach((p, i) => { const b = document.createElement('button'); b.textContent = p.label; b.onclick = () => fly(i); ui.append(b); });
[1, 5, 20].forEach((v) => { const b = document.createElement('button'); b.textContent = `${v}x`; b.dataset.x = v; b.onclick = () => exaggeration(v); ui.append(b); });

const dts = []; let lastT = performance.now(), frames = 0, last = performance.now(), fps = 0;
map.on('render', () => { const n = performance.now(); dts.push(n - lastT); lastT = n; frames++; if (dts.length > 2000) dts.shift(); });
const resetStats = () => { dts.length = 0; };
function stats() {
  const sorted = [...dts].sort((a, b) => a - b);
  return { medianFrameMs: sorted.length ? sorted[sorted.length >> 1] : null, maxFrameMs: sorted.length ? sorted[sorted.length - 1] : null };
}

// ---- land fade (B9): flat muted colour over the land mosaic below 35 km altitude, full strength by 15 km, 0.88 at most;
// same thresholds and smoothstep as cesium/main.js (there the flat colour carries GEBCO relief, here it does not) ----
const LAND_FADE_FROM = 35_000, LAND_FADE_FULL = 15_000, LAND_FADE_MAX = 0.88;
let fadeNow = 0;
function updateLandFade() {
  const a = camState().alt, t = Math.min(1, Math.max(0, (LAND_FADE_FROM - a) / (LAND_FADE_FROM - LAND_FADE_FULL))), o = +(LAND_FADE_MAX * t * t * (3 - 2 * t)).toFixed(2);
  if (Math.abs(o - fadeNow) >= 0.02 || (o === 0) !== (fadeNow === 0)) { fadeNow = o; map.setPaintProperty('landfade', 'color-relief-opacity', o); }
}
map.on('move', updateLandFade);

function state() {
  const s = camState();
  const floorAt = s.lon == null ? null : map.queryTerrainElevation([s.lon, s.lat]);
  return {
    engine: 'maplibre', ...s, floor: floorAt ?? null, tilesLoaded: map.loaded() && map.areTilesLoaded(), exaggeration: k, flying,
    // real metres (A3): the scene metres above, divided by the exaggeration where it was applied
    altReal: hudReal(s.alt, floorAt, k).alt, floorReal: hudReal(s.alt, floorAt, k).floor,
    centerFloor: map.queryTerrainElevation(map.getCenter()) ?? null, ...stats(), landFade: fadeNow, contextLost: health.contextLost, renderErrors: health.errors,
    heapMB: performance.memory ? performance.memory.usedJSHeapSize / 1e6 : null,
  };
}

// ---- sea surface and water views (see water.js, waterlayer.js) ----
const cam = () => { const s = camState(); return { lon: s.lon, lat: s.lat, alt: s.alt }; };
const sea = new SeaLayer(cam), wl = new WaterLayer(cam);
map.once('style.load', () => map.addLayer(sea));
window.__sea = sea;
const ensureLayer = () => { if (!map.getLayer('water')) map.addLayer(wl); };
const water = await initWater({
  clear() { ensureLayer(); wl.clear(); },
  sliceShow(a, canvas, r, depth, k) { ensureLayer(); wl.addGrid(canvas, 36, 24, (s, t) => [r[0] + (r[2] - r[0]) * s, r[3] - (r[3] - r[1]) * t, -depth * k]); },
  volumeKind: 'raymarch',
  volumeShow(a, slices, r, k, vol) { ensureLayer(); wl.setVolume(vol, r, k); },
  curtainShow(a, canvas, line, dmax, k) { ensureLayer(); wl.addGrid(canvas, 64, 8, (s, t) => [line[0][0] + (line[1][0] - line[0][0]) * s, line[0][1] + (line[1][1] - line[0][1]) * s, -dmax * k * t]); },
  particles(a, p, depth, k, trail) { ensureLayer(); wl.setPoints(p, -depth * k, trail); },
  curtainParticles(a, p, k, trail) { ensureLayer(); wl.setPoints(p, 0, trail, 3, k); },
  goto(area, mode) { jump(-2, WATER_AREAS.indexOf(area) * 2 + (mode === 'curtain' ? 1 : 0)); },
}, () => k);

initRec({ container: ui, paths: PATHS, fly, resetStats, state });

const hud = document.getElementById('hud');
const fmtM = (v) => (v == null ? '-' : v.toFixed(0));
setInterval(() => {
  const n = performance.now(); fps = frames / ((n - last) / 1000); frames = 0; last = n;
  const s = state();
  const heap = s.heapMB == null ? 'heap n/a (Chrome only)' : `heap ${s.heapMB.toFixed(0)} MB`;
  hud.textContent = `${heap}   alt ${fmtM(s.altReal)} m   floor ${fmtM(s.floorReal)} m   x${k}   ${fps.toFixed(0)} fps   ${health.text()}`;
}, 500);
window.__proto = { look: (wp) => { map.stop(); map.jumpTo(opts(wp)); }, water, WATER_AREAS, wl, sea, jump, fly, exaggeration, state, map, resetStats };
document.querySelector('[data-x="1"]').classList.add('on');
map.once('load', () => { window.__ready = true; });
