import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { PATHS, EARTH, WATER_CAMS, WATER_AREAS } from './paths.js';
import { initWater } from './water.js';
import { WaterLayer } from './waterlayer.js';

maplibregl.setWorkerUrl(workerUrl);
const manifest = await (await fetch('/tiles/manifest.json')).json();

const GLOBAL_MAX = manifest.global_max;
const areas = Object.values(manifest.areas).map((a) => a.bounds);
const cache = new Map();

function tileBounds(z, x, y) {
  const n = 2 ** z, lon = (i) => (i / n) * 360 - 180, lat = (j) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * j / n))) * 180) / Math.PI;
  return [lon(x), lat(y + 1), lon(x + 1), lat(y)];
}
function inArea(z, x, y) {
  const [w, s, e, n] = tileBounds(z, x, y);
  return areas.some(([aw, as, ae, an]) => w <= ae && e >= aw && s <= an && n >= as);
}
function decode(rgba) {
  const out = new Float32Array(256 * 256);
  for (let i = 0; i < out.length; i++) out[i] = rgba[i * 4] * 256 + rgba[i * 4 + 1] + rgba[i * 4 + 2] / 256 - 32768;
  return out;
}
async function loadHeights(z, x, y) {
  const key = `${z}/${x}/${y}`;
  if (!cache.has(key)) cache.set(key, (async () => {
    const r = await fetch(`/tiles/terrarium/${key}.png`);
    if (!r.ok) return null;
    const bmp = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const c = new OffscreenCanvas(256, 256), g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(bmp, 0, 0);
    return decode(g.getImageData(0, 0, 256, 256).data);
  })());
  return cache.get(key);
}
function encode(h) {
  const c = new OffscreenCanvas(256, 256), g = c.getContext('2d'), img = g.createImageData(256, 256);
  for (let i = 0; i < h.length; i++) {
    const v = Math.min(65535.99, Math.max(0, h[i] + 32768));
    img.data[i * 4] = Math.floor(v / 256); img.data[i * 4 + 1] = Math.floor(v % 256); img.data[i * 4 + 2] = Math.floor((v - Math.floor(v)) * 256); img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c.convertToBlob({ type: 'image/png' }).then((b) => b.arrayBuffer());
}
// Global tiles to GLOBAL_MAX everywhere; finer tiles only inside the three areas. Elsewhere a finer
// request is answered from the ancestor tile (decoded, bilinear, re-encoded: Terrarium bytes cannot be
// interpolated as colours).
maplibregl.addProtocol('terr', async (params) => {
  const [z, x, y] = params.url.replace('terr://', '').split('/').map(Number);
  const have = inArea(z, x, y) ? manifest.merc_maxzoom : GLOBAL_MAX;
  if (z <= have) {
    const r = await fetch(`/tiles/terrarium/${z}/${x}/${y}.png`);
    if (r.ok) return { data: await r.arrayBuffer() };
    return { data: await encode(new Float32Array(256 * 256)) };
  }
  const k = z - have, f = 2 ** k;
  const anc = await loadHeights(have, x >> k, y >> k);
  if (!anc) return { data: await encode(new Float32Array(256 * 256)) };
  const ox = ((x % f) / f) * 255, oy = ((y % f) / f) * 255, s = 255 / f, out = new Float32Array(256 * 256);
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
    const fx = ox + (i / 255) * s, fy = oy + (j / 255) * s;
    const x0 = Math.min(Math.floor(fx), 254), y0 = Math.min(Math.floor(fy), 254), tx = fx - x0, ty = fy - y0;
    out[j * 256 + i] = anc[y0 * 256 + x0] * (1 - tx) * (1 - ty) + anc[y0 * 256 + x0 + 1] * tx * (1 - ty) + anc[(y0 + 1) * 256 + x0] * (1 - tx) * ty + anc[(y0 + 1) * 256 + x0 + 1] * tx * ty;
  }
  return { data: await encode(out) };
});

// Land colour tiles (NASA Blue Marble, July 2004; land-only RGBA); tiles without land do not exist, so answer with a transparent one.
const emptyPng = await (async () => { const c = new OffscreenCanvas(1, 1); c.getContext('2d'); return (await c.convertToBlob({ type: 'image/png' })).arrayBuffer(); })();
maplibregl.addProtocol('land', async (params) => {
  const r = await fetch('/tiles/land/' + params.url.replace('land://', '') + '.webp');
  return { data: r.ok ? await r.arrayBuffer() : emptyPng.slice(0) };
});

const relief = ['interpolate', ['linear'], ['elevation'],
  -11000, '#0a1a45', -8000, '#163a7c', -5000, '#2a6bb0', -3000, '#2f9fbf', -1000, '#5ecfc0', -100, '#b5e8c8',
  -5, '#dff0d0', 0.5, 'rgba(223,240,208,0)'];  // land is drawn from the NASA imagery layer above

const demSource = { type: 'raster-dem', tiles: ['terr://{z}/{x}/{y}'], tileSize: 256, maxzoom: manifest.merc_maxzoom, encoding: 'terrarium' };
const map = new maplibregl.Map({
  container: 'app',
  attributionControl: false,
  maxPitch: 100,
  centerClampedToGround: new URLSearchParams(location.search).get('clamp') !== '0',
  center: [-29, 37], zoom: 2,
  style: {
    version: 8,
    projection: { type: 'globe' },
    sources: { dem: demSource, 'dem-paint': demSource, land: { type: 'raster', tiles: ['land://{z}/{x}/{y}'], tileSize: 256, maxzoom: manifest.land_maxzoom ?? 8 } },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': '#02060f' } },
      { id: 'relief', type: 'color-relief', source: 'dem-paint', paint: { 'color-relief-color': relief } },
      { id: 'land', type: 'raster', source: 'land', paint: { 'raster-fade-duration': 0 } },
      { id: 'hs', type: 'hillshade', source: 'dem-paint', paint: { 'hillshade-exaggeration': 0.25, 'hillshade-illumination-direction': 315, 'hillshade-shadow-color': '#000a1a', 'hillshade-highlight-color': '#ffffff' } },
    ],
    terrain: { source: 'dem', exaggeration: 1 },
  },
});
map.touchPitch?.enable?.();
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
function opts(wp) {
  const sc = (a) => (Math.abs(a) < 100_000 ? a * k : a);
  const o = map.calculateCameraOptionsFromTo(new maplibregl.LngLat(wp.from[0], wp.from[1]), (wp.fixedFrom ? wp.from[2] : sc(wp.from[2])), new maplibregl.LngLat(wp.to[0], wp.to[1]), sc(wp.to[2]));
  return o;
}
function exaggeration(v) {
  k = v;
  map.setTerrain({ source: 'dem', exaggeration: v });
  window.__water?.rerender();
  document.querySelectorAll('[data-x]').forEach((b) => b.classList.toggle('on', +b.dataset.x === v));
}
let flying = false;
function jump(pi, wi) { map.stop(); map.jumpTo(opts((pi === -1 ? EARTH : pi === -2 ? WATER_CAMS : PATHS[pi]).waypoints[wi])); }
async function fly(pi) {
  const wps = PATHS[pi].waypoints;
  map.stop(); map.jumpTo(opts(wps[0])); flying = true;
  for (let i = 1; i < wps.length; i++) {
    await new Promise((res) => { map.once('moveend', res); map.flyTo({ ...opts(wps[i]), duration: wps[i].seconds * 1000, essential: true }); });
  }
  flying = false;
}

const ui = document.getElementById('ui');
{ const b = document.createElement('button'); b.textContent = 'Earth'; b.onclick = () => jump(-1, 0); ui.append(b); }
PATHS.forEach((p, i) => { const b = document.createElement('button'); b.textContent = p.label; b.onclick = () => fly(i); ui.append(b); });
[1, 5, 20].forEach((v) => { const b = document.createElement('button'); b.textContent = `${v}x`; b.dataset.x = v; b.onclick = () => exaggeration(v); ui.append(b); });

const dts = []; let lastT = performance.now(), frames = 0, last = performance.now(), fps = 0;
map.on('render', () => { const n = performance.now(); dts.push(n - lastT); lastT = n; frames++; if (dts.length > 2000) dts.shift(); });
function state() {
  const s = camState();
  const sorted = [...dts].sort((a, b) => a - b);
  const floorAt = s.lon == null ? null : map.queryTerrainElevation([s.lon, s.lat]);
  return {
    engine: 'maplibre', ...s, floor: floorAt ?? null, tilesLoaded: map.loaded() && map.areTilesLoaded(), exaggeration: k, flying,
    centerFloor: map.queryTerrainElevation(map.getCenter()) ?? null,
    medianFrameMs: sorted.length ? sorted[sorted.length >> 1] : null, maxFrameMs: sorted.length ? sorted[sorted.length - 1] : null,
    heapMB: performance.memory ? performance.memory.usedJSHeapSize / 1e6 : null,
  };
}
// ---- water views (see water.js, waterlayer.js) ----
const wl = new WaterLayer();
const ensureLayer = () => { if (!map.getLayer('water')) map.addLayer(wl); };
const water = await initWater({
  clear() { ensureLayer(); wl.clear(); },
  sliceShow(a, canvas, r, depth, k) { ensureLayer(); wl.addGrid(canvas, 36, 24, (s, t) => [r[0] + (r[2] - r[0]) * s, r[3] - (r[3] - r[1]) * t, -depth * k]); },
  volumeShow(a, slices, r, k) { ensureLayer(); for (const sl of slices) wl.addGrid(sl.canvas, 12, 8, (s, t) => [r[0] + (r[2] - r[0]) * s, r[3] - (r[3] - r[1]) * t, -sl.depth * k]); },
  curtainShow(a, canvas, line, dmax, k) { ensureLayer(); wl.addGrid(canvas, 64, 8, (s, t) => [line[0][0] + (line[1][0] - line[0][0]) * s, line[0][1] + (line[1][1] - line[0][1]) * s, -dmax * k * t]); },
  particles(a, p, depth, k) { ensureLayer(); wl.setPoints(p, -depth * k); },
  goto(area, mode) { jump(-2, WATER_AREAS.indexOf(area) * 2 + (mode === 'curtain' ? 1 : 0)); },
}, () => k);

const hud = document.getElementById('hud');
setInterval(() => {
  const n = performance.now(); fps = frames / ((n - last) / 1000); frames = 0; last = n;
  const s = state();
  const heap = s.heapMB == null ? 'heap n/a (Chrome only)' : `heap ${s.heapMB.toFixed(0)} MB`;
  hud.textContent = `${heap}   alt ${s.alt == null ? '-' : s.alt.toFixed(0)} m   floor ${s.floor == null ? '-' : s.floor.toFixed(0)} m   x${k}   ${fps.toFixed(0)} fps`;
}, 500);
window.__proto = { look: (wp) => { map.stop(); map.jumpTo(opts(wp)); }, water, WATER_AREAS, wl, jump, fly, exaggeration, state, map, resetStats: () => { dts.length = 0; } };
document.querySelector('[data-x="1"]').classList.add('on');
map.once('load', () => { window.__ready = true; });
