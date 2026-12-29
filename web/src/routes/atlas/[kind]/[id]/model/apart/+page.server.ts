import { error } from '@sveltejs/kit';
import { modelAddress, modelDataAddress } from '#lib/address.ts';
import { apartModels, modelView, viewLinks } from '#lib/server/models.ts';
import { shareImage } from '#lib/server/share.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = apartModels().length > 0;

export const entries: EntryGenerator = () => apartModels().map(({ id }) => ({ kind: 'asset', id }));

export const load: PageServerLoad = ({ params }) => {
	const found =
		params.kind === 'asset' ? apartModels().find(({ id }) => id === params.id) : undefined;
	if (!found) error(404, 'This craft is not taken apart');
	const view = modelView(found);
	const { title, line, note, stages } = found.apart!;
	return {
		id: view.id,
		views: viewLinks(found, 'apart'),
		name: view.name,
		fullName: view.fullName,
		title,
		line,
		note,
		stages,
		still: view.still,
		parts: view.systems.flatMap((system) => system.parts),
		model: modelAddress(view.id),
		dataHref: modelDataAddress(view.id),
		share: shareImage(view.fullName, view.stillId)
	};
};
