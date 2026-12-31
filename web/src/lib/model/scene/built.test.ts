// The shapes of a building, on made-up figures: what each stands in and that a dome closes an arm.
import { describe, expect, it } from 'vitest';
import type { Params, Point } from '../types.ts';
import { buildCopies, type ShapedPart } from './geometry.ts';

const boxOf = (shape: ShapedPart['shape'], params: object, position: Point = [0, 0, 0]) => {
	const part = {
		id: 'made-up',
		finish: 'paint',
		name: 'made up',
		confidence: 'eye',
		modelled: true,
		count: 1,
		shape,
		params: params as Params,
		position
	} as ShapedPart;
	const [{ geometry }] = buildCopies(part, [part]);
	geometry.computeBoundingBox();
	const { min, max } = geometry.boundingBox!;
	return [min.toArray(), max.toArray()].map((v) => v.map((n) => Math.round(n * 100) / 100 + 0));
};

const section = [
	[-1, 2],
	[-1, 0],
	[1, 0],
	[1, 2]
];

describe('a building’s shapes', () => {
	it('sweeps a section from one point to another', () => {
		const arm = { section, from: [0, 0, 0], to: [3, 0, 0], closed: true, caps: 'end' };

		expect(boxOf('sweep', { ...arm, round_end: 0 })).toEqual([
			[0, 0, -1],
			[3, 2, 1]
		]);
	});

	it('closes an arm with a dome that runs beyond its end', () => {
		const arm = { section, from: [0, 0, 0], to: [3, 0, 0], closed: true, caps: 'end' };
		const [, max] = boxOf('sweep', { ...arm, round_end: 0, dome: 0.5 });

		expect(max[0]).toBeCloseTo(3.5, 1);
		expect(max[1]).toBe(2);
	});

	it('lays a slab between two heights under its outline', () => {
		const outline = [
			[0, 0],
			[2, 0],
			[2, 1]
		];

		expect(boxOf('prism', { outline, from: 1, to: 1.2 })).toEqual([
			[0, 1, 0],
			[2, 1.2, 1]
		]);
	});

	it('turns a dome in gores about its own place, whole or in part', () => {
		const dome = {
			profile: [
				[1, 0],
				[0.5, 1]
			],
			count: 4,
			bulge: 0
		};

		expect(boxOf('gores', { ...dome, open: null }, [2, 0, 0])).toEqual([
			[1, 0, -1],
			[3, 1, 1]
		]);
		const [min] = boxOf('gores', { ...dome, open: [-90, 90] }, [2, 0, 0]);
		expect(min[0]).toBe(2);
	});

	it('draws bare faces through the points named', () => {
		const points = [
			[0, 0, 0],
			[1, 0, 0],
			[0, 1, 0]
		];

		expect(boxOf('faces', { points, faces: [[0, 1, 2]] })).toEqual([
			[0, 0, 0],
			[1, 1, 0]
		]);
	});
});
