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
	const root = resolve(process.env.BATHYS_CONTENT_DIR || '../content');
	const found: Files = { root, catalogue: new Map(), written: new Map(), singles: new Map() };
	const { kinds, check } = schemaCheck(root);
	for (const folder of readdirSync(root, { withFileTypes: true })) {
		if (!folder.isDirectory() || folder.name.startsWith('_')) continue;
		const family = kinds.catalogue.includes(folder.name)
			? found.catalogue
			: kinds.written.includes(folder.name)
				? found.written
				: undefined;
		if (!family) throw new Error(`${folder.name}: folder '${folder.name}' has no schema`);
		const documents = new Map<string, unknown>();
		for (const file of readdirSync(join(root, folder.name)).sort()) {
			if (!file.endsWith('.json')) continue;
			const document = readJson<{ id: string }>(join(root, folder.name, file));
			check(folder.name, `${folder.name}/${file}`, document);
			if (`${document.id}.json` !== file) {
				throw new Error(`${folder.name}/${file}: id '${document.id}' is not the file's name`);
			}
			documents.set(document.id, document);
		}
		family.set(folder.name, documents);
	}
	for (const name of SINGLE_FILES) {
		const path = join(root, `${name}.json`);
		if (!existsSync(path)) continue;
		const document = readJson(path);
		check(name, `${name}.json`, document);
		found.singles.set(name, document);
	}
	return found;
}

// The dev server re-reads, so that an edited file shows; a build reads once.
export function files(): Files {
	if (!building) return read();
	return (cached ??= read());
}

export function single<T>(name: (typeof SINGLE_FILES)[number]): T | undefined {
	return files().singles.get(name) as T | undefined;
}
