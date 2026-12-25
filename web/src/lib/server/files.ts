import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { building } from '$app/env';
import { schemaCheck, SINGLE_FILES } from './schema';

export type Folders = Map<string, Map<string, unknown>>;

export interface Files {
	root: string;
	catalogue: Folders;
	written: Folders;
	singles: Map<string, unknown>;
}

let cached: Files | undefined;

export function readJson<T>(path: string): T {
	return JSON.parse(readFileSync(path, 'utf8'));
}

function read(): Files {
	const found: Files = {
		root: root(),
		catalogue: new Map(),
		written: new Map(),
		singles: new Map()
	};
	const { kinds, check } = schemaCheck(found.root);
	for (const folder of readdirSync(found.root, { withFileTypes: true })) {
		if (!folder.isDirectory() || folder.name.startsWith('_')) continue;
		const family = kinds.catalogue.includes(folder.name)
			? found.catalogue
			: kinds.written.includes(folder.name)
				? found.written
				: undefined;
		if (!family) throw new Error(`${folder.name}: folder '${folder.name}' has no schema`);
		const documents = new Map<string, unknown>();
		for (const file of readdirSync(join(found.root, folder.name)).sort()) {
			if (!file.endsWith('.json')) continue;
			const document = readJson<{ id: string }>(join(found.root, folder.name, file));
			check(folder.name, `${folder.name}/${file}`, document);
			if (`${document.id}.json` !== file) {
				throw new Error(`${folder.name}/${file}: id '${document.id}' is not the file's name`);
			}
			documents.set(document.id, document);
		}
		family.set(folder.name, documents);
	}
	for (const name of SINGLE_FILES) {
		const path = join(found.root, `${name}.json`);
		if (!existsSync(path)) continue;
		const document = readJson(path);
		check(name, `${name}.json`, document);
		found.singles.set(name, document);
	}
	return found;
}

function root(): string {
	return resolve(process.env.BATHYS_CONTENT_DIR || '../content');
}

// Every byte under the content folder, schemas included: an edited file gives another print.
function print(dir: string): string {
	const hash = createHash('sha256');
	const walk = (path: string) => {
		for (const item of readdirSync(path, { withFileTypes: true }).sort((a, b) =>
			a.name < b.name ? -1 : 1
		)) {
			const next = join(path, item.name);
			if (item.isDirectory()) walk(next);
			else hash.update(next).update(readFileSync(next));
		}
	};
	walk(dir);
	return hash.digest('hex');
}

let seen: { print: string; files: Files } | undefined;

// A build reads once. Outside a build an edited file must show, but checking every file against
// its schema on each call is slow, so the result is kept until a file changes.
export function files(): Files {
	if (building) return (cached ??= read());
	const now = `${root()}:${print(root())}`;
	if (seen?.print !== now) seen = { print: now, files: read() };
	return seen.files;
}

export function single<T>(name: (typeof SINGLE_FILES)[number]): T | undefined {
	return files().singles.get(name) as T | undefined;
}
