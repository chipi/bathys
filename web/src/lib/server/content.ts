import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { building } from '$app/environment';
import { schemaCheck } from './schema';

export interface Entry {
	id: string;
	name: string;
	curio?: string;
	lede: string;
	facts: { key: string; label: string; value: string }[];
	relations: { relation: string; to_kind: string; to_id: string; note?: string }[];
	sources: { id: string; label: string; url: string; kind: string }[];
}

export interface Content {
	kinds: Map<string, Map<string, Entry>>;
	phrases: Map<string, string>;
	commit: string | null;
}

let cached: Content | undefined;

function readJson<T>(path: string): T {
	return JSON.parse(readFileSync(path, 'utf8'));
}

// Read the way the import reads it, so that the two can be compared (route 17).
function commitOf(root: string): string | null {
	try {
		return execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], {
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore']
		}).trim();
	} catch {
		return null;
	}
}

function read(): Content {
	const root = resolve(process.env.BATHYS_CONTENT_DIR || '../content');
	const kinds: Content['kinds'] = new Map();
	const check = schemaCheck(root);
	for (const folder of readdirSync(root, { withFileTypes: true })) {
		if (!folder.isDirectory() || folder.name.startsWith('_')) continue;
		const entries = new Map<string, Entry>();
		for (const file of readdirSync(join(root, folder.name)).sort()) {
			if (!file.endsWith('.json')) continue;
			const entry = readJson<Entry>(join(root, folder.name, file));
			check(folder.name, `${folder.name}/${file}`, entry);
			if (`${entry.id}.json` !== file) {
				throw new Error(`${folder.name}/${file}: id '${entry.id}' is not the file's name`);
			}
			entries.set(entry.id, entry);
		}
		kinds.set(folder.name, entries);
	}
	const vocabulary = readJson<{ name: string; phrase: string }[]>(
		join(root, '_schema', 'relations.json')
	);
	return {
		kinds,
		phrases: new Map(vocabulary.map((r) => [r.name, r.phrase])),
		commit: commitOf(root)
	};
}

// The dev server re-reads, so that an edited file shows; a build reads once.
export function content(): Content {
	if (!building) return read();
	return (cached ??= read());
}
