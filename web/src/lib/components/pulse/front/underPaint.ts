// A month of the cut, painted from the bytes of its frame: degrees above or below usual, with a
// fine line at a few of them.
import { DEEPEST, EAST, STRETCH, WEST, type UnderData } from './under.ts';

// A byte is eight to the degree around 128; 0 is where the map holds nothing.
export const PER_DEGREE = 8;
export const ZERO = 128;

export const STOPS = [-7, -4, -2, -0.6, 0.6, 2, 4, 7, 10, 13.5];
const COLOURS = [
	[74, 150, 214],
	[40, 104, 170],
	[22, 66, 112],
	[12, 32, 52],
	[14, 30, 46],
	[92, 64, 40],
	[204, 118, 52],
	[222, 70, 54],
	[178, 30, 66],
	[126, 18, 84]
];
const INK = [255, 232, 205];
const BRIGHT = [255, 252, 246];
// `[degrees, how strongly the line is drawn, its half width in pixels, its colour]`, at the
// values the key names. The highest is the boldest: without colour vision its core is as dark
// as the water at its usual.
export const CONTOURS: [number, number, number, number[]][] = [
	[-4, 0.35, 1, INK],
	[4, 0.4, 1, INK],
	[7, 0.55, 1, INK],
	[10, 1, 2.4, BRIGHT]
];
// In cells of the grid.
const SMOOTH_DEPTH = 0.35;
const SMOOTH_LON = 1.1;

export function colour(value: number): number[] {
	let k = 1;
	while (k < STOPS.length - 1 && value > STOPS[k]) k++;
	const t = Math.min(1, Math.max(0, (value - STOPS[k - 1]) / (STOPS[k] - STOPS[k - 1])));
	return COLOURS[k - 1].map((from, c) => from + (COLOURS[k][c] - from) * t);
}

export const cssColour = (value: number) => `rgb(${colour(value).map(Math.round).join(' ')})`;

// The degrees of a frame, each empty cell taking the value of the nearest held one.
export function values(frame: Uint8Array, rows: number, columns: number): Float32Array {
	const out = new Float32Array(rows * columns).fill(NaN);
	let queue: number[] = [];
	for (let i = 0; i < out.length; i++) {
		if (!frame[i]) continue;
		out[i] = (frame[i] - ZERO) / PER_DEGREE;
		queue.push(i);
	}
	while (queue.length) {
		const next: number[] = [];
		for (const i of queue) {
			const x = i % columns;
			for (const j of [x ? i - 1 : -1, x < columns - 1 ? i + 1 : -1, i - columns, i + columns]) {
				if (j < 0 || j >= out.length || !Number.isNaN(out[j])) continue;
				out[j] = out[i];
				next.push(j);
			}
		}
		queue = next;
	}
	return out;
}

function blur(field: Float32Array, rows: number, columns: number, sigma: number, step: number) {
	const reach = Math.ceil(3 * sigma);
	const kernel = Array.from({ length: 2 * reach + 1 }, (_, k) =>
		Math.exp(-((k - reach) ** 2) / (2 * sigma * sigma))
	);
	const total = kernel.reduce((a, b) => a + b, 0);
	const out = new Float32Array(field.length);
	for (let row = 0; row < rows; row++) {
		for (let column = 0; column < columns; column++) {
			let sum = 0;
			for (let k = -reach; k <= reach; k++) {
				const r = step === 1 ? row : Math.min(rows - 1, Math.max(0, row + k));
				const c = step === 1 ? Math.min(columns - 1, Math.max(0, column + k)) : column;
				sum += field[r * columns + c] * kernel[k + reach];
			}
			out[row * columns + column] = sum / total;
		}
	}
	return out;
}

// Where `at` falls among the ascending `held`: the index before it and how far on to the next.
function between(held: number[], at: number): [number, number] {
	let k = 0;
	while (k < held.length - 2 && at > held[k + 1]) k++;
	return [k, Math.min(1, Math.max(0, (at - held[k]) / (held[k + 1] - held[k])))];
}

export function cut(
	frame: Uint8Array,
	grid: UnderData['grid'],
	width: number,
	height: number
): Uint8ClampedArray<ArrayBuffer> {
	const rows = grid.depth.length;
	const columns = grid.lon.length;
	const raw = values(frame, rows, columns);
	const smooth = blur(
		blur(raw, rows, columns, SMOOTH_DEPTH, columns),
		rows,
		columns,
		SMOOTH_LON,
		1
	);
	const xs = Array.from({ length: width }, (_, x) =>
		between(grid.lon, WEST + ((EAST - WEST) * x) / (width - 1))
	);
	const field = new Float32Array(width * height);
	for (let y = 0; y < height; y++) {
		const depth = DEEPEST * ((y + 0.5) / height) ** (1 / STRETCH);
		const [row, v] = between(grid.depth, depth);
		for (let x = 0; x < width; x++) {
			const [column, u] = xs[x];
			const i = row * columns + column;
			const top = smooth[i] + (smooth[i + 1] - smooth[i]) * u;
			const low = smooth[i + columns] + (smooth[i + columns + 1] - smooth[i + columns]) * u;
			field[y * width + x] = top + (low - top) * v;
		}
	}
	const out = new Uint8ClampedArray(width * height * 4);
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const i = y * width + x;
			const value = field[i];
			const rgb = colour(value);
			const gx = field[x < width - 1 ? i + 1 : i] - field[x ? i - 1 : i];
			const gy = field[y < height - 1 ? i + width : i] - field[y ? i - width : i];
			const steep = Math.hypot(gx, gy) / 2 + 1e-4;
			for (const [at, strength, half, line] of CONTOURS) {
				const ink = Math.min(1, Math.max(0, half - Math.abs(value - at) / steep)) * strength;
				if (ink) for (let c = 0; c < 3; c++) rgb[c] += (line[c] - rgb[c]) * ink;
			}
			out.set([rgb[0], rgb[1], rgb[2], 255], i * 4);
		}
	}
	return out;
}
