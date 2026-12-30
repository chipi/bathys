// The cut and the maps, painted pixel by pixel from the layers.
import type { LayerName, Point, Scale } from './slow.ts';
import type { Extreme } from './words.ts';

export interface Palette {
	stops: number[];
	colours: [number, number, number][];
}

const OXYGEN: Palette = {
	stops: [0, 10, 30, 60, 100, 150, 200, 260, 340],
	colours: [
		[14, 10, 44],
		[24, 18, 70],
		[24, 38, 104],
		[18, 62, 134],
		[18, 92, 160],
		[34, 124, 184],
		[72, 158, 204],
		[130, 196, 220],
		[190, 228, 236]
	]
};
const DIFFERENCE: [number, number, number][] = [
	[24, 40, 130],
	[42, 98, 184],
	[120, 176, 218],
	[204, 224, 232],
	[234, 228, 214],
	[252, 204, 138],
	[244, 140, 74],
	[206, 52, 62],
	[110, 14, 70]
];
export const PALETTES: Record<LayerName, Palette> = {
	oxygen: OXYGEN,
	temperature: {
		stops: [-2, 0, 2, 5, 10, 15, 20, 25, 30],
		colours: [
			[20, 26, 84],
			[22, 52, 128],
			[24, 86, 160],
			[34, 128, 184],
			[74, 176, 190],
			[168, 214, 170],
			[246, 212, 128],
			[244, 150, 84],
			[214, 82, 66]
		]
	},
	salt: {
		stops: [32, 33.5, 34.2, 34.6, 35, 35.6, 36.4, 37.5, 39],
		colours: [
			[214, 240, 214],
			[146, 214, 200],
			[72, 166, 184],
			[36, 112, 168],
			[52, 78, 156],
			[92, 70, 160],
			[146, 80, 160],
			[202, 100, 142],
			[244, 150, 130]
		]
	},
	change: { stops: [-2, -1, -0.4, -0.1, 0.1, 0.4, 0.8, 1.4, 2.2], colours: DIFFERENCE },
	month: { stops: [-8, -4, -1.5, -0.4, 0.4, 1.5, 4, 8, 13], colours: DIFFERENCE }
};
/** Where a line is drawn on the cut, and how strongly. */
const LINES: Record<LayerName, [number, number][]> = {
	oxygen: [
		[20, 0.8],
		[60, 0.55],
		[120, 0.3],
		[200, 0.24]
	],
	temperature: [
		[5, 0.4],
		[10, 0.3],
		[20, 0.3],
		[25, 0.3]
	],
	salt: [
		[34.6, 0.3],
		[35, 0.3],
		[36, 0.3]
	],
	change: [
		[-1, 0.3],
		[1, 0.4]
	],
	month: [
		[-4, 0.4],
		[4, 0.5],
		[8, 0.4]
	]
};
export const UNMEASURED: [number, number, number] = [58, 84, 106];

export function colourOf({ stops, colours }: Palette, value: number): [number, number, number] {
	let i = 0;
	while (i < stops.length - 2 && value > stops[i + 1]) i++;
	const t = Math.min(1, Math.max(0, (value - stops[i]) / (stops[i + 1] - stops[i])));
	const [a, b] = [colours[i], colours[i + 1]];
	return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/** The depth scale is stretched near the surface, where most of life is. */
export const POWER = 0.62;
export const yOf = (depth: number, bottom: number, height: number) =>
	height * (depth / bottom) ** POWER;
export const depthAt = (y: number, bottom: number, height: number) =>
	bottom * Math.max(0, y / height) ** (1 / POWER);

const smooth = (t: number) => {
	const k = Math.min(1, Math.max(0, t));
	return k * k * (3 - 2 * k);
};
/** How much of the colour shows where `share` of the neighbourhood was measured: a soft edge. */
export const shown = (share: number, from: number) => smooth((share - from * 0.55) / (from * 0.9));

export interface Sea {
	levels: number[];
	width: number;
	/** The layer's bytes along the line, [level][column]. */
	values: Float32Array;
	/** The share measured, in bytes, where the layer says it. */
	measured: Float32Array | null;
	floor: Float32Array;
	scale: Scale;
	/** The temperature behind a difference, in bytes along the line, with its scale. */
	water: { values: Float32Array; scale: Scale } | null;
	measuredFrom: number;
	points: Point[];
	layer?: LayerName;
}

function levelsAt(levels: number[], depth: number): [number, number] {
	let k = 0;
	while (k < levels.length - 2 && depth > levels[k + 1]) k++;
	return [k, Math.min(1, Math.max(0, (depth - levels[k]) / (levels[k + 1] - levels[k])))];
}

/** What a sea can hold: a value outside it is a fault and is never said. */
export const POSSIBLE: Record<LayerName, [number, number]> = {
	oxygen: [0, 600],
	temperature: [-3, 40],
	salt: [0, 45],
	change: [-10, 10],
	month: [-20, 20]
};

/** The value at a column and a depth, and how much of it is to be believed. */
export function reading(
	sea: Sea,
	x: number,
	depth: number
): { value: number; shown: number; temperature?: number } {
	const [k, t] = levelsAt(sea.levels, depth);
	const at = k * sea.width + x;
	const byte = sea.values[at] * (1 - t) + sea.values[at + sea.width] * t;
	const share = sea.measured
		? (sea.measured[at] * (1 - t) + sea.measured[at + sea.width] * t) / 255
		: 1;
	// Below the deepest level held there is nothing: no value is carried down.
	const below = depth > sea.levels.at(-1)!;
	const value = sea.scale.off + byte * sea.scale.step;
	const [least, most] = sea.layer ? POSSIBLE[sea.layer] : [-Infinity, Infinity];
	return {
		value,
		shown:
			below || value < least || value > most
				? 0
				: sea.measured
					? shown(share, sea.measuredFrom)
					: 1,
		...(sea.water && {
			temperature:
				sea.water.scale.off +
				(sea.water.values[at] * (1 - t) + sea.water.values[at + sea.width] * t) *
					sea.water.scale.step
		})
	};
}

/** The sea's lowest and highest value of the cut, above its floor and where it was measured. */
export function extremes(sea: Sea, bottom: number): [Extreme | null, Extreme | null] {
	let low: Extreme | null = null;
	let high: Extreme | null = null;
	for (let k = 0; k < sea.levels.length; k++) {
		const depth = sea.levels[k];
		if (depth > bottom) break;
		for (let x = 0; x < sea.width; x++) {
			if (sea.floor[x] <= depth || sea.floor[x] < 30) continue;
			const found = reading(sea, x, depth);
			if (found.shown < 0.9) continue;
			const { value, temperature } = found;
			const one = { value, depth, point: sea.points[x], x, temperature };
			if (!low || found.value < low.value) low = one;
			if (!high || found.value > high.value) high = one;
		}
	}
	return [low, high];
}

export function paintCut(sea: Sea, layer: LayerName, bottom: number, height: number) {
	const { width, floor } = sea;
	const out = new Uint8ClampedArray(width * height * 4);
	const values = new Float32Array(width * height);
	const believed = new Float32Array(width * height);
	for (let y = 0; y < height; y++) {
		const depth = depthAt(y + 0.5, bottom, height);
		for (let x = 0; x < width; x++) {
			const found = reading(sea, x, depth);
			values[y * width + x] = found.value;
			believed[y * width + x] = found.shown;
		}
	}
	const palette = PALETTES[layer];
	const plain = layer === 'oxygen' || layer === 'temperature' || layer === 'salt';
	for (let y = 0; y < height; y++) {
		const depth = depthAt(y + 0.5, bottom, height);
		// The deeper, the darker, where the colour is a quantity and not a difference.
		const dark = plain ? Math.min(1, depth / 5400) * 0.46 : 0;
		for (let x = 0; x < width; x++) {
			const i = y * width + x;
			const p = i * 4;
			out[p + 3] = 255;
			if (depth >= floor[x]) {
				const below = y - yOf(floor[x], bottom, height);
				const edge = Math.exp(-below / (height * 0.012));
				const grain = ((x * 7919 + y * 104729) % 13) / 9;
				const fade = 1 - 0.55 * Math.min(1, below / (height * 0.5));
				out[p] = 30 * fade + 26 * edge + grain;
				out[p + 1] = 36 * fade + 30 * edge + grain;
				out[p + 2] = 48 * fade + 36 * edge + grain;
				continue;
			}
			const value = values[i];
			let [r, g, b] = colourOf(palette, value);
			r = r * (1 - dark) + 10 * dark;
			g = g * (1 - dark) + 58 * dark;
			b = b * (1 - dark) + 112 * dark;
			if (x < width - 1 && y < height - 1) {
				const slope = Math.hypot(values[i + 1] - value, values[i + width] - value) + 1e-4;
				for (const [level, strength] of LINES[layer]) {
					const line = Math.max(0, Math.min(1, 1.3 - Math.abs(value - level) / slope)) * strength;
					if (line) {
						r += (200 - r) * line;
						g += (230 - g) * line;
						b += (242 - b) * line;
					}
				}
			}
			const k = believed[i];
			out[p] = r * k + UNMEASURED[0] * (1 - k);
			out[p + 1] = g * k + UNMEASURED[1] * (1 - k);
			out[p + 2] = b * k + UNMEASURED[2] * (1 - k);
		}
	}
	return out;
}

/** The maps run from 72 N to 74 S, with 30 E at the left. */
export const MAP = { north: 72, span: 146, left: 30 };

/**
 * A world map over the sea floor. `height` is the relief behind it, rows from the north and
 * columns from 180 W; `value` gives the colour of a place, or null where there is none.
 */
export function paintMap(
	height: Uint8Array,
	rows: number,
	cols: number,
	width: number,
	value: (lat: number, lon: number) => [number, number, number] | null
) {
	const tall = Math.round((width * MAP.span) / 360);
	const out = new Uint8ClampedArray(width * tall * 4);
	const at = (lat: number, lon: number) => {
		const y = Math.min(rows - 1.001, Math.max(0, ((MAP.north - lat) / MAP.span) * rows - 0.5));
		const x = (((((lon + 180) / 360) * cols - 0.5) % cols) + cols) % cols;
		const j = Math.floor(y);
		const i = Math.floor(x);
		const v = y - j;
		const u = x - i;
		const n = (i + 1) % cols;
		return (
			(height[j * cols + i] * (1 - u) + height[j * cols + n] * u) * (1 - v) +
			(height[(j + 1) * cols + i] * (1 - u) + height[(j + 1) * cols + n] * u) * v
		);
	};
	const metres = (byte: number) => Math.sign(byte - 128) * 11000 * ((byte - 128) / 127) ** 2;
	const step = 360 / width;
	for (let y = 0; y < tall; y++) {
		const lat = MAP.north - ((y + 0.5) / tall) * MAP.span;
		for (let x = 0; x < width; x++) {
			const lon = ((MAP.left + (x + 0.5) * step + 180) % 360) - 180;
			const here = metres(at(lat, lon));
			const slope = metres(at(lat + step, lon - step)) - metres(at(lat - step, lon + step));
			const shade = Math.min(1.35, Math.max(0.65, 1 + 0.00007 * slope));
			const p = (y * width + x) * 4;
			let colour: [number, number, number];
			if (here >= 0) {
				const rise = Math.min(1, here / 5000) * 30;
				colour = [40 * shade + rise, 56 * shade + rise, 74 * shade + rise];
			} else {
				const found = value(lat, lon) ?? UNMEASURED;
				const k = 0.75 + 0.25 * shade;
				colour =
					here >= -400
						? [62 * (0.8 + 0.2 * shade), 122 * (0.8 + 0.2 * shade), 158 * (0.8 + 0.2 * shade)]
						: [found[0] * k, found[1] * k, found[2] * k];
			}
			out[p] = colour[0];
			out[p + 1] = colour[1];
			out[p + 2] = colour[2];
			out[p + 3] = 255;
		}
	}
	return { data: out, width, height: tall };
}
