import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { alertLevel, days, EXAMPLE, stress, weekEnds } from './weeks.ts';
import WeeksDiagram from './WeeksDiagram.svelte';

const flat = (temperature: number, length: number) => Array<number>(length).fill(temperature);

describe('degree heating weeks', () => {
	it('adds a seventh of each HotSpot of 1 °C or more', () => {
		expect(stress(flat(29, 7), 28).at(-1)!.dhw).toBe(1);
		expect(stress(flat(30, 7), 28).at(-1)!.dhw).toBe(2);
		expect(stress(flat(29, 14), 28).at(-1)!.dhw).toBe(2);
	});

	it('counts no HotSpot below 1 °C, and none at all below the month', () => {
		expect(stress(flat(28.9, 7), 28).at(-1)).toMatchObject({ hotspot: 0.9, dhw: 0 });
		expect(stress(flat(27, 7), 28).at(-1)).toMatchObject({ hotspot: 0, dhw: 0 });
	});

	it('drops heat older than 12 weeks', () => {
		const found = stress([...flat(29, 7), ...flat(27, 84)], 28);

		expect(found[83].dhw).toBe(1);
		expect(found[84].dhw).toBeCloseTo(6 / 7, 10);
		expect(found[90].dhw).toBe(0);
	});

	it('gives the levels of the reef programme', () => {
		const levels = [
			[0, 0],
			[0.9, 30],
			[1, 3.9],
			[1, 4],
			[1, 8],
			[1, 12],
			[1, 16],
			[1, 20]
		].map(([hotspot, dhw]) => alertLevel(hotspot, dhw));

		expect(levels).toEqual(['none', 'watch', 'warning', 'one', 'two', 'three', 'four', 'five']);
	});

	it('works out the made-up twenty weeks', () => {
		const ends = weekEnds(stress(days(EXAMPLE.weeks), EXAMPLE.month));

		expect(ends.map((end) => end.dhw)).toEqual([
			0, 1, 2.5, 4, 6, 8, 8, 9.5, 9.5, 9.5, 9.5, 9.5, 9.5, 8.5, 7, 5.5, 3.5, 1.5, 1.5, 0
		]);
		expect(ends.slice(0, 9).map((end) => end.level)).toEqual([
			'watch',
			'warning',
			'warning',
			'one',
			'one',
			'two',
			'watch',
			'two',
			'none'
		]);
	});
});

describe('the week-by-week diagram', () => {
	const html = render(WeeksDiagram, { props: { alt: 'What it is.', caption: 'A caption.' } }).body;
	const label = html.match(/aria-label="([^"]*What it is\.[^"]*)"/)![1];

	it('states in words the numbers it draws', () => {
		expect(label).toContain('28 °C');
		expect(label).toContain('29 °C');
		expect(label).toContain(
			'28.5, 29, 29.5, 29.5, 30, 30, 28.8, 29.5, 27.8 °C, then 27.8 °C to week 20'
		);
		expect(label).toContain('0, 1, 2.5, 4, 6, 8, 8, 9.5');
		expect(label).toContain('8.5, 7, 5.5, 3.5, 1.5, 1.5, 0');
	});

	it('says it is made up, and does not move', () => {
		expect(html).toContain('A made-up reef, not a measurement');
		expect(html).toContain('A caption.');
		expect(html).not.toMatch(/<animate|animation|transition/);
	});
});
