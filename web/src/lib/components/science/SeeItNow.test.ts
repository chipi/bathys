import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import type { Today } from '#lib/api.ts';
import type { Asked } from '#lib/components/ui/ask.ts';
import { anomaly, today, todayWith, unheld } from '../../../../tests/fixtures/ocean.ts';
import { all, first, read } from '../../../../tests/body';
import measured from './measured.json' with { type: 'json' };
import SeeItNow from './SeeItNow.svelte';

type Live = { h: string; rows: { label: string }[] };
const authored = (id: string) => read<{ live: Live }>(`science-article/${id}`).live;

const FIGURE_OF = measured as Record<string, string>;
const withRows = all<{ id: string; live?: Live }>('science-article').filter((one) => one.live);
const figures = (live: Live) => live.rows.map((row) => FIGURE_OF[row.label]);
// The article that asks for the sea's temperature and its anomaly, in that order, and nothing else.
const SEA = first(
	'article with the two temperature rows',
	withRows,
	(one) => figures(one.live!).join() === 'sst,sst_anomaly'
).id;
const SHARE = withRows.filter((one) => figures(one.live!)[0] === 'heatwave_area_share');
const UNSERVED = withRows.filter((one) => figures(one.live!).some((figure) => !figure));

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

		const body = box(SEA);
		vi.unstubAllGlobals();

		expect(values(body)).toEqual(['unavailable', 'unavailable']);
		expect(body).toContain('Live values are not available yet.');
		expect(fetch).not.toHaveBeenCalled();
	});

	it('says nothing of missing values where it holds links alone', () => {
		const link = { label: 'The ice of the newest day, on Pulse', href: '/pulse/ice' };
		const live = { h: 'See it now', rows: [], links: [link] };
		const { body } = render(SeeItNow, { props: { live } });

		expect(body).toContain('The ice of the newest day, on Pulse');
		expect(body).not.toContain('Live values are not available yet.');
	});

	it('gives the two rows of the sea surface temperature their figures', () => {
		const body = box(SEA, answered(today));
		const [temperature, departure] = values(body);

		expect(temperature).toContain('18.5 °C');
		expect(temperature).toContain('as of 10 Mar 1999');
		expect(temperature).not.toMatch(/\b(current|late) as of/);
		expect(temperature).not.toContain('against');
		expect(departure).toContain('+0.6 °C');
		expect(departure).toContain('10 Mar 1999 · against 1971–2000 · NOAA OISST');
		expect(body).not.toContain('Live values are not available yet.');
	});

	it('dates late values without saying so, and shows none where none is held', () => {
		for (const value of values(box(SEA, answered(todayWith({ state: 'late' }))))) {
			expect(value).toContain('as of 10 Mar 1999');
			expect(value).not.toMatch(/\b(current|late) as of/);
		}
		const none = box(SEA, answered(unheld));
		expect(values(none)).toEqual(Array(2).fill('unavailable No value is held.'));
		expect(none).toContain('Live values are not available yet.');
	});

	it('offers one retry after a failed request', () => {
		const body = box(SEA, { phase: 'failed' });

		expect(values(body)).toEqual([
			'unavailable Data unavailable Try again',
			'unavailable Data unavailable'
		]);
	});

	it('keeps the row of an omitted figure, without a number', () => {
		const [temperature, departure] = values(box(SEA, answered({ ...today, figures: [anomaly] })));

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

		expect(SHARE.length).toBeGreaterThan(0);
		for (const { id } of SHARE) {
			const [share] = values(box(id, answer));
			expect(share, id).toContain('48.1%');
			expect(share, id).toContain('against 1982–2011');
		}
	});

	it('leaves every row no route serves as it was', () => {
		const made = 'A made-up row no route serves';
		const live = { h: 'See it now', rows: [made], links: [] };
		const body = render(SeeItNow, { props: { live, initial: answered(today) } }).body;
		expect(FIGURE_OF[made]).toBeUndefined();
		expect(values(body)).toEqual(['unavailable TODO · data: measure this and show it here']);
		for (const { id, live } of UNSERVED) {
			const shown = values(box(id, answered(today)));
			figures(live!).forEach((figure, k) => {
				if (!figure)
					expect(shown[k], id).toBe('unavailable TODO · data: measure this and show it here');
			});
		}
	});
});
