import { afterEach, describe, expect, it, vi } from 'vitest';
import { datasets, series, today } from '../../tests/fixtures/ocean.ts';
import { figureSeries, heldDatasets, oceanSeries, oceanToday } from './api.ts';

const stay = new AbortController().signal;

function answer(body: unknown) {
	vi.stubGlobal('fetch', async () => new Response(JSON.stringify(body)));
}

afterEach(() => vi.unstubAllGlobals());

const [figure] = today.figures;
const [record] = today.evidence;
const [point] = series.points;
const [held] = datasets.datasets;
const without = (from: object, field: string) =>
	Object.fromEntries(Object.entries(from).filter(([name]) => name !== field));

const WRONG = [{}, [], 'a string', null, 7];

const CALLERS = [
	{
		name: 'oceanToday',
		call: () => oceanToday(stay),
		right: today,
		wrong: [
			{ ...today, figures: undefined },
			{ ...today, evidence: undefined },
			{ ...today, figures: [null] },
			...['key', 'value', 'state', 'as_of', 'evidence_id', 'baseline', 'delta', 'err'].map(
				(field) => ({ ...today, figures: [without(figure, field)] })
			),
			{ ...today, figures: [{ ...figure, value: '18.5' }] },
			{ ...today, figures: [{ ...figure, as_of: 'yesterday' }] },
			...['id', 'source_url', 'variables', 'file_name'].map((field) => ({
				...today,
				evidence: [without(record, field)]
			}))
		]
	},
	{
		name: 'oceanSeries',
		call: () => oceanSeries('sst_global', {}, stay),
		right: series,
		wrong: [
			{ ...series, points: undefined },
			{ ...series, evidence: undefined },
			{ ...series, step: 'week' },
			{ ...series, points: [null] },
			...['day', 'value', 'evidence_id'].map((field) => ({
				...series,
				points: [without(point, field)]
			})),
			{ ...series, points: [{ ...point, day: 'soon' }] },
			{ ...series, evidence: [without(record, 'credit_text')] }
		]
	},
	{
		name: 'heldDatasets',
		call: () => heldDatasets(stay),
		right: datasets,
		wrong: [
			{ datasets: {} },
			{ datasets: [null] },
			...['provider', 'dataset_id', 'retrieved_at', 'period_end', 'state'].map((field) => ({
				datasets: [without(held, field)]
			})),
			{ datasets: [{ ...held, retrieved_at: 'then' }] }
		]
	}
];

describe.each(CALLERS)('$name', ({ call, right, wrong }) => {
	it('takes the answer of the route', async () => {
		answer(right);

		await expect(call()).resolves.toEqual(right);
	});

	it('fails on a 200 of another shape', async () => {
		for (const body of [...WRONG, ...wrong]) {
			answer(body);

			await expect(call(), JSON.stringify(body)).rejects.toThrow('shape');
		}
	});
});

describe('an answer with nothing in it', () => {
	it('is still an answer', async () => {
		answer({ baseline: '1982-2011', figures: [], evidence: [] });
		await expect(oceanToday(stay)).resolves.toBeDefined();
		answer({ datasets: [{ ...held, period_end: null }] });
		await expect(heldDatasets(stay)).resolves.toBeDefined();
	});
});

describe('the series of a figure (route 28)', () => {
	const right = {
		rev: '0123456789abcdef',
		data: {
			first: '1982-01-01',
			last: '1982-01-02',
			dates: ['1982-01-01', '1982-01-02'],
			series: { ocean: [1, null] },
			preliminary: []
		},
		evidence: today.evidence
	};

	it('takes the answer of the route and no answer of another shape', async () => {
		answer(right);
		expect(await figureSeries('sea-surface-years', stay)).toEqual(right);
		for (const wrong of [
			...WRONG,
			{ ...right, evidence: [] },
			{ ...right, data: { ...right.data, series: { ocean: [1] } } },
			{ ...right, data: { ...right.data, dates: undefined } }
		]) {
			answer(wrong);
			await expect(figureSeries('sea-surface-years', stay)).rejects.toThrow();
		}
	});
});
