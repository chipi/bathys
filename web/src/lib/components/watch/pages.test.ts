import type { ComponentProps } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import type { Answer, Listed, Today } from '#lib/watch/types.ts';
import DataTabs from './DataTabs.svelte';
import WatchBlock from './WatchBlock.svelte';
import WatchList from './WatchList.svelte';
import WatchPage from './WatchPage.svelte';

vi.mock('$app/state', () => ({ page: { url: new URL('http://localhost/data/watch/x') } }));

// Every value here is made up.
const today: Today = {
	id: 'ocean-temperature',
	question: 'How warm is the sea today?',
	value: 20,
	unit: 'degC',
	of: null,
	subject: 'the ocean',
	day: '2031-03-02',
	newest_input_day: '2031-03-02',
	last_loaded: '2031-03-04',
	lag_days: 0,
	state: 'current',
	preliminary: false,
	provider: 'NOAA',
	provider_delay_days: 2,
	facts: [
		{ key: 'anomaly', value: 0.5, unit: 'degC', day: '2031-03-02', subject: null, source: null }
	],
	revision: '',
	method_version: 'made-up-v1',
	published_at: '2031-03-04T10:00:00Z',
	evidence: []
};
const answer: Answer = {
	today,
	history: { series: [], preliminary: [], marks: [] },
	map: null,
	citation: {
		text: 'Bathys. Made up; read {read}. {address}.',
		credit_line: 'c',
		provider_url: 'u',
		licence: 'l',
		retrieved_at: '2031-03-04T10:00:00Z'
	},
	method: { version: 'made-up-v1', history_from: '2020-01-01', sources: [], changes: [] }
};

const text = (body: string) =>
	body
		.replace(/<!--.*?-->/gs, '')
		.replace(/<[^>]*>/g, ' ')
		.replace(/\s+/g, ' ');
const hrefs = (body: string) => [...body.matchAll(/href="([^"]*)"/g)].map((found) => found[1]);

const listed = (id: Listed['id'], change: Partial<Listed> = {}): Listed => ({
	...today,
	id,
	drawing: null,
	...change
});

describe('the list of what we watch', () => {
	const list = (initial?: ComponentProps<typeof WatchList>['initial']) =>
		render(WatchList, { props: initial ? { initial } : {} }).body;

	it('names and links the questions that are built, with no request and no number', () => {
		const fetch = vi.fn();
		vi.stubGlobal('fetch', fetch);
		const body = list();
		vi.unstubAllGlobals();

		expect(hrefs(body)).toEqual([
			'/data/watch/ocean-temperature',
			'/data/watch/marine-heatwaves',
			'/data/watch/el-nino',
			'/data/watch/seas',
			'/data/watch/places-today',
			'/data/watch/reef-heat',
			'/data/watch/ocean-floats'
		]);
		expect(text(body).replace('1997', '')).not.toMatch(/\d/);
		expect(fetch).not.toHaveBeenCalled();
	});

	it('says while the list is loading or has failed', () => {
		expect(text(list({ phase: 'asking' }))).toContain('Loading the newest day.');
		expect(text(list({ phase: 'failed' }))).toContain(
			'The day’s data could not be loaded. Try again'
		);
	});

	it('lists only the questions that are answered', () => {
		const body = list({ phase: 'answered', answer: [listed('ocean-temperature')] });

		expect(hrefs(body)).toEqual(['/data/watch/ocean-temperature']);
		expect(text(list({ phase: 'answered', answer: [] }))).toContain('No day is held yet.');
	});

	it('gives an answer with its day, and says late once, over the list', () => {
		const late = { state: 'late' as const };
		const body = list({
			phase: 'answered',
			answer: [
				listed('ocean-temperature', late),
				listed('seas', { ...late, subject: 'The Caribbean' })
			]
		});

		expect(text(body)).toContain('20.00 °C');
		expect(text(body)).toContain('To 2 March');
		expect(text(body).match(/Late:/g)).toHaveLength(1);
		expect(text(body)).toContain('Late: NOAA’s newest day is 2 March.');
	});

	it('names in that one line only the providers that are late, each with its newest day', () => {
		const late = { state: 'late' as const };
		const body = list({
			phase: 'answered',
			answer: [
				listed('ocean-temperature', late),
				listed('reef-heat'),
				listed('ocean-floats', { ...late, provider: 'Argo', newest_input_day: '2031-03-04' })
			]
		});

		expect(text(body)).toContain('Late: NOAA to 2 March, Argo to 4 March.');
	});

	it('draws the seas one under the other, each with its own number of the day', () => {
		const line = (key: string) => ({ key, name: key, first: '2031-01', values: [0.1, 0.2] });
		const facts = [{ ...today.facts[0], key: 'med', value: 1.25 }];
		const body = list({
			phase: 'answered',
			answer: [
				listed('seas', { facts, drawing: { kind: 'line', lines: [line('med'), line('carib')] } })
			]
		});

		expect(text(body)).toContain('Mediterranean +1.3 °C');
		expect(text(body)).toContain('2031 by month, against usual');
	});
});

describe('the page of one question', () => {
	const page = (initial?: ComponentProps<typeof WatchPage>['initial']) =>
		render(WatchPage, { props: { id: 'ocean-temperature', ...(initial ? { initial } : {}) } }).body;

	it('stands with its words and no value before anything is asked', () => {
		const body = text(page());

		for (const head of [
			'Through time',
			'Where it appears on Bathys',
			'How it is made',
			'What it cannot tell you',
			'Quote it, keep it',
			'Method and history'
		]) {
			expect(body).toContain(head);
		}
		expect(body).not.toContain('°C (');
	});

	it('shows no number while loading, empty or failed, and offers nothing to copy or save', () => {
		for (const phase of ['asking', 'empty', 'failed'] as const) {
			const body = page({ phase });

			expect(text(body)).not.toContain('20.00');
			expect(body.match(/<button[^>]*disabled/g)).toHaveLength(2);
		}
		expect(text(page({ phase: 'failed' }))).toContain('Try again');
	});

	it('puts the answer first and the page’s address into the citation', () => {
		const body = text(page({ phase: 'answered', answer }));

		expect(body).toContain('0.50 °C (0.9 °F) warmer than usual for 2 March, by 1971 to 2000.');
		expect(body).toContain('/data/watch/x.');
		expect(body).not.toContain('{address}');
		expect(body).not.toContain('{read}');
	});
});

describe('the choices of a page', () => {
	it('offers the baselines on the heatwaves alone', () => {
		const tabs = (id: 'marine-heatwaves' | 'places-today' | 'ocean-floats') =>
			text(render(WatchPage, { props: { id } }).body);

		expect(tabs('marine-heatwaves')).toContain('Against 1982–2011');
		expect(tabs('places-today')).not.toContain('Against 1982–2011');
		expect(tabs('ocean-floats')).not.toContain('Against 1982–2011');
	});
});

describe('a way to a science article', () => {
	it('is offered only where the article is built', () => {
		const to = '/science/temperature/el-nino';
		const links = (articles: string[]) =>
			render(WatchPage, { props: { id: 'el-nino', articles } }).body;

		expect(links([to])).toContain(`href="${to}"`);
		expect(links([])).not.toContain(`href="${to}"`);
	});
});

describe('a way to a figure’s page', () => {
	const hrefsOf = (figures: string[]) =>
		hrefs(render(WatchPage, { props: { id: 'el-nino', figures } }).body);

	it('is made only where the build has that page', () => {
		expect(hrefsOf(['el-nino-peru'])).toContain('/science/figures/el-nino-peru');
		expect(hrefsOf([])).not.toContain('/science/figures/el-nino-peru');
	});
});

describe('the ways in from Sources and credits', () => {
	it('names the questions without a request', () => {
		const body = render(WatchBlock).body;

		expect(hrefs(body)).toContain('/data/watch');
		expect(hrefs(body)).toContain('/data/watch/marine-heatwaves');
		expect(hrefs(body)).toContain('/data/watch/seas');
		expect(hrefs(body)).toContain('/data/watch/reef-heat');
	});

	it('marks the tab of the page it stands on', () => {
		expect(render(DataTabs, { props: { here: 'sources' } }).body).toMatch(
			/href="\/data"[^>]*aria-current="page"/
		);
	});
});
