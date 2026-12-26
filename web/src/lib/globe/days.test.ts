import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	addressFor,
	createHeld,
	dateFrom,
	gaps,
	layerFrom,
	month,
	nearest,
	step,
	type Held
} from './days.ts';

const days = ['2020-01-01', '2020-01-02', '2020-01-05', '2020-02-06', '2020-03-31', '2020-05-01'];

afterEach(() => vi.unstubAllGlobals());

describe('stepping through the held days', () => {
	it('skips a gap, and stops at both ends', () => {
		expect(step(days, '2020-01-02', 1)).toBe('2020-01-05');
		expect(step(days, '2020-01-05', -1)).toBe('2020-01-02');
		expect(step(days, '2020-01-03', 1)).toBe('2020-01-05');
		expect(step(days, '2020-01-01', -1)).toBeNull();
		expect(step(days, '2020-05-01', 1)).toBeNull();
	});

	it('jumps a month to a held day, never standing still', () => {
		expect(month(days, '2020-01-05', 1)).toBe('2020-02-06');
		expect(month(days, '2020-02-06', -1)).toBe('2020-01-05');
		// 31 March less a month is the last day of February.
		expect(month(days, '2020-03-31', -1)).toBe('2020-02-06');
		expect(month(days, '2020-05-01', 1)).toBeNull();
		expect(month(days, '2020-01-02', -1)).toBe('2020-01-01');
		expect(month(days, '2020-01-01', -1)).toBeNull();
		expect(month(days, '2020-03-31', 1)).toBe('2020-05-01');
	});

	it('takes the nearest held day to any day', () => {
		expect(nearest(days, '2020-01-03')).toBe('2020-01-02');
		expect(nearest(days, '2020-01-04')).toBe('2020-01-05');
		expect(nearest(days, '2019-01-01')).toBe('2020-01-01');
		expect(nearest(days, '2027-01-01')).toBe('2020-05-01');
	});

	it('names the gaps as days from the first held one', () => {
		expect(gaps(['2020-01-01', '2020-01-02', '2020-01-05', '2020-01-06'])).toEqual([
			{ from: 2, to: 3 }
		]);
	});
});

describe('the address', () => {
	const at = (date: string | null, layer: 'sst' | 'anom' | null, newest = '2020-05-01') =>
		addressFor(new URL('https://x.test/globe?hero=reef'), date, layer, newest).search;

	it('carries a day and reads it back', () => {
		const search = at('2020-01-05', 'sst');

		expect(search).toBe('?hero=reef&date=2020-01-05');
		expect(dateFrom(search)).toBe('2020-01-05');
		expect(layerFrom(search)).toBeNull();
		expect(layerFrom(at('2020-01-05', 'anom'))).toBe('anom');
	});

	it('omits the newest day, and everything with no layer on', () => {
		expect(at('2020-05-01', 'anom')).toBe('?hero=reef');
		expect(at(null, 'anom')).toBe('?hero=reef');
		expect(at('2020-01-05', null)).toBe('?hero=reef');
	});

	it('ignores what is no day', () => {
		for (const search of ['', '?date=yesterday', '?date=2020-02-30', '?date=2020-1-5']) {
			expect(dateFrom(search), search).toBeNull();
		}
	});
});

describe('the list of held days', () => {
	function platform(answer: (from: string | null, to: string | null) => [object, number?]) {
		const asked: string[] = [];
		vi.stubGlobal('fetch', async (url: string) => {
			asked.push(url);
			const query = new URL(url, 'https://x.test').searchParams;
			const [body, status] = answer(query.get('from'), query.get('to'));
			return new Response(JSON.stringify(body), { status });
		});
		return asked;
	}
	const window = (first: string | null, last: string | null, missing: string[] = []) => ({
		state: first ? 'current' : 'unavailable',
		first_day: first,
		last_day: last,
		missing
	});
	async function list() {
		const told: Held[] = [];
		createHeld((next) => told.push(next)).load();
		await vi.waitFor(() => expect(told.at(-1)!.phase).not.toBe('asking'));
		return told.at(-1)!;
	}

	it('asks the newest window, then every earlier one back to 2020', async () => {
		const asked = platform((from) =>
			from === null
				? [window('2021-12-30', '2022-01-02', ['2021-12-31'])]
				: from === '2020-01-02'
					? [window('2020-12-30', '2020-12-30')]
					: [window(null, null)]
		);

		expect(await list()).toEqual({
			phase: 'held',
			days: ['2020-12-30', '2021-12-30', '2022-01-01', '2022-01-02']
		});
		// Newest 2022-01-02: its own window is 366 days, and so is each earlier one, down to 2020.
		expect(asked).toEqual([
			'/api/app/ocean/days',
			'/api/app/ocean/days?from=2020-01-02&to=2021-01-01',
			'/api/app/ocean/days?from=2020-01-01&to=2020-01-01'
		]);
	});

	it('gives no days where none is served, or where they cannot be read', async () => {
		platform(() => [window(null, null)]);
		expect(await list()).toEqual({ phase: 'notServed' });
		platform(() => [{}, 503]);
		expect(await list()).toEqual({ phase: 'failed' });
		platform(() => [{}, 500]);
		expect(await list()).toEqual({ phase: 'failed' });
	});
});
