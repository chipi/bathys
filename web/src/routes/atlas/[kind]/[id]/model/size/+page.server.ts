import { error } from '@sveltejs/kit';
import { modelAddress } from '#lib/address.ts';
import { citer } from '#lib/model/cite.ts';
import { chart } from '#lib/model/size.ts';
import { sizeModels, viewLinks } from '#lib/server/models.ts';
import { modelOutline } from '#lib/server/outlines.ts';
import { shareImage } from '#lib/server/share.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = sizeModels().length > 0;

export const entries: EntryGenerator = () => sizeModels().map(({ id }) => ({ kind: 'asset', id }));

export const load: PageServerLoad = ({ params }) => {
	const found =
		params.kind === 'asset' ? sizeModels().find(({ id }) => id === params.id) : undefined;
	if (!found) error(404, 'No size drawing of this craft');
	const size = found.size!;
	const cite = citer(found.sources);
	return {
		fullName: found.full_name,
		title: size.title,
		line: size.line,
		note: size.note,
		views: viewLinks(found, 'size'),
		model: modelAddress(found.id),
		chart: chart(found, modelOutline),
		things: size.things.map((one) => ({
			label: one.label,
			length: one.length_m,
			convention: one.convention,
			sources: one.citations ? cite.grouped(one.citations) : undefined
		})),
		inset: {
			...size.inset,
			text: size.inset.text.map((one) => ({
				text: one.text,
				sources: cite.grouped(one.citations)
			}))
		},
		id: found.id,
		share: shareImage(found.full_name, found.still)
	};
};
