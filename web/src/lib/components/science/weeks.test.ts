import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { science } from '#lib/strings/index.ts';
import { alertLevel, course, days, EXAMPLE, stress, weekEnds } from './weeks.ts';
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

	it('tests the unrounded HotSpot against 1 °C', () => {
		expect(stress(flat(28.96, 7), 28).at(-1)).toMatchObject({ dhw: 0, level: 'watch' });
		expect(stress(flat(29.3, 7), 28.3).at(-1)).toMatchObject({ dhw: 1, level: 'warning' });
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

describe('the course of a series', () => {
	const told = (weeks: number[]) =>
		science.weeks.summary({ ...course(weeks, 28), month: 28, starts: 29 });

	it('says of a series that never heats that the sum stays at nothing', () => {
		expect(course(flat(28.5, 3), 28)).toMatchObject({ peak: 0, rise: [], fall: [], marks: [] });
		expect(told(flat(28.5, 3))).toContain('stay at 0 to the end of week 3');
		expect(told(flat(28.5, 3))).not.toMatch(/Lines mark|At the end of weeks/);
	});

	it('says nothing of a fall where the sum never falls', () => {
		expect(course(flat(30, 3), 28)).toMatchObject({ rise: [2, 4, 6], holds: 3, fall: [] });
		expect(told(flat(30, 3))).not.toMatch(/They stay|At the end of weeks/);
	});

	it('repeats no temperature where the last week still differs', () => {
		expect(told([29, 30, 31])).toContain('weeks 1 to 3: 29, 30, 31 °C.');
		expect(told([29, 30, 31])).not.toContain('then');
	});
});

describe('the week-by-week diagram', () => {
	const html = render(WeeksDiagram, { props: { alt: 'What it is.', caption: 'A caption.' } }).body;
	const label = html.match(/aria-label="([^"]*What it is\.[^"]*)"/)![1];

	it('says first, in the text alternative, that the reef is made up', () => {
		expect(label).toContain('What it is. A made-up reef, not a measurement.');
	});

	it('puts each week number where the week ends', () => {
		const at = (week: number) =>
			Number(
				new RegExp(
					`<text x="([\\d.]+)"[^>]*text-anchor="middle"[^>]*>(?:<!--[^>]*-->)*${week}<`
				).exec(html)![1]
			);

		expect(at(20)).toBeCloseTo(352, 5);
		expect(at(4)).toBeCloseTo(34 + (318 * 4) / 20, 5);
	});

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
