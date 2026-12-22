// Water views shared by both apps (same file in cesium/ and maplibre/): layers, data, colour scales, images,
// particles and the control panel. The engine-specific drawing is an "adapter":
//   adapter.sliceShow(area, canvas, rect, depthM, k)      adapter.curtainShow(area, canvas, line, dmax, k)
//   adapter.volumeShow(area, [{canvas, depth}], rect, k)  adapter.particles(area, lonlat[], depthM, k)
//   adapter.clear()
// Generated using E.U. Copernicus Marine Service Information; DOI 10.48670/moi-00016, 10.48670/moi-00015.

const NODATA = -32768;
// Layers: value range, scale (lin, sqrt or log), colour stops over 0..1, legend ticks (values).
export const LAYERS = {
  temperature: { label: 'Temperature', unit: '\u00b0C', min: 0, max: 30, mode: 'lin', ticks: [0, 10, 20, 30],
    stops: [[0, [52, 20, 110]], [0.133, [50, 70, 190]], [0.267, [40, 140, 215]], [0.4, [40, 190, 200]], [0.533, [90, 210, 130]], [0.667, [200, 225, 70]], [0.8, [250, 190, 50]], [0.9, [240, 110, 40]], [1, [190, 30, 40]]] },
  currents: { label: 'Currents', unit: 'm/s', min: 0, max: 1, mode: 'sqrt', ticks: [0, 0.1, 0.25, 0.5, 1],
    stops: [[0, [25, 15, 60]], [0.25, [60, 50, 160]], [0.5, [40, 160, 200]], [0.75, [240, 220, 80]], [1, [255, 250, 230]]] },
  salinity: { label: 'Salinity', unit: 'PSU', min: 34, max: 39, mode: 'lin', ticks: [34, 35, 36, 37, 38, 39],
    stops: [[0, [40, 30, 110]], [0.25, [30, 90, 170]], [0.5, [40, 170, 170]], [0.75, [160, 220, 110]], [1, [250, 250, 150]]] },
  oxygen: { label: 'Oxygen', unit: 'mmol/m\u00b3', min: 50, max: 300, mode: 'lin', ticks: [50, 100, 200, 300],
    stops: [[0, [120, 20, 40]], [0.25, [200, 80, 50]], [0.5, [230, 200, 90]], [0.75, [90, 190, 180]], [1, [30, 80, 170]]] },
  chlorophyll: { label: 'Chlorophyll', unit: 'mg/m\u00b3 (log scale)', min: 0.01, max: 3, mode: 'log', ticks: [0.01, 0.1, 1, 3],
    stops: [[0, [20, 40, 90]], [0.3, [30, 110, 120]], [0.6, [90, 190, 80]], [1, [230, 240, 80]]] },
};
const unit01 = (L, v) => {
  const t = L.mode === 'log' ? (Math.log(v) - Math.log(L.min)) / (Math.log(L.max) - Math.log(L.min)) : L.mode === 'sqrt' ? Math.sqrt(Math.max(0, v - L.min) / (L.max - L.min)) : (v - L.min) / (L.max - L.min);
  return Math.min(1, Math.max(0, t));
};
export function rgbFor(L, v) {
  const t = unit01(L, v), s = L.stops;
  for (let i = 1; i < s.length; i++) if (t <= s[i][0]) {
    const [a, ca] = s[i - 1], [b, cb] = s[i], f = (t - a) / (b - a);
    return [ca[0] + (cb[0] - ca[0]) * f, ca[1] + (cb[1] - ca[1]) * f, ca[2] + (cb[2] - ca[2]) * f];
  }
  return s[s.length - 1][1];
}
const rampCss = (L) => `linear-gradient(to right, ${L.stops.map(([t, c]) => `rgb(${c.join(',')}) ${t * 100}%`).join(', ')})`;
const tickPos = (L, v) => unit01(L, v) * 100;
const fmt = (v) => (v >= 10 ? String(Math.round(v)) : String(+v.toPrecision(2)));

export async function loadManifest() { return (await fetch('/tiles/water/manifest.json')).json(); }
const rectOf = (g) => [g.lon0 - g.dlon / 2, g.lat0 - g.dlat / 2, g.lon0 + (g.nlon - 1) * g.dlon + g.dlon / 2, g.lat0 + (g.nlat - 1) * g.dlat + g.dlat / 2];
async function bin(name) { return new Int16Array(await (await fetch(`/tiles/water/${name}.bin`)).arrayBuffer()); }
// physics grid (temperature, currents) of one area
async function loadPhysics(man, id) {
  const g = man.areas[id], buf = await bin(id), n = g.depths.length * g.nlat * g.nlon;
  return { ...g, id, T: buf.subarray(0, n), U: buf.subarray(n, 2 * n), V: buf.subarray(2 * n, 3 * n), rect: rectOf(g) };
}
// a scalar field of one layer in one area: { g (grid + depths), arr, scale, log10 }
async function loadField(man, layer, areaId, phys) {
  if (layer === 'temperature') return { g: phys, arr: phys.T, scale: 100 };
  if (layer === 'currents') {
    const n = phys.T.length, sp = new Int16Array(n);
    for (let i = 0; i < n; i++) sp[i] = phys.U[i] === NODATA || phys.V[i] === NODATA ? NODATA : Math.round(Math.hypot(phys.U[i], phys.V[i]));  // both x1000 -> m/s x1000
    return { g: phys, arr: sp, scale: 1000 };
  }
  const L = man.layers[layer], g = L.areas[areaId];
  return { g: { ...g, rect: rectOf(g) }, arr: await bin(`${areaId}_${L.suffix}`), scale: L.scale, log10: !!L.log10 };
}
const idx = (a, li, j, i) => (li * a.nlat + j) * a.nlon + i;
// bilinear sample of one level ignoring missing corners (raw units / scale); NaN when all four are missing
export function sample(a, arr, scale, li, lon, lat) {
  const fx = (lon - a.lon0) / a.dlon, fy = (lat - a.lat0) / a.dlat;
  if (fx < -0.5 || fy < -0.5 || fx > a.nlon - 0.5 || fy > a.nlat - 0.5) return NaN;
  const cx = Math.min(Math.max(fx, 0), a.nlon - 1), cy = Math.min(Math.max(fy, 0), a.nlat - 1);
  const i = Math.min(Math.floor(cx), Math.max(a.nlon - 2, 0)), j = Math.min(Math.floor(cy), Math.max(a.nlat - 2, 0)), tx = cx - i, ty = cy - j;
  let s = 0, w = 0;
  for (const [di, dj, ww] of [[0, 0, (1 - tx) * (1 - ty)], [1, 0, tx * (1 - ty)], [0, 1, (1 - tx) * ty], [1, 1, tx * ty]]) {
    const ii = Math.min(i + di, a.nlon - 1), jj = Math.min(j + dj, a.nlat - 1), v = arr[idx(a, li, jj, ii)];
    if (v !== NODATA) { s += (v / scale) * ww; w += ww; }
  }
  return w > 0.05 ? s / w : NaN;
}
const toValue = (f, v) => (f.log10 ? 10 ** v : v);

export function levelCanvas(f, L, li, alpha = 0.9, scale = 6) {
  const a = f.g, small = document.createElement('canvas'); small.width = a.nlon; small.height = a.nlat;
  const g = small.getContext('2d'), img = g.createImageData(a.nlon, a.nlat);
  for (let j = 0; j < a.nlat; j++) for (let i = 0; i < a.nlon; i++) {
    const v = f.arr[idx(a, li, j, i)], o = ((a.nlat - 1 - j) * a.nlon + i) * 4;
    if (v === NODATA) continue;
    const c = rgbFor(L, toValue(f, v / f.scale));
    img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = alpha * 255;
  }
  g.putImageData(img, 0, 0);
  // coarse grids (1/4 degree) get a bigger upscale so the bilinear texture looks smooth instead of blocky
  const up = Math.max(scale, Math.ceil(512 / Math.max(a.nlon, a.nlat))), big = document.createElement('canvas'); big.width = a.nlon * up; big.height = a.nlat * up;
  const bg = big.getContext('2d'); bg.imageSmoothingEnabled = true; bg.imageSmoothingQuality = 'high'; bg.drawImage(small, 0, 0, big.width, big.height);
  return big;
}

// value along a line, surface to the deepest valid level, as an image (top row = surface)
export function curtainCanvas(f, L, line, alpha = 0.95) {
  const a = f.g, [[x0, y0], [x1, y1]] = line, N = 320, H = 256, nl = a.depths.length;
  const col = new Float32Array(N * nl);
  let dmax = 0;
  for (let c = 0; c < N; c++) for (let li = 0; li < nl; li++) {
    const s = c / (N - 1), v = sample(a, f.arr, f.scale, li, x0 + (x1 - x0) * s, y0 + (y1 - y0) * s);
    col[c * nl + li] = v; if (!Number.isNaN(v)) dmax = Math.max(dmax, a.depths[li]);
  }
  dmax = Math.min(a.depths[nl - 1], dmax * 1.04);
  const cv = document.createElement('canvas'); cv.width = N; cv.height = H;
  const g = cv.getContext('2d'), img = g.createImageData(N, H);
  for (let c = 0; c < N; c++) for (let r = 0; r < H; r++) {
    const d = (r / (H - 1)) * dmax;
    let k = 0; while (k < nl - 2 && a.depths[k + 1] < d) k++;
    const d0 = a.depths[k], d1 = a.depths[k + 1], v0 = col[c * nl + k], v1 = col[c * nl + k + 1];
    let v;
    if (d <= d0) v = v0; else if (Number.isNaN(v0) || Number.isNaN(v1)) v = NaN; else v = v0 + (v1 - v0) * ((d - d0) / (d1 - d0));
    if (Number.isNaN(v)) continue;
    const o = (r * N + c) * 4, rgb = rgbFor(L, toValue(f, v));
    img.data[o] = rgb[0]; img.data[o + 1] = rgb[1]; img.data[o + 2] = rgb[2]; img.data[o + 3] = alpha * 255;
  }
  g.putImageData(img, 0, 0);
  return { canvas: cv, dmax };
}

const SPEEDUP = 30000; // particle motion is sped up this many times, so a 0.3 m/s current crosses a 6 degree box in about 75 s
class Particles {
  constructor(p, n, li) { this.a = p; this.n = n; this.li = li; this.p = new Float64Array(n * 2); this.age = new Float32Array(n); for (let i = 0; i < n; i++) this.respawn(i, true); }
  respawn(i, any) {
    const a = this.a; this.age[i] = any ? Math.random() * 40 : 0;
    for (let t = 0; t < 30; t++) {
      const lon = a.rect[0] + Math.random() * (a.rect[2] - a.rect[0]), lat = a.rect[1] + Math.random() * (a.rect[3] - a.rect[1]);
      if (!Number.isNaN(sample(a, a.U, 1000, this.li, lon, lat))) { this.p[i * 2] = lon; this.p[i * 2 + 1] = lat; return; }
    }
    this.p[i * 2] = a.lon0; this.p[i * 2 + 1] = a.lat0; this.age[i] = 1e9;
  }
  step(dt) {
    const a = this.a;
    for (let i = 0; i < this.n; i++) {
      const lon = this.p[i * 2], lat = this.p[i * 2 + 1];
      const u = sample(a, a.U, 1000, this.li, lon, lat), v = sample(a, a.V, 1000, this.li, lon, lat);
      this.age[i] += dt;
      if (Number.isNaN(u) || this.age[i] > 40) { this.respawn(i, false); continue; }
      const m = SPEEDUP * dt / 111320;
      this.p[i * 2] = lon + (u * m) / Math.cos((lat * Math.PI) / 180); this.p[i * 2 + 1] = lat + v * m;
    }
  }
}

export async function initWater(adapter, getK) {
  const man = await loadManifest();
  const phys = {}, fields = {}, areaIds = Object.keys(man.areas);
  const state = { layer: 'temperature', mode: 'off', area: 'azores', li: 36, particles: true };
  const el = document.createElement('div'); el.id = 'water';
  el.innerHTML = `
    <div class="row"><b>Water</b>
      <button data-m="off" class="on">Off</button><button data-m="slice">Slice</button><button data-m="curtain">Curtain</button><button data-m="volume">Volume</button></div>
    <div class="row" id="wl">${Object.entries(LAYERS).map(([k, L]) => `<button data-l="${k}">${L.label}</button>`).join('')}</div>
    <div class="row">${areaIds.map((i) => `<button data-a="${i}">${i}</button>`).join('')}<label><input type="checkbox" id="wp" checked> particles</label></div>
    <div class="row" id="wsl"><input type="range" id="wd" min="0" max="49" value="${state.li}"><span id="wdl"></span></div>
    <div id="wleg"><div class="bar"></div><div class="tick"></div><div id="wcap"></div></div>`;
  document.body.append(el);
  const q = (s) => el.querySelector(s);
  let parts = null, raf = 0, last = 0, seq = 0;

  async function physics(id) { return (phys[id] ||= await loadPhysics(man, id)); }
  async function field(layer, id) {
    const key = `${layer}/${id}`;
    return (fields[key] ||= await loadField(man, layer, id, await physics(id)));
  }
  const nearest = (depths, d) => depths.reduce((b, x, i) => (Math.abs(x - d) < Math.abs(depths[b] - d) ? i : b), 0);

  async function render() {
    const my = ++seq;
    adapter.clear(); cancelAnimationFrame(raf); parts = null;
    el.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === state.mode));
    el.querySelectorAll('[data-l]').forEach((b) => b.classList.toggle('on', b.dataset.l === state.layer));
    el.querySelectorAll('[data-a]').forEach((b) => b.classList.toggle('on', b.dataset.a === state.area));
    q('#wsl').style.display = state.mode === 'slice' ? 'flex' : 'none';
    q('#wleg').style.display = state.mode === 'off' ? 'none' : 'block';
    if (state.mode === 'off') return;
    const L = LAYERS[state.layer], p = await physics(state.area), f = await field(state.layer, state.area);
    if (my !== seq) return;
    const k = getK(), date = man.date, nl = f.g.depths.length;
    state.li = Math.min(state.li, nl - 1); q('#wd').max = nl - 1; q('#wd').value = state.li;
    const depth = f.g.depths[state.li];
    q('.bar').style.background = rampCss(L);
    q('.tick').innerHTML = L.ticks.map((v) => `<span style="left:${tickPos(L, v)}%">${fmt(v)}</span>`).join('') + `<span class="unit">${L.unit}</span>`;
    q('#wdl').textContent = `${depth.toFixed(depth < 10 ? 1 : 0)} m (level ${state.li + 1}/${nl})`;
    const grid = f.g.nlon > 30 ? '1/12\u00b0 grid' : '1/4\u00b0 grid (coarse)';
    if (state.mode === 'slice') {
      adapter.sliceShow(p, levelCanvas(f, L, state.li), f.g.rect, depth, k);
      q('#wcap').textContent = `${L.label} (${L.unit}) at ${depth.toFixed(0)} m, ${date}, ${state.area}, ${grid}. Dots: currents at that depth (motion x${SPEEDUP}). x${k} vertical.`;
      if (state.particles) {
        parts = new Particles(p, 700, nearest(p.depths, depth)); last = performance.now();
        const tick = (n) => { parts.step(Math.min(0.1, (n - last) / 1000)); last = n; adapter.particles(p, parts.p, depth, k); raf = requestAnimationFrame(tick); };
        raf = requestAnimationFrame(tick);
      }
    } else if (state.mode === 'curtain') {
      const { canvas, dmax } = curtainCanvas(f, L, p.line);
      adapter.curtainShow(p, canvas, p.line, dmax, k);
      q('#wcap').textContent = `${L.label} (${L.unit}) along the ${state.area} line, surface to ${dmax.toFixed(0)} m, ${date}, ${grid}. Gaps: no model data. x${k} vertical.`;
    } else {
      const sl = []; for (let li = 0; li < nl; li += 2) sl.push({ canvas: levelCanvas(f, L, li, 0.14, 3), depth: f.g.depths[li] });
      adapter.volumeShow(p, sl, f.g.rect, k);
      q('#wcap').textContent = `Experimental volume: ${sl.length} stacked translucent slices of ${L.label.toLowerCase()} (${L.unit}), ${date}, ${grid}. x${k} vertical.`;
    }
  }
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.m) state.mode = b.dataset.m;
    if (b.dataset.l) { state.layer = b.dataset.l; if (state.mode === 'off') state.mode = 'slice'; }
    if (b.dataset.a) { state.area = b.dataset.a; adapter.goto?.(state.area, state.mode); }
    render();
  });
  q('#wd').addEventListener('input', (e) => { state.li = +e.target.value; render(); });
  q('#wp').addEventListener('change', (e) => { state.particles = e.target.checked; render(); });
  render();
  const api = {
    state, render, man, parts: () => parts,
    set: (patch) => { Object.assign(state, patch); return render(); },
    rerender: () => { if (state.mode !== 'off') render(); },
    // slider index of the level nearest to a depth, for a layer and area (harness)
    liFor: async (layer, area, depth) => nearest((await field(layer, area)).g.depths, depth),
  };
  window.__water = api;
  return api;
}
