// Where each animal sits, and how it moves. The animals and their habit are reported from this field;
// which one sits where, and how it moves, is ours. No drawing here: positions alone, so that they can
// be tried against rock.
import * as THREE from 'three';
import type { Bottom } from '../../types.ts';
import { depthInRock, onWall, topOf, type Chimney, type Ground } from './ground.ts';
import { noise, seeded } from './noise.ts';
import { bone } from './shapes.ts';

export type Kind =
	'near' | 'swim' | 'far' | 'anemone' | 'peach' | 'snail' | 'star' | 'lobster' | 'rattail';

export interface Animal {
	at: [number, number, number];
	// The way out of what it sits on.
	normal: [number, number, number];
	turn: number;
	size: number;
	seed: number;
	// A swimmer's own small circle: its radius in metres and its speed in metres a second.
	loop?: [number, number];
}

// The stop at which the sampler reaches in among the shrimp.
const SAMPLED = 'vents';

// South is a quarter turn from east towards south; the first chimney's near face looks a little
// further round, towards where the craft comes to it.
const SOUTH = Math.PI / 2;
export const FACE = SOUTH - 0.15;
// The middle of the swarm's ragged sheet: its height on the first chimney.
const CORE = 1.25;

/** Crooked cracks in the first chimney's near face, lined with anemones: each by its bearing and the
 * heights it runs between. */
export const CRACKS = [
	{ angle: FACE - 0.55, from: 0.8, to: 1.7 },
	{ angle: FACE + 0.52, from: 0.75, to: 1.65 },
	{ angle: FACE + 0.68, from: 1.05, to: 1.7 }
];

export const crackAt = (crack: (typeof CRACKS)[number], h: number) =>
	crack.angle + 0.05 * Math.sin(h * 11 + crack.angle * 9) + 0.025 * Math.sin(h * 29);

// Its body, a little off what it sits on, is in the water before and after the chimney breaks.
const clear = (ground: Ground, at: number[], normal: number[], lift: number) =>
	[false, true].every(
		(broken) =>
			depthInRock(
				ground,
				at[0] + normal[0] * lift,
				at[1] + normal[1] * lift,
				at[2] + normal[2] * lift,
				broken
			) === 0
	);

/** A point moved along a wall: `side` round it and `up` it, keeping to its slope. */
function along(
	at: [number, number, number],
	[x, y, z]: [number, number, number],
	side: number,
	up: number
): [number, number, number] {
	const flat = Math.hypot(x, z) || 1;
	return [
		at[0] - (z / flat) * side - ((x * y) / flat) * up,
		at[1] + flat * up,
		at[2] + (x / flat) * side - ((z * y) / flat) * up
	];
}

/** A shrimp on a chimney's wall at a height and bearing, if its small crawl keeps it out of the rock. */
function crawler(
	ground: Ground,
	chimney: Chimney,
	h: number,
	angle: number,
	layer: number,
	random: () => number
): Animal | null {
	const top = topOf(chimney, chimney.breaks);
	// Nothing lives on the hot mouth, or within a hand or two of it.
	if (h < 0.1 || h > top - (chimney.breaks ? 0.45 : 0.06)) return null;
	const { at, normal } = onWall(chimney, h, angle, chimney.breaks, 0.012 + layer);
	const points = [
		[0, 0],
		[0.013, 0],
		[-0.013, 0],
		[0, 0.013],
		[0, -0.013]
	];
	const room = points.every(([side, up]) => {
		const moved = along(at, normal, side, up);
		return clear(ground, moved, normal, -0.004) && clear(ground, moved, normal, 0.012);
	});
	if (!room) return null;
	// More than half look up and into the flow; the rest any way.
	const turn = random() < 0.55 ? (random() - 0.5) * 2 : (random() - 0.5) * Math.PI * 2;
	return { at, normal, turn, size: 0.72 + random() * 0.32, seed: random() };
}

function fill(count: number, tries: number, make: () => Animal | null): Animal[] {
	const found: Animal[] = [];
	for (let i = 0; found.length < count && i < count * tries; i++) {
		const one = make();
		if (one) found.push(one);
	}
	return found;
}

/** The great swarm of the first chimney: a ragged sheet, tongues up and down the cracks from it, and
 * stragglers thinning round it. */
function swarm(ground: Ground, chimney: Chimney, count: number): Animal[] {
	const random = seeded(211);
	const radius = chimney.radius * 0.95;
	// The sheet is about a metre round the wall and 80 cm high.
	const [wide, high] = [0.5 / radius, 0.4];
	const at = (u: number, v: number, layer: number) =>
		crawler(ground, chimney, CORE + v * high, FACE + u * wide, layer, random);
	const sheet = fill(Math.round(count * 0.625), 20, () => {
		const u = random() * 2.6 - 1.3;
		const v = random() * 2.6 - 1.3;
		const ragged = 1 + (noise(u * 2.7 + 4, v * 2.7, 1) - 0.5) * 1.6;
		if (u * u + v * v > ragged) return null;
		// Holes where the rock shows through.
		if (noise(u * 5 + 9, v * 5, 2) > 0.74) return null;
		return at(u, v, random() * 0.03);
	});
	const tongues = [
		{ u: -0.55, way: 1, long: 1.4 },
		{ u: 0.15, way: 1, long: 1.1 },
		{ u: 0.7, way: 1, long: 0.7 },
		{ u: -0.2, way: -1, long: 0.9 },
		{ u: 0.5, way: -1, long: 0.55 }
	];
	const run = fill(Math.round(count * 0.25), 20, () => {
		const i = Math.floor(random() * tongues.length);
		const { u, way, long } = tongues[i];
		const t = random() ** 1.25;
		const h = CORE + way * (high * 0.7 + t * long);
		const crooked = Math.sin(h * 8 + i * 2) * 0.07 + Math.sin(h * 19 + i) * 0.03;
		const width = (0.12 - 0.07 * t) / radius;
		return crawler(
			ground,
			chimney,
			h,
			FACE + u * wide + crooked / radius + (random() - 0.5) * width,
			random() * 0.012,
			random
		);
	});
	const round = fill(count - sheet.length - run.length, 20, () => {
		const a = random() * Math.PI * 2;
		const r = 1 + random() ** 1.6 * 1.2;
		return at(Math.cos(a) * r, Math.sin(a) * r, 0);
	});
	return [...sheet, ...run, ...round];
}

/** Those that swim just off the sheet, each on its own small circle. */
function swimmers(ground: Ground, chimney: Chimney, count: number): Animal[] {
	const random = seeded(223);
	const radius = chimney.radius * 0.95;
	return fill(count, 30, () => {
		const angle = FACE + ((random() - 0.5) * 2.2) / radius;
		const h = CORE + (random() - 0.5) * 1.5;
		const loop: [number, number] = [0.05 + random() * 0.08, 0.05 + random() * 0.05];
		const { at, normal } = onWall(chimney, h, angle, false, 0.06 + random() ** 1.3 * 0.25);
		const room = Array.from({ length: 16 }, (_, k) => (k / 16) * Math.PI * 2).every((a) => {
			const point = along(at, normal, Math.cos(a) * loop[0], Math.sin(a) * loop[0]);
			return [-0.03, -0.015, 0, 0.015].every((out) => clear(ground, point, normal, out));
		});
		if (!room) return null;
		return { at, normal, turn: 0, size: 0.8 + random() * 0.3, seed: random(), loop };
	});
}

/** Shrimp of the other chimneys: patches taller than wide, never a level ring. */
function patches(ground: Ground, chimney: Chimney, count: number): Animal[] {
	const random = seeded(211 + chimney.index * 17);
	const spread = () => (random() + random() + random() - 1.5) / 1.5;
	const top = topOf(chimney, chimney.breaks);
	const middles = Array.from({ length: Math.max(3, Math.round(count / 60)) }, (_, i) => ({
		h: 0.3 + random() * top * 0.75,
		angle: SOUTH + spread() * (i % 4 === 0 ? Math.PI : 1.5),
		wide: 0.15 + random() * 0.3
	}));
	return fill(count, 24, () => {
		const middle = middles[Math.floor(random() * middles.length)];
		return crawler(
			ground,
			chimney,
			middle.h + spread() * middle.wide * 1.6,
			middle.angle + (spread() * middle.wide * 0.7) / chimney.radius,
			random() * 0.008,
			random
		);
	});
}

/** Anemones on a chimney's rock, in crooked lines where the warm water seeps. */
function onCracks(
	ground: Ground,
	chimney: Chimney,
	cracks: (typeof CRACKS)[number][],
	count: number,
	random: () => number
): Animal[] {
	let k = 0;
	return fill(count, 12, () => {
		const crack = cracks[k++ % cracks.length];
		const h = crack.from + random() * (crack.to - crack.from);
		const angle = crackAt(crack, h) + ((random() - 0.5) * 0.09) / chimney.radius;
		const { at, normal } = onWall(chimney, h, angle, chimney.breaks, 0.002);
		if (chimney.breaks && h > topOf(chimney, true) - 0.45) return null;
		if (!clear(ground, at, normal, 0.03)) return null;
		return { at, normal, turn: random() * 6.3, size: 0.55 + random() * 0.45, seed: random() };
	});
}

interface Spread {
	centre: [number, number];
	radius: [number, number];
	count: number;
	clumps: number;
	wide: number;
}

/** Things on the floor and its rock in clumps, between two distances from a middle. */
function onFloor(
	ground: Ground,
	{ centre, radius, count, clumps, wide }: Spread,
	size: () => number,
	sink: number,
	random: () => number
): Animal[] {
	const spread = () => random() + random() - 1;
	const middles = Array.from({ length: Math.max(1, clumps) }, () => {
		const a = random() * Math.PI * 2;
		const r = radius[0] + random() ** 0.8 * (radius[1] - radius[0]);
		return { e: centre[0] + Math.cos(a) * r, n: centre[1] + Math.sin(a) * r };
	});
	return fill(count, 10, () => {
		const middle = middles[Math.floor(random() * middles.length)];
		const e = middle.e + spread() * wide;
		const n = middle.n + spread() * wide;
		const at: [number, number, number] = [e, ground.surface(e, n) + sink, -n];
		if (!clear(ground, at, [0, 1, 0], 0.018)) return null;
		return { at, normal: [0, 1, 0], turn: random() * 6.3, size: size(), seed: random() };
	});
}

/** The way an animal's head, back and right side point, from what it sits on and its turn. */
export function frameOf(normal: [number, number, number], turn: number, dip: number | null = null) {
	const out = new THREE.Vector3(...normal);
	const forward = new THREE.Vector3(0, 1, 0).addScaledVector(out, -out.y);
	if (forward.lengthSq() < 0.1) forward.set(1, 0, 0).addScaledVector(out, -out.x);
	forward.normalize().applyAxisAngle(out, turn);
	if (dip !== null) forward.y = dip;
	const side = new THREE.Vector3().crossVectors(forward, out).normalize();
	forward.crossVectors(out, side);
	return { forward, out, side };
}

// Where a squat lobster's walking feet are, in its own frame: ahead, up and to the right.
export const FEET: [number, number, number][] = [-1, 1].flatMap((s) =>
	[0.006, -0.012, -0.03].map((ahead): [number, number, number] => [ahead, -0.022, 0.044 * s])
);

/** Where its feet come down, standing so. */
export function feetOf({ at, normal, turn }: Animal) {
	const { forward, out, side } = frameOf(normal, turn);
	return FEET.map(([x, y, z]) =>
		new THREE.Vector3(...at)
			.addScaledVector(forward, x)
			.addScaledVector(out, y)
			.addScaledVector(side, z)
	);
}

/** The broad face of the vertebra that lies on it, in the site's frame. */
function faceOfBone(ground: Ground, thing: Bottom['things'][number]) {
	const geometry = bone();
	const seat = geometry.userData.seat as { at: THREE.Vector3; normal: THREE.Vector3 };
	geometry.dispose();
	const [e, n] = thing.at;
	const up = new THREE.Vector3(0, 1, 0);
	const turn = THREE.MathUtils.degToRad(-thing.turn);
	const at = seat.at
		.clone()
		.applyAxisAngle(up, turn)
		.add(new THREE.Vector3(e, ground.surface(e, n), -n));
	return { at, normal: seat.normal.clone().applyAxisAngle(up, turn) };
}

/** A squat lobster on the floor near a spot, where it can stand with every foot on it. */
function onItsFeet(ground: Ground, spot: [number, number], turn: number, seed: number): Animal {
	let best: Animal | null = null;
	let worst = Infinity;
	for (let i = 0; i < 160 && worst > 0.012; i++) {
		const away = Math.sqrt(i) * 0.05;
		const e = spot[0] + Math.cos(i * 2.4) * away;
		const n = spot[1] + Math.sin(i * 2.4) * away;
		const d = 0.04;
		// The floor's own slope here; z runs south.
		const dx = (ground.drawn(e + d, n) - ground.drawn(e - d, n)) / (2 * d);
		const dz = (ground.drawn(e, n - d) - ground.drawn(e, n + d)) / (2 * d);
		const normal = new THREE.Vector3(-dx, 1, -dz).normalize();
		const at = new THREE.Vector3(e, ground.surface(e, n), -n).addScaledVector(normal, 0.022);
		const one: Animal = {
			at: at.toArray(),
			normal: normal.toArray(),
			turn: turn + i,
			size: 1,
			seed
		};
		const off = Math.max(
			...feetOf(one).map((foot) =>
				depthInRock(ground, foot.x, foot.y + 0.012, foot.z, false) > 0
					? 1
					: Math.abs(foot.y - ground.surface(foot.x, -foot.z))
			)
		);
		if (off < worst) [best, worst] = [one, off];
	}
	return best!;
}

/** The highest point of the whale bone near a spot of its own frame, in the site's frame. */
export function onBone(
	ground: Ground,
	thing: Bottom['things'][number],
	x: number,
	z: number
): [number, number, number] {
	const geometry = bone();
	const p = geometry.attributes.position;
	let y = -1;
	for (let i = 0; i < p.count; i++) {
		if (Math.hypot(p.getX(i) - x, p.getZ(i) - z) < 0.05) y = Math.max(y, p.getY(i));
	}
	geometry.dispose();
	const [e, n] = thing.at;
	const at = new THREE.Vector3(x, y, z)
		.applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(-thing.turn))
		.add(new THREE.Vector3(e, ground.surface(e, n), -n));
	return [at.x, at.y, at.z];
}

export function placesOf(ground: Ground, small: boolean): Record<Kind, Animal[]> {
	const steps = placing(ground, small);
	for (;;) {
		const step = steps.next();
		if (step.done) return step.value;
	}
}

/** The same, a chimney at a time, so that a page may answer between them. */
export function* placing(
	ground: Ground,
	small: boolean
): Generator<void, Record<Kind, Animal[]>, void> {
	const { bottom, chimneys } = ground;
	const share = small ? 0.6 : 1;
	const random = seeded(101);
	const near: Animal[] = [];
	const swim: Animal[] = [];
	const far: Animal[] = [];
	const anemone: Animal[] = [];
	const snail: Animal[] = [];
	for (const chimney of chimneys) {
		yield;
		const count = Math.round(chimney.shrimp * share);
		if (chimney.index === 0) {
			near.push(...swarm(ground, chimney, count));
			yield;
			swim.push(...swimmers(ground, chimney, Math.round(250 * share)));
		} else far.push(...patches(ground, chimney, count));
		yield;
		const seeping =
			chimney.index === 0
				? CRACKS
				: [1, -1].map((side) => ({
						angle: SOUTH + side * 0.6,
						from: 0.15,
						to: Math.min(0.9, chimney.height * 0.5)
					}));
		anemone.push(
			...onCracks(ground, chimney, seeping, Math.round(chimney.anemones * share), random)
		);
		const foot = chimney.radius * 1.6;
		snail.push(
			...onFloor(
				ground,
				{
					centre: chimney.at,
					radius: [foot, foot + 0.8],
					count: Math.round(chimney.snails * share),
					clumps: 2,
					wide: 0.1
				},
				() => 0.8 + random() * 0.4,
				0.004,
				random
			)
		);
	}
	yield;
	// They part where the sampler's nozzle goes in among them.
	const stop = bottom.stops[SAMPLED];
	if (stop?.reach) {
		const [ahead, , right] = stop.reach;
		const turn = (stop.heading * Math.PI) / 180;
		const e = stop.at[0] + Math.sin(turn) * ahead + Math.cos(turn) * right;
		const n = stop.at[1] + Math.cos(turn) * ahead - Math.sin(turn) * right;
		const nozzle = (one: Animal) => Math.hypot(one.at[0] - e, one.at[2] + n) > 0.09;
		near.splice(0, near.length, ...near.filter(nozzle));
		swim.splice(0, swim.length, ...swim.filter(nozzle));
	}
	// The field: anemones crowded on the knolls' tops, a few between.
	const { field } = bottom;
	const between = Math.round(field.anemones * share * 0.06);
	ground.knolls.forEach(([e, n]) => {
		const count = Math.round((field.anemones * share - between) / ground.knolls.length);
		anemone.push(
			...onFloor(
				ground,
				{ centre: [e, n], radius: [0, 0.32], count, clumps: 9, wide: 0.13 },
				() => 0.5 + random() ** 1.6 * 0.9,
				-0.008,
				random
			)
		);
	});
	anemone.push(
		...onFloor(
			ground,
			{ centre: field.at, radius: [0, field.radius], count: between, clumps: 14, wide: 0.1 },
			() => 0.5 + random() * 0.5,
			-0.008,
			random
		)
	);
	// Snails touching one another on the black rock nearest the sunk wood.
	const wood = bottom.things.find(
		(thing) =>
			thing.kind === 'wood' &&
			Math.hypot(thing.at[0] - field.at[0], thing.at[1] - field.at[1]) < field.radius + 2
	);
	const beside = wood?.at ?? field.at;
	const nearest = [...ground.knolls]
		.sort(
			(a, b) =>
				Math.hypot(a[0] - beside[0], a[1] - beside[1]) -
				Math.hypot(b[0] - beside[0], b[1] - beside[1])
		)
		.slice(0, 5);
	for (const [e, n] of nearest) {
		snail.push(
			...onFloor(
				ground,
				{
					centre: [e + 0.12, n - 0.14],
					radius: [0, 0],
					count: Math.round((field.snails * share) / nearest.length),
					clumps: 1,
					wide: 0.12
				},
				() => 0.8 + random() * 0.4,
				0.003,
				random
			)
		);
	}
	const { chimlets } = bottom;
	const star = onFloor(
		ground,
		{
			centre: chimlets.at,
			radius: [0, chimlets.radius],
			count: Math.round(chimlets.stars * share),
			clumps: 6,
			wide: 0.2
		},
		() => 0.7 + random() * 0.6,
		0.012,
		random
	);
	// The whale bone: one squat lobster standing on a vertebra, a few shrimp on it and beside it.
	const bones = bottom.things.filter((thing) => thing.kind === 'bone');
	const found = (at: [number, number]) =>
		bones.find((thing) => Math.hypot(thing.at[0] - at[0], thing.at[1] - at[1]) < 0.4);
	for (const thing of bones) {
		for (const [x, z] of [
			[0.0, 0.05],
			[0.02, -0.07],
			[0.23, 0.02]
		]) {
			const [px, py, pz] = onBone(ground, thing, x, z);
			near.push({
				at: [px, py + 0.008, pz],
				normal: [0, 1, 0],
				turn: random() * 6.3,
				size: 1,
				seed: random()
			});
		}
		near.push(
			...onFloor(
				ground,
				{ centre: thing.at, radius: [0.45, 0.55], count: 2, clumps: 2, wide: 0.05 },
				() => 1,
				0.014,
				random
			)
		);
	}
	const lobster: Animal[] = bottom.lobsters.map((at, i) => {
		const thing = found(at);
		const [turn, seed] = [noise(i, 3, 7) * Math.PI * 2, noise(i, 5, 1)];
		if (!thing) return onItsFeet(ground, at, turn, seed);
		const face = faceOfBone(ground, thing);
		return {
			at: face.at.addScaledVector(face.normal, 0.022).toArray(),
			normal: face.normal.toArray(),
			turn,
			size: 1,
			seed
		};
	});
	const [e, n] = bottom.rattail;
	const rattail: Animal[] = [
		{ at: [e, ground.surface(e, n) + 1.2, -n], normal: [0, 1, 0], turn: 0, size: 1, seed: 0.3 }
	];
	// A few of the anemones have a peach column.
	return {
		near,
		swim,
		far,
		anemone: anemone.filter((_, i) => i % 9 !== 4),
		peach: anemone.filter((_, i) => i % 9 === 4),
		snail,
		star,
		lobster,
		rattail
	};
}

/** Where an animal is at a moment, and the turn of its head where its motion gives it one. */
export function positionAt(
	kind: Kind,
	animal: Animal,
	time: number,
	out: [number, number, number]
) {
	const { at, normal, seed, loop } = animal;
	out[0] = at[0];
	out[1] = at[1];
	out[2] = at[2];
	let turn = animal.turn;
	if (loop) {
		const [radius, speed] = loop;
		const a = (time * speed) / radius + seed * Math.PI * 2;
		const moved = along(at, normal, Math.cos(a) * radius, Math.sin(a) * radius);
		const off = Math.sin(a * 2) * 0.015;
		for (let i = 0; i < 3; i++) out[i] = moved[i] + normal[i] * off;
		turn = -a;
	} else if (kind === 'near' || kind === 'far') {
		// A crawl of two or three centimetres over some seconds, with a dart now and then.
		const phase = seed * 40;
		const side = Math.sin(time * (0.5 + seed) + phase) * 0.012;
		const up = Math.sin(time * (0.6 + seed * 0.8) + phase * 1.7) * 0.012;
		const dart = Math.max(0, Math.sin(time * (1.6 + seed * 2) + phase * 3)) ** 24 * 0.008;
		const moved = along(at, normal, side, up);
		for (let i = 0; i < 3; i++) out[i] = moved[i] + normal[i] * dart;
	} else if (kind === 'rattail') {
		const a = time * 0.11;
		out[0] += Math.sin(a) * 0.7;
		out[1] += Math.sin(time * 0.23) * 0.08;
		out[2] += Math.cos(a) * 0.35;
		// Head first along its way.
		turn = Math.atan2(-0.35 * Math.sin(a), -0.7 * Math.cos(a));
	}
	return turn;
}
