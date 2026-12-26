import { afterEach, describe, expect, it, vi } from 'vitest';
import { dayFile, heldDays, oneDay } from '../api';
import { fixture } from './fixture';

function answer(status: number, body: BodyInit = '{}') {
	const fetch = vi.fn<typeof globalThis.fetch>(async () => new Response(body, { status }));
	vi.stubGlobal('fetch', fetch);
	return fetch;
}

const stay = new AbortController().signal;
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
const held = {
	state: 'late',
	first_day: '2020-01-01',
	last_day: '2020-01-03',
	missing: ['2020-01-02']
};
const single = {
	day: '2020-01-03',
	rev: REV,
	evidence_id: 7,
	product_state: null,
	state: 'current',
	evidence: [record]
};

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('heldDays', () => {
	it('asks for the window and gives the answer', async () => {
		const fetch = answer(200, JSON.stringify(held));

		await expect(heldDays({ from: '2020-01-01', to: '2020-01-03' }, stay)).resolves.toEqual(held);
		expect(fetch.mock.calls[0][0]).toBe('/api/app/ocean/days?from=2020-01-01&to=2020-01-03');
	});

	it('gives "unavailable" for a 503 and throws for another failure or shape', async () => {
		answer(503);
		await expect(heldDays({}, stay)).resolves.toBe('unavailable');
		answer(500);
		await expect(heldDays({}, stay)).rejects.toThrow('500');
		answer(200, JSON.stringify({ ...held, missing: null }));
		await expect(heldDays({}, stay)).rejects.toThrow('shape');
	});
});

describe('oneDay', () => {
	it('gives the revision and the evidence', async () => {
		const fetch = answer(200, JSON.stringify(single));

		await expect(oneDay('2020-01-03', stay)).resolves.toEqual(single);
		expect(fetch.mock.calls[0][0]).toBe('/api/app/ocean/days/2020-01-03');
	});

	it('tells a day not held from a platform that cannot read', async () => {
		answer(404);
		await expect(oneDay('2020-01-03', stay)).resolves.toBe('not held');
		answer(503);
		await expect(oneDay('2020-01-03', stay)).resolves.toBe('unavailable');
	});

	it('refuses an answer of another shape', async () => {
		for (const wrong of [{ rev: '../x' }, { evidence: null }, { state: 'unavailable' }]) {
			answer(200, JSON.stringify({ ...single, ...wrong }));
			await expect(oneDay('2020-01-03', stay)).rejects.toThrow('shape');
		}
	});
});

describe('dayFile', () => {
	it('gives the bytes of one revision', async () => {
		const fetch = answer(200, fixture());

		const got = await dayFile('1999-03-04', REV, stay);

		expect(got).toEqual(fixture());
		expect(fetch.mock.calls[0][0]).toBe(`/api/app/ocean/day-files/1999-03-04?rev=${REV}`);
	});

	it('tells a day not held from a platform that cannot read', async () => {
		answer(404);
		await expect(dayFile('1999-03-04', REV, stay)).resolves.toBe('not held');
		answer(503);
		await expect(dayFile('1999-03-04', REV, stay)).resolves.toBe('unavailable');
	});

	it('throws for another failure, and for a page served in place of the file', async () => {
		answer(502);
		await expect(dayFile('1999-03-04', REV, stay)).rejects.toThrow('502');
		answer(200, '<!doctype html>');
		await expect(dayFile('1999-03-04', REV, stay)).rejects.toThrow('shape');
	});
});
