import { afterEach, describe, expect, it, vi } from 'vitest';
import { fixture } from '#lib/dayfile/fixture.ts';
import { createDayLayer, type DayLayer } from './daylayer.ts';

const REV = '0123456789abcdef';
const record = {
	id: 7,
	credit_text: 'credit',
	licence: 'licence',
	source_url: 'https://example.org',
	dataset_id: 'oisst',
	dataset_version: '2.1',
	variables: ['sst'],
	file_name: 'a.nc',
	product_state: 'final'
};

interface Platform {
	last?: string;
	days?: number;
	one?: number;
	file?: number;
	state?: 'current' | 'late';
	evidence?: object[];
	held?: 'current' | 'unavailable';
}

// The three routes over one platform, which a test may change between two choices.
function platform(with_: Platform = {}) {
	const set = { last: '1999-03-04', ...with_ };
	const asked: { path: string; signal: AbortSignal }[] = [];
	const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
	vi.stubGlobal('fetch', async (url: string, { signal }: { signal: AbortSignal }) => {
		const path = url.replace('/api/app/ocean', '');
		// As fetch does: an aborted signal sends nothing.
		signal.throwIfAborted();
		asked.push({ path, signal });
		if (path === '/days') {
			const held = set.held !== 'unavailable';
			const day = held ? set.last : null;
			const state = set.held ?? 'current';
			return json({ state, first_day: day, last_day: day, missing: [] }, set.days);
		}
		if (path.startsWith('/days/')) {
			const answer = {
				day: set.last,
				rev: REV,
				evidence_id: 7,
				product_state: 'final',
				state: set.state ?? 'current',
				evidence: set.evidence ?? [record]
			};
			return json(answer, set.one);
		}
		// The fixture is of 4 March 1999; another day gets its stamp.
		return new Response(stamped(set.last), { status: set.file ?? 200 });
	});
	return { set, asked, paths: () => asked.map((a) => a.path) };
}

let plain: ArrayBuffer;
function stamped(day: string): ArrayBuffer {
	const copy = new Uint8Array(plain.slice(0));
	new DataView(copy.buffer).setUint32(12, Number(day.replaceAll('-', '')), true);
	return copy.buffer;
}

async function ready() {
	const stream = new Blob([fixture()]).stream().pipeThrough(new DecompressionStream('gzip'));
	plain = await new Response(stream).arrayBuffer();
	const told: DayLayer[] = [];
	const layer = createDayLayer((next) => told.push(next));
	const settled = () =>
		vi.waitFor(() => {
			expect(told.at(-1)!.phase).not.toBe('asking');
			return told.at(-1)!;
		});
	return { told, layer, settled };
}

afterEach(() => vi.unstubAllGlobals());

describe('a day layer', () => {
	it('asks the days, then the newest day, then its file', async () => {
		const { paths } = platform({ state: 'late' });
		const { told, layer, settled } = await ready();

		layer.choose('sst');

		expect(told[0]).toEqual({ phase: 'asking', variable: 'sst' });
		const shown = await settled();
		expect(paths()).toEqual(['/days', '/days/1999-03-04', `/day-files/1999-03-04?rev=${REV}`]);
		expect(shown).toMatchObject({ phase: 'shown', variable: 'sst', state: 'late', record });
		expect(shown).toMatchObject({ day: { day: '1999-03-04', cols: 1440 } });
	});

	it('asks a named day straight for its record', async () => {
		const { set, paths } = platform();
		const { layer, settled } = await ready();
		set.last = '1999-03-02';

		layer.choose('sst', '1999-03-02');

		expect((await settled()).phase).toBe('shown');
		expect(paths()).toEqual(['/days/1999-03-02', `/day-files/1999-03-02?rev=${REV}`]);
	});

	it('aborts the fetch of an older day when another is chosen', async () => {
		const { asked } = platform();
		const { told, layer, settled } = await ready();

		layer.choose('sst', '1999-03-04');
		layer.choose('sst', '1999-03-04');

		await settled();
		expect(asked[0].signal.aborted).toBe(true);
		expect(told.filter((s) => s.phase === 'shown')).toHaveLength(1);
	});

	it('aborts the older choice and never tells its answer', async () => {
		const { asked } = platform();
		const { told, layer, settled } = await ready();

		layer.choose('sst');
		layer.choose('anom');

		await settled();
		expect(asked[0].signal.aborted).toBe(true);
		expect(told.filter((s) => s.phase === 'shown').map((s) => s.variable)).toEqual(['anom']);
	});

	it('tells nothing more once switched off', async () => {
		const { asked } = platform();
		const { told, layer } = await ready();

		layer.choose('sst');
		layer.choose(null);
		await new Promise((r) => setTimeout(r, 20));

		expect(told.at(-1)).toEqual({ phase: 'off' });
		expect(asked[0].signal.aborted).toBe(true);
		expect(asked).toHaveLength(1);
	});

	it('keeps three decoded days and no more', async () => {
		const { set, paths } = platform();
		const { layer, settled } = await ready();
		const see = async (last: string) => {
			set.last = last;
			layer.choose('sst');
			await settled();
		};
		const files = () => paths().filter((p) => p.startsWith('/day-files/')).length;

		for (const day of ['1999-03-01', '1999-03-02', '1999-03-03', '1999-03-01']) await see(day);
		expect(files()).toBe(3);
		await see('1999-03-04');
		await see('1999-03-01');
		expect(files()).toBe(4);
		await see('1999-03-02');
		expect(files()).toBe(5);
	});

	it.each([
		['nothing is held or cleared', { held: 'unavailable' as const }, 'notServed', 1],
		['the values have no evidence record', { evidence: [] }, 'notServed', 2],
		['the day is not held', { one: 404 }, 'noValue', 2],
		['the file is not held', { file: 404 }, 'noValue', 3],
		['the days cannot be read', { days: 503 }, 'failed', 1],
		['the file cannot be read', { file: 503 }, 'failed', 3],
		['a request fails', { one: 500 }, 'failed', 2]
	])('shows no value where %s', async (_, with_, phase, calls) => {
		const { paths } = platform(with_);
		const { layer, settled } = await ready();

		layer.choose('anom');

		expect(await settled()).toEqual({ phase, variable: 'anom' });
		expect(paths()).toHaveLength(calls);
	});

	it('refuses a file of another day than the one asked for', async () => {
		platform();
		const { layer, settled } = await ready();
		plain = stamped('1999-03-05');
		vi.stubGlobal(
			'fetch',
			((was) => async (url: string, init: RequestInit) =>
				url.includes('/day-files/') ? new Response(plain) : was(url, init))(fetch)
		);

		layer.choose('sst');

		expect((await settled()).phase).toBe('failed');
	});
});

it('hands the globe a day without the values its file declares invalid', async () => {
	platform();
	const { layer, told, settled } = await ready();

	layer.choose('anom');
	await settled();

	const shown = told.at(-1)!;
	expect(shown.phase === 'shown' && shown.day.outOfRange?.some(Boolean)).toBe(true);
});
