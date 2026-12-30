import { articleAddress, storyAddress } from '#lib/address.ts';
import { scienceArticle, story } from './editorial.ts';

export interface Onward {
	kind: 'article' | 'story';
	href: string;
	title: string;
}

/** Where a view of Pulse leads on: its science article and its story, where this build has them
 * written. */
export function onwardTo(article: string, told: string): Onward[] {
	const read = scienceArticle(article);
	const tale = story(told);
	return [
		...(read?.state === 'full'
			? [
					{
						kind: 'article' as const,
						href: articleAddress(read.section, read.id),
						title: read.title
					}
				]
			: []),
		...(tale ? [{ kind: 'story' as const, href: storyAddress(tale.id), title: tale.title }] : [])
	];
}
