// Where content, schemas, source packs and picture files are read from (RFC-019, slice 2). Each has
// a setting; unset, it is the folder of this repository. A relative setting is read from the
// repository root, so that one value means one folder to make, npm and Python alike.
// The same settings and defaults as ocean/bathys_ocean/roots.py.

import { existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Found by looking upwards: a build bundles this file into web/.svelte-kit/, so its own place moves.
function repository() {
	let folder = dirname(fileURLToPath(import.meta.url));
	while (!existsSync(join(folder, 'web', 'scripts', 'roots.mjs'))) {
		const above = dirname(folder);
		if (above === folder) throw new Error('roots: the repository root is not found');
		folder = above;
	}
	return folder;
}

export const REPO = repository();

const ROOTS = {
	content: ['BATHYS_CONTENT_DIR', 'content'],
	schema: ['BATHYS_SCHEMA_DIR', 'schema'],
	research: ['BATHYS_RESEARCH_DIR', 'docs/research'],
	pictures: ['BATHYS_PICTURES_DIR', 'web/mockup'],
	mockup: ['BATHYS_MOCKUP_DIR', 'web/mockup']
};

/** @param {keyof typeof ROOTS} name */
function folder(name) {
	const [setting, fallback] = ROOTS[name];
	return resolve(REPO, process.env[setting] || fallback);
}

export const contentDir = () => folder('content');
export const schemaDir = () => folder('schema');
export const researchDir = () => folder('research');
export const picturesDir = () => folder('pictures');
export const mockupDir = () => folder('mockup');

/** One line naming every root that is not the repository's own, or nothing. */
export function reportRoots() {
	const moved = /** @type {(keyof typeof ROOTS)[]} */ (Object.keys(ROOTS)).filter(
		(name) => relative(join(REPO, ROOTS[name][1]), folder(name)) !== ''
	);
	const line = moved.map((name) => `${name}=${folder(name)}`).join(' ');
	// A build loads its settings file once for each environment: the line is printed once.
	if (!line || process.env.BATHYS_ROOTS_REPORTED === line) return;
	process.env.BATHYS_ROOTS_REPORTED = line;
	console.log(`roots: ${line}`);
}
