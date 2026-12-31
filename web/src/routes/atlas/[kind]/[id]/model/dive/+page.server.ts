// A craft's dive: the scene, and the same day in words. The stops are the figure's, and no copy of them,
// or the scene's own where no figure tells the day.
import { error } from '@sveltejs/kit';
import { modelAddress, modelDataAddress } from '#lib/address.ts';
import { divingModels, modelView, stillOf, viewLinks } from '#lib/server/models.ts';
import { shareImage } from '#lib/server/share.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = divingModels().length > 0;

export const entries: EntryGenerator = () =>
	divingModels().map(({ model }) => ({ kind: 'asset', id: model.id }));

export const load: PageServerLoad = ({ params }) => {
	const found =
		params.kind === 'asset'
			? divingModels().find(({ model }) => model.id === params.id)
			: undefined;
	if (!found) error(404, 'No dive of this craft');
	const { model, dive } = found;
	const view = modelView(model);
	const { stops, timeline, length, start, rest, craft, own, seen } = dive;
	return {
		id: view.id,
		fullName: view.fullName,
		note: model.scene!.note,
		// What the views from inside are, said on the page too, for a reader who sees no scene.
		views: viewLinks(model, 'dive'),
		inside: [model.scene!.window, model.scene!.cabin, model.scene!.hatch].flatMap((one) =>
			one ? [one.note] : []
		),
		line: view.line,
		still: stillOf(model, model.scene!.still),
		model: modelAddress(view.id),
		dataHref: modelDataAddress(view.id),
		dive: { stops, timeline, length, start, rest, craft: craft.src, own, seen },
		ours: (model.scene!.bottom ?? model.scene!.rift ?? model.scene!.plain)?.ours,
		share: shareImage(view.fullName, model.scene!.still)
	};
};
