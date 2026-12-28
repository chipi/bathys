import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { start } from './send.ts';

const touched: string[] = [];
const posted: { url: string; init: RequestInit }[] = [];
let send: (error: unknown) => void;

const watched = (name: string) =>
	new Proxy(
		{},
		{
			get(_, key) {
				touched.push(`${name}.${String(key)}`);
				return () => null;
			}
		}
	);

beforeAll(() => {
	vi.stubGlobal('localStorage', watched('localStorage'));
	vi.stubGlobal('sessionStorage', watched('sessionStorage'));
	vi.stubGlobal('indexedDB', watched('indexedDB'));
	vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
		posted.push({ url, init });
		return new Response('{}');
	});
	send = start({
		environment: 'test',
		release: 'bathys@abc1234+sample',
		page: () => 'https://x.test/atlas?q=secretword#part',
		agent: () => 'an agent'
	});
});

afterAll(() => vi.unstubAllGlobals());

const items = () =>
	posted.map(({ init }) => {
		const lines = String(init.body).split('\n');
		return lines.slice(1).map((line) => JSON.parse(line));
	});

async function sentFor(error: unknown) {
	const before = posted.length;
	send(error);
	await new Promise((done) => setTimeout(done, 50));
	return items().slice(before);
}

describe('the error report', () => {
	it('goes to the site’s own path, without cookies and without a referrer', async () => {
		await sentFor(new Error('one https://x.test/a?q=secretword'));

		expect(posted[0].url).toBe('/e/');
		expect(posted[0].init.credentials).toBe('omit');
		expect(posted[0].init.referrerPolicy).toBe('no-referrer');
	});

	it('holds these fields and no others, with every address cut', async () => {
		const [[header, event]] = await sentFor(new Error('two /b?q=secretword'));

		expect(header.type).toBe('event');
		expect(Object.keys(event).sort()).toEqual([
			'environment',
			'event_id',
			'exception',
			'level',
			'platform',
			'release',
			'request',
			'sdk',
			'timestamp'
		]);
		expect(event.request).toEqual({
			url: 'https://x.test/atlas',
			headers: { 'User-Agent': 'an agent' }
		});
		expect(event.release).toBe('bathys@abc1234+sample');
		expect(event.environment).toBe('test');
		expect(event.sdk.settings.infer_ip).toBe('never');
		expect(event.exception.values[0].value).toBe('two /b');
		expect(posted.map(({ init }) => String(init.body)).join()).not.toContain('secretword');
	});

	it('sends no session, and reads and writes no storage', async () => {
		await sentFor(new Error('three'));

		const types = items().flatMap((lines) => lines.filter((l) => l.type).map((l) => l.type));
		expect([...new Set(types)]).toEqual(['event']);
		expect(touched).toEqual([]);
	});

	it('leaves out what is known noise', async () => {
		const extension = new Error('from an extension');
		extension.stack =
			'Error: from an extension\n    at f (chrome-extension://abcdef/content.js:1:1)';
		const aborted = new DOMException('The user aborted a request.', 'AbortError');

		for (const noise of [
			extension,
			aborted,
			new Error('ResizeObserver loop limit exceeded'),
			'Script error.'
		]) {
			expect(await sentFor(noise)).toEqual([]);
		}
	});

	// Last: it puts a new client in the place of the one above.
	it('sends nothing while the reader is opted out, though the client stands', async () => {
		let allowed = true;
		send = start({ environment: 'test', release: 'r', page: () => '', allowed: () => allowed });

		expect(await sentFor(new Error('four'))).toHaveLength(1);
		allowed = false;
		expect(await sentFor(new Error('five'))).toEqual([]);
	});
});
