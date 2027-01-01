import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { heldDatasets, oceanSeries, oceanToday, type Today } from '#lib/api.ts';
import { datasets, series, sst, anomaly, today, unheld } from '../../../../tests/fixtures/ocean.ts';
import { ask, type Asked } from './ask.ts';
import { degrees } from './format.ts';
import LiveFigure from './LiveFigure.svelte';

afterEach(() => vi.unstubAllGlobals());

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

type Props = Parameters<typeof LiveFigure>[1];
const html = (props: Partial<Props>) =>
	render(LiveFigure, { props: { phase: 'answered', label: 'Sea', ...props } as Props }).body;
const text = (body: string) =>
	body
		.replace(/<[^>]*>/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();

describe('a figure that arrives at run time', () => {
	it('shows before any request the state alone, with no digit', () => {
		const body = html({ phase: 'before', figure: sst, evidence: today.evidence });

		expect(text(body)).toBe('unavailable');
		expect(body).not.toMatch(/18|<button/);
	});

	it('says that it is loading', () => {
		expect(html({ phase: 'asking' })).toContain('aria-busy="true"');
	});

	it('shows a current value with its unit, day, source and change, and no state', () => {
		const shown = text(html({ figure: sst, evidence: today.evidence }));

		expect(shown).toContain('18.5 °C');
		expect(shown).not.toMatch(/\b(current|late) As of/);
		expect(shown).toContain('As of 10 Mar 1999 · NOAA OISST v2.1');
		expect(shown).toContain('+0.50 °C on a week earlier');
	});

	it('signs an anomaly and names what it is measured against', () => {
		const shown = text(html({ figure: anomaly, evidence: today.evidence, baseline: true }));

		expect(shown).toContain('+0.6 °C');
		expect(shown).toContain('against 1971–2000');
		expect(degrees(-0.61, 1, true)).toBe('−0.6 °C');
		expect(degrees(-0.01, 1, true)).toBe('0.0 °C');
	});

	it('keeps the error estimate in the evidence drawer (D36)', () => {
		const body = html({ figure: sst, evidence: today.evidence });
		const [main, drawer] = body.split(/<div[^>]*popover="auto"/);

		expect(text(main)).not.toContain('0.20');
		expect(text(drawer)).toContain('±0.20 °C');
		expect(text(drawer)).toContain('an upper bound');
		expect(text(drawer)).toContain('10 Mar 1999 · preliminary');
		expect(text(drawer)).toContain('3 Mar 1999 · final');
		expect(body).toContain('href="https://example.org/test-data/test-source-1999-03-03.nc"');
	});

	it('keeps the day of a late value and does not say that it is late', () => {
		const shown = text(html({ figure: { ...sst, state: 'late' }, evidence: today.evidence }));

		expect(shown).toContain('As of 10 Mar 1999');
		expect(shown).not.toMatch(/\b(current|late) As of/);
		expect(shown).toContain('18.5 °C');
	});

	it('shows no number for an unavailable value or one without its evidence record', () => {
		for (const props of [
			{ figure: unheld.figures[0], evidence: [] },
			{ figure: { ...sst, state: 'unavailable' as const }, evidence: today.evidence },
			{ figure: sst, evidence: [today.evidence[1]] }
		]) {
			expect(text(html(props))).toBe('unavailable No value is held.');
		}
	});

	it('says that a figure the route omits is not served', () => {
		expect(text(html({}))).toBe('unavailable No value is served.');
	});

	it('offers a retry after a failed request', () => {
		const body = html({ phase: 'failed', onretry: () => {} });

		expect(text(body)).toBe('unavailable Data unavailable Try again');
		expect(body).toContain('<button');
	});
});

describe('rounding and the sign', () => {
	const signed = (value: number) => degrees(value, 1, true);
	const plain = (value: number) => degrees(value, 1, false);

	it('rounds half away from zero and signs only what is not zero', () => {
		expect([-0.05, -0.04, 0, -0, 0.04, 0.049, 0.05].map(signed)).toEqual([
			'−0.1 °C',
			'0.0 °C',
			'0.0 °C',
			'0.0 °C',
			'0.0 °C',
			'0.0 °C',
			'+0.1 °C'
		]);
		expect([-0.05, -0.04, -0, 0.05].map(plain)).toEqual(['−0.1 °C', '0.0 °C', '0.0 °C', '0.1 °C']);
	});

	it('never writes a signed zero in a figure', () => {
		for (const value of [-0.04, -0, 0, 0.04]) {
			const figure = { ...anomaly, value, delta: value / 10 };
			const shown = text(html({ figure, evidence: today.evidence }));

			expect(shown).toContain('0.0 °C');
			expect(shown).not.toMatch(/[-−+]0\.0+ /);
		}
	});
});

describe('asking a route', () => {
	const settle = () => new Promise((done) => setTimeout(done, 0));

	async function phases(): Promise<Asked<Today>[]> {
		const told: Asked<Today>[] = [];
		ask(oceanToday, (next) => told.push(next));
		await settle();
		return told;
	}

	it('fails on a refused or broken answer and answers when asked again', async () => {
		const fetch = vi
			.fn()
			.mockResolvedValueOnce(json({}, 503))
			.mockRejectedValueOnce(new TypeError('offline'))
			.mockResolvedValueOnce(json(today));
		vi.stubGlobal('fetch', fetch);

		expect((await phases()).map((told) => told.phase)).toEqual(['asking', 'failed']);
		expect((await phases()).map((told) => told.phase)).toEqual(['asking', 'failed']);
		expect((await phases())[1]).toEqual({ phase: 'answered', answer: today });
		expect(fetch.mock.calls[0][0]).toBe('/api/app/ocean/today');
		expect(fetch.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
	});

	it('says nothing more once it is left', async () => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json(today)));
		const told: string[] = [];

		ask(oceanToday, (next) => told.push(next.phase))();
		await settle();

		expect(told).toEqual(['asking']);
	});

	it('calls the series and dataset routes on the own origin', async () => {
		const fetch = vi
			.fn()
			.mockResolvedValueOnce(json(series))
			.mockResolvedValueOnce(json(series))
			.mockResolvedValueOnce(json(datasets));
		vi.stubGlobal('fetch', fetch);
		const leave = new AbortController().signal;

		expect(await oceanSeries('sst_global', {}, leave)).toEqual(series);
		await oceanSeries('sst_anomaly_global', { from: '1999-01-01', to: '1999-03-10' }, leave);
		expect(await heldDatasets(leave)).toEqual(datasets);

		expect(fetch.mock.calls.map(([address]) => address)).toEqual([
			'/api/app/ocean/series/sst_global',
			'/api/app/ocean/series/sst_anomaly_global?from=1999-01-01&to=1999-03-10',
			'/api/app/ocean/datasets'
		]);
	});
});
