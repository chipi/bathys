import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import type { Datasets } from '#lib/api.ts';
import type { Asked } from '#lib/components/ui/ask.ts';
import { datasets } from '../../../tests/fixtures/ocean.ts';
import { load } from './+page';
import Sources from './+page.svelte';
import { listed, type SnapshotDataset } from './snapshot.ts';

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
const page = (initial?: Asked<Datasets>, snapshot: SnapshotDataset[] = []) =>
	render(Sources, { props: { data: { snapshot, initial } } }).body;
const cells = (body: string) =>
	[...body.matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map((found) =>
		found[1]
			.replace(/<[^>]*>/g, ' ')
			.replace(/\s+/g, ' ')
			.trim()
	);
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

		expect(cells(body)).toEqual([
			'sea',
			'B',
			'not listed',
			'not listed',
			'current 5 Mar 1999',
			'not listed'
		]);
		expect(body).not.toContain(EMPTY);
	});

	it('marks a late and an unavailable source', () => {
		for (const state of ['late', 'unavailable'] as const) {
			const [held] = datasets.datasets;
			const body = page(answered({ datasets: [{ ...held, state }] }));

			expect(cells(body)[4]).toBe(`${state} 5 Mar 1999`);
		}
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
			'daily',
			'current 5 Mar 1999',
			'provider ↗'
		]);
		expect(body).toContain('href="https://example.org/sea"');
	});

	it('leaves freshness unavailable for a snapshot entry the route omits', () => {
		const body = page(answered({ datasets: [] }), [sea]);

		expect(cells(body)[4]).toBe('unavailable');
	});

	it('reads no snapshot where the file is not there', () => {
		expect(listed({})).toEqual([]);
		expect(load()).toEqual({ snapshot: [] });
	});
});
