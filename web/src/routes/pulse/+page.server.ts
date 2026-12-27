import { articleAddress } from '#lib/address.ts';
import { scienceArticle } from '#lib/server/editorial.ts';

export function load() {
	const article = scienceArticle('baselines');
	return {
		baselines: article?.state === 'full' ? articleAddress(article.section, article.id) : null
	};
}
