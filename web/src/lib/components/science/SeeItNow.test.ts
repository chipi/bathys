import { readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import { contentDir } from '#roots';
import type { Today } from '#lib/api.ts';
import type { Asked } from '#lib/components/ui/ask.ts';
import { anomaly, today, todayWith, unheld } from '../../../../tests/fixtures/ocean.ts';
import SeeItNow from './SeeItNow.svelte';

const CONTENT = contentDir();

const authored = (id: string) =>
	JSON.parse(readFileSync(`${CONTENT}/science-article/${id}.json`, 'utf8')).live as {
		h: string;
		rows: { label: string }[];
	};

function box(id: string, initial?: Asked<Today>) {
	const { h, rows } = authored(id);
	const live = { h, rows: rows.map((row) => row.label), links: [] };
	return render(SeeItNow, { props: { live, initial } }).body;
}

const answered = (answer: Today): Asked<Today> => ({ phase: 'answered', answer });
const values = (body: string) =>
	[...body.matchAll(/<dd[^>]*>(.*?)<\/dd>/gs)].map((found) =>
		found[1]
			.replace(/<div[^>]*popover="auto".*?<\/ol>/gs, ' ')
			.replace(/<[^>]*>/g, ' ')
			.replace(/\s+/g, ' ')
			.trim()
	);

describe('See it now', () => {
	it('is prerendered as unavailable, with no number and no request', () => {
		const fetch = vi.fn();
		vi.stubGlobal('fetch', fetch);

		const body = box('sst');
		vi.unstubAllGlobals();

		expect(values(body)).toEqual(['unavailable', 'unavailable']);
		expect(body).toContain('Live values are not available yet.');
		expect(fetch).not.toHaveBeenCalled();
	});

	it('gives the two rows of the sea surface temperature their figures', () => {
		const body = box('sst', answered(today));
		const [temperature, departure] = values(body);

		expect(temperature).toContain('18.5 °C');
		expect(temperature).toContain('current as of 10 Mar 1999');
		expect(temperature).not.toContain('against');
		expect(departure).toContain('+0.6 °C');
		expect(departure).toContain('10 Mar 1999 · against 1971–2000 · NOAA OISST');
		expect(body).not.toContain('Live values are not available yet.');
	});

	it('marks late values, and shows none where none is held', () => {
		for (const value of values(box('sst', answered(todayWith({ state: 'late' }))))) {
			expect(value).toContain('late as of 10 Mar 1999');
		}
		const none = box('sst', answered(unheld));
		expect(values(none)).toEqual(Array(2).fill('unavailable No value is held.'));
		expect(none).toContain('Live values are not available yet.');
	});

	it('offers one retry after a failed request', () => {
		const body = box('sst', { phase: 'failed' });

		expect(values(body)).toEqual([
			'unavailable Data unavailable Try again',
			'unavailable Data unavailable'
		]);
	});

	it('keeps the row of an omitted figure, without a number', () => {
		const [temperature, departure] = values(box('sst', answered({ ...today, figures: [anomaly] })));

		expect(temperature).toBe('unavailable No value is served.');
		expect(departure).toContain('+0.6 °C');
	});

	it('gives the two articles that name it the share of the ocean in a heatwave', () => {
		const share = {
			...anomaly,
			key: 'heatwave_area_share' as const,
			value: 48.1,
			unit: 'percent',
			baseline: '1982-2011',
			delta: null
		};
		const answer = answered({ ...today, figures: [...today.figures, share] });

		for (const id of ['heatwaves', 'baselines']) {
			const [first] = values(box(id, answer));
			expect(first, id).toContain('48.1%');
			expect(first, id).toContain('against 1982–2011');
		}
	});

	it('leaves every row no route serves as it was', () => {
		for (const id of ['argo', 'upwelling']) {
			for (const value of values(box(id, answered(today)))) {
				expect(value, id).toBe('unavailable TODO · data: measure this and show it here');
			}
		}
	});
});
