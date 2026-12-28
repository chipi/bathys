// Screenshots of pages at given widths, from a dev server this script starts and stops.
//
//   LOOK_OUT=<folder> node web/scripts/look.mjs / /data --width 1440 --width 390 \
//     [--selector CSS] [--scheme dark|light] [--wait CSS]
//
// The content is the one `make body` names, or BATHYS_CONTENT_DIR. Pages that ask for data reach the
// API of `make serve` when it runs. Needs the repository's Playwright (make mockup-install).

import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, realpathSync } from 'node:fs';
import { createServer } from 'node:net';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { REPO } from './roots.mjs';

const USAGE =
	'usage: LOOK_OUT=<folder> look.mjs PAGE... [--width N]... [--selector CSS] [--scheme dark|light] [--wait CSS]';

/** @param {string[]} argv */
export function parse(argv) {
	const { values, positionals } = parseArgs({
		args: argv,
		allowPositionals: true,
		options: {
			width: { type: 'string', multiple: true, default: ['1440', '390'] },
			selector: { type: 'string' },
			scheme: { type: 'string' },
			wait: { type: 'string' }
		}
	});
	const widths = values.width.map(Number);
	if (!positionals.length || positionals.some((page) => !page.startsWith('/'))) {
		throw new Error(`look: a page is a path that starts with /. ${USAGE}`);
	}
	if (widths.some((width) => !Number.isInteger(width) || width <= 0)) {
		throw new Error(`look: a width is a whole number of pixels. ${USAGE}`);
	}
	if (values.scheme && !['dark', 'light'].includes(values.scheme)) {
		throw new Error(`look: a scheme is dark or light. ${USAGE}`);
	}
	return {
		pages: positionals,
		widths,
		selector: values.selector,
		scheme: /** @type {'dark' | 'light' | undefined} */ (values.scheme),
		wait: values.wait
	};
}

/** The path with its links followed, as far as it exists. @param {string} path @returns {string} */
function real(path) {
	try {
		return realpathSync(path);
	} catch {
		const above = dirname(path);
		return above === path ? path : join(real(above), path.slice(above.length));
	}
}

/**
 * The folder the screenshots go to; there is no default, and none under /tmp.
 * @param {string | undefined} given
 */
export function outFolder(given) {
	if (!given) throw new Error(`look: set LOOK_OUT to the folder for the screenshots. ${USAGE}`);
	const folder = resolve(given);
	const temp = real('/tmp');
	for (const path of [folder, real(folder)]) {
		if (['/tmp', temp].some((top) => path === top || path.startsWith(top + sep))) {
			throw new Error('look: LOOK_OUT is not under /tmp');
		}
	}
	return folder;
}

/** @returns {Promise<number>} a port that nothing listens on */
export function freePort() {
	return new Promise((done, failed) => {
		const server = createServer();
		server.on('error', failed);
		server.listen(0, '127.0.0.1', () => {
			const { port } = /** @type {import('node:net').AddressInfo} */ (server.address());
			server.close(() => done(port));
		});
	});
}

/** @param {string} page @param {number} width @param {string | undefined} scheme */
export function shotName(page, width, scheme) {
	const slug = page.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '') || 'home';
	return `${slug}-${width}${scheme ? `-${scheme}` : ''}.png`;
}

// The browser's surface has a limit: a page taller than this is pictured in tiles.
const TILE = 8000;

/** @param {number} total the height of a page @returns {{ y: number, height: number }[]} */
export function tiles(total) {
	return Array.from({ length: Math.ceil(total / TILE) }, (_, i) => ({
		y: i * TILE,
		height: Math.min(TILE, total - i * TILE)
	}));
}

/**
 * Scrolls through the page, so that every lazy picture is asked for, and waits until each has
 * arrived or failed.
 * @param {any} page
 */
async function loaded(page) {
	await page.evaluate(async () => {
		for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight) {
			window.scrollTo(0, y);
			await new Promise((done) => setTimeout(done, 30));
		}
		window.scrollTo(0, 0);
	});
	await page
		.waitForFunction(
			() => [...document.images].every((image) => image.complete || !image.getClientRects().length),
			null,
			{ timeout: 30_000 }
		)
		.catch(() => console.log('  pictures: not all had arrived after 30 s'));
}

/** Vite itself, so that the handle held is the server's own process. @param {number} port */
function startServer(port) {
	const web = join(REPO, 'web');
	const env = { ...process.env };
	delete env.NODE_OPTIONS;
	// Both run to their end before the server starts, which lists the static files as it finds them.
	for (const script of ['scripts/cesium-assets.mjs', 'scripts/pictures.mjs']) {
		execFileSync(process.execPath, [script], { cwd: web, env, stdio: 'inherit' });
	}
	const vite = join(web, 'node_modules', 'vite', 'bin', 'vite.js');
	const child = spawn(
		process.execPath,
		[vite, 'dev', '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
		{ cwd: web, env, stdio: ['ignore', 'pipe', 'pipe'] }
	);
	let said = '';
	for (const stream of [child.stdout, child.stderr]) {
		stream.on('data', (data) => (said = (said + data).slice(-4000)));
	}
	return { child, said: () => said };
}

/** @param {ReturnType<typeof startServer>} server @param {string} address */
async function answering(server, address) {
	const until = Date.now() + 120_000;
	while (Date.now() < until) {
		if (server.child.exitCode !== null) break;
		try {
			await fetch(address, { signal: AbortSignal.timeout(60_000) });
			return;
		} catch {
			await new Promise((done) => setTimeout(done, 300));
		}
	}
	throw new Error(`look: the dev server did not answer at ${address}\n${server.said()}`);
}

/** @param {import('node:child_process').ChildProcess} child */
async function stop(child) {
	if (child.exitCode !== null || child.signalCode !== null) return;
	const gone = new Promise((done) => child.once('exit', done));
	child.kill('SIGTERM');
	const hard = setTimeout(() => child.kill('SIGKILL'), 5000);
	await gone;
	clearTimeout(hard);
}

async function main() {
	const asked = parse(process.argv.slice(2));
	const out = outFolder(process.env.LOOK_OUT);
	// The browser is installed at the repository's root: a type check of web/ alone does not find it,
	// so it is loaded by a name the checker does not follow.
	const browsers = '@playwright/test';
	const { chromium } = await import(/* @vite-ignore */ browsers);
	mkdirSync(out, { recursive: true });
	const port = await freePort();
	const base = `http://127.0.0.1:${port}`;
	const server = startServer(port);
	for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
		process.once(signal, () => stop(server.child).then(() => process.exit(130)));
	}
	let failures = 0;
	let browser;
	try {
		await answering(server, `${base}/`);
		browser = await chromium.launch({
			args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
		});
		for (const path of asked.pages) {
			for (const width of asked.widths) {
				const context = await browser.newContext({
					viewport: { width, height: width < 900 ? 844 : 900 },
					colorScheme: asked.scheme
				});
				const page = await context.newPage();
				/** @type {string[]} */
				/** @type {string[]} */
				const errors = [];
				page.on('console', (/** @type {any} */ message) => {
					if (message.type() === 'error') errors.push(message.text());
				});
				page.on('pageerror', (/** @type {any} */ error) => errors.push(error.message));
				console.log(`page ${path} at ${width}`);
				try {
					const response = await page.goto(base + path, { waitUntil: 'load', timeout: 120_000 });
					// A page that keeps loading (the Globe) is still looked at.
					await page.waitForLoadState('networkidle', { timeout: 20_000 }).catch(() => {});
					if (asked.wait) await page.waitForSelector(asked.wait, { timeout: 30_000 });
					const sideways = await page.evaluate(
						() => document.documentElement.scrollWidth > document.documentElement.clientWidth
					);
					const file = join(out, shotName(path, width, asked.scheme));
					const files = [];
					await loaded(page);
					if (asked.selector) {
						await page.locator(asked.selector).first().screenshot({ path: file });
						files.push(file);
					} else {
						const parts = tiles(await page.evaluate(() => document.documentElement.scrollHeight));
						for (const [i, part] of parts.entries()) {
							const name = parts.length > 1 ? file.replace(/\.png$/, `-${i + 1}.png`) : file;
							const clip = { x: 0, width, ...part };
							await page.screenshot({ path: name, fullPage: true, clip });
							files.push(name);
						}
					}
					const status = response?.status();
					if (!status || status >= 400) failures++;
					console.log(`  address: ${page.url()}`);
					console.log(`  status: ${status ?? 'none'}`);
					console.log(`  scrolls sideways: ${sideways ? 'yes' : 'no'}`);
					for (const name of files) console.log(`  screenshot: ${name}`);
				} catch (error) {
					failures++;
					console.log(`  failed: ${/** @type {Error} */ (error).message.split('\n')[0]}`);
				}
				console.log(`  console errors: ${errors.length}`);
				for (const text of errors) console.log(`    ${text}`);
				await context.close();
			}
		}
	} finally {
		await browser?.close();
		await stop(server.child);
		console.log(`look: the dev server on port ${port} is stopped`);
	}
	return failures ? 1 : 0;
}

if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
	try {
		process.exitCode = await main();
	} catch (error) {
		console.error(/** @type {Error} */ (error).message);
		process.exitCode = 1;
	}
}
