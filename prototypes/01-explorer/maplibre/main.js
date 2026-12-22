import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { PATHS } from './paths.js';

maplibregl.setWorkerUrl(workerUrl);
const manifest = await (await fetch('/tiles/manifest.json')).json();
const NODATA = manifest.nodata_m;
const areas = Object.values(manifest.areas).map((a) => a.bounds);

// Terrarium flat tile (NODATA_M) for tiles outside the three cuts, so the server sees no 404 storm.
const flatBlob = await (async () => {
  const c = new OffscreenCanvas(256, 256), g = c.getContext('2d'), v = NODATA + 32768;
  g.fillStyle = `rgb(${Math.floor(v / 256)},${Math.floor(v % 256)},0)`; g.fillRect(0, 0, 256, 256);
  return c.convertToBlob({ type: 'image/png' });
})();
const flatBuf = await flatBlob.arrayBuffer();
function tileBounds(z, x, y) {
  const n = 2 ** z, lon = (i) => (i / n) * 360 - 180, lat = (j) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * j / n))) * 180) / Math.PI;
  return [lon(x), lat(y + 1), lon(x + 1), lat(y)];
}
maplibregl.addProtocol('terr', async (params) => {
  const [z, x, y] = params.url.replace('terr://', '').split('/').map(Number);
  const [w, s, e, n] = tileBounds(z, x, y);
  if (areas.some(([aw, as, ae, an]) => w < ae && e > aw && s < an && n > as)) {
    const r = await fetch(`/tiles/terrarium/${z}/${x}/${y}.png`);
    if (r.ok) return { data: await r.arrayBuffer() };
  }
  return { data: flatBuf.slice(0) };
});

const relief = ['interpolate', ['linear'], ['elevation'],
  -11000, '#0a1a45', -8000, '#163a7c', -5000, '#2a6bb0', -3000, '#2f9fbf', -1000, '#5ecfc0', -100, '#b5e8c8',
  -5, '#dff0d0', 5, '#d8c88e', 150, '#5f8f4b', 1500, '#8b7a56', 3000, '#f0f0f0'];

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
    sources: { dem: demSource, 'dem-paint': demSource },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': '#02060f' } },
      { id: 'relief', type: 'color-relief', source: 'dem-paint', paint: { 'color-relief-color': relief } },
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
  const o = map.calculateCameraOptionsFromTo(new maplibregl.LngLat(wp.from[0], wp.from[1]), sc(wp.from[2]), new maplibregl.LngLat(wp.to[0], wp.to[1]), sc(wp.to[2]));
  return o;
}
function exaggeration(v) {
  k = v;
  map.setTerrain({ source: 'dem', exaggeration: v });
  document.querySelectorAll('[data-x]').forEach((b) => b.classList.toggle('on', +b.dataset.x === v));
}
let flying = false;
function jump(pi, wi) { map.stop(); map.jumpTo(opts(PATHS[pi].waypoints[wi])); }
async function fly(pi) {
  const wps = PATHS[pi].waypoints;
  map.stop(); map.jumpTo(opts(wps[0])); flying = true;
  for (let i = 1; i < wps.length; i++) {
    await new Promise((res) => { map.once('moveend', res); map.flyTo({ ...opts(wps[i]), duration: wps[i].seconds * 1000, essential: true }); });
  }
  flying = false;
}

const ui = document.getElementById('ui');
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
const hud = document.getElementById('hud');
setInterval(() => {
  const n = performance.now(); fps = frames / ((n - last) / 1000); frames = 0; last = n;
  const s = state();
  hud.textContent = `alt ${s.alt == null ? '-' : s.alt.toFixed(0)} m   floor ${s.floor == null ? '-' : s.floor.toFixed(0)} m   x${k}   ${fps.toFixed(0)} fps`;
}, 500);
window.__proto = { jump, fly, exaggeration, state, map, resetStats: () => { dts.length = 0; } };
document.querySelector('[data-x="1"]').classList.add('on');
map.once('load', () => { window.__ready = true; });
