// Where the craft stands at each stop of her dive on a bare trench floor, where she is looked at from, and where
// the animals of the floor are put. All of it is our drawing: no source gives a place on the floor.
import type { Point } from '../../types.ts';
import { kit } from './kit.ts';

/** A place on the floor, in metres east and south of the landing, and the camera in the craft frame. */
export interface Spot {
	at: [number, number];
	// Compass degrees the viewport faces.
	heading: number;
	eye: Point;
	aim: Point;
	phone: { eye: Point; aim: Point };
}

const LANDING: [number, number] = [0, 0];
const ACROSS: [number, number] = [9, -34];

export const SPOTS: Record<string, Spot> = {
	// At the surface she is seen from below, the sea's skin over her.
	leave: {
		at: LANDING,
		heading: 20,
		eye: [17, 0.6, 10],
		aim: [0, 3.9, 0],
		phone: { eye: [23, 0.2, 14], aim: [0, 3.9, 0] }
	},
	surface: {
		at: ACROSS,
		heading: 5,
		eye: [17, 0.6, 10],
		aim: [0, 3.9, 0],
		phone: { eye: [23, 0.2, 14], aim: [0, 3.9, 0] }
	},
	floor: {
		at: LANDING,
		heading: 20,
		eye: [13, 4.2, 9],
		aim: [0.2, 2.9, 0],
		phone: { eye: [19, 5.6, 13], aim: [0, 2.6, 0] }
	},
	arm: {
		at: LANDING,
		heading: 20,
		eye: [5.6, 1.9, -3.4],
		aim: [0.5, 1.05, -0.3],
		phone: { eye: [8.4, 2.6, -5], aim: [0.4, 1.1, -0.2] }
	},
	plain: {
		at: ACROSS,
		heading: 5,
		eye: [3.9, 0.8, 1.5],
		aim: [2.0, 0.35, 0.1],
		phone: { eye: [4.05, 0.88, 1.62], aim: [2.2, 0.35, 0.25] }
	},
	found: {
		at: ACROSS,
		heading: 5,
		eye: [3.3, 0.48, 1.05],
		aim: [2.65, 0.03, 0.5],
		phone: { eye: [3.28, 0.56, 1.09], aim: [2.66, 0.03, 0.54] }
	},
	weights: {
		at: ACROSS,
		heading: 5,
		eye: [12, 3.6, -10],
		aim: [0, 2.7, 0],
		phone: { eye: [18, 5, -15], aim: [0, 2.3, 0] }
	}
};

export interface Animal {
	// Metres east and south of the landing.
	x: number;
	z: number;
	size: number;
	turn: number;
	seed: number;
	// Held side-on to the close stop’s camera, where it would otherwise turn as it goes.
	held?: boolean;
}

// The animals are spread over the ground round the whole of the way driven.
const AREA = { x: [-12, 22], z: [-46, 12] } as const;
const PER_M2 = 1 / 3;
// Which way the sea cucumbers all lie, in compass degrees: into a current of our choosing.
export const INTO = 128;
const turnOf = (heading: number) => ((90 - heading) * Math.PI) / 180;

/** The close stop's own few, placed in the craft frame of that stop so that all three are in view. */
const CLOSE = {
	cucumbers: [
		[2.62, 0.42, 0.1],
		[2.88, 0.62, 0.07],
		[2.38, 0.34, 0.085]
	],
	xenophyophores: [
		[2.58, 0.57, 0.085],
		[2.5, 0.52, 0.05],
		[2.85, 0.36, 0.07]
	],
	amphipods: [
		[2.86, 0.68, 0.7],
		[2.66, 0.5, 0.55]
	]
} as const;

/** A swimmer that keeps coming back: round a middle, out to each side of it and up and down. */
export interface Loop {
	// East, up and south in the craft frame; `along` is the way it mostly goes.
	middle: Point;
	along: Point;
	reach: number;
	rise: number;
	seconds: number;
	seed: number;
}

/** Through the lamps’ pool before the camera of the drive across: the one thing to see there. */
export const DRIVE: Loop[] = [
	{
		middle: [2.95, 0.62, 0.8],
		along: [0.6, 0, -0.8],
		reach: 0.55,
		rise: 0.12,
		seconds: 5.2,
		seed: 0.1
	},
	{
		middle: [2.7, 0.3, 0.7],
		along: [0.6, 0, -0.8],
		reach: 0.62,
		rise: 0.08,
		seconds: 6.4,
		seed: 0.55
	},
	{
		middle: [3.05, 0.76, 0.72],
		along: [0.55, 0, -0.83],
		reach: 0.4,
		rise: 0.14,
		seconds: 4.3,
		seed: 0.8
	},
	{
		middle: [2.5, 0.64, 0.55],
		along: [0.7, 0, -0.7],
		reach: 0.5,
		rise: 0.16,
		seconds: 7.1,
		seed: 0.33
	},
	{
		middle: [3.2, 0.5, 1.0],
		along: [0.6, 0, -0.8],
		reach: 0.3,
		rise: 0.06,
		seconds: 3.9,
		seed: 0.68
	}
];

/** Past her window, in the light of the two small lamps over it: against the dark beyond, where the
 * oil on the glass still lets a pale moving thing be seen. */
export const VISITORS: Loop[] = [
	{ middle: [1.5, 1.18, 0.05], along: [0, 0, 1], reach: 0.36, rise: 0.07, seconds: 6.0, seed: 0.2 },
	{
		middle: [1.62, 1.06, 0.0],
		along: [0.2, 0, -1],
		reach: 0.46,
		rise: 0.06,
		seconds: 8.2,
		seed: 0.7
	},
	{
		middle: [1.45, 1.28, 0.1],
		along: [-0.2, 0, 1],
		reach: 0.24,
		rise: 0.09,
		seconds: 4.6,
		seed: 0.45
	},
	{
		middle: [1.72, 1.22, -0.05],
		along: [0, 0, 1],
		reach: 0.5,
		rise: 0.1,
		seconds: 7.0,
		seed: 0.02
	},
	{
		middle: [1.4, 1.02, 0.18],
		along: [0.1, 0, -1],
		reach: 0.2,
		rise: 0.08,
		seconds: 5.4,
		seed: 0.88
	}
];

/** A point of the craft frame at a stop, on the floor's plan. */
export function onPlan(spot: Spot, x: number, z: number): [number, number] {
	const turn = turnOf(spot.heading);
	return [
		spot.at[0] + x * Math.cos(turn) + z * Math.sin(turn),
		spot.at[1] - x * Math.sin(turn) + z * Math.cos(turn)
	];
}

export function placeAnimals(small: boolean) {
	const random = kit.seeded(2012);
	const between = (a: number, b: number) => a + random() * (b - a);
	const anywhere = () => [between(...AREA.x), between(...AREA.z)];
	const lie = turnOf(INTO);
	const close = SPOTS.found;

	const many = Math.round(
		(AREA.x[1] - AREA.x[0]) * (AREA.z[1] - AREA.z[0]) * PER_M2 * (small ? 0.7 : 1)
	);
	const cucumbers: Animal[] = Array.from({ length: many }, () => {
		const [x, z] = anywhere();
		return {
			x,
			z,
			size: between(0.07, 0.1),
			turn: lie + between(-0.14, 0.14),
			seed: random()
		};
	});
	// The close stop's few stand apart from the many: they alone move and throw shadows.
	const near = {
		cucumbers: CLOSE.cucumbers.map(([a, b, size]): Animal => {
			const [x, z] = onPlan(close, a, b);
			return { x, z, size, turn: lie, seed: random() };
		}),
		xenophyophores: CLOSE.xenophyophores.map(([a, b, size]): Animal => {
			const [x, z] = onPlan(close, a, b);
			return { x, z, size, turn: random() * 6, seed: random() };
		})
	};

	// Xenophyophores lie in patches.
	const xenophyophores: Animal[] = [];
	const patches = small ? 26 : 36;
	for (let p = 0; p < patches; p++) {
		const [x, z] = anywhere();
		const count = 3 + Math.floor(random() * 6);
		for (let i = 0; i < count; i++) {
			xenophyophores.push({
				x: x + between(-0.45, 0.45),
				z: z + between(-0.45, 0.45),
				size: between(0.02, 0.08),
				turn: random() * Math.PI * 2,
				seed: random()
			});
		}
	}

	// Amphipods: a few, near her lamps at each place she stops on the floor. Never a swarm.
	const amphipods: (Animal & { up: number })[] = [];
	for (const spot of [SPOTS.floor, SPOTS.plain]) {
		for (let i = 0; i < 9; i++) {
			const [x, z] = onPlan(spot, between(0.9, 3.6), between(-1.8, 1.8));
			amphipods.push({
				x,
				z,
				up: between(0.05, 0.7),
				size: between(0.017, 0.024),
				turn: random() * Math.PI * 2,
				seed: random()
			});
		}
	}
	for (const [a, b, up] of CLOSE.amphipods) {
		const [x, z] = onPlan(close, a, b);
		const turn = turnOf(close.heading) + 0.85;
		amphipods.push({ x, z, up: up * 0.16, size: 0.024, turn, seed: random(), held: true });
	}
	return { cucumbers, xenophyophores, amphipods, near };
}
