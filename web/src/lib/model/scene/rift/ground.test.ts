import { describe, expect, it } from 'vitest';
import { createRiftGround } from './ground.ts';
import { hold } from './held.ts';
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
