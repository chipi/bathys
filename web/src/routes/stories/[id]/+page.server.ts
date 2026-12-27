import { error } from '@sveltejs/kit';
import { shareImage } from '#lib/server/share.ts';
import { page, told, toldStory } from '../views.server.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => told().map(({ id }) => ({ id }));

export const load: PageServerLoad = ({ params }) => {
	const found = toldStory(params.id);
	if (!found) error(404, 'No such story');
	const { hero, published } = found;
	return {
		...page(found),
		published,
		share: hero ? shareImage(hero.alt, hero.picture) : null
	};
};
