import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { building } from '$app/env';
import { schemaDir } from '#roots';
import { files, readJson } from './files';

export type EntryKind = 'mission' | 'asset' | 'place' | 'organization' | 'species';

export interface Relation {
	relation: string;
	to_kind: string;
	to_id: string;
	on?: string;
	note?: string;
}

export interface Source {
	id: string;
	label: string;
	url: string;
	kind?: string;
	// The day the source was last opened and read. No page shows it (UXS-009).
	checked?: string;
}

export interface Entry {
	id: string;
	name: string;
	kind: string;
	type?: string;
	status?: string;
	years?: string;
	curio?: string;
	lede: string;
	facts: { key: string; label: string; value: string; sources: string[] }[];
	card: string[];
	pic?: string;
	gallery?: string[];
	relations: Relation[];
	sources: Source[];
}

export interface Content {
	kinds: Map<string, Map<string, Entry>>;
	phrases: Map<string, string>;
	commit: string | null;
}

let cached: Content | undefined;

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

const perFiles = new WeakMap<object, Content>();

function read(): Content {
	const { root, catalogue, written } = files();
	const kinds = catalogue as Content['kinds'];
	// Written pieces have no entry page, so a link to a missing one has to fail here.
	for (const [kind, entries] of kinds) {
		for (const entry of entries.values()) {
			for (const { to_kind, to_id } of entry.relations) {
				const pieces = written.get(to_kind);
				if (pieces && !pieces.has(to_id)) {
					throw new Error(`${kind}/${entry.id}: no file for ${to_kind}/${to_id}`);
				}
			}
		}
	}
	const vocabulary = readJson<{ name: string; phrase: string }[]>(
		join(schemaDir(), 'relations.json')
	);
	return {
		kinds,
		phrases: new Map(vocabulary.map((r) => [r.name, r.phrase])),
		commit: commitOf(root)
	};
}

// The dev server re-reads, so that an edited file shows; a build reads once.
export function content(): Content {
	if (building) return (cached ??= read());
	const source = files();
	let made = perFiles.get(source);
	if (!made) perFiles.set(source, (made = read()));
	return made;
}
