// Citations in words: a source's short name and its pages.
import type { Citation, Source } from './types.ts';

export function citer(sources: Source[]) {
	const by = new Map(sources.map((source) => [source.id, source]));
	const short = (key: string) => {
		const found = by.get(key);
		if (!found) throw new Error(`model: no source '${key}'`);
		return found.short;
	};
	// Several pages of one source read as one entry: its short name and the pages, no more.
	const grouped = (citations: Citation[]) => {
		const pages = new Map<string, Set<string>>();
		for (const { key, page } of citations) {
			const held = pages.get(key) ?? new Set<string>();
			if (page) held.add(page);
			pages.set(key, held);
		}
		return [...pages].map(([id, held]) => ({ id, text: [short(id), ...held].join(', ') }));
	};
	const list = (citations: Citation[]) =>
		grouped(citations)
			.map(({ text }) => text)
			.join('; ');
	return { grouped, list };
}
