// Citations in words: the source's short name, the page, and what was taken from it.
import type { Citation, Source } from './types.ts';

export function citer(sources: Source[]) {
	const by = new Map(sources.map((source) => [source.id, source]));
	const short = (key: string) => {
		const found = by.get(key);
		if (!found) throw new Error(`model: no source '${key}'`);
		return found.short;
	};
	const one = ({ key, page, what }: Citation) =>
		`${short(key)}${page ? `, ${page}` : ''}${what ? ` (${what})` : ''}`;
	// Several pages of one source read as one entry.
	const list = (citations: Citation[]) => {
		const pages = new Map<string, Set<string>>();
		for (const { key, page } of citations) {
			const held = pages.get(key) ?? new Set<string>();
			if (page) held.add(page);
			pages.set(key, held);
		}
		return [...pages].map(([key, held]) => [short(key), ...held].join(', ')).join('; ');
	};
	return { list, all: (citations: Citation[]) => citations.map(one).join('; ') };
}
