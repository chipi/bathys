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

export interface Box {
	x0: number;
	y0: number;
	x1: number;
	y1: number;
}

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

const meets = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

// Whether the straight line from `a` to `b` passes through the box.
export function crosses(a: [number, number], b: [number, number], box: Box): boolean {
	let from = 0;
	let to = 1;
	const axes = [
		[a[0], b[0] - a[0], box.x0, box.x1],
		[a[1], b[1] - a[1], box.y0, box.y1]
	];
	for (const [start, run, low, high] of axes) {
		if (!run) {
			if (start <= low || start >= high) return false;
			continue;
		}
		const [s, t] = [(low - start) / run, (high - start) / run];
		from = Math.max(from, Math.min(s, t));
		to = Math.min(to, Math.max(s, t));
	}
	return from < to;
}

export interface Label {
	x: number;
	y: number;
	tx: number;
	ty: number;
	width: number;
	// The line from the reef to the near end of its rule.
	end: [number, number];
}

// The words of a name and of what stands under it.
const wordsOf = ({ tx, ty, width }: Label): Box[] => [
	{ x0: tx, y0: ty - 28, x1: tx + width, y1: ty - 8 },
	{ x0: tx, y0: ty, x1: tx + width, y1: ty + 20 }
];

export const labelWidth = (name: string, line: string) =>
	Math.ceil(Math.max(name.length * 8, line.length * 6.3)) + 4;

// A place for each reef's name: inside the map, clear of what lies over it, of the other reefs
// and names, and crossed by no line. Null where none of the places tried is free.
export function labels(
	frame: { width: number; height: number },
	taken: Box[],
	reefs: { at: [number, number]; width: number }[]
): (Label | null)[] {
	const dots = reefs.map(({ at: [x, y] }) => ({ x0: x - 9, y0: y - 9, x1: x + 9, y1: y + 9 }));
	const solid = [...taken, ...dots];
	const placed: Label[] = [];
	const north = (NORTH * PER_DEGREE * Math.max(frame.width, FRAME.width)) / FRAME.width;
	return reefs.map(({ at: [x, y], width }) => {
		if (x < 0 || x > frame.width || y < 0 || y > frame.height) return null;
		// A reef that lies under the display or the words is not seen, so it is not named.
		if (taken.some((b) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1)) return null;
		for (const [dx, dy] of y < north ? [...UP, ...DOWN] : [...DOWN, ...UP]) {
			const [tx, ty] = [x + dx, y + dy];
			const box = { x0: tx - 8, y0: ty - 30, x1: tx + width + 8, y1: ty + 20 };
			if (box.x0 < 0 || box.x1 > frame.width || box.y0 < 0 || box.y1 > frame.height) continue;
			// The line comes to whichever end of the rule is nearer, and never from under the words.
			if (tx < x + 16 && tx + width > x - 16) continue;
			const end: [number, number] = [tx > x ? tx - 14 : tx + width + 10, ty - 5];
			const label = { x, y, tx, ty, width, end };
			const own = wordsOf(label);
			if (solid.some((other) => meets(box, other))) continue;
			if (own.some((words) => crosses([x, y], end, words))) continue;
			const clash = placed.some(
				(other) =>
					wordsOf(other).some(
						(words) => own.some((mine) => meets(mine, words)) || crosses([x, y], end, words)
					) || own.some((words) => crosses([other.x, other.y], other.end, words))
			);
			if (clash) continue;
			placed.push(label);
			return label;
		}
		return null;
	});
}
