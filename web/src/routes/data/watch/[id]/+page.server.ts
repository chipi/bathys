import { error } from '@sveltejs/kit';
import { publishedFigures } from '#lib/server/interactive.ts';
import { fullArticles } from '../../../science/views.server.ts';
import { WATCH_IDS, type WatchId } from '#lib/watch/types.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => WATCH_IDS.map((id) => ({ id }));

export const load: PageServerLoad = ({ params }) => {
	if (!WATCH_IDS.includes(params.id as WatchId)) error(404, 'Nothing is watched by that name');
	// The figures and science articles this build has a page for: a body of content may hold none,
	// and no link is made to a page that is not there.
	return {
		id: params.id as WatchId,
		figures: publishedFigures().map((figure) => figure.id),
		articles: fullArticles().map((one) => `/science/${one.section}/${one.article}`)
	};
};
