// The shape of the bottom: the floor's height anywhere, the beehive chimneys, and what is solid.
// The site's frame: x east, y up from the landing point, z south. Drawn by us on the report's depths.
import type { Bottom } from '../../types.ts';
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
const PAD: [number, number] = [2.8, 6.5];

export function createGround(bottom: Bottom, order: Placed[]) {
	const { cliff, rises, datum_m } = bottom;
	// The floor's height under each stop, where the craft stands on it or just over it.
	const pads = order.flatMap(({ id, feet }) => {
		const stop = bottom.stops[id];
		if (!stop || stop.up > 5) return [];
		const craft = datum_m - feet * FOOT;
		return craft < -100 || craft > 100 ? [] : [{ at: stop.at, y: craft - stop.up }];
	});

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
		for (const { at, y } of pads) {
			const w = 1 - step(PAD[0], PAD[1], Math.hypot(e - at[0], n - at[1]));
			if (!w) continue;
			weight += w;
			sum += w * y;
			most = Math.max(most, w);
		}
		const rough =
			(noise(e * 0.3, 1.7, n * 0.3) - 0.5) * 0.7 + (noise(e * 1.4, 3.1, n * 1.4) - 0.5) * 0.18;
		const free = open(e, n) + rough;
		if (!weight) return free;
		const flat = sum / weight + (noise(e * 2.2, 5.9, n * 2.2) - 0.5) * 0.04;
		return free + (flat - free) * most;
	}

	const chimneys: Chimney[] = bottom.chimneys.map((one, index) => ({
		...one,
		index,
		base: height(one.at[0], one.at[1]) - 0.35
	}));

	/** The fallen block of a cell of the floor, if one lies there: the same at every visit. */
	function block(i: number, j: number): Block | null {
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
		let size = 0.08 + random(4) ** 3 * (0.3 + 0.5 * Math.max(near, under));
		// The craft sits on small rubble, not on a boulder.
		for (const { at } of pads) {
			if (Math.hypot(e - at[0], n - at[1]) < PAD[0] + 1.5) size = Math.min(size, 0.13);
		}
		return {
			x: e,
			y: height(e, n) + size * 0.12,
			z: -n,
			half: [size * (0.7 + random(5) * 0.6), size * (0.35 + random(6) * 0.35), size * 0.8],
			turn: random(7) * Math.PI * 2
		};
	}

	return { height, chimneys, bottom, block };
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
	// Shelves and knobs, as beehive chimneys grow.
	const shelf = Math.sin(h * 7.5 + noise(x * 1.3 + seed, h, z * 1.3) * 7);
	r *=
		1 +
		0.34 * (noise(x * 1.9 + seed, h * 2.4, z * 1.9) - 0.5) +
		0.2 * (noise(x * 5 + seed, h * 6, z * 5) - 0.5) +
		0.06 * shelf;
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
	const d = 0.04;
	const dr =
		(wallOf(chimney, h + d, angle, broken) - wallOf(chimney, h - d, angle, broken)) / (2 * d);
	const slope = Math.max(-3, Math.min(3, Number.isFinite(dr) ? dr : 0));
	const length = Math.hypot(1, slope);
	const cos = Math.cos(angle);
	const sin = Math.sin(angle);
	const normal: [number, number, number] = [cos / length, -slope / length, sin / length];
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
	let deep = Math.max(0, ground.height(x, -z) - y);
	const i = Math.floor(x / CELL);
	const j = Math.floor(-z / CELL);
	for (let di = -1; di <= 1; di++) {
		for (let dj = -1; dj <= 1; dj++) {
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
		const inside = wallOf(chimney, h, Math.atan2(dz, dx), broken) - Math.hypot(dx, dz);
		deep = Math.max(deep, inside);
	}
	return deep;
}
