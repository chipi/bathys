import { featureIndex } from '../views.server.ts';
import { featureCards } from './cards.server.ts';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = () => {
	const cards = new Map(featureCards().map((card) => [card.href, card]));
	return {
		groups: featureIndex().map(({ name, articles }) => ({
			id: `part-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
			name,
			articles: articles.map(({ href, subject }) => ({ ...cards.get(href)!, subject }))
		}))
	};
};
