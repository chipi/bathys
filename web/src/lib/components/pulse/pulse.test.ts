import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	oceanToday,
	strongAreas as askAreas,
	type OceanEvents,
	type Series,
	type SeriesPoint,
	type Today
} from '#lib/api.ts';
import type { Asked } from '#lib/components/ui/ask.ts';
import {
	anomaly,
	anomalyDays,
	anomalyMonths,
	noPoints,
	shareDays,
	strongAreas,
	today,
	todayWithShare,
	todayWith,
	unheld
} from '../../../../tests/fixtures/ocean.ts';
import Page from '../../../routes/pulse/+page.svelte';
import { draw } from './chart.ts';
import Figures from './Figures.svelte';
import SeriesChart from './SeriesChart.svelte';
import ShareNow from './ShareNow.svelte';
import StrongAreas from './StrongAreas.svelte';
import { addressOf, inRange, loadSeries, readAddress, type Range } from './view.ts';

// The evidence drawer is closed until asked for, so it is no part of what a page shows.
const text = (body: string) =>
	body
		.replace(/<div[^>]*popover="auto".*?<\/ol>/gs, ' ')
		.replace(/<[^>]*>/g, ' ')
		.replace(/\s+/g, ' ');

const answered = <T>(answer: T): Asked<T> => ({ phase: 'answered', answer });

const chart = (initial?: Asked<Series>, range: Range = '1y') =>
	render(SeriesChart, { props: { range, kind: 'anomaly', initial } }).body;

const figures = (initial?: Asked<Today>) => render(Figures, { props: { initial } }).body;

const point = (day: string, value: number, state = 'final'): SeriesPoint => ({
	day,
	value,
	err: null,
	product_state: state,
	evidence_id: 1
});

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('the chart of a series', () => {
	it('puts the days and values to scale, the preliminary tail apart', () => {
		const drawn = draw(anomalyDays.points, 'day');

		expect(drawn.at[0]).toEqual({ x: 0, y: 300 });
		expect(drawn.at[2]).toEqual({ x: 1000, y: 0 });
		expect(drawn.line).toBe('M0 300L500 150');
		expect(drawn.preliminary).toBe('M500 150L1000 0');
		expect(drawn.ticks.map((tick) => [tick.value.toFixed(tick.digits), tick.y])).toEqual([
			['0.4', 300],
			['0.5', 150],
			['0.6', 0]
		]);
		expect(drawn.zero).toBeNull();
	});

	it('breaks the line at a day that is not held', () => {
		const drawn = draw(
			[point('1999-03-01', 0), point('1999-03-02', 1), point('1999-03-05', 1)],
			'day'
		);

		expect(drawn.line).toBe('M0 300L250 0M1000 0h0');
	});

	it('joins months of different lengths', () => {
		const drawn = draw(anomalyMonths.points, 'month');

		expect(drawn.line.match(/M/g)).toHaveLength(1);
		expect(drawn.line.match(/L/g)).toHaveLength(2);
	});

	it('draws one point as a dot in the middle', () => {
		const drawn = draw([point('1999-03-01', 0.5, 'preliminary')], 'day');

		expect(drawn.preliminary).toBe('M500 150h0');
		expect(drawn.line).toBe('');
		expect(drawn.ticks).toHaveLength(1);
	});

	it('names its source, its climatology and its ends', () => {
		const shown = text(chart(answered(anomalyDays)));

		expect(shown).toContain('Global mean anomaly, day by day');
		expect(shown).toContain('°C against the 1971–2000 average.');
		expect(shown).toContain('As of 10 Mar 1999 · NOAA OISST v2.1');
		expect(shown).toContain('The lighter line is preliminary data.');
		expect(shown).toContain('First 8 Mar 1999 +0.40 °C');
		expect(shown).toContain('Last 10 Mar 1999 +0.60 °C');
		expect(shown).toContain('Lowest 8 Mar 1999 +0.40 °C');
		expect(shown).toContain('Highest 10 Mar 1999 +0.60 °C');
		expect(chart(answered(anomalyDays))).toContain(
			'It begins at +0.40 °C (8 Mar 1999) and ends at +0.60 °C (10 Mar 1999).'
		);
	});

	it('carries no error estimate, as a value or as a band', () => {
		const body = chart(answered(anomalyDays));
		const wider = anomalyDays.points.map((point) => ({ ...point, err: 9.99 }));

		expect(body).not.toMatch(/band|shaded|error|upper bound|±|0\.20/i);
		// The estimate shapes nothing either, the scale included.
		expect(chart(answered({ ...anomalyDays, points: wider }))).toBe(body);
	});

	it('says month by month, with months for dates, for a monthly answer', () => {
		const shown = text(chart(answered(anomalyMonths), 'all'));

		expect(shown).toContain('Global mean anomaly, month by month');
		expect(shown).toContain('One point for each calendar month');
		expect(shown).toContain('First Mar 1998 +0.30 °C');
		expect(shown).not.toContain('1 Mar 1998');
		expect(shown).not.toContain('preliminary');
	});

	it('leaves out a point whose evidence record is missing', () => {
		const shown = text(chart(answered({ ...anomalyDays, evidence: [anomalyDays.evidence[0]] })));

		expect(shown).toContain('Last 8 Mar 1999');
		expect(shown).not.toContain('10 Mar 1999');
	});

	it('says so where no point is held', () => {
		const body = chart(answered(noPoints));

		expect(text(body)).toContain('No values are held for this range.');
		expect(body).not.toContain('<path');
	});

	it('keeps its frame and offers a retry after a failed request', () => {
		const shown = text(chart({ phase: 'failed' }));

		expect(shown).toContain('Global mean anomaly, day by day');
		expect(shown).toContain('Data unavailable');
		expect(shown).toContain('Try again');
	});

	it('shows loading, the day of a late series, and no answer of the other series', () => {
		expect(text(chart({ phase: 'asking' }))).toContain('Loading');
		const late = text(chart(answered({ ...anomalyDays, state: 'late' })));
		expect(late).toContain('As of');
		expect(late).not.toMatch(/\b(current|late) As of/);
		expect(text(chart(answered({ ...anomalyDays, series_id: 'sst_global' })))).toContain('Loading');
	});
});

describe('the range', () => {
	it('is read from the address, a year without one', () => {
		const usual = '1982-2011';
		expect(readAddress('?range=30d')).toEqual({ range: '30d', kind: 'anomaly', baseline: usual });
		expect(readAddress('?range=all&series=sst&lens=on')).toEqual({
			range: 'all',
			kind: 'sst',
			baseline: usual
		});
		expect(readAddress('')).toEqual({ range: '1y', kind: 'anomaly', baseline: usual });
		expect(readAddress('?range=1981')).toEqual({ range: '1y', kind: 'anomaly', baseline: usual });
	});

	it('cuts thirty days back from the newest day held', () => {
		const points = ['1999-02-08', '1999-02-09', '1999-03-10'].map((day) => point(day, 0));

		expect(inRange(points, '30d').map((p) => p.day)).toEqual(['1999-02-09', '1999-03-10']);
		expect(inRange(points, '1y')).toHaveLength(3);
	});

	it('asks the page’s own origin, and from 2020 for the whole record', async () => {
		const fetch = vi.fn().mockImplementation(async () => Response.json(anomalyDays));
		vi.stubGlobal('fetch', fetch);
		const leave = new AbortController().signal;

		await loadSeries('anomaly', false, leave);
		await loadSeries('sst', true, leave);

		expect(fetch.mock.calls.map(([url]) => url)).toEqual([
			'/api/app/ocean/series/sst_anomaly_global',
			'/api/app/ocean/series/sst_global?from=2020-01-01'
		]);
	});
});

describe('the figures of Pulse', () => {
	it('show value, change, day, state, baseline and source', () => {
		const shown = text(figures(answered(today)));

		expect(shown).toContain('Global mean anomaly +0.6 °C');
		expect(shown).toContain('+0.21 °C on a week earlier');
		expect(shown).toContain('As of 10 Mar 1999 · against 1971–2000 · NOAA OISST');
		expect(shown).toContain('Global mean sea surface temperature 18.5 °C');
	});

	it('are loading, late, unheld, or failed with one retry', () => {
		expect(text(figures({ phase: 'asking' })).match(/Loading/g)).toHaveLength(2);
		const late = text(figures(answered(todayWith({ state: 'late' }))));
		expect(late.match(/As of/g)).toHaveLength(2);
		expect(late).not.toMatch(/\b(current|late) As of/);
		expect(text(figures(answered(unheld))).match(/No value is held\./g)).toHaveLength(2);
		const failed = text(figures({ phase: 'failed' }));
		expect(failed.match(/Data unavailable/g)).toHaveLength(2);
		expect(failed.match(/Try again/g)).toHaveLength(1);
	});

	it('leave out what the route omits', () => {
		const one = figures(answered({ ...today, figures: [anomaly] }));

		expect(one.match(/data-figure=/g)).toHaveLength(1);
		expect(text(figures(answered({ ...today, figures: [] })))).toContain('No value is served.');
	});
});

describe('the prerendered page', () => {
	it('says unavailable, shows no number of a route and asks nothing', () => {
		const fetch = vi.fn();
		vi.stubGlobal('fetch', fetch);

		const body = render(Page).body;
		const shown = text(body);

		expect(shown).toContain('The ocean now, set in its record since 2020.');
		expect(shown.match(/unavailable OISST v2\.1/g)).toHaveLength(6);
		expect(shown).not.toMatch(/°C|As of|\d\.\d\d/);
		expect(body).not.toMatch(/https?:\/\/(?!www\.w3\.org)/);
		expect(fetch).not.toHaveBeenCalled();
	});

	it('links the three ranges by address, a year chosen', () => {
		const body = render(Page).body;

		for (const range of ['30d', '1y', 'all']) {
			expect(body).toContain(`href="/pulse?range=${range}"`);
		}
		expect(body).toMatch(/href="\/pulse\?range=1y" aria-current="true"/);
		expect(body).toContain('href="/pulse?range=1y&amp;series=sst"');
		expect(body).not.toContain('1981');
	});

	it('says what is not listed, with no count and no area until asked', () => {
		const body = render(Page).body;

		expect(text(body)).toContain('Where they are');
		expect(text(body)).toContain('Moderate heatwaves are not listed');
		expect(body).not.toContain('/atlas/event');
	});
});

describe('the share of the ocean in a heatwave', () => {
	const now = (initial?: Asked<Today>) => text(render(ShareNow, { props: { initial } }).body);

	it('is the figure of a week back, with its baseline', () => {
		const shown = now(answered(todayWithShare));

		expect(shown).toContain('48.1%');
		expect(shown).toContain('As of 3 Mar 1999 · against 1982–2011');
	});

	it('says so where none is served', () => {
		expect(now(answered(today))).toContain('No value is served.');
	});

	it('is drawn over time in percent, with no switch of series', () => {
		const body = render(SeriesChart, {
			props: { range: '1y', kind: 'share', initial: answered(shareDays) }
		}).body;
		const shown = text(body);

		expect(shown).toContain('Ocean area in a marine heatwave, day by day');
		expect(shown).toContain('48.1%');
		expect(shown).toContain('against the 1982–2011 average');
		expect(shown).not.toContain('°C');
		expect(body).not.toContain('series=sst');
	});
});

describe('the list of strong heatwave areas', () => {
	const list = (initial?: Asked<OceanEvents>) => render(StrongAreas, { props: { initial } }).body;

	it('names each area by its centre and leads to its page', () => {
		const body = list(answered(strongAreas));
		const shown = text(body);

		expect(shown).toContain('2 areas on 3 Mar 1999');
		expect(shown).toContain('11.6° S, 106.9° W');
		expect(shown).toContain('severe · since 1 Jan 69 days 1.2 million km²');
		expect(shown).toContain('As of 3 Mar 1999 · against 1982–2011');
		expect(body).toContain('href="/atlas/event/mhw-1982-19990101-01"');
		expect(body).toContain('data-sveltekit-reload');
	});

	it('has its own words for none, late, unavailable and failed', () => {
		const none = { ...strongAreas, count: 0, events: [], evidence: [] };

		expect(text(list(answered(none)))).toContain('No strong heatwave area on 3 Mar 1999.');
		const late = text(list(answered({ ...strongAreas, state: 'late' })));
		expect(late).toContain('As of 3 Mar 1999');
		expect(late).not.toMatch(/\b(current|late) As of/);
		expect(late).not.toContain('not in yet');
		expect(text(list(answered({ ...none, state: 'unavailable', open_on: undefined })))).toContain(
			'The list of strong areas is not available right now.'
		);
		expect(text(list({ phase: 'failed' }))).toContain('Data unavailable');
	});
});

describe('the band of the means', () => {
	it('is named under each figure and in the heading of the chart', () => {
		expect(text(figures(answered(today))).match(/Mean, 60°S to 60°N/g)).toHaveLength(2);
		expect(text(chart(answered(anomalyDays)))).toContain(
			'Global mean anomaly, day by day, 60°S to 60°N'
		);
		expect(text(chart(answered(anomalyMonths), 'all'))).toContain(
			'Global mean anomaly, month by month, 60°S to 60°N'
		);
	});
});

describe('a month that is not over', () => {
	const month = (day: string, value: number, days: number): SeriesPoint => ({
		...point(day, value),
		days
	});
	const partial: Series = {
		...anomalyMonths,
		points: [
			month('1998-12-01', 0.3, 31),
			month('1999-01-01', 0.4, 31),
			month('1999-02-01', 0.2, 28),
			month('1999-03-01', 0.9, 10)
		]
	};

	it('is drawn as the preliminary tail is', () => {
		const drawn = draw(partial.points, 'month');

		expect(drawn.line.match(/L/g)).toHaveLength(2);
		expect(drawn.preliminary.match(/L/g)).toHaveLength(1);
	});

	it('is named as so far, and is neither the highest nor the lowest', () => {
		const body = chart(answered(partial), 'all');
		const shown = text(body);

		expect(shown).toContain('Last Mar 1999 so far +0.90 °C');
		expect(shown).toContain('Highest Jan 1999 +0.40 °C');
		expect(shown).toContain('Lowest Feb 1999 +0.20 °C');
		expect(body).toContain('and ends at +0.90 °C (Mar 1999 so far).');
		expect(shown).toContain('Mar 1999 so far: the lighter end of the line, the mean of 10 days.');
		expect(shown).toContain('Highest and lowest are of whole months.');
		expect(shown).not.toContain('preliminary');
	});

	it('is left out of the extremes where it is the lowest too', () => {
		const low = {
			...partial,
			points: [...partial.points.slice(0, 3), month('1999-03-01', -0.9, 1)]
		};
		const shown = text(chart(answered(low), 'all'));

		expect(shown).toContain('Lowest Feb 1999 +0.20 °C');
		expect(shown).toContain('the mean of 1 day.');
	});

	it('has no extremes where no month is whole', () => {
		const only = { ...partial, points: partial.points.slice(3) };
		const shown = text(chart(answered(only), 'all'));

		expect(shown).toContain('First Mar 1999 so far');
		expect(shown).not.toMatch(/Highest Mar|Lowest Mar/);
	});

	it('says nothing of the kind of whole months', () => {
		const shown = text(chart(answered(anomalyMonths), 'all'));

		expect(shown).not.toMatch(/so far:|whole months/);
	});
});

describe('the baseline of the heatwaves', () => {
	const later = '1991-2020';

	it('is read from the address and kept in it, 1982 to 2011 without a word', () => {
		expect(readAddress(`?baseline=${later}`).baseline).toBe(later);
		expect(readAddress('?baseline=1971-2000').baseline).toBe('1982-2011');
		expect(addressOf('1y', 'anomaly', later)).toBe(`/pulse?range=1y&baseline=${later}`);
		expect(addressOf('30d', 'sst', '1982-2011')).toBe('/pulse?range=30d&series=sst');
	});

	it('changes the share, its chart and the list of areas together', async () => {
		const fetch = vi.fn().mockImplementation(async () => Response.json(shareDays));
		vi.stubGlobal('fetch', fetch);
		const leave = new AbortController().signal;

		await loadSeries('share', false, leave, later);
		await loadSeries('anomaly', false, leave, later);
		await oceanToday(leave, later).catch(() => {});
		await askAreas(leave, later).catch(() => {});

		expect(fetch.mock.calls.map(([url]) => url)).toEqual([
			`/api/app/ocean/series/heatwave_area_share?baseline=${later}`,
			'/api/app/ocean/series/sst_anomaly_global',
			`/api/app/ocean/today?baseline=${later}`,
			`/api/app/ocean/events?status=open&kind=marine_heatwave&baseline=${later}`
		]);
	});

	it('never shows the other baseline’s answer under the chosen one', () => {
		const share = render(SeriesChart, {
			props: { range: '1y', kind: 'share', baseline: later, initial: answered(shareDays) }
		}).body;
		const figure = render(ShareNow, {
			props: { baseline: later, initial: answered(todayWithShare) }
		}).body;
		const list = render(StrongAreas, {
			props: { baseline: later, initial: answered(strongAreas) }
		}).body;

		for (const body of [share, figure, list]) {
			expect(text(body)).toContain('Loading');
			expect(text(body)).not.toMatch(/48\.1|106\.9/);
		}
	});

	it('is a named switch of two links, the chosen one pressed, with what it means', () => {
		vi.stubGlobal('location', { search: '' });
		const body = render(Page).body;

		expect(body).toContain('aria-label="Heatwaves against"');
		expect(body).toMatch(/baseline=1991-2020"[^>]*>1991–2020</);
		expect(body).toMatch(/aria-current="true"[^>]*>1982–2011</);
		expect(text(body)).toContain('A baseline is the run of years');
	});

	it('links the article on baselines only where the body has it', () => {
		const address = '/science/temperature/baselines';

		expect(render(Page, { props: { data: { baselines: address } } }).body).toContain(
			`href="${address}"`
		);
		expect(render(Page, { props: { data: { baselines: null } } }).body).not.toContain('/science/');
	});
});

describe('the name of a strong area', () => {
	it('leads the row, the centre under it', () => {
		const events = strongAreas.events.map((event) => ({
			...event,
			region_name: 'tropical Pacific Ocean, east'
		}));
		const shown = text(
			render(StrongAreas, { props: { initial: answered({ ...strongAreas, events }) } }).body
		);

		expect(shown).toContain(
			'Tropical Pacific, east severe · since 1 Jan centred 11.6° S, 106.9° W'
		);
	});
});
