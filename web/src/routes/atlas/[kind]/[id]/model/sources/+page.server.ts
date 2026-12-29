// A craft model's sources and its other supporting matter, a link away from the model.
import { error } from '@sveltejs/kit';
import { modelAddress } from '#lib/address.ts';
import { modelOf, modelView, publishedModels } from '#lib/server/models.ts';
import { shareImage } from '#lib/server/share.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

// As the model's own page: a release has none for a model with no recorded review.
export const prerender = publishedModels().length > 0;

export const entries: EntryGenerator = () =>
	publishedModels().map(({ id }) => ({ kind: 'asset', id }));

export const load: PageServerLoad = ({ params }) => {
	const found = params.kind === 'asset' ? modelOf(params.id) : undefined;
	if (!found) error(404, 'No such model');
	const view = modelView(found);
	return {
		id: view.id,
		fullName: view.fullName,
		reviewed: view.reviewed,
		sources: view.sources,
		counts: view.counts,
		finishes: view.finishes,
		model: modelAddress(view.id),
		share: shareImage(view.fullName, view.stillId)
	};
};
