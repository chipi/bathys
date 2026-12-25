import { afterEach, describe, expect, it, vi } from 'vitest';
import { oceanEvent, placeTimeline } from './api';

function answer(status: number, body: unknown = {}) {
	const fetch = vi.fn<typeof globalThis.fetch>(
		async () => new Response(JSON.stringify(body), { status })
	);
	vi.stubGlobal('fetch', fetch);
	return fetch;
}

const stay = new AbortController().signal;

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('oceanEvent', () => {
	it('gives null for an event the server does not have', async () => {
		answer(404);
		await expect(oceanEvent('x', stay)).resolves.toBeNull();
	});

	it('throws for every other failure', async () => {
		answer(503);
		await expect(oceanEvent('x', stay)).rejects.toThrow('503');
	});

	it('keeps an id inside its own path segment', async () => {
		const fetch = answer(200);
		await oceanEvent('a/b?c', stay);
		expect(fetch.mock.calls[0][0]).toBe('/api/app/ocean/events/a%2Fb%3Fc?baseline=1982-2011');
	});
});

describe('placeTimeline', () => {
	it('throws when there is no timeline, 404 included', async () => {
		answer(404);
		await expect(placeTimeline('x', stay)).rejects.toThrow('404');
	});
});
