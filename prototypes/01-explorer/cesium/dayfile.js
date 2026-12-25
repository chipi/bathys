// The day file (ocean/bathys_ocean/dayfile.py): a 32 byte header, then sst, anom and err as residuals and a mask byte per cell,
// rows from the south and columns eastward from 0 degrees.
export const MISSING = -32768;
export const LAND = 255;

export async function inflate(buffer) {
  // A server that states Content-Encoding has already been undone by fetch; a static copy of the file has not.
  const head = new Uint8Array(buffer, 0, 2);
  if (head[0] !== 0x1f || head[1] !== 0x8b) return buffer;
  return new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

export function decode(buffer) {
  const h = new DataView(buffer);
  const magic = String.fromCharCode(...new Uint8Array(buffer, 0, 4));
  const version = h.getUint16(4, true);
  if (magic !== 'BSST' || version !== 1) throw new Error(`not a day file of version 1: ${magic} ${version}`);
  const size = h.getUint16(6, true), cols = h.getUint16(8, true), rows = h.getUint16(10, true), stamp = String(h.getUint32(12, true));
  const n = cols * rows;
  const mask = new Uint8Array(buffer, size + 6 * n, n);
  const plane = (index) => {
    const low = new Uint8Array(buffer, size + 2 * n * index, n), high = new Uint8Array(buffer, size + 2 * n * index + n, n);
    const out = new Int16Array(n);
    for (let r = 0, i = 0; r < rows; r++) {
      let west = 0; // running sum along the row of the residuals: the difference to the row below
      for (let c = 0; c < cols; c++, i++) {
        const z = low[i] | (high[i] << 8);
        west += (z >>> 1) ^ -(z & 1);
        out[i] = (r ? out[i - cols] : 0) + west;
      }
    }
    return out;
  };
  const planes = [plane(0), plane(1), plane(2)];
  // only now: a land cell's stored number is part of its neighbours' prediction
  for (const p of planes) for (let i = 0; i < n; i++) if (mask[i] === LAND) p[i] = MISSING;
  return {
    day: `${stamp.slice(0, 4)}-${stamp.slice(4, 6)}-${stamp.slice(6)}`,
    cols, rows, scale: h.getUint16(16, true), lat0: h.getFloat32(20, true), lon0: h.getFloat32(24, true), step: h.getFloat32(28, true),
    sst: planes[0], anom: planes[1], err: planes[2], mask,
  };
}

export function cellAt(day, lat, lon) {
  const south = day.lat0 - day.step / 2;
  const row = Math.min(Math.floor((lat - south) / day.step), day.rows - 1);
  const col = Math.floor((((lon % 360) + 360) % 360) / day.step) % day.cols;
  const i = row * day.cols + col;
  const value = (p) => (p[i] === MISSING ? null : p[i] / day.scale);
  const centre = day.lon0 + col * day.step;
  return {
    lat: day.lat0 + row * day.step, lon: centre >= 180 ? centre - 360 : centre,
    sst: value(day.sst), anom: value(day.anom), err: value(day.err),
    land: day.mask[i] === LAND, ice: day.mask[i] === LAND ? null : day.mask[i],
  };
}

// The same temperature ramp as the picture tiles (0 to 30 degrees), and a two-sided one for the difference. Both clip at their ends.
export const SCALES = {
  sst: {
    label: 'Temperature', unit: '°C', range: [0, 30],
    stops: [[0, '#34146e'], [0.133, '#3246be'], [0.267, '#288cd7'], [0.4, '#28bec8'], [0.533, '#5ad282'], [0.667, '#c8e146'], [0.8, '#fabe32'], [0.9, '#f06e28'], [1, '#be1e28']],
  },
  anom: {
    label: 'Difference from the 1971 to 2000 normal', unit: '°C', range: [-5, 5],
    stops: [[0, '#08306b'], [0.2, '#2171b5'], [0.35, '#6baed6'], [0.5, '#f2f2f2'], [0.65, '#fc9272'], [0.8, '#cb181d'], [1, '#67000d']],
  },
};

// One 32 bit RGBA word for every int16 value, so that colouring a cell is one look-up. Missing stays 0: transparent.
function lookup({ range: [min, max], stops }, scale) {
  const rgb = stops.map(([at, hex]) => [at, [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16))]);
  const lut = new Uint32Array(65536);
  const lo = Math.round(min * scale), hi = Math.round(max * scale);
  const word = (v) => {
    const f = (v - lo) / (hi - lo);
    let s = 1;
    while (s < rgb.length - 1 && f > rgb[s][0]) s++;
    const [a, from] = rgb[s - 1], [b, to] = rgb[s];
    const t = Math.min(1, Math.max(0, (f - a) / (b - a)));
    const c = from.map((x, k) => Math.round(x + (to[k] - x) * t));
    return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
  };
  const first = word(lo), last = word(hi);
  for (let v = -32767; v <= 32767; v++) lut[v + 32768] = v <= lo ? first : v >= hi ? last : word(v);
  return lut;
}

const luts = {};
// The whole world as one canvas, north up, from 180 degrees west. Assumes a little-endian machine.
export function paint(day, variable) {
  const lut = (luts[variable] ??= lookup(SCALES[variable], day.scale));
  const { cols, rows } = day, values = day[variable];
  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const g = canvas.getContext('2d');
  const image = g.createImageData(cols, rows);
  const out = new Uint32Array(image.data.buffer);
  const half = cols / 2;
  for (let y = 0; y < rows; y++) {
    const from = (rows - 1 - y) * cols, to = y * cols;
    for (let x = 0; x < cols; x++) out[to + x] = lut[values[from + ((x + half) % cols)] + 32768];
  }
  g.putImageData(image, 0, 0);
  return canvas;
}
