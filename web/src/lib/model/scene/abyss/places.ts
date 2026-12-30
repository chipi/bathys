// Where each animal sits, and how it moves. The animals and their habit are reported from this field;
// which one sits where is ours. No drawing here: positions alone, so that they can be tried against rock.
import { depthInRock, onWall, topOf, type Chimney, type Ground } from './ground.ts';
import { noise, seeded } from './noise.ts';

export type Kind = 'near' | 'far' | 'anemone' | 'snail' | 'star' | 'lobster' | 'rattail';

export interface Animal {
	at: [number, number, number];
	// The way out of what it sits on.
	normal: [number, number, number];
	turn: number;
	size: number;
	seed: number;
}

// Most shrimp drawn with a body; the rest are the flat ones of the far walls.
export const NEAR = 1100;
export const FAR = 2500;

// Its body, a little off what it sits on, is in the water before and after the chimney breaks.
const clear = (ground: Ground, { at, normal }: Animal, lift: number) =>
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

/** Shrimp in clumps on a chimney's wall, thickest on the side the craft comes to. */
function swarm(ground: Ground, chimney: Chimney, count: number, seed: number): Animal[] {
	const random = seeded(seed);
	const spread = () => (random() + random() + random() - 1.5) / 1.5;
	const top = topOf(chimney, chimney.breaks);
	// South is a quarter turn from east towards south.
	const south = Math.PI / 2;
	const clumps = Array.from({ length: Math.max(3, Math.round(count / 110)) }, (_, i) => ({
		h: 0.25 + random() ** (i % 3 ? 1 : 1.6) * (top * 0.85),
		angle: south + spread() * (i % 4 === 0 ? Math.PI : 1.5),
		wide: 0.05 + random() * 0.1
	}));
	// About a square metre crowded where the camera and the sampler come to the first chimney.
	const patch = { h: 1.25, angle: south - 0.15, wide: 0.2 };
	const found: Animal[] = [];
	for (let tries = 0; found.length < count && tries < count * 24; tries++) {
		const clump =
			chimney.index === 0 && found.length < count * 0.45
				? patch
				: clumps[Math.floor(random() ** 1.4 * clumps.length)];
		const h = Math.min(top - 0.08, Math.max(0.1, clump.h + spread() * clump.wide * 1.5));
		const angle = clump.angle + (spread() * clump.wide * 2) / chimney.radius;
		// In the crowded patch they lie in layers over one another; here and there one swims.
		const swims = random() < 0.018;
		const layer = clump === patch ? random() * 0.028 : 0;
		const { at, normal } = onWall(
			chimney,
			h,
			angle,
			chimney.breaks,
			0.0115 + layer * 0.5 + (swims ? 0.08 + random() * 0.16 : 0)
		);
		const animal: Animal = {
			at,
			normal,
			// Heads mostly to the rock and up it, none in step.
			turn: swims ? random() * Math.PI * 2 : (random() - 0.5) * 1.1,
			size: 0.72 + random() * 0.32,
			seed: random()
		};
		// Nothing lives on the hot mouth, or within a hand or two of it.
		if (chimney.breaks && h > top - 0.45) continue;
		// Clear of the rock wherever its small crawl takes it: up, down and to each side.
		const room = [-0.008, 0, 0.008].every((up) =>
			[-0.007, 0, 0.007].every((side) =>
				[-0.004, 0.006, 0.014].every((out) =>
					clear(ground, { ...animal, at: along(at, normal, side, up) }, out)
				)
			)
		);
		// Not under a ledge or on top of one, where the next is close over it.
		if (room && Math.abs(normal[1]) < 0.75) found.push(animal);
	}
	return found;
}

interface Spread {
	centre: [number, number];
	radius: [number, number];
	count: number;
	clumps: number;
	wide: number;
}

/** Things on the floor in clumps and lines, between two distances from a middle. */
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
		return { e: centre[0] + Math.cos(a) * r, n: centre[1] + Math.sin(a) * r, a: random() * 3.2 };
	});
	const found: Animal[] = [];
	for (let tries = 0; found.length < count && tries < count * 10; tries++) {
		const middle = middles[Math.floor(random() * middles.length)];
		// Along a crack, not round a point.
		const along = spread() * wide * 2.5;
		const across = spread() * wide * 0.5;
		const e = middle.e + Math.cos(middle.a) * along - Math.sin(middle.a) * across;
		const n = middle.n + Math.sin(middle.a) * along + Math.cos(middle.a) * across;
		const h = ground.surface(e, n);
		const animal: Animal = {
			at: [e, h + sink, -n],
			normal: [0, 1, 0],
			turn: random() * Math.PI * 2,
			size: size(),
			seed: random()
		};
		if (clear(ground, animal, 0.018)) found.push(animal);
	}
	return found;
}

export function placesOf(ground: Ground, small: boolean): Record<Kind, Animal[]> {
	const { bottom, chimneys } = ground;
	const share = small ? 0.6 : 1;
	const random = seeded(101);
	const near: Animal[] = [];
	const far: Animal[] = [];
	const anemone: Animal[] = [];
	const snail: Animal[] = [];
	for (const chimney of chimneys) {
		const count = Math.round(chimney.shrimp * share);
		const all = swarm(ground, chimney, count, 211 + chimney.index * 17);
		// The first chimney is the one the camera comes close to: its shrimp are whole.
		const whole = chimney.index === 0 ? Math.round(NEAR * share) : 0;
		near.push(...all.slice(0, whole));
		far.push(...all.slice(whole));
		const foot: [number, number] = [chimney.radius * 1.5, chimney.radius * 1.5 + 2];
		anemone.push(
			...onFloor(
				ground,
				{
					centre: chimney.at,
					radius: foot,
					count: Math.round(chimney.anemones * share),
					clumps: 4,
					wide: 0.3
				},
				() => 0.55 + random() * 0.5,
				-0.01,
				random
			)
		);
		snail.push(
			...onFloor(
				ground,
				{
					centre: chimney.at,
					radius: foot,
					count: Math.round(chimney.snails * share),
					clumps: 5,
					wide: 0.14
				},
				() => 0.7 + random() * 0.5,
				0.006,
				random
			)
		);
	}
	const { field } = bottom;
	const bed = (count: number, clumps: number, wide: number) => ({
		centre: field.at,
		radius: [0, field.radius] as [number, number],
		count: Math.round(count * share),
		clumps,
		wide
	});
	// Crowded on the knolls of rock, none on the mud between.
	ground.knolls.forEach(([e, n], i) => {
		const count = Math.round((field.anemones * share) / ground.knolls.length + (i % 3) - 1);
		anemone.push(
			...onFloor(
				ground,
				{ centre: [e, n], radius: [0, 0.2], count, clumps: 3, wide: 0.13 },
				() => 0.55 + random() ** 2 * 0.85,
				-0.01,
				random
			)
		);
	});
	snail.push(
		...onFloor(ground, bed(field.snails, 14, 0.14), () => 0.7 + random() * 0.5, 0.006, random)
	);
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
	// A few shrimp at the whale bone, as were taken from it.
	for (const thing of bottom.things) {
		if (thing.kind !== 'bone') continue;
		far.push(
			...onFloor(
				ground,
				{ centre: thing.at, radius: [0.2, 0.6], count: 5, clumps: 3, wide: 0.1 },
				() => 0.9,
				0.05,
				random
			)
		);
	}
	const onBone = (at: [number, number]) =>
		bottom.things.some(
			(one) => one.kind === 'bone' && Math.hypot(one.at[0] - at[0], one.at[1] - at[1]) < 0.4
		);
	const lobster = bottom.lobsters.map((at, i) => ({
		// The one on the whale bone stands on a vertebra, not on the mud.
		at: [at[0], ground.height(at[0], at[1]) + (onBone(at) ? 0.25 : 0.09), -at[1]] as [
			number,
			number,
			number
		],
		normal: [0, 1, 0] as [number, number, number],
		turn: noise(i, 3, 7) * Math.PI * 2,
		size: 1,
		seed: noise(i, 5, 1)
	}));
	const [e, n] = bottom.rattail;
	const rattail: Animal[] = [
		{ at: [e, ground.height(e, n) + 1.1, -n], normal: [0, 1, 0], turn: 0.6, size: 1, seed: 0.3 }
	];
	return { near, far, anemone, snail, star, lobster, rattail };
}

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

/** Where an animal is at a moment. The swarm never rests; snails do not visibly move. */
export function positionAt(
	kind: Kind,
	animal: Animal,
	time: number,
	out: [number, number, number]
) {
	const { at, normal, seed } = animal;
	out[0] = at[0];
	out[1] = at[1];
	out[2] = at[2];
	if (kind === 'near' || kind === 'far') {
		// A small crawl or hover about its place, with a dart now and then.
		const phase = seed * 40;
		const across = Math.sin(time * (0.7 + seed) + phase) * 0.006;
		const up = Math.sin(time * (0.9 + seed * 0.6) + phase * 1.7) * 0.007;
		const dart = Math.max(0, Math.sin(time * (1.6 + seed * 2) + phase * 3)) ** 24 * 0.008;
		const lift = dart + (1 + Math.sin(time * 2.3 + phase)) * 0.003;
		const moved = along(at, normal, across, up);
		for (let i = 0; i < 3; i++) out[i] = moved[i] + normal[i] * lift;
	} else if (kind === 'rattail') {
		out[0] += Math.sin(time * 0.11) * 0.7;
		out[1] += Math.sin(time * 0.23) * 0.08;
		out[2] += Math.cos(time * 0.11) * 0.35;
	}
	return out;
}
