// The shape of the bottom: the floor's height anywhere, the beehive chimneys, and what is solid.
// The site's frame: x east, y up from the landing point, z south. Drawn by us on the report's depths.
import type { Bottom, Spot } from '../../types.ts';
import { noise, step } from './noise.ts';

export const FOOT = 0.3048;

/** A stop's place as the floor needs it: the depth the day gives, in feet. */
export interface Placed {
	id: string;
	feet: number;
}

export type Chimney = Bottom['chimneys'][number] & {
	index: number;
	// The foot of it, sunk a little into the floor.
	base: number;
};

// Flat ground under a craft that sits on it: full within the first, gone past the second.
const PAD: [number, number] = [3.3, 7];

// Metres between the points of the drawn floor.
export const GRID = 0.5;

export function createGround(bottom: Bottom, order: Placed[]) {
	const { cliff, rises, datum_m } = bottom;
	// The floor's height under each stop, where the craft stands on it or just over it.
	const pads = order.flatMap(({ id, feet }) => {
		const stop = bottom.stops[id];
		if (!stop || stop.up > 5) return [];
		const craft = datum_m - feet * FOOT;
		if (craft < -100 || craft > 100) return [];
		const bow = (stop.heading * Math.PI) / 180;
		return [{ at: stop.at, y: craft - stop.up - 0.05, ahead: [Math.sin(bow), Math.cos(bow)] }];
	});

	// Low knolls of hard rock in the anemone field.
	const knolls: Spot[] = Array.from({ length: 9 }, (_, i) => {
		const a = i * 2.4;
		const r = bottom.field.radius * Math.sqrt((i + 0.5) / 9);
		return [bottom.field.at[0] + Math.cos(a) * r, bottom.field.at[1] + Math.sin(a) * r];
	});
	const knoll = (e: number, n: number) =>
		knolls.reduce(
			(most, [a, b]) => Math.max(most, 1 - step(0.2, 0.9, Math.hypot(e - a, n - b))),
			0
		);
	// Rounded pillows of lava on each, some on one another.
	const pillows = knolls.flatMap(([a, b], k) =>
		Array.from({ length: 6 }, (_, i) => {
			const turn = i * 2.4 + k;
			const out = i ? 0.16 + noise(k, i, 3.5) * 0.3 : 0;
			const r = i ? 0.14 + noise(k, i, 8.5) * 0.2 : 0.42;
			return { e: a + Math.cos(turn) * out, n: b + Math.sin(turn) * out, r, high: r * 0.55 };
		})
	);

	// Metres from a craft's middle, counting her length as half again her width.
	const fromCraft = ({ at, ahead }: (typeof pads)[number], e: number, n: number) => {
		const [de, dn] = [e - at[0], n - at[1]];
		return Math.hypot((de * ahead[0] + dn * ahead[1]) / 1.6, de * ahead[1] - dn * ahead[0]);
	};

	function open(e: number, n: number) {
		let y = 0;
		for (const { at, radius, height } of rises) {
			const d = Math.hypot(e - at[0], n - at[1]) / radius;
			if (d < 1) y += height * (1 - d * d) ** 2;
		}
		const west = 1 - step(cliff.east[0], cliff.east[1], e);
		const edge = cliff.north + (noise(e * 0.22, 7.3, 0) - 0.5) * 3;
		y += cliff.drop * west * (1 - step(edge - 1.6, edge, n));
		return y;
	}

	/** The floor at a place, in metres above the landing point. */
	function height(e: number, n: number) {
		let weight = 0;
		let sum = 0;
		let most = 0;
		for (const pad of pads) {
			const { y } = pad;
			const w = 1 - step(PAD[0], PAD[1], fromCraft(pad, e, n));
			if (!w) continue;
			// The nearer of two places she sits has by far the greater say.
			weight += w ** 4;
			sum += w ** 4 * y;
			most = Math.max(most, w);
		}
		const rough =
			(noise(e * 0.3, 1.7, n * 0.3) - 0.5) * 0.7 + (noise(e * 1.4, 3.1, n * 1.4) - 0.5) * 0.18;
		// Broken rock on the steep foot of the mound, between the flat places.
		const broken = 4 * most * (1 - most);
		const free = open(e, n) + rough + (noise(e * 1.9, 9.1, n * 1.9) - 0.35) * 1.9 * broken;
		if (!weight) return free;
		const flat = sum / weight + (noise(e * 2.2, 5.9, n * 2.2) - 0.5) * 0.04;
		return free + (flat - free) * most;
	}

	const corners = new Map<string, number>();
	const corner = (i: number, j: number) => {
		const key = `${i} ${j}`;
		let y = corners.get(key);
		if (y === undefined) corners.set(key, (y = height(i * GRID, -j * GRID)));
		return y;
	};
	/** The floor as it is drawn: flat triangles between points half a metre apart, which is what
	 * anything lying on it has to meet. */
	function drawn(e: number, n: number) {
		const [x, z] = [e / GRID, -n / GRID];
		const [i, j] = [Math.floor(x), Math.floor(z)];
		const [u, v] = [x - i, z - j];
		if (u + v <= 1) {
			const a = corner(i, j);
			return a + (corner(i + 1, j) - a) * u + (corner(i, j + 1) - a) * v;
		}
		const c = corner(i + 1, j + 1);
		return c + (corner(i, j + 1) - c) * (1 - u) + (corner(i + 1, j) - c) * (1 - v);
	}

	/** The drawn floor with the pillows that lie on it. */
	function surface(e: number, n: number) {
		const floor = drawn(e, n);
		let top = floor;
		const [a, b] = bottom.field.at;
		if (Math.hypot(e - a, n - b) > bottom.field.radius + 1.5) return floor;
		for (const pillow of pillows) {
			const q = Math.hypot(e - pillow.e, n - pillow.n) / pillow.r;
			if (q >= 1) continue;
			top = Math.max(top, height(pillow.e, pillow.n) - 0.03 + pillow.high * Math.sqrt(1 - q * q));
		}
		return top;
	}

	const chimneys: Chimney[] = bottom.chimneys.map((one, index) => ({
		...one,
		index,
		base: height(one.at[0], one.at[1]) - 0.35
	}));

	/** The fallen block of a cell of the floor, if one lies there: the same at every visit. */
	const laid = new Map<string, Block | null>();
	function block(i: number, j: number): Block | null {
		const key = `${i} ${j}`;
		let found = laid.get(key);
		if (found === undefined) laid.set(key, (found = lay(i, j)));
		return found;
	}
	function lay(i: number, j: number): Block | null {
		const random = (k: number) => noise(i * 7.31 + k * 13.1, j * 5.77, k * 3.3 + 0.5);
		const e = (i + 0.15 + random(1) * 0.7) * CELL;
		const n = (j + 0.15 + random(2) * 0.7) * CELL;
		let near = 0;
		for (const { at, radius } of bottom.chimneys) {
			near = Math.max(near, 1 - step(radius + 1, radius + 11, Math.hypot(e - at[0], n - at[1])));
		}
		// Thick talus round the chimneys and under the cliff, little on the open mud.
		const under = 1 - step(0, 5, Math.abs(n - cliff.north)) * 1;
		if (random(3) > 0.07 + 0.55 * near + 0.4 * under) return null;
		let size = 0.08 + random(4) ** 3 * (0.35 + 0.6 * Math.max(near, under));
		// The craft sits on small rubble, not on a boulder.
		for (const pad of pads) {
			if (fromCraft(pad, e, n) < PAD[0] + 0.2) size = Math.min(size, 0.11);
		}
		return {
			x: e,
			y: height(e, n) + size * 0.12,
			z: -n,
			half: [size * (0.7 + random(5) * 0.6), size * (0.35 + random(6) * 0.35), size * 0.8],
			turn: random(7) * Math.PI * 2
		};
	}

	return { height, drawn, surface, chimneys, bottom, block, knolls, knoll, pillows };
}

export const CELL = 0.8;

export interface Block {
	x: number;
	y: number;
	z: number;
	half: [number, number, number];
	turn: number;
}

export type Ground = ReturnType<typeof createGround>;

/** How high a chimney stands above its foot; the one that breaks loses its top. */
export function topOf(chimney: Chimney, broken: boolean) {
	return chimney.breaks && broken ? chimney.height * 0.55 : chimney.height;
}

/** How far a chimney's wall stands from its axis, at a height above its foot and a bearing (radians from
 * east towards south). Lumpy beehives, without an opening. */
export function wallOf(chimney: Chimney, h: number, angle: number, broken: boolean) {
	const { radius, height, index } = chimney;
	const top = topOf(chimney, broken);
	if (h < 0 || h > top) return 0;
	const u = h / height;
	const x = Math.cos(angle) * radius;
	const z = Math.sin(angle) * radius;
	const seed = index * 13.7;
	let r = radius * (1 - 0.5 * u ** 2.2);
	// The dome at the top; a broken one ends square.
	const dome = Math.max(0, (u - 0.72) / 0.28);
	r *= Math.sqrt(Math.max(0.02, 1 - dome * dome));
	// Beehives: rounded layers one over another, soft ribs and knobs.
	const shelves = h * 3.1 + noise(x * 2.1 + seed, h * 0.9, z * 2.1) * 4.5;
	const layer = Math.sin(Math.PI * (shelves - Math.floor(shelves))) ** 0.6 - 0.65;
	// Strong here and lost there, so that no ring runs all the way round.
	const clear = step(0.25, 0.75, noise(x * 1.6 + seed + 5, h * 1.8, z * 1.6));
	r *=
		1 +
		0.42 * (noise(x * 1.9 + seed, h * 2.4, z * 1.9) - 0.5) +
		0.24 * (noise(x * 4.5 + seed, h * 3, z * 4.5) - 0.5) +
		0.07 * (noise(x * 11 + seed, h * 13, z * 11) - 0.5) +
		0.19 * layer * clear;
	// Crusts and sharp little ridges, a hand across.
	const ridge = 1 - Math.abs(noise(x * 13 + seed, h * 10, z * 13) - 0.5) * 2;
	r += 0.035 * (ridge ** 3 - 0.45) + 0.014 * (noise(x * 31, h * 27, z * 31) - 0.5);
	// The foot spreads into its own rubble.
	r *= 1 + 0.5 * (1 - step(0, 0.7, h));
	return Math.max(0.03, r);
}

/** A point on a chimney's wall, and the way out of it, in the site's frame. */
export function onWall(
	chimney: Chimney,
	h: number,
	angle: number,
	broken: boolean,
	lift = 0
): { at: [number, number, number]; normal: [number, number, number] } {
	const r = wallOf(chimney, h, angle, broken);
	// The way out from the wall's own slope, up it and round it.
	const d = 0.025;
	const turn = d / Math.max(0.1, r);
	const up = Math.min(topOf(chimney, broken), h + d);
	const down = Math.max(0, h - d);
	const dh =
		(wallOf(chimney, up, angle, broken) - wallOf(chimney, down, angle, broken)) / (up - down || d);
	const da =
		(wallOf(chimney, h, angle + turn, broken) - wallOf(chimney, h, angle - turn, broken)) /
		(2 * turn);
	const slope = Math.max(-3, Math.min(3, Number.isFinite(dh) ? dh : 0));
	const side = Math.max(-2, Math.min(2, da / Math.max(0.1, r)));
	const length = Math.hypot(1, slope, side);
	const cos = Math.cos(angle);
	const sin = Math.sin(angle);
	const normal: [number, number, number] = [
		(cos + sin * side) / length,
		-slope / length,
		(sin - cos * side) / length
	];
	return {
		at: [
			chimney.at[0] + cos * r + normal[0] * lift,
			chimney.base + h + normal[1] * lift,
			-chimney.at[1] + sin * r + normal[2] * lift
		],
		normal
	};
}

/** How deep a point of the site lies in floor or chimney, in metres; 0 in the water. */
export function depthInRock(ground: Ground, x: number, y: number, z: number, broken: boolean) {
	const floor = ground.surface(x, -z);
	let deep = Math.max(0, floor - y);
	const i = Math.floor(x / CELL);
	const j = Math.floor(-z / CELL);
	// No fallen block stands higher than this over the floor.
	for (let di = -2; di <= 2 && y < floor + 1.3; di++) {
		for (let dj = -2; dj <= 2; dj++) {
			const block = ground.block(i + di, j + dj);
			if (!block) continue;
			const cos = Math.cos(block.turn);
			const sin = Math.sin(block.turn);
			const dx = x - block.x;
			const dz = z - block.z;
			const [a, b, c] = block.half;
			const q = Math.hypot((dx * cos - dz * sin) / a, (y - block.y) / b, (dx * sin + dz * cos) / c);
			if (q < 1) deep = Math.max(deep, (1 - q) * Math.min(a, b, c));
		}
	}
	for (const chimney of ground.chimneys) {
		const h = y - chimney.base;
		if (h < 0 || h > topOf(chimney, broken)) continue;
		const dx = x - chimney.at[0];
		const dz = z + chimney.at[1];
		// Far from its axis there is nothing of it: its wall is not worked out.
		if (Math.abs(dx) > chimney.radius * 2.4 || Math.abs(dz) > chimney.radius * 2.4) continue;
		const inside = wallOf(chimney, h, Math.atan2(dz, dx), broken) - Math.hypot(dx, dz);
		deep = Math.max(deep, inside);
	}
	return deep;
}
