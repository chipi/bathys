// A page with one fixed address is built as a file of its own: without it the server answers a
// direct visit with "not found", and only the script draws the page.
import { expect, it } from 'vitest';

const pages = Object.keys(import.meta.glob('./**/+page.svelte')).filter(
	(file) => !file.includes('[')
);
const modules = import.meta.glob<Record<string, unknown>>('./**/+page{,.server}.ts');

it('says of every page with a fixed address whether it is prerendered', async () => {
	const silent: string[] = [];
	for (const page of pages) {
		const folder = page.slice(0, page.lastIndexOf('/'));
		const found = await Promise.all(
			[`${folder}/+page.ts`, `${folder}/+page.server.ts`]
				.filter((file) => file in modules)
				.map((file) => modules[file]())
		);
		if (!found.some((module) => 'prerender' in module)) silent.push(folder);
	}

	expect(silent).toEqual([]);
});
