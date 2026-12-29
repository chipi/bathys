import { error } from '@sveltejs/kit';
import { figureCard, figureView, publishedFigures } from '#lib/server/interactive.ts';
import { shareImage } from '#lib/server/share.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

// Not `true`: a body of content may hold no published figure, and a build with no page to make here
// is no fault.
export const prerender = 'auto';

export const entries: EntryGenerator = () => publishedFigures().map(({ id }) => ({ id }));

export const load: PageServerLoad = ({ params }) => {
	const figure = figureView(params.id);
	if (!figure) error(404, 'No such figure');
	const card = figureCard(params.id)!;
	const still = publishedFigures().find((found) => found.id === params.id)!.still;
	return { figure, share: shareImage(card.still.alt, still) };
};
