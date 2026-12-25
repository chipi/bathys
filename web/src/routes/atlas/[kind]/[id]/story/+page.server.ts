import { error } from '@sveltejs/kit';
import { getEntry } from '#lib/server/catalogue.ts';
import { featureArticle, featureArticles } from '#lib/server/editorial.ts';
import { articleView, type FeaturePlace } from './view.server';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () =>
	featureArticles().map(({ id }) => ({ kind: 'place', id }));

export const load: PageServerLoad = ({ params }) => {
	const article = params.kind === 'place' ? featureArticle(params.id) : undefined;
	if (!article) error(404, 'No such article');
	const place = getEntry('place', article.id) as FeaturePlace | undefined;
	if (!place) throw new Error(`feature-article/${article.id}: no file for place/${article.id}`);
	return { view: articleView(article, place) };
};
