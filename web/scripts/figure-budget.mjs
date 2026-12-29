// Holds the interactive figures to their limits after a build: only a figure's page fetches figure
// code, that code stays within its size beyond the shared chunks, gzipped, and so does what one
// figure's page carries: its HTML, its data and the drawings a sharp screen would take.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { contentDir } from './roots.mjs';

export const LIMITS = { code: 120 * 1024, data: 3 * 1024 * 1024 };
// What the frame of a figure's page leaves in a built chunk.
export const MARKER = 'ifig-frame';

/**
 * @typedef {{ file: string, isEntry?: boolean, isDynamicEntry?: boolean, imports?: string[],
 *   dynamicImports?: string[], css?: string[] }} Chunk
 */

/**
 * The records a record loads at once, itself included.
 * @param {Record<string, Chunk>} manifest
 * @param {string} from
 */
function closure(manifest, from) {
	const seen = new Set([from]);
	for (const key of seen) for (const next of manifest[key].imports ?? []) seen.add(next);
	return seen;
}

/** @param {Chunk} chunk */
const filesOf = (chunk) => [chunk.file, ...(chunk.css ?? [])];

/**
 * What a figure's pages load later, through `import()`, and no other page does.
 * @param {Record<string, Chunk>} manifest
 * @param {string[]} figures the entries of the figures' pages
 */
function later(manifest, figures) {
	const found = new Set();
	const own = new Set(figures.flatMap((key) => [...closure(manifest, key)]));
	for (const key of own) {
		for (const next of manifest[key].dynamicImports ?? []) {
			found.add(next);
			for (const one of closure(manifest, next)) own.add(one);
		}
	}
	// The app's own entry names every route: that is no sharing. A chunk another page asks for is.
	for (const [key, chunk] of Object.entries(manifest)) {
		if (own.has(key) || chunk.isEntry) continue;
		for (const next of chunk.dynamicImports ?? []) found.delete(next);
	}
	return found;
}

const zipped = (/** @type {Buffer} */ bytes) => gzipSync(bytes, { level: 9 }).length;

/**
 * @param {Record<string, Chunk>} manifest the client's Vite manifest
 * @param {(file: string) => Buffer} read a built file of the client, by its manifest name
 * @returns {{ faults: string[], code: number }}
 */
export function codeFaults(manifest, read, limits = LIMITS) {
	const holds = (/** @type {string} */ key) =>
		filesOf(manifest[key]).some((file) => read(file).includes(MARKER));
	const entries = Object.keys(manifest).filter(
		(key) => manifest[key].isEntry || manifest[key].isDynamicEntry
	);
	// The pages of the figures are the entries whose own file holds the frame, or that load it.
	const figures = entries.filter((key) => [...closure(manifest, key)].some(holds));
	if (!figures.length) {
		return { faults: ['no chunk holds the frame of a figure: the marker is gone'], code: 0 };
	}
	const faults = [];
	const lazy = later(manifest, figures);
	const shared = new Set();
	for (const key of entries) {
		if (figures.includes(key) || lazy.has(key)) continue;
		for (const found of closure(manifest, key)) shared.add(found);
	}
	const own = new Set();
	for (const key of [...figures, ...lazy]) {
		for (const found of closure(manifest, key)) if (!shared.has(found)) own.add(found);
	}
	if (figures.length > 1) {
		faults.push(
			`figure code is loaded by ${figures.length} entries, not one: ${figures.join(', ')}`
		);
	}
	const files = new Set([...own].flatMap((key) => filesOf(manifest[key])));
	const code = [...files].reduce((sum, file) => sum + zipped(read(file)), 0);
	if (code > limits.code) faults.push(`the figures' code is ${code} bytes gzipped`);
	return { faults, code };
}

/**
 * The copy of each picture that a screen of two device pixels to a point takes.
 * @param {string} html a figure's page
 * @returns {string[]} their addresses
 */
export function drawingsOf(html) {
	const found = new Set();
	for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
		const set = tag.match(/\ssrcset="([^"]*)"/)?.[1];
		const src = tag.match(/\ssrc="([^"]*)"/)?.[1];
		if (!set) {
			if (src) found.add(src);
			continue;
		}
		// The widest slot the `sizes` attribute names.
		const sizes = tag.match(/\ssizes="([^"]*)"/)?.[1] ?? '';
		// The conditions in brackets are widths of the window, not of the picture.
		const widths = sizes.replace(/\([^)]*\)/g, '').matchAll(/(\d+)px/g);
		const slot = Math.max(0, ...[...widths].map((m) => +m[1]));
		const copies = set.split(',').map((one) => {
			const [url, width] = one.trim().split(/\s+/);
			return { url, width: parseInt(width, 10) };
		});
		const enough = copies.find((copy) => copy.width >= slot * 2) ?? copies.at(-1);
		if (enough) found.add(enough.url);
	}
	return [...found];
}

/**
 * @typedef {{ id: string, reviewed?: unknown, items?: { drawing?: object }[],
 *   facts?: { drawing?: object }[] }} Figure
 */

/** The drawings a figure names that the build could not count. @param {Figure} figure @param {number} counted */
export function uncounted(figure, counted) {
	const named = [...(figure.items ?? []), ...(figure.facts ?? [])].filter((one) => one.drawing);
	return Math.max(0, named.length - counted);
}

/**
 * @param {string} id
 * @param {number} bytes what the page carries
 * @param {number} missing drawings not counted
 * @param {boolean} expected whether this build has its pictures
 */
export function dataFaults(id, bytes, missing, expected, limits = LIMITS) {
	const faults = [];
	if (bytes > limits.data) faults.push(`${id} carries ${bytes} bytes`);
	if (expected && missing) faults.push(`${id}: ${missing} drawings are not there to be counted`);
	return faults;
}

/**
 * The published figures with no page in the build.
 * @param {Figure[]} figures @param {string[]} built the ids of the pages made @param {boolean} release
 */
export function missingPages(figures, built, release) {
	return figures
		.filter((figure) => (!release || figure.reviewed) && !built.includes(figure.id))
		.map((figure) => figure.id);
}

/** @returns {Figure[]} */
function contentFigures() {
	const folder = join(contentDir(), 'interactive');
	if (!existsSync(folder)) return [];
	return readdirSync(folder)
		.filter((file) => file.endsWith('.json'))
		.map((file) => JSON.parse(readFileSync(join(folder, file), 'utf8')));
}

const kb = (/** @type {number} */ bytes) => `${(bytes / 1024).toFixed(1)} KB`;

/** Checks a finished build; prints the sizes and ends the process on a fault. */
export function checkFigures() {
	const client = fileURLToPath(new URL('../.svelte-kit/output/client', import.meta.url));
	const build = fileURLToPath(new URL('../build', import.meta.url));
	const pages = join(build, 'science', 'figures');
	const ids = existsSync(pages)
		? readdirSync(pages)
				.filter((file) => file.endsWith('.html'))
				.map((file) => file.slice(0, -5))
		: [];
	const manifest = JSON.parse(readFileSync(join(client, '.vite/manifest.json'), 'utf8'));
	const { faults, code } = codeFaults(manifest, (file) => readFileSync(join(client, file)));
	const media = process.env.BATHYS_MEDIA_DIR || join(build, 'media');
	const figures = contentFigures();
	for (const id of missingPages(figures, ids, process.env.BATHYS_RELEASE === '1')) {
		faults.push(`${id} is published and the build holds no page for it`);
	}
	const there = (/** @type {string} */ address) =>
		join(media, decodeURIComponent(address.replace(/^\/media\//, '')));
	const data = ids.map((id) => {
		const html = readFileSync(join(pages, `${id}.html`));
		const json = join(pages, id, '__data.json');
		let bytes = zipped(html) + (existsSync(json) ? zipped(readFileSync(json)) : 0);
		// A picture is compressed already: its own size.
		for (const address of drawingsOf(html.toString())) {
			if (existsSync(there(address))) bytes += statSync(there(address)).size;
		}
		const images = [...html.toString().matchAll(/<img\b[^>]*?\ssrc="([^"]*)"/g)];
		const counted = images.filter((found) => existsSync(there(found[1]))).length;
		const figure = figures.find((one) => one.id === id);
		const missing = figure ? uncounted(figure, counted) : 0;
		// A build that brought no drawing at all has no pictures; one that brought some is missing
		// the rest, and a release has them all.
		const expected = process.env.BATHYS_RELEASE === '1' || counted > 0;
		faults.push(...dataFaults(id, bytes, missing, expected));
		return `${id} ${kb(bytes)}${missing ? ` (${missing} drawings not counted)` : ''}`;
	});
	console.log(
		`figures: code ${kb(code)} of ${kb(LIMITS.code)} gzipped beyond shared chunks; data ${data.join(', ') || 'none'} (limit ${kb(LIMITS.data)} each)`
	);
	if (faults.length) {
		console.error(`figures: ${faults.length} faults:\n${faults.join('\n')}`);
		process.exit(1);
	}
}
