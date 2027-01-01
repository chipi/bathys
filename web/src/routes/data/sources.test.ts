import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import type { Datasets } from '#lib/api.ts';
import type { Asked } from '#lib/components/ui/ask.ts';
import { datasets } from '../../../tests/fixtures/ocean.ts';
import { load } from './+page.server';
import Sources from './+page.svelte';
import { listed, type ShownDataset, type SnapshotDataset } from './snapshot.ts';

// The two entries test_datasets.py expects of the export.
const unread: SnapshotDataset = {
	provider: 'A',
	dataset_id: 'unread',
	title: null,
	licence: 'test licence',
	licence_url: null,
	credit_text: 'TEST DATA',
	landing_url: null,
	cadence: null,
	show: 'to_verify',
	show_basis: null,
	show_decided_on: null,
	retrieved_at: null
};
const sea: SnapshotDataset = {
	...unread,
	provider: 'B',
	dataset_id: 'sea',
	title: 'Sea',
	licence_url: 'https://example.org/licence',
	landing_url: 'https://example.org/sea',
	cadence: 'daily',
	show: 'yes',
	show_basis: 'BA-03',
	retrieved_at: '1999-03-05'
};

const answered = (answer: Datasets): Asked<Datasets> => ({ phase: 'answered', answer });
const page = (initial?: Asked<Datasets>, snapshot: ShownDataset[] = []) =>
	render(Sources, { props: { data: { snapshot, initial } } }).body;
const cells = (body: string) =>
	[...body.matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map((found) =>
		found[1]
			.replace(/<[^>]*>/g, ' ')
			.replace(/\s+/g, ' ')
			.trim()
	);
const text = (body: string) => body.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
const headings = (body: string) =>
	[...body.matchAll(/<th(?:\s[^>]*)?>(.*?)<\/th>/gs)].map((found) => found[1].trim());
const EMPTY = 'The list of datasets is not available yet.';

describe('the table of datasets', () => {
	it('is prerendered empty, with no request and no date of a route', () => {
		const fetch = vi.fn();
		vi.stubGlobal('fetch', fetch);

		const body = page();
		vi.unstubAllGlobals();

		expect(body).toContain(EMPTY);
		expect(cells(body)).toEqual([]);
		expect(body).not.toContain('1999');
		expect(fetch).not.toHaveBeenCalled();
	});

	it('shows what the route answers where there is no snapshot', () => {
		const body = page(answered(datasets));

		expect(cells(body)).toEqual(['TEST SEA', 'B', 'once a week', 'up to date to 4 Mar 1999']);
		expect(body).not.toContain(EMPTY);
	});

	it.each([
		['current', 'up to date', 'st-current'],
		['waiting', 'waiting for B', 'st-late'],
		['delayed', 'update delayed', 'st-late'],
		['unavailable', 'unavailable', 'st-down']
	] as const)('says of a %s source “%s”', (status, words, mark) => {
		const [held] = datasets.datasets;
		const body = page(answered({ datasets: [{ ...held, status }] }));

		expect(cells(body)[3]).toBe(`${words} to 4 Mar 1999`);
		expect(body).toContain(mark);
	});

	it('gives only the newest day where a source cannot be late', () => {
		const [held] = datasets.datasets;
		const body = page(answered({ datasets: [{ ...held, status: null, asks: 'edition' }] }));

		expect(cells(body).slice(2)).toEqual(['with a new edition', 'to 4 Mar 1999']);
		expect(body).not.toContain('class="st ');
	});

	it.each([
		['weekly', 'once a week'],
		['twice-weekly', 'twice a week'],
		['quarterly', 'four times a year'],
		[null, 'not again']
	] as const)('says how often it asks: %s', (asks, words) => {
		const [held] = datasets.datasets;

		expect(cells(page(answered({ datasets: [{ ...held, asks }] })))[2]).toBe(words);
		expect(cells(page(answered({ datasets: [{ ...held, asks }] }), [sea]))[3]).toBe(
			`daily we ask ${words}`
		);
	});

	it('keeps the line where the route gives nothing or fails, and offers a retry', () => {
		const none = page(answered({ datasets: [] }));
		const failed = page({ phase: 'failed' });

		expect(none).toContain(EMPTY);
		expect(none).not.toContain('<td');
		expect(failed).toContain(EMPTY);
		expect(failed).toContain('Try again');
	});

	it('lists only the snapshot entries that may be shown, with freshness from the route', () => {
		const snapshot = listed({ 'datasets.json': [unread, sea] });
		const body = page(answered(datasets), snapshot);

		expect(cells(body)).toEqual([
			'Sea',
			'B',
			'test licence ↗',
			'daily we ask once a week',
			'up to date to 4 Mar 1999',
			'provider ↗'
		]);
		expect(body).toContain('href="https://example.org/sea"');
	});

	it('leaves freshness unavailable for a snapshot entry the route omits', () => {
		const body = page(answered({ datasets: [] }), [sea]);

		expect(cells(body).slice(3, 5)).toEqual(['daily', 'unavailable']);
	});

	it('reads no snapshot where the file is not there', () => {
		expect(listed({})).toEqual([]);
		expect(load()).toEqual({ snapshot: [] });
	});

	it('dates freshness by the newest day held, not by the retrieval or the period’s end', () => {
		const [held] = datasets.datasets;
		const slow = {
			...held,
			status: 'waiting' as const,
			period_end: '1999-12-31',
			retrieved_at: '1999-09-09T00:00:00Z'
		};

		for (const snapshot of [[], [sea]]) {
			const body = page(answered({ datasets: [slow] }), snapshot);

			expect(text(body)).toContain('waiting for B to 4 Mar 1999');
			expect(body).not.toContain('31 Dec');
			expect(body).not.toContain('9 Sept');
			expect(body).not.toContain('9 Sep');
		}
	});

	it('says a slow source’s day is the newest published, so that its age is no fault', () => {
		const [held] = datasets.datasets;
		const body = page(answered({ datasets: [{ ...held, slow: true }] }));

		expect(cells(body)[3]).toBe('up to date newest published: 4 Mar 1999');
	});

	it('says retrieved where the route gives no day', () => {
		const [held] = datasets.datasets;
		const body = page(answered({ datasets: [{ ...held, newest_day: null }] }));

		expect(text(body)).toContain('up to date retrieved 5 Mar 1999');
	});

	it('has the columns the route can fill, and promises no more, without a snapshot', () => {
		const body = page(answered(datasets));

		expect(headings(body)).toEqual(['Source', 'Provider', 'We ask', 'Freshness']);
		expect(cells(body)).toHaveLength(4);
		expect(body).not.toMatch(/licence|where to get it|not listed/);
	});

	it('has all six columns and the whole promise with one', () => {
		const body = page(answered(datasets), [sea]);

		expect(headings(body)).toEqual([
			'Source',
			'Provider',
			'Licence',
			'Published, we ask',
			'Freshness',
			'Get it'
		]);
		expect(body).toContain('under which licence, and where to get it');
	});
});

describe('how each dataset is cited', () => {
	const cited: SnapshotDataset = {
		...sea,
		dataset_id: 'Sea_v2.1',
		credit_text: 'Cite the sea so.'
	};

	it('gives each shown dataset its citation, under a stable id', () => {
		const other = { ...sea, dataset_id: 'ice', credit_text: 'Cite the ice so.' };
		const body = page(undefined, listed({ 'datasets.json': [cited, other] }));

		expect(body).toMatch(/<section[^>]*id="cite"/);
		expect(text(body)).toContain('How each dataset is cited');
		expect(body).toMatch(/<p[^>]*id="cite-sea-v2-1"[^>]*>.*?Cite the sea so\./s);
		expect(body).toMatch(/<p[^>]*id="cite-ice"[^>]*>.*?Cite the ice so\./s);
	});

	it('has no section without a snapshot', () => {
		const body = page(answered(datasets));

		expect(body).not.toContain('id="cite');
		expect(text(body)).not.toContain('How each dataset is cited');
	});

	it('prints no citation of an entry that may not be shown', () => {
		for (const show of ['to_verify', 'conditional', 'no'] as const) {
			const held = { ...unread, show, credit_text: 'Held back.' };
			const body = page(undefined, listed({ 'datasets.json': [held, cited] }));

			expect(body).not.toContain('Held back.');
			expect(body).not.toContain('id="cite-unread"');
		}
	});
});
