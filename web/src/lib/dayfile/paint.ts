import { LAND, MISSING, type DayData } from './decode';
import { colourAt, SCALES, type Variable } from './ramps';

export interface Pixels {
	width: number;
	height: number;
	data: Uint8ClampedArray<ArrayBuffer>;
}

export interface PaintOptions {
	// "#rrggbb" for the land of the file's mask; without it land is transparent.
	land?: string;
}

// One RGBA word for every int16 value, so that colouring a cell is one look-up. Every current
// browser's machine is little-endian.
const word = ([r, g, b]: number[]) => ((0xff << 24) | (b << 16) | (g << 8) | r) >>> 0;

const tables = new Map<string, Uint32Array>();

function table(variable: Variable, scale: number): Uint32Array {
	const key = `${variable} ${scale}`;
	let lut = tables.get(key);
	if (!lut) {
		const ramp = SCALES[variable];
		const [low, high] = ramp.range.map((v) => Math.round(v * scale));
		const colours = new Uint32Array(high - low + 1);
		for (let v = low; v <= high; v++) colours[v - low] = word(colourAt(ramp, v / scale));
		lut = new Uint32Array(65536);
		for (let v = -32768; v <= 32767; v++) {
			lut[v + 32768] = colours[Math.min(Math.max(v, low), high) - low];
		}
		lut[MISSING + 32768] = 0;
		tables.set(key, lut);
	}
	return lut;
}

// The whole world, north up, from 180 degrees west.
export function paint(day: DayData, variable: Variable, { land }: PaintOptions = {}): Pixels {
	const lut = table(variable, day.scale);
	const { cols, rows, mask } = day;
	const values = day[variable];
	const ground = land ? word([1, 3, 5].map((k) => parseInt(land.slice(k, k + 2), 16))) : 0;
	const data = new Uint8ClampedArray(cols * rows * 4);
	const out = new Uint32Array(data.buffer);
	const half = Math.floor(cols / 2);
	for (let y = 0; y < rows; y++) {
		const from = (rows - 1 - y) * cols;
		for (let x = 0; x < cols; x++) {
			const i = from + ((x + half) % cols);
			out[y * cols + x] = mask[i] === LAND ? ground : lut[values[i] + 32768];
		}
	}
	return { width: cols, height: rows, data };
}

// The painted world as the globe and the flat map take it.
export function canvasOf({ width, height, data }: Pixels): HTMLCanvasElement {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	canvas.getContext('2d')!.putImageData(new ImageData(data, width, height), 0, 0);
	return canvas;
}
