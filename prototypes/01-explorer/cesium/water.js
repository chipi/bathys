// Water views shared by both apps (same file in cesium/ and maplibre/): data, colour scale, images,
// particles and the control panel. The engine-specific drawing is an "adapter":
//   adapter.sliceShow(area, canvas, rect, depthM, k)      adapter.curtainShow(area, canvas, line, dmax, k)
//   adapter.volumeShow(area, [{canvas, depth}], rect, k)  adapter.particles(area, lonlat[], depthM, k)
//   adapter.clear()
// Generated using E.U. Copernicus Marine Service Information; DOI 10.48670/moi-00016.

export const TMIN = 0, TMAX = 30;
const RAMP = [[0, [52, 20, 110]], [4, [50, 70, 190]], [8, [40, 140, 215]], [12, [40, 190, 200]], [16, [90, 210, 130]], [20, [200, 225, 70]], [24, [250, 190, 50]], [27, [240, 110, 40]], [30, [190, 30, 40]]];
export function tempRGB(t) {
  if (t <= RAMP[0][0]) return RAMP[0][1];
  for (let i = 1; i < RAMP.length; i++) if (t <= RAMP[i][0]) {
    const [a, ca] = RAMP[i - 1], [b, cb] = RAMP[i], f = (t - a) / (b - a);
    return [ca[0] + (cb[0] - ca[0]) * f, ca[1] + (cb[1] - ca[1]) * f, ca[2] + (cb[2] - ca[2]) * f];
  }
  return RAMP[RAMP.length - 1][1];
}
export const rampCss = () => `linear-gradient(to right, ${RAMP.map(([t, c]) => `rgb(${c.join(',')}) ${((t - TMIN) / (TMAX - TMIN)) * 100}%`).join(', ')})`;

const NODATA = -32768;
export async function loadManifest() { return (await fetch('/tiles/water/manifest.json')).json(); }
export async function loadArea(man, id) {
  const a = man.areas[id];
  const buf = new Int16Array(await (await fetch(`/tiles/water/${id}.bin`)).arrayBuffer());
  const n = a.depths.length * a.nlat * a.nlon;
  return { ...a, id, T: buf.subarray(0, n), U: buf.subarray(n, 2 * n), V: buf.subarray(2 * n, 3 * n),
    rect: [a.lon0 - a.dlon / 2, a.lat0 - a.dlat / 2, a.lon0 + (a.nlon - 1) * a.dlon + a.dlon / 2, a.lat0 + (a.nlat - 1) * a.dlat + a.dlat / 2] };
}
const idx = (a, li, j, i) => (li * a.nlat + j) * a.nlon + i;
// bilinear sample of one level, ignoring missing corners; returns NaN when all four are missing
export function sample(a, arr, scale, li, lon, lat) {
  const fx = (lon - a.lon0) / a.dlon, fy = (lat - a.lat0) / a.dlat;
  if (fx < 0 || fy < 0 || fx > a.nlon - 1 || fy > a.nlat - 1) return NaN;
  const i = Math.min(Math.floor(fx), a.nlon - 2), j = Math.min(Math.floor(fy), a.nlat - 2), tx = fx - i, ty = fy - j;
  let s = 0, w = 0;
  for (const [di, dj, ww] of [[0, 0, (1 - tx) * (1 - ty)], [1, 0, tx * (1 - ty)], [0, 1, (1 - tx) * ty], [1, 1, tx * ty]]) {
    const v = arr[idx(a, li, j + dj, i + di)];
    if (v !== NODATA) { s += (v / scale) * ww; w += ww; }
  }
  return w > 0.05 ? s / w : NaN;
}

export function levelCanvas(a, li, alpha = 0.9, scale = 6) {
  const small = document.createElement('canvas'); small.width = a.nlon; small.height = a.nlat;
  const g = small.getContext('2d'), img = g.createImageData(a.nlon, a.nlat);
  for (let j = 0; j < a.nlat; j++) for (let i = 0; i < a.nlon; i++) {
    const v = a.T[idx(a, li, j, i)], o = ((a.nlat - 1 - j) * a.nlon + i) * 4;
    if (v === NODATA) continue;
    const c = tempRGB(v / 100);
    img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = alpha * 255;
  }
  g.putImageData(img, 0, 0);
  const big = document.createElement('canvas'); big.width = a.nlon * scale; big.height = a.nlat * scale;
  const bg = big.getContext('2d'); bg.imageSmoothingEnabled = true; bg.imageSmoothingQuality = 'high'; bg.drawImage(small, 0, 0, big.width, big.height);
  return big;
}

// temperature along a line, surface to the deepest valid level, as an image (top row = surface)
export function curtainCanvas(a, alpha = 0.95) {
  const [[x0, y0], [x1, y1]] = a.line, N = 320, H = 256, nl = a.depths.length;
  const col = new Float32Array(N * nl);
  let dmax = 0;
  for (let c = 0; c < N; c++) for (let li = 0; li < nl; li++) {
    const s = c / (N - 1), v = sample(a, a.T, 100, li, x0 + (x1 - x0) * s, y0 + (y1 - y0) * s);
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
    const o = (r * N + c) * 4, rgb = tempRGB(v);
    img.data[o] = rgb[0]; img.data[o + 1] = rgb[1]; img.data[o + 2] = rgb[2]; img.data[o + 3] = alpha * 255;
  }
  g.putImageData(img, 0, 0);
  return { canvas: cv, dmax };
}

const SPEEDUP = 30000; // particle motion is sped up this many times, so a 0.3 m/s current crosses a 6 degree box in about 75 s
class Particles {
  constructor(a, n) { this.a = a; this.n = n; this.p = new Float64Array(n * 2); this.age = new Float32Array(n); this.li = 0; for (let i = 0; i < n; i++) this.respawn(i, true); }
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
  const areas = {}, ids = Object.keys(man.areas);
  const state = { mode: 'off', area: 'azores', li: 36, particles: true };
  const el = document.createElement('div'); el.id = 'water';
  el.innerHTML = `
    <div class="row"><b>Water</b>
      <button data-m="off" class="on">Off</button><button data-m="slice">Slice</button><button data-m="curtain">Curtain</button><button data-m="volume">Volume</button></div>
    <div class="row">${ids.map((i) => `<button data-a="${i}">${i}</button>`).join('')}<label><input type="checkbox" id="wp" checked> particles</label></div>
    <div class="row" id="wsl"><input type="range" id="wd" min="0" max="${man.areas[ids[0]].depths.length - 1}" value="${state.li}"><span id="wdl"></span></div>
    <div id="wleg"><div class="bar" style="background:${rampCss()}"></div><div class="tick"><span>${TMIN}</span><span>10</span><span>20</span><span>${TMAX} &deg;C</span></div><div id="wcap"></div></div>`;
  document.body.append(el);
  const q = (s) => el.querySelector(s);
  let parts = null, raf = 0, last = 0;

  async function area(id) { return (areas[id] ||= Object.assign(await loadArea(man, id), { line: man.areas[id].line })); }
  async function render() {
    adapter.clear(); cancelAnimationFrame(raf); parts = null;
    el.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === state.mode));
    el.querySelectorAll('[data-a]').forEach((b) => b.classList.toggle('on', b.dataset.a === state.area));
    q('#wsl').style.display = state.mode === 'slice' ? 'flex' : 'none';
    q('#wleg').style.display = state.mode === 'off' ? 'none' : 'block';
    if (state.mode === 'off') return;
    const a = await area(state.area), k = getK(), date = man.date;
    const depth = a.depths[state.li];
    q('#wdl').textContent = `${depth.toFixed(depth < 10 ? 1 : 0)} m (level ${state.li + 1}/${a.depths.length})`;
    if (state.mode === 'slice') {
      adapter.sliceShow(a, levelCanvas(a, state.li), a.rect, depth, k);
      q('#wcap').textContent = `Potential temperature at ${depth.toFixed(0)} m, ${date}, ${state.area}. Dots: currents at that depth (motion x${SPEEDUP}). x${k} vertical.`;
      if (state.particles) {
        parts = new Particles(a, 700); parts.li = state.li; last = performance.now();
        const tick = (n) => { parts.step(Math.min(0.1, (n - last) / 1000)); last = n; adapter.particles(a, parts.p, depth, k); raf = requestAnimationFrame(tick); };
        raf = requestAnimationFrame(tick);
      }
    } else if (state.mode === 'curtain') {
      const { canvas, dmax } = curtainCanvas(a);
      adapter.curtainShow(a, canvas, a.line, dmax, k);
      q('#wcap').textContent = `Temperature along the ${state.area} line, surface to ${dmax.toFixed(0)} m, ${date}. Gaps: no model data. x${k} vertical.`;
    } else {
      const sl = []; for (let li = 0; li < a.depths.length; li += 2) sl.push({ canvas: levelCanvas(a, li, 0.14, 3), depth: a.depths[li] });
      adapter.volumeShow(a, sl, a.rect, k);
      q('#wcap').textContent = `Experimental volume: ${sl.length} stacked translucent slices of temperature, ${date}. x${k} vertical.`;
    }
  }
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.m) state.mode = b.dataset.m; if (b.dataset.a) { state.area = b.dataset.a; adapter.goto?.(state.area, state.mode); }
    render();
  });
  q('#wd').addEventListener('input', (e) => { state.li = +e.target.value; render(); });
  q('#wp').addEventListener('change', (e) => { state.particles = e.target.checked; render(); });
  const api = {
    state, render, man, parts: () => parts,
    set: (patch) => { Object.assign(state, patch); return render(); },
    rerender: () => { if (state.mode !== 'off') render(); },
    levelIndexForDepth: (a, d) => a.depths.reduce((b, x, i) => (Math.abs(x - d) < Math.abs(a.depths[b] - d) ? i : b), 0),
  };
  window.__water = api;
  return api;
}
