import { error } from '@sveltejs/kit';
import { getEntry } from '#lib/server/catalogue.ts';
import { featureArticle, featureArticles } from '#lib/server/editorial.ts';
import { release } from '#lib/server/release.ts';
import { shareImage } from '#lib/server/share.ts';
import { articleView, type FeaturePlace } from './view.server';
import type { EntryGenerator, PageServerLoad } from './$types';

// In a release a feature article with no recorded review has no page.
const published = () => featureArticles().filter((a) => !release || a.reviewed);

// A route that is to be prerendered and has no page fails the build.
export const prerender = !release || published().length > 0;

export const entries: EntryGenerator = () => published().map(({ id }) => ({ kind: 'place', id }));

export const load: PageServerLoad = ({ params }) => {
	const article = params.kind === 'place' ? featureArticle(params.id) : undefined;
	if (!article || (release && !article.reviewed)) error(404, 'No such article');
	const place = getEntry('place', article.id) as FeaturePlace | undefined;
	if (!place) throw new Error(`feature-article/${article.id}: no file for place/${article.id}`);
	return { view: articleView(article, place), share: shareImage(article.title, article.hero) };
};
