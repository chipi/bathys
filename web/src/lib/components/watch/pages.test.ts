import type { ComponentProps } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import type { Answer, Today } from '#lib/watch/types.ts';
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
	facts: [{ key: 'anomaly', value: 0.5, unit: 'degC', day: '2031-03-02', subject: '' }],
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
		text: 'Bathys. Made up. {address}.',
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

describe('the list of what we watch', () => {
	it('names and links only the questions that have an answer, with no request and no number', () => {
		const fetch = vi.fn();
		vi.stubGlobal('fetch', fetch);
		const body = render(WatchList).body;
		vi.unstubAllGlobals();

		expect(hrefs(body)).toEqual(['/data/watch/ocean-temperature', '/data/watch/marine-heatwaves']);
		expect(text(body)).not.toMatch(/\d/);
		expect(fetch).not.toHaveBeenCalled();
	});

	it('says of each row whether it is loading, empty or failed', () => {
		const body = render(WatchList, {
			props: {
				initial: {
					'ocean-temperature': { phase: 'asking' },
					'marine-heatwaves': { phase: 'empty' }
				}
			}
		}).body;

		expect(text(body)).toContain('Loading the newest day.');
		expect(text(body)).toContain('No day is held yet.');
		const failed = render(WatchList, {
			props: { initial: { 'ocean-temperature': { phase: 'failed' } } }
		}).body;
		expect(text(failed)).toContain('The day’s data could not be loaded. Try again');
	});

	it('gives an answer with its day, and says late once, over the list', () => {
		const late = { ...today, state: 'late' as const };
		const body = render(WatchList, {
			props: { initial: { 'ocean-temperature': { phase: 'answered', answer: late } } }
		}).body;

		expect(text(body)).toContain('20.00 °C');
		expect(text(body)).toContain('To 2 March');
		expect(text(body).match(/Late:/g)).toHaveLength(1);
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

		expect(body).toContain('0.50 °C (0.9 °F) warmer than usual for 2 March.');
		expect(body).toContain('/data/watch/x.');
		expect(body).not.toContain('{address}');
	});
});

describe('the ways in from Sources and credits', () => {
	it('names the questions without a request', () => {
		const body = render(WatchBlock).body;

		expect(hrefs(body)).toContain('/data/watch');
		expect(hrefs(body)).toContain('/data/watch/marine-heatwaves');
		expect(hrefs(body)).not.toContain('/data/watch/reef-heat');
	});

	it('marks the tab of the page it stands on', () => {
		expect(render(DataTabs, { props: { here: 'sources' } }).body).toMatch(
			/href="\/data"[^>]*aria-current="page"/
		);
	});
});
