import { error } from '@sveltejs/kit';
import { page, told, toldStory } from '../views.server.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => told().map(({ id }) => ({ id }));

export const load: PageServerLoad = ({ params }) => {
	const found = toldStory(params.id);
	if (!found) error(404, 'No such story');
	return page(found);
};
