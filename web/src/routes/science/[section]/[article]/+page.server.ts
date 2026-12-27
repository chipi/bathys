import { error } from '@sveltejs/kit';
import { scienceArticle } from '#lib/server/editorial.ts';
import { shareImage } from '#lib/server/share.ts';
import { articleView, fullArticles, scienceTree } from '../../views.server.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => fullArticles();

export const load: PageServerLoad = ({ params }) => {
	const article = articleView(params.section, params.article);
	if (!article) error(404, 'No such science article');
	const hero = scienceArticle(params.article)?.hero;
	return {
		article,
		tree: scienceTree(),
		share: hero ? shareImage(hero.alt, hero.picture) : null
	};
};
