import { error } from '@sveltejs/kit';
import { entryAddress } from '#lib/address.ts';
import { KINDS, kindOf } from '#lib/components/atlas/kinds.ts';
import { content } from '#lib/server/content.ts';
import { shareImage } from '#lib/server/share.ts';
import { entryView, pictureId, type FullEntry } from '../../views.server.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () =>
	KINDS.flatMap(({ url, folder }) =>
		[...(content().kinds.get(folder)?.keys() ?? [])].map((id) => ({ kind: url, id }))
	);

function firstSentence(text: string): string {
	return text.match(/^.*?[.!?](?=\s|$)/s)?.[0] ?? text;
}

function inReefHeat(entry: object): boolean {
	const record = entry as { kind?: string; position?: unknown; warm_water_corals?: boolean };
	return record.kind === 'reef' && !!record.position && record.warm_water_corals !== false;
}

export const load: PageServerLoad = ({ params }) => {
	const { kinds } = content();
	const kind = kindOf(params.kind);
	const entry = kind && kinds.get(kind.folder)?.get(params.id);
	if (!entry) error(404, 'No such entry');

	for (const { to_kind, to_id } of entry.relations) {
		// A kind with no folder has no files yet: its target is text, not a link.
		const files = kinds.get(to_kind);
		if (files && !files.has(to_id)) {
			throw new Error(`${params.kind}/${entry.id}: no file for ${to_kind}/${to_id}`);
		}
	}

	// The names route 8's references are shown by: the entries that relate to this place.
	const authored: Record<string, { name: string; href: string }> = {};
	if (params.kind === 'place') {
		for (const [from, files] of kinds) {
			for (const other of files.values()) {
				if (other.relations.some((r) => r.to_kind === 'place' && r.to_id === entry.id)) {
					authored[`${from}/${other.id}`] = {
						name: other.name,
						href: entryAddress(from, other.id)
					};
				}
			}
		}
	}

	return {
		placeId: params.kind === 'place' ? entry.id : null,
		// A place with no position has nothing measured at it.
		measured: params.kind === 'place' && 'position' in entry,
		// A reef the reef heat product reads (its rule: ocean/bathys_ocean/reef_heat_data.py).
		reefHeat: params.kind === 'place' && inReefHeat(entry),
		authored,
		share: shareImage(
			entry.name,
			pictureId(kind.folder, entry as FullEntry),
			...(entry.gallery ?? [])
		),
		summary: entry.curio || firstSentence(entry.lede),
		...entryView(kind.url, entry.id)
	};
};
