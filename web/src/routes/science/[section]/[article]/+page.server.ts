import { error } from '@sveltejs/kit';
import { articleView, fullArticles } from '../../views.server.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => fullArticles();

export const load: PageServerLoad = ({ params }) => {
	const article = articleView(params.section, params.article);
	if (!article) error(404, 'No such science article');
	return { article };
};
