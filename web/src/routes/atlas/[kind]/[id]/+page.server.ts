import { error } from '@sveltejs/kit';
import { entryAddress } from '#lib/address.ts';
import { content } from '#lib/server/content.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () =>
	[...content().kinds].flatMap(([kind, files]) => [...files.keys()].map((id) => ({ kind, id })));

function firstSentence(text: string): string {
	return text.match(/^.*?[.!?](?=\s|$)/s)?.[0] ?? text;
}

export const load: PageServerLoad = ({ params }) => {
	const { kinds, phrases } = content();
	const entry = kinds.get(params.kind)?.get(params.id);
	if (!entry) error(404, 'No such entry');

	const relations = entry.relations.map((r) => {
		const phrase = phrases.get(r.relation);
		if (!phrase) {
			throw new Error(
				`${params.kind}/${entry.id}: relation '${r.relation}' is not in the vocabulary`
			);
		}
		// A kind with no folder has no files yet (organizations): its target is text, not a link.
		const files = kinds.get(r.to_kind);
		const target = files?.get(r.to_id);
		if (files && !target) {
			throw new Error(`${params.kind}/${entry.id}: no file for ${r.to_kind}/${r.to_id}`);
		}
		return {
			phrase,
			name: target?.name ?? r.to_id,
			href: target ? entryAddress(r.to_kind, r.to_id) : null,
			note: r.note ?? null
		};
	});

	// The names route 8's references are shown by: the entries that relate to this place.
	const authored: Record<string, { name: string; href: string }> = {};
	if (params.kind === 'place') {
		for (const [kind, files] of kinds) {
			for (const other of files.values()) {
				if (other.relations.some((r) => r.to_kind === 'place' && r.to_id === entry.id)) {
					authored[`${kind}/${other.id}`] = {
						name: other.name,
						href: entryAddress(kind, other.id)
					};
				}
			}
		}
	}

	return {
		placeId: params.kind === 'place' ? entry.id : null,
		authored,
		name: entry.name,
		summary: entry.curio || firstSentence(entry.lede),
		facts: entry.facts.map(({ key, label, value }) => ({ key, label, value })),
		relations,
		sources: entry.sources.map(({ id, label, url }) => ({ id, label, url }))
	};
};
