import { describe, expect, it } from 'vitest';
import base from './land-110m.json';
import { cutRing, equalEarth, landPath, outlinePath, thin, worldFrame } from './project.ts';
import world from './world-equal-earth-155e.json';
import { WORLD } from './worlds.ts';

const frame = worldFrame(WORLD.width, WORLD.centre, WORLD.pad);

describe('Equal Earth', () => {
	it('has the outline of the published projection', () => {
		expect(equalEarth(0, 0)).toEqual([0, 0]);
		expect(equalEarth(180, 0)[0]).toBeCloseTo(2.7066, 4);
		expect(equalEarth(0, 90)[1]).toBeCloseTo(1.31736, 4);
	});

	it('puts the central meridian in the middle and cuts the map opposite it', () => {
		expect(frame.point(155, 0)).toEqual([2 + 178, expect.closeTo(2 + frame.height / 2, 6)]);
		expect(frame.point(-24, 0)[0]).toBeLessThan(5);
		expect(frame.point(-26, 0)[0]).toBeGreaterThan(355);
	});
});

describe('a ring across the edge of the map', () => {
	it('is cut in two, one piece at each side', () => {
		const [left, right] = cutRing([-40, 0, -10, 0, -10, 10, -40, 10], 155);

		expect(Math.min(...left.map(([lon]) => lon))).toBe(165);
		expect(Math.max(...left.map(([lon]) => lon))).toBe(180);
		expect(Math.min(...right.map(([lon]) => lon))).toBe(-180);
		expect(Math.max(...right.map(([lon]) => lon))).toBe(-165);
	});

	it('is one piece where it does not reach the edge', () => {
		expect(cutRing([0, 0, 10, 0, 10, 10], 155)).toHaveLength(1);
	});
});

describe('thinning', () => {
	it('drops the points that add nothing at this size', () => {
		expect(
			thin(
				[
					[0, 0],
					[5, 0.1],
					[10, 0]
				],
				0.25
			)
		).toEqual([
			[0, 0],
			[10, 0]
		]);
		expect(
			thin(
				[
					[0, 0],
					[5, 4],
					[10, 0]
				],
				0.25
			)
		).toHaveLength(3);
	});
});

describe('the world the site draws', () => {
	it('is what scripts/maps_base.mjs makes of the base data', () => {
		expect(world.land).toBe(landPath(base.polygons, frame));
		expect(world.outline).toBe(outlinePath(frame));
	});

	it('stays inside its frame', () => {
		const numbers = world.land.match(/[\d.]+/g)!.map(Number);
		const xs = numbers.filter((_, i) => i % 2 === 0);
		const ys = numbers.filter((_, i) => i % 2 === 1);

		expect(Math.min(...xs)).toBeGreaterThanOrEqual(WORLD.pad);
		expect(Math.max(...xs)).toBeLessThanOrEqual(WORLD.pad + WORLD.width);
		expect(Math.min(...ys)).toBeGreaterThanOrEqual(WORLD.pad);
		expect(Math.max(...ys)).toBeLessThanOrEqual(WORLD.pad + frame.height + 0.05);
	});
});
