// The colours of heat, the day's map painted from the bundle's grid, and where the names on the
// map stand. The frame is that of the relief picture (scripts/paint_reef_relief.py).
import type { ReefData } from './reefs.ts';

export const FRAME = { width: 1440, height: 660 };
const WEST = 27;
const NORTH = 77;
const PER_DEGREE = 3.5;

export const place = (lon: number, lat: number): [number, number] => [
	((lon - WEST + 720) % 360) * PER_DEGREE,
	(NORTH - lat) * PER_DEGREE
];

type Stop = [number, ...number[]];

function between(stops: Stop[], value: number): number[] {
	const i = stops.findIndex((s) => s[0] >= value);
	if (i === 0) return stops[0].slice(1);
	if (i < 0) return stops.at(-1)!.slice(1);
	const [a, b] = [stops[i - 1], stops[i]];
	const t = (value - a[0]) / (b[0] - a[0]);
	return a.slice(1).map((c, k) => c + (b[k + 1] - c) * t);
}

// A reef's heat as a colour: aqua where there is none, through peach and coral to deep pink.
const HEAT: Stop[] = [
	[0, 126, 220, 222],
	[2, 238, 206, 178],
	[4, 255, 184, 150],
	[8, 255, 132, 122],
	[12, 242, 88, 124],
	[16, 212, 66, 138],
	[20, 176, 58, 148],
	[30, 146, 50, 144]
];
export const colour = (weeks: number) => `rgb(${between(HEAT, weeks).map(Math.round)})`;

// The map's colour and how much of the sea floor it covers, `[weeks, r, g, b, alpha]`.
const MAP: Stop[] = [
	[0, 20, 80, 100, 0],
	[1, 250, 206, 178, 0.14],
	[4, 255, 184, 150, 0.66],
	[8, 255, 132, 122, 0.84],
	[12, 240, 86, 122, 0.9],
	[16, 206, 62, 136, 0.92],
	[20, 164, 52, 146, 0.93],
	[26, 128, 44, 140, 0.93]
];
// A fine pale line at each of these, and how strong.
const LINES: [number, number][] = [
	[4, 0.5],
	[8, 0.75],
	[12, 0.6],
	[16, 0.5]
];
const LINE = [255, 244, 234];
// The heat is drawn to 31° from the Equator and gone by 36°, as far as the grid goes.
const FADE_FROM = 31;
const FADE = 5;

// RGBA of the day's heat over the frame.
export function paintHeat(grid: Uint8Array, map: ReefData['map']): Uint8ClampedArray<ArrayBuffer> {
	const { width, height } = FRAME;
	const field = new Float32Array(width * height);
	const sample = (gx: number, gy: number) => {
		const j = Math.max(0, Math.min(map.rows - 2, Math.floor(gy)));
		const i = Math.floor(gx);
		const a = gx - i;
		const b = Math.max(0, Math.min(1, gy - j));
		const left = ((i % map.columns) + map.columns) % map.columns;
		const right = (left + 1) % map.columns;
		const up = j * map.columns;
		const down = up + map.columns;
		return (
			((grid[up + left] * (1 - a) + grid[up + right] * a) * (1 - b) +
				(grid[down + left] * (1 - a) + grid[down + right] * a) * b) /
			map.scale
		);
	};
	for (let py = 0; py < height; py++) {
		const lat = NORTH - (py + 0.5) / PER_DEGREE;
		const gy = (map.north - lat) / map.cell - 0.5;
		if (gy < -0.5 || gy > map.rows - 0.5) continue;
		for (let px = 0; px < width; px++) {
			const lon = WEST + (px + 0.5) / PER_DEGREE;
			field[py * width + px] = sample((((lon + 180) % 360) + 0) / map.cell - 0.5, gy);
		}
	}
	const out = new Uint8ClampedArray(width * height * 4);
	for (let py = 0; py < height; py++) {
		const lat = NORTH - (py + 0.5) / PER_DEGREE;
		const fade = Math.max(0, Math.min(1, (FADE_FROM + FADE - Math.abs(lat)) / FADE));
		if (!fade) continue;
		for (let px = 0; px < width; px++) {
			const i = py * width + px;
			const v = field[i];
			if (v <= 0) continue;
			const [r, g, b, a] = between(MAP, v);
			const dx = field[px + 1 < width ? i + 1 : i] - field[px ? i - 1 : i];
			const dy = field[py + 1 < height ? i + width : i] - field[py ? i - width : i];
			const slope = Math.hypot(dx, dy) / 2 + 1e-4;
			let line = 0;
			for (const [at, strength] of LINES) {
				line = Math.max(line, Math.max(0, Math.min(1, 1.25 - Math.abs(v - at) / slope)) * strength);
			}
			const under = a * fade * (1 - line * fade);
			const over = line * fade;
			const alpha = under + over;
			if (!alpha) continue;
			const k = i * 4;
			out[k] = (r * under + LINE[0] * over) / alpha;
			out[k + 1] = (g * under + LINE[1] * over) / alpha;
			out[k + 2] = (b * under + LINE[2] * over) / alpha;
			out[k + 3] = alpha * 255;
		}
	}
	return out;
}

interface Box {
	x0: number;
	y0: number;
	x1: number;
	y1: number;
}

// What else stands on the map: the switch, the headline, the display and the key.
const TAKEN: Box[] = [
	{ x0: 0, y0: 0, x1: 420, y1: 62 },
	{ x0: 0, y0: 440, x1: 560, y1: 660 },
	{ x0: 915, y0: 0, x1: 1440, y1: 590 },
	{ x0: 860, y0: 590, x1: 1440, y1: 660 }
];
// Where a name may stand from its reef, in the order tried: a reef of the north looks up first,
// one of the south down.
const UP: [number, number][] = [
	[25, -72],
	[165, -85],
	[-200, -72],
	[-290, -85],
	[40, -135]
];
const DOWN: [number, number][] = [
	[45, 115],
	[150, 115],
	[105, 150],
	[-230, 115],
	[-330, 115],
	[40, 185]
];
const NORTH_OF = NORTH * PER_DEGREE;
const LABEL = { width: 186, above: 30, below: 20 };

const meets = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

export interface Label {
	x: number;
	y: number;
	tx: number;
	ty: number;
}

// A place for each point's name, clear of the others and of what stands on the map; null where
// none of the places tried is free, and then the reef is ringed and not named.
export function labels(points: [number, number][]): (Label | null)[] {
	const taken = [
		...TAKEN,
		...points.map(([x, y]) => ({ x0: x - 9, y0: y - 9, x1: x + 9, y1: y + 9 }))
	];
	return points.map(([x, y]) => {
		for (const [dx, dy] of y < NORTH_OF ? [...UP, ...DOWN] : [...DOWN, ...UP]) {
			const [tx, ty] = [x + dx, y + dy];
			const box = { x0: tx - 8, y0: ty - LABEL.above, x1: tx + LABEL.width, y1: ty + LABEL.below };
			if (box.x0 < 0 || box.x1 > FRAME.width || box.y0 < 0 || box.y1 > FRAME.height) continue;
			if (taken.some((other) => meets(box, other))) continue;
			taken.push(box);
			return { x, y, tx, ty };
		}
		return null;
	});
}
