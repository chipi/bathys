import { error } from '@sveltejs/kit';
import { lineUp } from '#lib/server/line-up.ts';
import { publishedModels } from '#lib/server/models.ts';
import type { PageServerLoad } from './$types';

// A release with no reviewed model has no such page.
export const prerender = publishedModels().length > 0;

export const load: PageServerLoad = () => {
	const craft = lineUp();
	if (!craft.length) error(404, 'No craft has a model');
	return { craft };
};
