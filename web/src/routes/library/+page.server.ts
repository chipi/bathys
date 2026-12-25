import { manifests, type Cited } from '#lib/server/manifests.ts';
import { data as words } from '#lib/strings/index.ts';
import type { PageServerLoad } from './$types';

export const prerender = true;

const text = words.library;

function nameOf(kind: string | null): string {
	if (!kind) return text.unsorted;
	return text.names[kind] ?? kind[0].toUpperCase() + kind.slice(1);
}

export const load: PageServerLoad = () => {
	const groups = new Map<string, (Cited & { host: string })[]>();
	const { sources } = manifests();
	for (const source of sources) {
		const name = nameOf(source.kind);
		if (!groups.has(name)) groups.set(name, []);
		groups.get(name)!.push({ ...source, host: new URL(source.url).host });
	}
	const by = (a: string, b: string) => a.localeCompare(b, 'en');
	// The unsorted come last.
	const names = [...groups.keys()].sort(
		(a, b) => Number(a === text.unsorted) - Number(b === text.unsorted) || by(a, b)
	);
	return {
		count: sources.length,
		sections: names.map((name) => ({
			id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
			name,
			items: groups.get(name)!.sort((a, b) => by(a.label, b.label) || by(a.url, b.url))
		}))
	};
};
