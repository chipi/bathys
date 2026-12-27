import { entryAddress, storyAddress } from '#lib/address.ts';
import { catalogueAddress, KINDS } from '#lib/components/atlas/kinds.ts';
import { cardsOf } from '#lib/server/catalogue.ts';
import { atlas, data } from '#lib/strings/index.ts';
import { featureIndex } from '../atlas/views.server.ts';
import { articleIndex } from '../science/views.server.ts';
import { told } from '../stories/views.server.ts';
import type { PageServerLoad } from './$types';

export const prerender = true;

const REFERENCE = ['sources', 'credits', 'colophon', 'library', 'about', 'privacy'] as const;

export const load: PageServerLoad = () => ({
	science: articleIndex(),
	stories: told().map((story) => ({ title: story.title, href: storyAddress(story.id) })),
	features: featureIndex().flatMap((group) =>
		group.articles.map(({ title, href }) => ({ title, href }))
	),
	atlas: KINDS.map(({ url, folder }) => ({
		name: atlas.kinds[url].name,
		href: catalogueAddress(url),
		entries: cardsOf(folder).map(({ id, name }) => ({ title: name, href: entryAddress(url, id) }))
	})),
	reference: REFERENCE.map((key) => ({
		title: data.pages[key],
		href: key === 'sources' ? '/data' : `/${key}`
	}))
});
