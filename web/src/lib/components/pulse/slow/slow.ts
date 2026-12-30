// The shapes of the Slow changes view's bundles and the sums made from them in the browser: a
// line walked over the globe, the sea sampled along it, and the address that names a cut.

export type LayerName = 'oxygen' | 'temperature' | 'salt' | 'change' | 'month';
export const LAYERS: LayerName[] = ['oxygen', 'temperature', 'salt', 'change', 'month'];

export type CutName = 'world' | 'atlantic' | 'pacific' | 'indian' | 'equator';
export const CUTS: CutName[] = ['world', 'atlantic', 'pacific', 'indian', 'equator'];

/** Latitude and longitude. */
export type Point = [number, number];

/** The line a reader's own cut starts from: across open sea, from off Japan to off California. */
export const OPEN_SEA: Point[] = [
	[35, 145],
	[35, -130]
];

/** What is drawn from: a colour's layer, the sea floor, and the cut they were fetched for.
 * `full` says that both hold the whole globe, so that any other line may be read from them. */
export interface Loaded {
	layer: LayerName;
	arrays: Arrays;
	floor: Uint8Array;
	cut: Cut;
	full: boolean;
}

export interface Scale {
	off: number;
	step: number;
}

export type Shapes = Record<string, { name: string; shape: number[] }[]>;

export interface SlicesData {
	id: string;
	edition: number;
	years: Record<'oxygen' | 'temperature' | 'salt', [number, number]>;
	levels: number[];
	encode: Record<'oxygen' | 'temperature' | 'salt' | 'change', Scale>;
	'floor-max': number;
	'measured-from': number;
	lines: Record<CutName, Point[]>;
	'low-share-400': number;
	deep: { greenland: number; alaska: number };
	layers: Shapes;
}

export interface EquatorPoint {
	lon: number;
	depth: number;
	value: number;
	temperature: number;
}

export interface MonthData {
	id: string;
	year: number;
	month: number;
	usual: [number, number];
	levels: number[];
	encode: { month: Scale; temperature: Scale };
	/** The cut along the Equator, the mean across it: as "Under the surface" counts it. */
	equator: { 'half-width': number; warm: EquatorPoint; cool: EquatorPoint };
	layers: Shapes;
}

export type Arrays = Record<string, Uint8Array>;

/** A layer's arrays, each row of which was written as the steps from the byte before. */
export function unpack(bytes: Uint8Array, shapes: Shapes[string]): Arrays {
	const out: Arrays = {};
	let at = 0;
	for (const { name, shape } of shapes) {
		const size = shape.reduce((a, b) => a * b, 1);
		const row = shape.at(-1)!;
		const values = bytes.slice(at, at + size);
		if (values.length !== size) throw new Error(`layer ${name}: ${values.length} of ${size}`);
		for (let i = 0; i < size; i += row) {
			for (let j = 1; j < row; j++) values[i + j] += values[i + j - 1];
		}
		out[name] = values;
		at += size;
	}
	return out;
}

const RAD = Math.PI / 180;
const vector = ([lat, lon]: Point) => [
	Math.cos(lat * RAD) * Math.cos(lon * RAD),
	Math.cos(lat * RAD) * Math.sin(lon * RAD),
	Math.sin(lat * RAD)
];

export interface Walk {
	points: Point[];
	km: number;
}

/** `n` points evenly spaced along great circles through the given ones. */
export function walk(line: Point[], n: number): Walk {
	const marks = [0];
	const legs: [number[], number[], number][] = [];
	for (let i = 1; i < line.length; i++) {
		const a = vector(line[i - 1]);
		const b = vector(line[i]);
		const angle = Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
		legs.push([a, b, angle]);
		marks.push(marks[i - 1] + angle);
	}
	const whole = marks.at(-1)!;
	const points: Point[] = [];
	for (let i = 0, k = 0; i < n; i++) {
		const d = ((i + 0.5) / n) * whole;
		while (k < legs.length - 1 && d > marks[k + 1]) k++;
		const [a, b, w] = legs[k];
		const t = w ? (d - marks[k]) / w : 0;
		const s = Math.sin(w) || 1;
		const x = w ? Math.sin((1 - t) * w) / s : 1;
		const y = w ? Math.sin(t * w) / s : 0;
		const q = [0, 1, 2].map((j) => a[j] * x + b[j] * y);
		points.push([Math.asin(Math.max(-1, Math.min(1, q[2]))) / RAD, Math.atan2(q[1], q[0]) / RAD]);
	}
	return { points, km: whole * 6371 };
}

/** A grid of a degree, rows from 89.5 S and columns from 179.5 W, read between its cells. */
export function between(grid: Uint8Array, level: number, [lat, lon]: Point): number {
	const y = Math.min(178.999, Math.max(0, lat + 89.5));
	const x = (((lon + 179.5) % 360) + 360) % 360;
	const j = Math.floor(y);
	const i = Math.floor(x);
	const v = y - j;
	const u = x - i;
	const base = level * 64800 + j * 360;
	const next = (i + 1) % 360;
	return (
		(grid[base + i] * (1 - u) + grid[base + next] * u) * (1 - v) +
		(grid[base + 360 + i] * (1 - u) + grid[base + 360 + next] * u) * v
	);
}

/** The bytes of each level along the points, [level][column], smoothed along the line so that
 * the atlas's squares do not show. */
export function section(grid: Uint8Array, levels: number, points: Point[]): Float32Array {
	const width = points.length;
	const reach = Math.max(2, Math.round(width / 170));
	const out = new Float32Array(levels * width);
	const sum = new Float64Array(width + 1);
	for (let level = 0; level < levels; level++) {
		for (let x = 0; x < width; x++) sum[x + 1] = sum[x] + between(grid, level, points[x]);
		for (let x = 0; x < width; x++) {
			const a = Math.max(0, x - reach);
			const b = Math.min(width, x + reach + 1);
			out[level * width + x] = (sum[b] - sum[a]) / (b - a);
		}
	}
	return out;
}

/**
 * The sea floor under each of `width` columns of the line, in metres, 0 for land: the deepest
 * cell each column passes over, so that a trench narrower than a column keeps its depth. A
 * column that is mostly land is land. `floor` is the grid of a tenth of a degree.
 */
export function floorAlong(
	floor: Uint8Array,
	max: number,
	line: Point[],
	width: number
): Float32Array {
	const each = Math.max(1, Math.ceil(walk(line, 2).km / width / 4));
	const { points } = walk(line, width * each);
	const out = new Float32Array(width);
	for (let x = 0; x < width; x++) {
		let deepest = 0;
		let land = 0;
		for (let k = 0; k < each; k++) {
			const [lat, lon] = points[x * each + k];
			const j = Math.min(1799, Math.max(0, Math.floor((lat + 90) * 10)));
			const i = ((Math.floor((lon + 180) * 10) % 3600) + 3600) % 3600;
			const byte = floor[j * 3600 + i];
			if (!byte) land++;
			else if (byte > deepest) deepest = byte;
		}
		out[x] = land * 2 > each ? 0 : max * (deepest / 255) ** 2;
	}
	return out;
}

export interface Cut {
	name: CutName | 'own';
	line: Point[];
	/** Set where the line asked for reached too far and was brought back. */
	moved?: 'south' | 'north';
}

/** Which way a line was brought back to lie within the latitudes the view draws. */
export function movedBy(line: Point[]): Cut['moved'] {
	if (line.some(([lat]) => lat > 78)) return 'south';
	return line.some(([lat]) => lat < -77) ? 'north' : undefined;
}

export interface View {
	cut: Cut;
	layer: LayerName;
	upper: boolean;
}

export const wrapLon = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180;
export const bound = ([lat, lon]: Point): Point => [
	Math.round(Math.max(-77, Math.min(78, lat)) * 10) / 10,
	Math.round(wrapLon(lon) * 10) / 10
];

/** The address of a view: the query of the page, empty for the one it opens with. */
export function addressOf(view: View): string {
	const query: string[] = [];
	if (view.cut.name === 'own') {
		query.push(`cut=${view.cut.line.map((p) => bound(p).join(',')).join('_')}`);
	} else if (view.cut.name !== 'world') query.push(`cut=${view.cut.name}`);
	if (view.layer !== 'oxygen') query.push(`layer=${view.layer}`);
	if (view.upper) query.push('depth=upper');
	return query.length ? `?${query.join('&')}` : '';
}

/** What an address asks for; whatever it says that is no view is passed over. */
export function viewOf(search: string, lines: Record<CutName, Point[]>): View {
	const query = new URLSearchParams(search);
	const named = query.get('cut') ?? 'world';
	const own = named.split('_').map((part) => part.split(',').map(Number));
	const drawn = own.length === 2 && own.every((p) => p.length === 2 && p.every(Number.isFinite));
	const layer = query.get('layer') as LayerName;
	const name = CUTS.find((c) => c === named);
	return {
		cut: drawn
			? {
					name: 'own',
					line: own.map((p) => bound(p as Point)),
					moved: movedBy(own as Point[])
				}
			: { name: name ?? 'world', line: lines[name ?? 'world'] },
		layer: LAYERS.includes(layer) ? layer : 'oxygen',
		upper: query.get('depth') === 'upper'
	};
}

export interface Placed {
	id: string;
	name: string;
	lon: number;
	lat: number;
	href: string;
}

/** Our places within 260 km of the line, the nearest first, at most seven whose names do not
 * meet, and how many are that near in all. `x` is the column of a picture `width` wide. */
export function placesAlong(
	places: Placed[],
	points: Point[],
	width: number
): { put: { place: Placed; x: number; left: number; long: number }[]; near: number } {
	const vectors = points.filter((_, i) => i % 4 === 0).map(vector);
	const near = places.flatMap((place) => {
		const p = vector([place.lat, place.lon]);
		let best = -2;
		let at = 0;
		vectors.forEach((q, i) => {
			const c = p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
			if (c > best) [best, at] = [c, i * 4];
		});
		const km = Math.acos(Math.min(1, best)) * 6371;
		return km < 260 ? [{ place, km, x: (at / points.length) * width }] : [];
	});
	near.sort((a, b) => a.km - b.km);
	const put: { place: Placed; x: number; left: number; long: number }[] = [];
	for (const { place, x } of near) {
		const long = place.name.length * 6.8 + 16;
		const left = Math.max(2, Math.min(width - long - 6, x));
		if (put.length < 7 && put.every((e) => left > e.left + e.long || left + long < e.left)) {
			put.push({ place, x, left, long });
		}
	}
	return { put, near: near.length };
}

/** The bytes along a line as `section` reads them, as the mean of the grid's rows within
 * `half` degrees of the Equator. */
export function acrossEquator(
	grid: Uint8Array,
	levels: number,
	points: Point[],
	half: number
): Float32Array {
	const rows = Array.from({ length: half * 2 }, (_, i) => -half + 0.5 + i);
	const out = new Float32Array(levels * points.length);
	for (const lat of rows) {
		const one = section(
			grid,
			levels,
			points.map((p) => [lat, p[1]])
		);
		for (let i = 0; i < out.length; i++) out[i] += one[i] / rows.length;
	}
	return out;
}
