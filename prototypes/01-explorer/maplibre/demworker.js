// Terrarium DEM tiles, off the main thread. Tiles that exist are fetched as they are; a tile finer than the data
// (outside the three areas past z7, or a missing edge tile) is resampled from its ancestor with a one pixel
// halo from the neighbouring ancestor tiles, so adjacent children agree on their shared edge (no seams), then
// re-encoded as PNG. Terrarium bytes cannot be interpolated as colours, so the heights are decoded, interpolated
// and encoded again.
const cache = new Map(); // "z/x/y" -> Promise<Float32Array|null>, small LRU by insertion order

async function heights(z, x, y) {
  const n = 2 ** z;
  if (y < 0 || y >= n) return null;
  x = ((x % n) + n) % n;
  const key = `${z}/${x}/${y}`;
  if (cache.has(key)) { const v = cache.get(key); cache.delete(key); cache.set(key, v); return v; }
  const p = (async () => {
    const r = await fetch(`/tiles/terrarium/${key}.png`);
    if (!r.ok) return null;
    const bmp = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const c = new OffscreenCanvas(256, 256), g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(bmp, 0, 0);
    const d = g.getImageData(0, 0, 256, 256).data, out = new Float32Array(256 * 256);
    for (let i = 0; i < out.length; i++) out[i] = d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768;
    return out;
  })();
  cache.set(key, p);
  if (cache.size > 96) cache.delete(cache.keys().next().value);
  return p;
}

async function encode(h) {
  const c = new OffscreenCanvas(256, 256), g = c.getContext('2d'), img = g.createImageData(256, 256);
  for (let i = 0; i < h.length; i++) {
    const v = Math.min(65535.99, Math.max(0, h[i] + 32768)), f = Math.floor(v);
    img.data[i * 4] = f >> 8; img.data[i * 4 + 1] = f & 255; img.data[i * 4 + 2] = Math.floor((v - f) * 256); img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return (await c.convertToBlob({ type: 'image/png' })).arrayBuffer();
}

// ancestor level and tile of a request: the finest level that has a file, searched upward from `have`
async function resample(z, x, y, have) {
  for (let a = Math.min(have, z); a >= 0; a--) {
    const k = z - a, f = 2 ** k, ax = x >> k, ay = y >> k;
    const c = await heights(a, ax, ay);
    if (!c) continue;
    // ancestor pixel range needed, with one pixel of halo, decides which neighbours to load
    const bx = (x % f) * 256 / f, by = (y % f) * 256 / f, span = 256 / f;
    const lox = Math.floor(bx - 1.5), hix = Math.ceil(bx + span + 0.5), loy = Math.floor(by - 1.5), hiy = Math.ceil(by + span + 0.5);
    const tiles = new Map();
    for (let ty = Math.floor(loy / 256); ty <= Math.floor((hiy - 1) / 256); ty++) for (let tx = Math.floor(lox / 256); tx <= Math.floor((hix - 1) / 256); tx++) {
      tiles.set(`${tx},${ty}`, tx === 0 && ty === 0 ? c : await heights(a, ax + tx, ay + ty));
    }
    const at = (px, py) => {
      const tx = Math.floor(px / 256), ty = Math.floor(py / 256);
      let t = tiles.get(`${tx},${ty}`);
      if (t) return t[(py - ty * 256) * 256 + (px - tx * 256)];
      // beyond the poles or a missing neighbour: clamp to this ancestor tile
      return c[Math.min(255, Math.max(0, py)) * 256 + Math.min(255, Math.max(0, px))];
    };
    const out = new Float32Array(256 * 256);
    for (let j = 0; j < 256; j++) {
      const gy = by + (j + 0.5) / f - 0.5, y0 = Math.floor(gy), ty = gy - y0;
      for (let i = 0; i < 256; i++) {
        const gx = bx + (i + 0.5) / f - 0.5, x0 = Math.floor(gx), tx = gx - x0;
        out[j * 256 + i] = at(x0, y0) * (1 - tx) * (1 - ty) + at(x0 + 1, y0) * tx * (1 - ty) + at(x0, y0 + 1) * (1 - tx) * ty + at(x0 + 1, y0 + 1) * tx * ty;
      }
    }
    return encode(out);
  }
  return encode(new Float32Array(256 * 256));
}

self.onmessage = async (e) => {
  const { id, z, x, y, have } = e.data;
  try {
    if (z <= have) {
      const r = await fetch(`/tiles/terrarium/${z}/${x}/${y}.png`);
      if (r.ok) { const b = await r.arrayBuffer(); self.postMessage({ id, data: b }, [b]); return; }
    }
    const b = await resample(z, x, y, Math.min(have, z - (z <= have ? 1 : 0)));
    self.postMessage({ id, data: b }, [b]);
  } catch (err) { self.postMessage({ id, error: String(err) }); }
};
