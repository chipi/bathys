import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { FigureKey, Today } from '#lib/api.ts';
import { anomaly, sst, today } from '../../../../tests/fixtures/ocean.ts';
import measured from './measured.json' with { type: 'json' };
import SeeItNow from './SeeItNow.svelte';

const labelOf = (key: FigureKey) =>
	Object.entries(measured).find(([, figure]) => figure === key)?.[0] ?? '';
const ROWS = [labelOf('sst_california_coast'), labelOf('sst_anomaly_peru_coast')];

const answer: Today = {
	...today,
	figures: [
		...today.figures,
		{ ...sst, key: 'sst_california_coast', value: 12.34 },
		{ ...anomaly, key: 'sst_anomaly_peru_coast', value: 1.26 }
	]
};

function values(served: Today) {
	const live = { h: 'See it now', rows: ROWS, links: [] };
	const initial = { phase: 'answered' as const, answer: served };
	const body = render(SeeItNow, { props: { live, initial } }).body;
	return [...body.matchAll(/<dd[^>]*>(.*?)<\/dd>/gs)].map((found) =>
		found[1]
			.replace(/<div[^>]*popover="auto".*?<\/ol>/gs, ' ')
			.replace(/<[^>]*>/g, ' ')
			.replace(/\s+/g, ' ')
			.trim()
	);
}

describe('See it now, off a coast', () => {
	it('has a label for each of the two coastal figures', () => {
		for (const row of ROWS) expect(row).not.toBe('');
	});

	it('gives each row the figure of its coast, not the global one', () => {
		const [california, peru] = values(answer);

		expect(california).toContain('12.3 °C');
		expect(peru).toContain('+1.3 °C');
		expect(peru).toContain('against NOAA’s 1971–2000 climatology');
	});

	it('shows no number where the route leaves the figure out', () => {
		expect(values(today)).toEqual(Array(2).fill('unavailable No value is served.'));
	});
});
