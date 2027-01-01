import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { placeToday, type PlaceHeatwave, type PlaceToday } from '#lib/api.ts';
import type { Asked } from '#lib/components/ui/ask.ts';
import { record } from '../../../../tests/fixtures/ocean.ts';
import HereToday from './HereToday.svelte';

// The answers ocean/tests/test_place_today.py expects, on made-up values.
const held: PlaceToday = {
	baseline: '1982-2011',
	as_of: '1999-03-10',
	surface_temperature: 27.31,
	surface_anomaly: 0.8,
	surface_climatology: '1971-2000',
	surface_err: 0.25,
	surface_state: 'current',
	surface_dataset_id: 'noaa-oisst-v2.1-avhrr',
	surface_evidence_id: 2,
	surface_cell: { lon: 20.125, lat: 10.125 },
	surface_offset_km: null,
	surface_reason: null,
	evidence: [record(2, '1999-03-10')]
};

const none: PlaceToday = {
	...held,
	as_of: null,
	surface_temperature: null,
	surface_anomaly: null,
	surface_err: null,
	surface_state: 'unavailable',
	surface_evidence_id: null,
	surface_cell: null,
	evidence: []
};

const answered = (change: Partial<PlaceToday> = {}): Asked<PlaceToday> => ({
	phase: 'answered',
	answer: { ...held, ...change }
});

const block = (initial?: Asked<PlaceToday>) =>
	render(HereToday, { props: { placeId: 'p', initial } }).body;
const text = (body: string) =>
	body
		.replace(/<[^>]*>/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('here today', () => {
	it('is prerendered as unavailable, with no number and no request', () => {
		const fetch = vi.fn();
		vi.stubGlobal('fetch', fetch);

		const shown = text(block());

		expect(shown).toContain('The sea here unavailable OISST v2.1');
		expect(shown).not.toMatch(/°C|as of/);
		expect(fetch).not.toHaveBeenCalled();
	});

	it('keeps each label over a bar while it loads', () => {
		const body = block({ phase: 'asking' });

		expect(body).toContain('aria-busy="true"');
		expect(body.match(/class="is-loading/g)).toHaveLength(2);
		expect(text(body)).toContain('Sea surface temperature Difference from normal');
		expect(text(body)).not.toContain('°C');
	});

	it('shows the temperature and the difference from normal, each with its day and source', () => {
		const shown = text(block(answered()));

		expect(shown).toContain('27.3 °C');
		expect(shown).toContain('0.8 °C above the 1971–2000 average for this day');
		expect(shown.match(/as of 10 Mar 1999 · NOAA OISST v2\.1/g)).toHaveLength(2);
		expect(shown).not.toMatch(/\b(current|late) as of/);
		expect(shown).toContain('TEST DATA: made up for a test');
		expect(shown).toContain('a square about 25 km across');
		expect(shown).not.toContain('nearest sea square');
		expect(block(answered())).toContain('href="https://example.org/test-data/');
	});

	it.each([
		[-1.43, '1.4 °C below the 1971–2000 average for this day'],
		[0.02, 'At the 1971–2000 average for this day']
	])('words a difference of %s', (value, words) => {
		expect(text(block(answered({ surface_anomaly: value })))).toContain(words);
	});

	it('says how far the square is when the place is not on a sea square', () => {
		const shown = text(block(answered({ surface_offset_km: 18.2 })));

		expect(shown).toContain('Measured at the nearest sea square, 18 km away.');
	});

	it('dates a late value without saying so, and marks a preliminary file', () => {
		const shown = text(
			block(answered({ surface_state: 'late', evidence: [record(2, '1999-03-10', 'preliminary')] }))
		);

		expect(shown.match(/as of 10 Mar 1999/g)).toHaveLength(2);
		expect(shown).not.toMatch(/\b(current|late) as of/);
		expect(shown).toContain('preliminary');
	});

	it('says that the values cannot be had when no day is held', () => {
		const shown = text(block(answered(none)));

		expect(shown).toContain('unavailable The newest values are not available right now.');
		expect(shown).not.toContain('°C');
	});

	it('says that the place lies inland of the grid', () => {
		const shown = text(block(answered({ ...none, surface_reason: 'inland' })));

		expect(shown).toContain('This place lies inland of the sea surface temperature grid.');
		expect(shown).not.toContain('not available right now');
	});

	it('shows no number without its evidence record', () => {
		expect(text(block(answered({ evidence: [] })))).not.toContain('°C');
	});

	it('offers a retry after a failed request', () => {
		const shown = text(block({ phase: 'failed' }));

		expect(shown).toContain('The newest values are not available right now.');
		expect(shown).toContain('Try again');
	});

	it('is nothing at all when the answer has no surface group', () => {
		expect(text(block({ phase: 'answered', answer: { baseline: 'x', evidence: [] } }))).toBe('');
	});
});

describe('placeToday', () => {
	const stay = new AbortController().signal;
	const serve = (body: unknown) => {
		const fetch = vi.fn<typeof globalThis.fetch>(async () => new Response(JSON.stringify(body)));
		vi.stubGlobal('fetch', fetch);
		return fetch;
	};

	it('asks the route of the place and takes an answer with or without the group', async () => {
		const fetch = serve(held);
		await expect(placeToday('a/b', stay)).resolves.toEqual(held);
		expect(fetch.mock.calls[0][0]).toBe('/api/app/ocean/places/a%2Fb/today');
		serve({ baseline: '1982-2011', evidence: [] });
		await expect(placeToday('p', stay)).resolves.toHaveProperty('evidence', []);
	});

	it('rejects an answer of another shape', async () => {
		serve({ ...held, surface_temperature: 'warm' });
		await expect(placeToday('p', stay)).rejects.toThrow('another shape');
	});
});

describe('the heatwave line of here today', () => {
	const hot: PlaceHeatwave = {
		state: 'current',
		baseline: '1982-2011',
		as_of: '1999-03-10',
		in_heatwave: true,
		since: '1999-01-27',
		days: 43,
		category: 2,
		highest_category: 3,
		offset_km: null,
		evidence_id: 3,
		reason: null
	};
	const line = (change: Partial<PlaceHeatwave> = {}) =>
		text(
			block(
				answered({
					heatwave: { ...hot, ...change },
					evidence: [record(2, '1999-03-10'), record(3, '1999-03-10', 'preliminary')]
				})
			)
		);

	it('says since when, for how long and how strong, against which years', () => {
		const shown = line();

		expect(shown).toContain('In a marine heatwave since 27 Jan 1999: 43 days, strong');
		expect(shown).toContain('as of 10 Mar 1999 · against 1982–2011');
		expect(shown).toContain('preliminary');
		expect(shown).not.toContain('from this place');
	});

	it('gives the highest category where today has none', () => {
		expect(line({ category: null })).toContain('43 days, severe at its highest');
	});

	it('says that a place is not in a heatwave, and how far its cell is', () => {
		const shown = line({
			in_heatwave: false,
			since: null,
			days: 0,
			category: null,
			highest_category: null,
			offset_km: 12.3
		});

		expect(shown).toContain('Not in a marine heatwave');
		expect(shown).toContain('Sea square 12 km from this place.');
	});

	it('says why a place has no state', () => {
		const none = { state: 'unavailable' as const, evidence_id: null, in_heatwave: null };

		expect(line({ ...none, reason: 'no_sea_cell' })).toContain('No sea square within 30 km');
		expect(line({ ...none, reason: 'not_computed' })).toContain(
			'TODO · data: work out a heatwave state'
		);
	});

	it('shows no state without its evidence record', () => {
		expect(line({ evidence_id: 99 })).not.toContain('since 27 Jan');
	});
});
