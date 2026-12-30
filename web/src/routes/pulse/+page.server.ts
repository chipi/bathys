import { articleAddress } from '#lib/address.ts';
import { scienceArticle } from '#lib/server/editorial.ts';
import { picture } from '#lib/server/media.ts';

export function load() {
	const article = scienceArticle('baselines');
	// The page's two stored pictures, where the body this build runs on holds them.
	const still = picture('still-pulse');
	return {
		baselines: article?.state === 'full' ? articleAddress(article.section, article.id) : null,
		relief: picture('pulse-relief')?.src ?? null,
		still: still?.src ? { src: still.src, alt: still.alt ?? '' } : null
	};
}
