// The turn of the year: the year before stays drawn and named until the new one has thirty days.
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import IceDisplay from './IceDisplay.svelte';
import IceYears from './IceYears.svelte';
import type { IceData, PoleData } from './ice.ts';

function on(shown: string): IceData {
	const end = Math.round((Date.parse(`2024${shown.slice(4)}`) - Date.UTC(2024, 0, 1)) / 864e5) + 1;
	const days = [1, 100, 200, 300];
	const pole: PoleData = {
		extent: 12,
		usual: 13,
		beyond: 0.3,
		rank: { of: 3, 'from-least': 2, 'from-most': 2, tied: false, least: [[2027, 12]] },
		history: { falling: false, 'under-since': null, 'under-years': 0 },
		minima: [
			[2025, 4.5],
			[2026, 4.6]
		],
		'lowest-summer': 2012,
		years: {
			days,
			lines: {
				'2012': [13, 14, 5, 10],
				'2026': [13, 14, 6, 11],
				'2027': days.filter((d) => d <= end).map(() => 12)
			},
			end: [end, 12]
		},
		'usual-line': [
			[1, 13, 12, 14],
			[200, 7, 6, 8]
		],
		seas: {}
	};
	const grid = { columns: 1, rows: 1, x0: 0, y0: 0, cell: 25 };
	return { shown, baseline: [1981, 2010], poles: { N: pole, S: pole }, map: { N: grid, S: grid } };
}

const named = (html: string, year: number) =>
	new RegExp(`<text[^>]*>(<!--[^>]*-->)*\\s*${year}(<!--[^>]*-->)*\\s*</text>`).test(html);

describe.each([
	['2027-01-01', true],
	['2027-01-02', true],
	['2027-01-31', false],
	['2027-03-01', false]
])('on %s', (shown, both) => {
	it.each([
		['the years', IceYears],
		['the season', IceDisplay]
	])('%s name the newest year, and the one before only early in the year', (_, part) => {
		// The first drawing alone: the summers under the season have years of their own.
		const html = render(part, { props: { data: on(shown), pole: 'N' } }).body.split('</svg>')[0];
		expect(named(html, 2027)).toBe(true);
		expect(named(html, 2026)).toBe(both);
	});
});
