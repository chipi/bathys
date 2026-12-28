import { error, json } from '@sveltejs/kit';
import { modelOf, publishedModels, sceneData } from '#lib/server/models.ts';
import type { EntryGenerator, RequestHandler } from './$types';

// A route that is to be prerendered and has no file fails the build.
export const prerender = publishedModels().length > 0;

export const entries: EntryGenerator = () => publishedModels().map(({ id }) => ({ id }));

export const GET: RequestHandler = ({ params }) => {
	const found = modelOf(params.id);
	if (!found) error(404, 'No such model');
	return json(sceneData(found));
};
