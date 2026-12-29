import { describe, expect, it } from 'vitest';
import type { ShippedScene } from './types.ts';
import { feetAt, waterAt } from './water.ts';

const WATER: ShippedScene['water'] = [
	[0, '#204060', 1],
	[100, '#002040', 0.5],
	[1000, '#000000', 0]
];

describe('the water at a depth', () => {
	it('grows darker between its stops, and stays as the last below them', () => {
		expect(waterAt(WATER, 0)).toEqual({ colour: '#204060', day: 1 });
		expect(waterAt(WATER, 50)).toEqual({ colour: '#103050', day: 0.75 });
		expect(waterAt(WATER, 40000)).toEqual({ colour: '#000000', day: 0 });
	});

	it('is read at the depth the timeline gives for a minute', () => {
		const line: [number, number][] = [
			[0, 0],
			[10, 300],
			[20, 300]
		];

		expect(feetAt(line, 5)).toBe(150);
		expect(feetAt(line, 15)).toBe(300);
		expect(feetAt(line, 99)).toBe(300);
	});
});
