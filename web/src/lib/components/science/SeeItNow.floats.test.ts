import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { FigureKey, Today } from '#lib/api.ts';
import { today } from '../../../../tests/fixtures/ocean.ts';
import { floats, floatsRecord } from '../../../../tests/fixtures/floats.ts';
import measured from './measured.json' with { type: 'json' };
import SeeItNow from './SeeItNow.svelte';

const labelOf = (key: FigureKey) =>
	Object.entries(measured).find(([, figure]) => figure === key)?.[0] ?? '';
const ROW = labelOf('argo_floats_30_days');

const answer: Today = {
	...today,
	figures: [...today.figures, floats],
	evidence: [...today.evidence, floatsRecord]
};

function values(served: Today) {
	const live = { h: 'See it now', rows: [ROW], links: [] };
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

describe('See it now, the Argo floats', () => {
	it('has the label of the rolling count', () => {
		expect(ROW).toBe(
			'Argo floats that sent at least one profile in the last 30 days, all kinds, worldwide'
		);
	});

	it('gives the row the count', () => {
		expect(values(answer)[0]).toMatch(/^4,421 /);
	});

	it('shows no number where the route leaves the figure out', () => {
		expect(values(today)).toEqual(['unavailable No value is served.']);
	});
});
