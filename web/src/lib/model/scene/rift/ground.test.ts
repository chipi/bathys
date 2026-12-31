import { describe, expect, it } from 'vitest';
import { createRiftGround } from './ground.ts';
import { hold } from './held.ts';
import { createRift } from './index.ts';
import { kit } from './kit.ts';

describe('the rift floor', () => {
	hold(kit);
	const ground = createRiftGround(1, 25, [[0, 0]]);

	it('keeps the warm openings within the living area', () => {
		expect(ground.openings.length).toBeGreaterThan(20);
		for (const { e, n } of ground.openings) expect(Math.hypot(e, n)).toBeLessThan(25);
	});

	it('lies low under her where she sits', () => {
		for (const [e, n] of [
			[0, 0],
			[3, 0.5],
			[-3, -0.5]
		]) {
			expect(ground.surface(e, n)).toBeLessThan(0.1);
		}
	});

	it('is the same at every visit', () => {
		expect(createRiftGround(1, 25, [[0, 0]]).openings).toEqual(ground.openings);
	});
});

describe('the camera over a rift floor', () => {
	const stop = { at: [0, 0] as [number, number], heading: 90, up: 1.6 };
	const view = { eye: [6, 3, 6] as const, aim: [0, 1, 0] as const };
	const rift = createRift(
		{
			datum_m: 100,
			ours: 'x',
			outside: 'x',
			radius_m: 25,
			step_m: 1,
			stops: {
				floor: {
					...stop,
					eye: [...view.eye],
					aim: [...view.aim],
					phone: { eye: [...view.eye], aim: [...view.aim] },
					seen: { text: 'x', citations: [] }
				}
			}
		},
		[],
		{ small: true, reducedMotion: true, stops: [{ id: 'floor', feet: 328 }] },
		kit
	);
	const at = (now: string, next: string, k: number) =>
		rift.view({ stop: now, next, k, feet: 0 }, false);

	it('leaves a stop at the surface to the dive, which frames the whole craft', () => {
		expect(at('leave', 'floor', 0)).toBeNull();
		expect(at('after', 'after', 0)).toBeNull();
	});

	it('takes the camera on the way down and at the floor', () => {
		expect(at('leave', 'floor', 0.5)).not.toBeNull();
		expect(at('floor', 'floor', 0)).not.toBeNull();
	});
});

describe('what the first view does without', () => {
	const stop = (at: [number, number]) => ({
		at,
		heading: 90,
		up: 0,
		eye: [6, 3, 6] as [number, number, number],
		aim: [0, 1, 0] as [number, number, number],
		phone: {
			eye: [6, 3, 6] as [number, number, number],
			aim: [0, 1, 0] as [number, number, number]
		},
		seen: { text: 'x', citations: [] }
	});
	const made = () =>
		createRift(
			{
				datum_m: 100,
				ours: 'x',
				outside: 'x',
				radius_m: 25,
				step_m: 1,
				stops: { far: stop([-24, -4]), near: stop([0, 0]) }
			},
			[],
			{ small: true, reducedMotion: true, stops: [] },
			kit
		);
	const moment = (at: string) => ({
		stop: at,
		next: at,
		k: 0,
		feet: 328,
		lit: true,
		window: false,
		clock: 0,
		day: 0
	});
	const pieces = (rift: ReturnType<typeof made>) => {
		let count = 0;
		rift.group.traverse(() => count++);
		return count;
	};

	it('is built at once when another stop is shown, the same as part by part', () => {
		const stepped = made();
		stepped.set(moment('far'));
		const first = pieces(stepped);
		while (stepped.grow());
		const jumped = made();
		jumped.set(moment('far'));
		jumped.set(moment('near'));
		expect(pieces(stepped)).toBeGreaterThan(first);
		expect(pieces(jumped)).toBe(pieces(stepped));
	});
});

describe('the camera and the water over a long look', () => {
	const view = {
		eye: [6, 3, 6] as [number, number, number],
		aim: [0, 1, 0] as [number, number, number]
	};
	const rift = createRift(
		{
			datum_m: 100,
			ours: 'x',
			outside: 'x',
			radius_m: 25,
			step_m: 1,
			stops: {
				floor: {
					at: [0, 0],
					heading: 90,
					up: 0,
					...view,
					phone: view,
					seen: { text: 'x', citations: [] }
				}
			}
		},
		[],
		{ small: false, reducedMotion: false, stops: [] },
		kit
	);
	const moment = (clock: number) => ({
		stop: 'floor',
		next: 'floor',
		k: 0,
		feet: 100 / 0.3048,
		lit: true,
		window: false,
		clock,
		day: 0
	});

	it('keeps a camera that is dragged under the floor well over it', () => {
		rift.set(moment(0));
		for (const x of [-12, -4, 0, 5, 14]) {
			for (const z of [-9, 0, 7]) {
				const eye = new kit.Vector3(x, -8, z);
				rift.clear(eye);
				expect(eye.y).toBeGreaterThanOrEqual(1.2 - 1e-6);
			}
		}
	});

	it('moves every animal by small steps and lets none drift away, for a minute', () => {
		while (rift.grow());
		const matrices = () => {
			const found: number[][] = [];
			rift.group.traverse((one) => {
				const mesh = one as unknown as {
					isInstancedMesh?: boolean;
					count: number;
					instanceMatrix: { array: Float32Array };
				};
				if (!mesh.isInstancedMesh) return;
				for (let i = 0; i < mesh.count; i++) {
					const at = i * 16 + 12;
					found.push(Array.from(mesh.instanceMatrix.array.slice(at, at + 3)));
				}
			});
			return found;
		};
		rift.set(moment(40));
		const start = matrices();
		let before = start;
		let step = 0;
		let away = 0;
		for (let frame = 1; frame <= 60 * 30; frame++) {
			rift.set(moment(40 + frame / 30));
			if (frame % 3) continue;
			const now = matrices();
			now.forEach((p, i) => {
				step = Math.max(step, Math.hypot(...p.map((v, k) => v - before[i][k])));
				away = Math.max(away, Math.hypot(...p.map((v, k) => v - start[i][k])));
			});
			before = now;
		}
		// A tenth of a second between the two looked at.
		expect(step).toBeLessThan(0.05);
		expect(away).toBeLessThan(0.7);
	}, 60_000);
});
