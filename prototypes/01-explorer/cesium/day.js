// A day of sea surface temperature from one day file, coloured here and read under the cursor here (D95).
// The file comes from the running extension through the dev server's proxy (vite.config.js): the platform sends no CORS headers,
// and the product serves page and API from one origin.
import * as Cesium from 'cesium';
import 'cesium/Build/Cesium/Widgets/CesiumWidget/CesiumWidget.css';
import { SCALES, inflate, decode, cellAt, paint } from './dayfile.js';

window.CESIUM_BASE_URL = '/cesium/';
Cesium.Ion.defaultAccessToken = '';

const API = '/api/app/ocean/day-files';
const params = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);

const viewer = new Cesium.CesiumWidget('app', {
  baseLayer: false, requestRenderMode: true, maximumRenderTimeChange: Infinity, msaaSamples: 1,
});
const scene = viewer.scene;
scene.globe.baseColor = Cesium.Color.fromCssColorString('#4a4a4a'); // what shows where the layer is transparent: land
scene.globe.showGroundAtmosphere = false;
scene.fog.enabled = false;
scene.skyAtmosphere.show = false;

let day = null, layer = null, variable = 'sst';
const timings = [];

// One texture for the whole world: no tiles to cut, no seam between them, and the grid is inside every phone's texture limit.
function provider(canvas, onImage) {
  return {
    tileWidth: canvas.width, tileHeight: canvas.height, minimumLevel: 0, maximumLevel: 0,
    tilingScheme: new Cesium.GeographicTilingScheme({ numberOfLevelZeroTilesX: 1, numberOfLevelZeroTilesY: 1 }),
    rectangle: Cesium.Rectangle.MAX_VALUE, hasAlphaChannel: true, errorEvent: new Cesium.Event(),
    credit: undefined, proxy: undefined, tileDiscardPolicy: undefined,
    getTileCredits: () => [], pickFeatures: () => undefined,
    requestImage: () => { onImage(); return Promise.resolve(canvas); },
  };
}

// Colours the held day and resolves once the globe has drawn it. The old layer stays until then, so nothing flashes.
async function show() {
  const started = performance.now();
  const canvas = paint(day, variable);
  const coloured = performance.now() - started;
  const old = layer;
  let taken = false;
  layer = new Cesium.ImageryLayer(provider(canvas, () => { taken = true; }), { magnificationFilter: Cesium.TextureMagnificationFilter.NEAREST });
  viewer.imageryLayers.add(layer);
  await new Promise((resolve) => {
    let settled = 0;
    const off = scene.postRender.addEventListener(() => {
      settled = taken && scene.globe.tilesLoaded ? settled + 1 : 0;
      if (settled >= 2) { off(); resolve(); } else setTimeout(() => scene.requestRender(), 0);
    });
    scene.requestRender();
  });
  if (old) viewer.imageryLayers.remove(old, true);
  scene.requestRender();
  return { colourMs: coloured, drawnMs: performance.now() - started };
}

function legend() {
  const s = SCALES[variable], [min, max] = s.range;
  $('bar').style.background = `linear-gradient(90deg, ${s.stops.map(([at, c]) => `${c} ${at * 100}%`).join(',')})`;
  $('min').textContent = `${min} ${s.unit} or less`;
  $('max').textContent = `${max} ${s.unit} or more`;
  $('what').textContent = `${s.label}, ${day.day}`;
  document.querySelectorAll('[data-var]').forEach((b) => b.classList.toggle('on', b.dataset.var === variable));
}

async function load(wanted) {
  $('status').textContent = `loading ${wanted} ...`;
  const t0 = performance.now();
  const response = await fetch(`${API}/${wanted}`);
  if (!response.ok) { $('status').textContent = `${wanted}: not held (${response.status})`; return false; }
  const body = await response.arrayBuffer();
  const t1 = performance.now();
  const raw = await inflate(body);
  const t2 = performance.now();
  day = decode(raw);
  const t3 = performance.now();
  const drawn = await show();
  legend();
  const t = { day: wanted, fetchMs: t1 - t0, inflateMs: t2 - t1, decodeMs: t3 - t2, colourMs: drawn.colourMs, requestToDrawnMs: performance.now() - t0 };
  timings.push(t);
  $('status').textContent = `${wanted}  request to drawn ${t.requestToDrawnMs.toFixed(0)} ms (decode ${t.decodeMs.toFixed(0)}, colour ${t.colourMs.toFixed(0)})`;
  return true;
}

async function choose(next) {
  variable = next;
  const drawn = await show();
  legend();
  return drawn;
}

let busy = false;
async function step(by) {
  if (busy || !day) return;
  busy = true;
  const next = new Date(`${day.day}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + by);
  try { await load(next.toISOString().slice(0, 10)); } finally { busy = false; }
}

const signed = (v) => `${v > 0 ? '+' : ''}${v.toFixed(2)}`;
function describe(c) {
  const at = `${Math.abs(c.lat).toFixed(3)}°${c.lat < 0 ? 'S' : 'N'} ${Math.abs(c.lon).toFixed(3)}°${c.lon < 0 ? 'W' : 'E'}`;
  if (c.land) return `${at}\nland: no sea value`;
  const or = (v, f) => (v === null ? 'no data' : f(v));
  return `${at}\ntemperature ${or(c.sst, (v) => `${v.toFixed(2)} °C`)}\nfrom normal ${or(c.anom, (v) => `${signed(v)} °C`)}\nerror estimate ${or(c.err, (v) => `${v.toFixed(2)} °C`)}\nice ${c.ice}%`;
}

function read(position) {
  if (!day) return;
  const point = scene.camera.pickEllipsoid(position, scene.globe.ellipsoid);
  if (!point) { $('readout').textContent = ''; return; }
  const c = Cesium.Cartographic.fromCartesian(point);
  $('readout').textContent = describe(cellAt(day, Cesium.Math.toDegrees(c.latitude), Cesium.Math.toDegrees(c.longitude)));
}
const input = new Cesium.ScreenSpaceEventHandler(scene.canvas);
input.setInputAction((e) => read(e.endPosition), Cesium.ScreenSpaceEventType.MOUSE_MOVE);
input.setInputAction((e) => read(e.position), Cesium.ScreenSpaceEventType.LEFT_CLICK);

$('prev').onclick = () => step(-1);
$('next').onclick = () => step(1);
document.querySelectorAll('[data-var]').forEach((b) => { b.onclick = () => choose(b.dataset.var); });

window.__day = {
  Cesium, viewer, timings, step, choose,
  get data() { return day; },
  get layers() { return viewer.imageryLayers.length; },
  cell: (lat, lon) => cellAt(day, lat, lon),
  view(lat, lon, height = 14_000_000) { viewer.camera.setView({ destination: Cesium.Cartesian3.fromDegrees(lon, lat, height) }); scene.requestRender(); },
  screenOf(lat, lon) { const p = Cesium.SceneTransforms.worldToWindowCoordinates(scene, Cesium.Cartesian3.fromDegrees(lon, lat)); return p && { x: p.x, y: p.y }; },
  renderer() { const gl = document.createElement('canvas').getContext('webgl2'); const info = gl.getExtension('WEBGL_debug_renderer_info'); return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); },
};

window.__day.view(20, -30);
load(params.get('day') || '2026-07-31').then(() => { window.__day.ready = true; }).catch((e) => { console.error(e); $('status').textContent = String(e); });
