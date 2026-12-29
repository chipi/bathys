import { error } from '@sveltejs/kit';
import { modelAddress, modelDataAddress } from '#lib/address.ts';
import { citer } from '#lib/model/cite.ts';
import { howModels, modelView, toldSteps, viewLinks } from '#lib/server/models.ts';
import { shareImage } from '#lib/server/share.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = howModels().length > 0;

export const entries: EntryGenerator = () => howModels().map(({ id }) => ({ kind: 'asset', id }));

export const load: PageServerLoad = ({ params }) => {
	const found =
		params.kind === 'asset' ? howModels().find(({ id }) => id === params.id) : undefined;
	if (!found) error(404, 'How this craft works is not told');
	const told = toldSteps(found);
	const cite = citer(found.sources);
	const view = modelView(found);
	return {
		id: found.id,
		name: found.name,
		fullName: found.full_name,
		title: told.title,
		line: told.line,
		note: told.note,
		views: viewLinks(found, 'how'),
		model: modelAddress(found.id),
		dataHref: modelDataAddress(found.id),
		still: view.still,
		full: told.full,
		steps: told.steps.map((step) => ({
			title: step.title,
			text: step.text.map((one) => one.text),
			times: step.times?.map(({ time, what }) => ({ time, what })),
			sourceLine: step.source_line,
			label: step.label,
			note: step.note,
			figure: step.figure,
			sources: cite.grouped([
				...step.text.flatMap((one) => one.citations),
				...(step.times ?? []).flatMap((time) => time.citations),
				...(step.note_citations ?? [])
			])
		})),
		share: shareImage(found.full_name, found.still)
	};
};
