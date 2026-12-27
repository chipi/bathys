// The body of content a test runs on: the folder of the settings, real or sample. A test takes the
// records it needs by what they are, and what is a fact about one body comes from its checks.json.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { contentDir } from '#roots';

export const CONTENT = contentDir();

const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'));

export function read<T>(name: string): T {
	return json(join(CONTENT, `${name}.json`));
}

/** The records of a folder, in the order of their file names. */
export function all<T>(folder: string): T[] {
	const at = join(CONTENT, folder);
	if (!existsSync(at)) return [];
	return readdirSync(at)
		.filter((file) => file.endsWith('.json'))
		.sort()
		.map((file) => json(join(at, file)));
}

/** The record that plays a part. A body with none fails the test: nothing is skipped. */
export function first<T>(part: string, found: T[], plays: (one: T) => unknown = () => true): T {
	const one = found.find(plays);
	if (one === undefined) throw new Error(`the content of ${CONTENT} has no ${part}`);
	return one;
}

export interface WebChecks {
	pages_over: number;
	built_pages_over: number;
	planned_articles?: number;
	search_first: [string, string][];
	search_passage: [string, string][];
	lens_uncovered: string[];
	lens_behind_only: string[];
	lens_lines: Record<string, string>;
	absent: Record<string, string[]>;
}

export const checks = (): WebChecks => read<{ web: WebChecks }>('checks').web;
