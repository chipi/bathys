// The shape of the rift floor: pillow lava, the same at every visit, and where warm water rises from
// the gaps between the pillows. The site's frame: x east, y up from the floor under her, z south.
// The whole lay of it is our drawing.
import { T } from './held.ts';

export type Spot = [number, number];

/** A pillow of lava: its middle, its half lengths, how high it stands and how it is turned. */
export interface Pillow {
	e: number;
	n: number;
	y: number;
	long: number;
	wide: number;
	high: number;
	turn: number;
	// Which of the few shapes of lava it is drawn with.
	shape: number;
}

/** A place on the floor where warm water comes out. */
export interface Opening {
	e: number;
	n: number;
	y: number;
}

export const CELL = 0.95;

// The lines the openings follow, east and north of the site's middle. Our arrangement.
const LINES: Spot[][] = [
	[
		[-6, 2],
		[-2, 0.6],
		[1.5, -1.5],
		[5.5, -3.8],
		[9.5, -4.6],
		[13, -7]
	],
	[
		[2, 4],
		[6, 2],
		[10, 2.6],
		[15, 6]
	],
	[
		[-8, -8],
		[-2, -9.5],
		[4, -8],
		[8, -10.5]
	],
	[
		[10, -1],
		[15, 0.5],
		[20, -2]
	],
	[
		[-15, 6],
		[-10, 9],
		[-4, 8.5]
	]
];

// Flat ground under a craft that sits on it: full within the first, gone past the second.
const PAD: [number, number] = [3.4, 4.6];

/** How high a shape of lava stands over its own middle at a place, in units of its half sizes; none
 * where it is not there. */
export type Lump = (shape: number, u: number, v: number) => number | null;

export const SHAPES = 3;

const ball: Lump = (_, u, v) => {
	const q = Math.hypot(u, v);
	return q < 1 ? Math.sqrt(1 - q * q) : null;
};

export function createRiftGround(stepM: number, radius: number, pads: Spot[], lump: Lump = ball) {
	// How far inside a place she sits a point lies, counting her length as half again her width. She
	// heads east at every place.
	const under = (e: number, n: number) => {
		let most = 0;
		for (const [a, b] of pads) {
			most = Math.max(most, 1 - T.step(PAD[0], PAD[1], Math.hypot((e - a) / 1.45, n - b)));
		}
		return most;
	};
	// The floor between and under the pillows, with a low fault step some way north.
	const base = (e: number, n: number) => {
		const free =
			(T.noise(e * 0.12, 2.1, n * 0.12) - 0.5) * 1.1 +
			(T.noise(e * 0.45, 5.3, n * 0.45) - 0.5) * 0.3 -
			stepM * T.step(17, 18.2, n + (T.noise(e * 0.3, 8.7, 0) - 0.5) * 3);
		return free * (1 - under(e, n)) - 0.06;
	};

	const laid = new Map<string, Pillow>();
	function pillow(i: number, j: number): Pillow {
		const key = `${i} ${j}`;
		let found = laid.get(key);
		if (found) return found;
		const random = (k: number) => T.noise(i * 7.31 + k * 13.1, j * 5.77, k * 3.3 + 0.5);
		const e = (i + (j & 1) * 0.5 + (random(1) - 0.5) * 0.85) * CELL;
		const n = (j + (random(2) - 0.5) * 0.85) * CELL;
		// Many small lobes, some large pillows, and here and there a long tube.
		const big = random(3) ** 2;
		const tube = random(8) > 0.86;
		const long = tube ? 0.9 + random(3) * 0.45 : 0.3 + big * 0.8;
		const low = under(e, n);
		found = {
			e,
			n,
			y: base(e, n) - 0.04,
			long,
			wide: long * (tube ? 0.3 + random(4) * 0.15 : 0.55 + random(4) * 0.4),
			high: (0.1 + long * (0.22 + random(5) * 0.36)) * (1 - low) + 0.09 * low,
			// Lava tubes lie roughly one way, down the slope of the ridge.
			turn:
				(T.noise(e * 0.09, 4.4, n * 0.09) - 0.5) * 3 +
				(random(6) - 0.5) * 1.8 +
				(random(9) > 0.5 ? Math.PI : 0),
			// Each cell's own shape, evenly spread: the noise gathers about its middle.
			shape: Math.abs(i * 7 + j * 13 + Math.floor(random(7) * 97)) % SHAPES
		};
		laid.set(key, found);
		return found;
	}

	/** How high the lava stands at a place. */
	function surface(e: number, n: number) {
		let top = base(e, n);
		const i = Math.round(e / CELL);
		const j = Math.round(n / CELL);
		for (let di = -2; di <= 2; di++) {
			for (let dj = -2; dj <= 2; dj++) {
				const p = pillow(i + di, j + dj);
				const de = e - p.e;
				const dn = n - p.n;
				if (Math.abs(de) > p.long * 1.3 || Math.abs(dn) > p.long * 1.3) continue;
				const cos = Math.cos(p.turn);
				const sin = Math.sin(p.turn);
				const high = lump(p.shape, (de * cos + dn * sin) / p.long, (de * sin - dn * cos) / p.wide);
				if (high !== null) top = Math.max(top, p.y + p.high * high);
			}
		}
		return top;
	}

	/** How far a place stands above the floor of the gaps: 0 in a crack, more on a pillow. */
	const above = (e: number, n: number) => surface(e, n) - base(e, n);

	// The lowest of a few places near a point: a gap between pillows.
	function gap(e: number, n: number, reach: number, random: () => number): Spot {
		let best: Spot = [e, n];
		let low = above(e, n);
		for (let k = 0; k < 24; k++) {
			const at: Spot = [e + (random() - 0.5) * 2 * reach, n + (random() - 0.5) * 2 * reach];
			const high = above(...at);
			if (high < low) [best, low] = [at, high];
		}
		return best;
	}

	const openings: Opening[] = [];
	const random = T.seeded(713);
	for (const line of LINES) {
		for (let k = 0; k + 1 < line.length; k++) {
			const [a, b] = [line[k], line[k + 1]];
			const count = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.15));
			for (let i = 0; i < count; i++) {
				const t = (i + random() * 0.6) / count;
				const [e, n] = gap(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.5, random);
				if (Math.hypot(e, n) < radius && under(e, n) < 0.6) openings.push({ e, n, y: base(e, n) });
			}
		}
	}

	/** How warm and stained the rock is at a place, from 0 to 1. */
	function warmth(e: number, n: number) {
		let most = 0;
		for (const o of openings) {
			const d = Math.hypot(e - o.e, n - o.n);
			if (d < 2.2) most = Math.max(most, 1 - T.step(0.4, 2.2, d));
		}
		return most;
	}

	return { base, surface, above, pillow, openings, warmth, under };
}
