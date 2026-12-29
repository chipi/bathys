import { error } from '@sveltejs/kit';
import { modelAddress, modelDataAddress } from '#lib/address.ts';
import { blueprintModels, footnotes, modelView, viewLinks } from '#lib/server/models.ts';
import { shareImage } from '#lib/server/share.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = blueprintModels().length > 0;

export const entries: EntryGenerator = () =>
	blueprintModels().map(({ id }) => ({ kind: 'asset', id }));

export const load: PageServerLoad = ({ params }) => {
	const found =
		params.kind === 'asset' ? blueprintModels().find(({ id }) => id === params.id) : undefined;
	if (!found) error(404, 'No drawing of this craft');
	const plan = found.blueprint!;
	const view = modelView(found);
	const { refs, feet } = footnotes(found);
	return {
		id: found.id,
		name: found.name,
		fullName: found.full_name,
		title: plan.title,
		line: plan.line,
		note: plan.note,
		block: plan.name_block,
		views: viewLinks(found, 'blueprint'),
		model: modelAddress(found.id),
		dataHref: modelDataAddress(found.id),
		still: view.still,
		parts: view.systems.flatMap((system) => system.parts),
		figures: [...plan.dimensions, ...plan.notes].map((one, i) => ({
			view: plan.views[one.view].title,
			text: one.text,
			ref: refs[i]
		})),
		feet,
		share: shareImage(found.full_name, found.still)
	};
};
