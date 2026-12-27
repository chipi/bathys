// Where content, schemas, source packs and picture files are read from (RFC-019). The schemas are a
// folder of this repository. Each other folder is, in this order: the one its own setting names;
// else the one in the sibling clone of the content or pictures repository, as the store's settings
// name it (.content-store.env, or the environment, which wins), where that folder exists; else the
// made-up sample's. A relative setting is read from the repository root, so that one value means
// one folder to make, npm and Python alike. The same rule as ocean/bathys_ocean/roots.py.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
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

// name: [its setting, the clone that holds it, its folder there, the sample's folder]
const ROOTS = {
	content: ['BATHYS_CONTENT_DIR', 'content', 'content', 'sample/content'],
	schema: ['BATHYS_SCHEMA_DIR', null, '', 'schema'],
	research: ['BATHYS_RESEARCH_DIR', 'content', 'docs/research', 'sample/docs/research'],
	pictures: ['BATHYS_PICTURES_DIR', 'pictures', '', '.build/sample-pictures'],
	// The sample holds no mock-up: the folder is not there.
	mockup: ['BATHYS_MOCKUP_DIR', 'content', 'web/mockup', 'sample/web/mockup']
};

function storeSettings() {
	/** @type {Record<string, string>} */
	const found = {};
	const file = join(REPO, '.content-store.env');
	if (existsSync(file)) {
		for (const line of readFileSync(file, 'utf8').split('\n')) {
			const at = line.indexOf('=');
			if (at < 0 || line.trim().startsWith('#')) continue;
			const value = line.slice(at + 1).trim();
			found[line.slice(0, at).trim()] = value.replace(/^["']+|["']+$/g, '');
		}
	}
	for (const [name, value] of Object.entries(process.env)) {
		if (name.startsWith('BATHYS_STORE_') && value) found[name] = value;
	}
	return found;
}

/**
 * The sibling folder of one of the store's repositories, or null where none is named.
 * @param {string} store
 */
function clone(store) {
	const found = storeSettings();
	let folder = found[`BATHYS_STORE_${store.toUpperCase()}_DIR`];
	const url = found[`BATHYS_STORE_${store.toUpperCase()}_URL`];
	// As `git clone` would name it, beside this repository.
	if (!folder && url)
		folder = `../${url
			.replace(/\/+$/, '')
			.split(/[/:]/)
			.pop()
			?.replace(/\.git$/, '')}`;
	return folder ? resolve(REPO, folder) : null;
}

/** @param {keyof typeof ROOTS} name */
function folder(name) {
	const [setting, store, inside, sample] = ROOTS[name];
	const set = process.env[/** @type {string} */ (setting)];
	if (set) return resolve(REPO, set);
	const beside = store ? clone(store) : null;
	if (beside) {
		const found = join(beside, /** @type {string} */ (inside));
		if (existsSync(found) && statSync(found).isDirectory()) return found;
	}
	return resolve(REPO, /** @type {string} */ (sample));
}

export const contentDir = () => folder('content');
export const schemaDir = () => folder('schema');
export const researchDir = () => folder('research');
export const picturesDir = () => folder('pictures');
export const mockupDir = () => folder('mockup');

const sampleDir = (/** @type {keyof typeof ROOTS} */ name) =>
	resolve(REPO, /** @type {string} */ (ROOTS[name][3]));

const inRepository = (/** @type {string} */ path) => path === REPO || path.startsWith(REPO + sep);

/** Which body of content is used. No path here starts at the root of a disk. */
export function bodyLine() {
	const content = contentDir();
	if (content === sampleDir('content')) return 'content: the sample';
	if (basename(content) === 'content' && !inRepository(content)) {
		return `content: the content repository at ${relative(dirname(REPO), dirname(content))}`;
	}
	return `content: the folder ${relative(REPO, content) || '.'}`;
}

/** Prints the line once: a program started by one that printed it says nothing. */
export function reportRoots() {
	const line = bodyLine();
	if ([line, 'make'].includes(process.env.BATHYS_ROOTS_REPORTED ?? '')) return;
	process.env.BATHYS_ROOTS_REPORTED = line;
	console.log(line);
}

/**
 * The output of one git command in a folder, or null when it fails.
 * @param {string} at
 * @param {string[]} args
 */
function git(at, ...args) {
	const env = { ...process.env };
	for (const name of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE']) delete env[name];
	try {
		return execFileSync('git', ['-C', at, ...args], {
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore'],
			env
		}).trim();
	} catch {
		return null;
	}
}

/** The two commits a build is made of. `content` is null on the sample, which this commit holds. */
export function pair() {
	const content = contentDir();
	return {
		commit: git(REPO, 'rev-parse', 'HEAD'),
		content: inRepository(content) ? null : git(content, 'rev-parse', 'HEAD')
	};
}

/** Why a release may not be built from these folders, or null. It asks no remote. */
export function releaseRefusal() {
	const content = contentDir();
	if (inRepository(content)) {
		return 'the content is the sample, or a folder of this repository: a release is built from the content repository';
	}
	if (picturesDir() === sampleDir('pictures')) {
		return "the pictures are the sample's placeholders: a release is built from the pictures repository";
	}
	if (git(content, 'rev-parse', 'HEAD') === null) {
		return 'the content folder is not a git clone with a commit, so the release has no pair to name';
	}
	if (git(content, 'status', '--porcelain', '--untracked-files=all') !== '') {
		return 'the content repository has uncommitted work: commit and push it first';
	}
	if (git(content, 'merge-base', '--is-ancestor', 'HEAD', 'refs/remotes/origin/main') === null) {
		return 'the content repository has commits that are not pushed: push them first';
	}
	return null;
}
