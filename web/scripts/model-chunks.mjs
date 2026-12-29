// Holds a model page to its budget after a build (RFC-021): no page but a model's stage fetches
// Three.js, and the viewer's code and each craft's data stay within their sizes, gzipped. Triangles
// and draw calls are held by the tests, which build the geometry and run the scene.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { partsListWanted } from './model-settings.mjs';

export const LIMITS = { code: 250 * 1024, data: 100 * 1024 };
const VIEWER = 'src/lib/model/scene/index.ts';
// What Three.js leaves in a built chunk, and what the stage component does.
const ENGINE = '__THREE__';
const STAGE = 'mv-stage';
// The class of the writer's parts list.
// What only a writer's build holds: the parts list and the colouring by confidence.
const WRITERS_TOOLS = ['mv-parts', 'mv-tint'];

/**
 * The files that hold the parts list's markup or styles.
 * @param {string[]} files
 * @param {(file: string) => Buffer} read
 */
export const listed = (files, read) =>
	files.filter((file) => WRITERS_TOOLS.some((mark) => read(file).includes(mark)));

/**
 * @typedef {{ file: string, src?: string, isEntry?: boolean, isDynamicEntry?: boolean,
 *   imports?: string[], dynamicImports?: string[] }} Chunk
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

/**
 * @param {Record<string, Chunk>} manifest the client's Vite manifest
 * @param {(file: string) => Buffer} read a built file of the client, by its manifest name
 * @returns {{ faults: string[], code: number }}
 */
export function chunkFaults(manifest, read, limits = LIMITS) {
	const faults = [];
	const holds = (/** @type {string} */ key, /** @type {string} */ marker) =>
		manifest[key].file.endsWith('.js') && read(manifest[key].file).includes(marker);
	const viewer = Object.keys(manifest).find((key) => key.endsWith(VIEWER));
	if (!viewer) return { faults: [`no chunk for ${VIEWER}`], code: 0 };
	const loads = closure(manifest, viewer);
	if (![...loads].some((key) => holds(key, ENGINE))) {
		faults.push('the viewer does not load Three.js: the marker the check looks for is gone');
	}

	// What every page has loaded before a stage asks for the viewer.
	const shell = new Set();
	for (const [key, chunk] of Object.entries(manifest)) {
		if (chunk.isEntry) for (const found of closure(manifest, key)) shell.add(found);
		if (key === viewer) continue;
		if (chunk.isEntry || chunk.isDynamicEntry) {
			const engine = [...closure(manifest, key)].find((found) => holds(found, ENGINE));
			if (engine) faults.push(`${key} loads Three.js at once, through ${engine}`);
		}
		if (chunk.dynamicImports?.includes(viewer) && !holds(key, STAGE)) {
			faults.push(`${key} loads the viewer and is not the model's stage`);
		}
	}

	const code = [...loads]
		.filter((key) => !shell.has(key))
		.reduce((sum, key) => sum + gzipSync(read(manifest[key].file), { level: 9 }).length, 0);
	if (code > limits.code) faults.push(`the viewer's code is ${code} bytes gzipped`);
	return { faults, code };
}

const kb = (/** @type {number} */ bytes) => `${(bytes / 1024).toFixed(1)} KB`;

/** Checks a finished build; prints the sizes and ends the process on a fault. */
export function checkModels() {
	const client = fileURLToPath(new URL('../.svelte-kit/output/client', import.meta.url));
	const data = fileURLToPath(new URL('../build/model', import.meta.url));
	const manifest = JSON.parse(readFileSync(join(client, '.vite/manifest.json'), 'utf8'));
	const { faults, code } = chunkFaults(manifest, (file) => readFileSync(join(client, file)));
	// Unasked, no build holds a writer's tool: not its code, its styles or a page.
	if (!partsListWanted(process.env)) {
		const build = fileURLToPath(new URL('../build', import.meta.url));
		const made = readdirSync(build, { recursive: true, encoding: 'utf8' }).filter((file) =>
			/\.(js|css|html)$/.test(file)
		);
		for (const file of listed(made, (name) => readFileSync(join(build, name)))) {
			faults.push(`${file} holds a writer's tool, which this build was not asked for`);
		}
	}
	const files = existsSync(data) ? readdirSync(data).filter((file) => file.endsWith('.json')) : [];
	const sizes = files.map((file) => {
		const size = gzipSync(readFileSync(join(data, file)), { level: 9 }).length;
		if (size > LIMITS.data) faults.push(`${file} is ${size} bytes gzipped`);
		return `${file} ${kb(size)}`;
	});
	console.log(
		`models: viewer code ${kb(code)} of ${kb(LIMITS.code)} gzipped; data ${sizes.join(', ') || 'none'} (limit ${kb(LIMITS.data)} each)`
	);
	if (faults.length) {
		console.error(`models: ${faults.length} faults:\n${faults.join('\n')}`);
		process.exit(1);
	}
}
