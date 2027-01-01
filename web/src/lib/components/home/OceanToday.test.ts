import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import type { Asked } from '#lib/components/ui/ask.ts';
import type { Today } from '#lib/api.ts';
import {
	anomaly,
	today,
	todayWith,
	todayWithShare,
	unheld
} from '../../../../tests/fixtures/ocean.ts';
import OceanToday from './OceanToday.svelte';

const answered = (answer: Today): Asked<Today> => ({ phase: 'answered', answer });

const block = (initial?: Asked<Today>) => render(OceanToday, { props: { initial } }).body;
// The drawer is closed until asked for, so it is no part of what the block shows.
const text = (body: string) =>
	body
		.replace(/<div[^>]*popover="auto".*?<\/ol>/gs, ' ')
		.replace(/<[^>]*>/g, ' ')
		.replace(/\s+/g, ' ');
const order = (body: string) => [...body.matchAll(/data-figure="([^"]+)"/g)].map((m) => m[1]);

describe('the ocean lately', () => {
	it('is prerendered as unavailable, with no number of a route and no request', () => {
		const fetch = vi.fn();
		vi.stubGlobal('fetch', fetch);

		const shown = text(block());
		vi.unstubAllGlobals();

		expect(shown).toContain('unavailable OISST v2.1');
		expect(shown).toContain('No figure is loaded yet.');
		expect(shown).not.toMatch(/°C|\d{4} ·|As of/);
		expect(fetch).not.toHaveBeenCalled();
	});

	it('shows the anomaly first, then the temperature, each with day, state and source', () => {
		const body = block(answered(today));
		const shown = text(body);

		expect(order(body)).toEqual(['sst_anomaly', 'sst']);
		expect(shown).toContain('+0.6 °C');
		expect(shown).toContain('18.5 °C');
		expect(shown.match(/As of 10 Mar 1999 · NOAA OISST/g)).toHaveLength(2);
		expect(shown).not.toMatch(/\b(current|late) As of/);
		expect(shown).toContain('+0.21 °C on a week earlier');
		expect(shown).not.toContain('No figure is loaded yet.');
	});

	it('keeps the day of a late figure and does not say that it is late', () => {
		const shown = text(block(answered(todayWith({ state: 'late' }))));

		expect(shown.match(/As of 10 Mar 1999/g)).toHaveLength(2);
		expect(shown).not.toMatch(/\b(current|late) As of/);
	});

	it('shows no number where no value is held', () => {
		const shown = text(block(answered(unheld)));

		expect(shown.match(/No value is held\./g)).toHaveLength(2);
		expect(shown).not.toContain('°C');
	});

	it('offers one retry after a failed request', () => {
		const body = block({ phase: 'failed' });

		expect(text(body).match(/Data unavailable/g)).toHaveLength(3);
		expect(body.match(/Try again/g)).toHaveLength(1);
	});

	it('leaves out a figure the route omits', () => {
		const body = block(answered({ ...today, figures: [anomaly] }));
		const none = block(answered({ ...today, figures: [] }));

		expect(order(body)).toEqual(['sst_anomaly']);
		expect(text(body)).not.toContain('Sea surface temperature');
		expect(order(none)).toEqual([]);
		expect(text(none)).toContain('No figure is loaded yet.');
	});

	it('shows the share of the ocean in a heatwave last, with its day, baseline and evidence', () => {
		const body = block(answered(todayWithShare));
		const shown = text(body);

		expect(order(body)).toEqual(['sst_anomaly', 'sst', 'heatwave_area_share']);
		expect(shown).toContain('Share of the ocean in a marine heatwave');
		expect(shown).toContain('48.1%');
		expect(shown).toContain('−0.2 points on a week earlier');
		expect(shown).toContain('As of 3 Mar 1999 · against 1982–2011 · NOAA OISST');
		expect(body).toContain('href="/science/temperature/baselines"');
		expect(body).toContain('It can change once');
	});

	it('names the band each mean is over', () => {
		expect(text(block(answered(today))).match(/Mean, 60°S to 60°N/g)).toHaveLength(2);
	});
});
