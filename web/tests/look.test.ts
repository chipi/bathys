import { createServer } from 'node:net';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { freePort, outFolder, parse, shotName } from '../scripts/look.mjs';

describe('the page looker', () => {
	it('takes pages and widths, two widths when none is named', () => {
		expect(parse(['/', '/data'])).toMatchObject({ pages: ['/', '/data'], widths: [1440, 390] });
		expect(parse(['/globe', '--width', '800', '--scheme', 'dark', '--wait', 'h1'])).toMatchObject({
			widths: [800],
			scheme: 'dark',
			wait: 'h1'
		});
	});

	it.each([
		[[]],
		[['data']],
		[['/', '--width', 'wide']],
		[['/', '--scheme', 'sepia']],
		[['/', '--depth', '1']]
	])('refuses %j', (argv) => {
		expect(() => parse(argv)).toThrow();
	});

	it('has no default folder and takes none under /tmp', () => {
		expect(() => outFolder(undefined)).toThrow(/LOOK_OUT/);
		expect(() => outFolder('/tmp')).toThrow(/tmp/);
		expect(() => outFolder('/tmp/shots')).toThrow(/tmp/);
		// A path that only reaches /tmp once it is resolved; true on every system, unlike /private/tmp.
		expect(() => outFolder('/tmp/a/../shots')).toThrow(/tmp/);
		const own = join(import.meta.dirname, 'shots');
		expect(outFolder(own)).toBe(own);
	});

	it('finds a port that can be listened on', async () => {
		const port = await freePort();
		const server = createServer();
		await new Promise<void>((done, failed) => {
			server.on('error', failed);
			server.listen(port, '127.0.0.1', done);
		});
		server.close();
	});

	it('names a screenshot by page, width and scheme', () => {
		expect(shotName('/', 390, undefined)).toBe('home-390.png');
		expect(shotName('/atlas/place/x?tier=2', 1440, 'dark')).toBe(
			'atlas-place-x-tier-2-1440-dark.png'
		);
	});
});
