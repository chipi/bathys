import { error } from '@sveltejs/kit';
import { modelAddress, modelDataAddress } from '#lib/address.ts';
import { citer } from '#lib/model/cite.ts';
import { howModels, modelView, viewLinks } from '#lib/server/models.ts';
import { shareImage } from '#lib/server/share.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = howModels().length > 0;

export const entries: EntryGenerator = () => howModels().map(({ id }) => ({ kind: 'asset', id }));

export const load: PageServerLoad = ({ params }) => {
	const found =
		params.kind === 'asset' ? howModels().find(({ id }) => id === params.id) : undefined;
	if (!found) error(404, 'How this craft works is not told');
	const how = found.how!;
	const cite = citer(found.sources);
	const view = modelView(found);
	return {
		id: found.id,
		name: found.name,
		fullName: found.full_name,
		title: how.title,
		line: how.line,
		note: how.note,
		views: viewLinks(found, 'how'),
		model: modelAddress(found.id),
		dataHref: modelDataAddress(found.id),
		still: view.still,
		full: how.full_depth_ft,
		steps: how.steps.map((step) => ({
			title: step.title,
			text: step.text.map((told) => told.text),
			times: step.times?.map(({ time, what }) => ({ time, what })),
			sourceLine: step.source_line,
			label: step.label,
			// A step that draws the liquids says that the drawing is a diagram.
			note: step.note ?? (step.show.includes('gas') ? how.liquid_note : undefined),
			sources: cite.grouped([
				...step.text.flatMap((told) => told.citations),
				...(step.times ?? []).flatMap((time) => time.citations),
				...(step.note_citations ?? [])
			])
		})),
		share: shareImage(found.full_name, found.still)
	};
};
