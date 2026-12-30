import { articleAddress, storyAddress } from '#lib/address.ts';
import { scienceArticle, story } from '#lib/server/editorial.ts';
import { picture } from '#lib/server/media.ts';

// The relief of each pole and the mask of its sea, where the body this build runs on holds them.
export function load() {
	const of = (pole: string) => ({
		relief: picture(`pulse-ice-relief-${pole}`)?.src ?? null,
		sea: picture(`pulse-ice-sea-${pole}`)?.src ?? null
	});
	const article = scienceArticle('sea-ice');
	const told = story('antarctic-ice');
	const onward = [
		...(article?.state === 'full'
			? [
					{
						kind: 'article' as const,
						href: articleAddress(article.section, article.id),
						title: article.title
					}
				]
			: []),
		...(told ? [{ kind: 'story' as const, href: storyAddress(told.id), title: told.title }] : [])
	];
	return { pictures: { N: of('north'), S: of('south') }, onward };
}
