import { describe, expect, it } from 'vitest';
import { dated, dayOfYear, middle, nearest, yearsOf } from './years';

const dates = ['1982-01-01', '1982-01-02', '1983-01-01', '1983-01-02', '1984-03-01'];

describe('a chart of the years', () => {
	it('fills a sentence with the day it runs to', () => {
		expect(dated('The last four, to {to}.', '2026-12-25')).toBe(
			'The last four, to 25 December 2026.'
		);
		expect(dated('No date here.', '2026-12-25')).toBe('No date here.');
	});

	it('counts the day of the year, leap years and all', () => {
		expect(['1983-03-01', '1984-03-01', '1984-12-31'].map(dayOfYear)).toEqual([60, 61, 366]);
	});

	it('gathers each year its days and leaves out the empty ones', () => {
		const years = yearsOf(dates, [1, 3, 5, null, 7]);

		expect(years.map((y) => [y.year, y.mean, y.points.length])).toEqual([
			[1982, 2, 2],
			[1983, 5, 1],
			[1984, 7, 1]
		]);
	});

	it('takes the middle of some years day by day', () => {
		const found = middle(yearsOf(dates, [1, 3, 5, 9, 100]), 1982, 1983);

		expect([found.get(1), found.get(2), found.get(61)]).toEqual([3, 6, undefined]);
	});

	it('finds the day nearest to where the reader points', () => {
		expect(
			nearest(
				[
					[1, 0],
					[9, 1]
				],
				6
			)
		).toEqual([9, 1]);
	});
});
