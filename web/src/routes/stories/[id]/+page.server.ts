import { error } from '@sveltejs/kit';
import { stories, story } from '#lib/server/editorial.ts';
import { page } from '../views.server.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => stories().map(({ id }) => ({ id }));

export const load: PageServerLoad = ({ params }) => {
	const found = story(params.id);
	if (!found) error(404, 'No such story');
	return page(found);
};
