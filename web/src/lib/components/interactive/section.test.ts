import { describe, expect, it } from 'vitest';
import { barAt, barUnder, clockOf, FRAMES, metresOf, stopAt, stretch, valueAt } from './section';

describe('a dive on a section', () => {
	it('tells the clock from the minute', () => {
		expect([0, 283, 513].map((m) => clockOf(503, m))).toEqual(['08:23', '13:06', '16:56']);
	});

	it('reads a depth between two points of the timeline', () => {
		const line: [number, number][] = [
			[0, 0],
			[10, 300],
			[30, 500]
		];
		expect([0, 5, 20, 90].map((m) => valueAt(line, m))).toEqual([0, 150, 400, 500]);
	});

	it('rounds metres more coarsely the deeper it is', () => {
		expect([300, 35800].map(metresOf)).toEqual([90, 10900]);
	});

	it('keeps to the stop last reached', () => {
		expect([0, 9, 10, 600].map((m) => stopAt([0, 10, 36], m))).toEqual([0, 0, 1, 2]);
	});

	it('says how far heights are stretched', () => {
		expect(stretch(FRAMES.wide, 667.2)).toBeGreaterThan(20);
		expect(stretch(FRAMES.narrow, 667.2)).toBeGreaterThan(stretch(FRAMES.wide, 667.2));
	});

	it('gives the pressure the denser deep water gives', () => {
		const rule = { metresPerBar: 10, deepest: { m: 10935, bar: 1128 } };
		expect([0, 35800].map((feet) => barAt(rule, feet))).toEqual([1, 1125]);
		expect(barAt({ metresPerBar: 10 }, 35800)).toBe(1090);
		expect(barUnder(rule, 10935)).toBe(1130);
	});
});
