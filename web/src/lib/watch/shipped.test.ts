// What a build holds of What we watch, followed from its routes through every import.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { entries, load } from '../../routes/data/watch/[id]/+page.server';
import { WATCH_IDS } from './types.ts';

const sources = (folder: string): string[] =>
	readdirSync(folder, { withFileTypes: true }).flatMap((one) => {
		const path = join(folder, one.name);
		if (one.isDirectory()) return sources(path);
		return /\.(ts|svelte)$/.test(one.name) && !one.name.endsWith('.test.ts') ? [path] : [];
	});

// The files of this app a file imports, by the two ways it writes them.
function imported(file: string): string[] {
	const text = readFileSync(file, 'utf8');
	const named = [...text.matchAll(/(?:from\s+|import\s*\(\s*|import\s+)'([^']+)'/g)];
	return named.flatMap(([, name]) => {
		const path = name.startsWith('#lib/')
			? resolve('src/lib', name.slice('#lib/'.length))
			: name.startsWith('.')
				? resolve(dirname(file), name)
				: null;
		return path ? [path, `${path}.ts`].filter((one) => /\.(ts|svelte)$/.test(one)) : [];
	});
}

function reached(from: string[]): Set<string> {
	const seen = new Set<string>();
	const todo = from.map((file) => resolve(file));
	while (todo.length) {
		const file = todo.pop()!;
		if (seen.has(file) || !existsSync(file)) continue;
		seen.add(file);
		todo.push(...imported(file));
	}
	return seen;
}

describe('what a build holds', () => {
	const built = reached(sources('src/routes'));

	it('reaches the pages and the products’ routes from the app’s routes', () => {
		expect(built).toContain(resolve('src/lib/components/watch/WatchPage.svelte'));
		expect(built).toContain(resolve('src/lib/watch/ask.ts'));
	});

	it('asks only the products’ routes, and puts no answer together in the browser', () => {
		const watch = [...built].filter((file) => /[\\/]watch[\\/]/.test(file));

		expect(existsSync('src/lib/watch/stand-in.ts')).toBe(false);
		for (const file of watch) {
			expect(readFileSync(file, 'utf8'), file).not.toMatch(
				/reefBundle|pulseBundle|figureFrames|oceanSeries|oceanToday/
			);
		}
		expect(watch.length).toBeGreaterThan(8);
	});

	it('has no page for a question whose product does not answer', () => {
		expect(entries()).toEqual(WATCH_IDS.map((id) => ({ id })));
		expect(WATCH_IDS).not.toContain('reef-heat');
		expect(() => load({ params: { id: 'reef-heat' } } as never)).toThrow();
	});
});
