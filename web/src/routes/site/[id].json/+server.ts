import { error, json } from '@sveltejs/kit';
import { publishedSites, siteData, siteOf } from '#lib/server/sites.ts';
import type { EntryGenerator, RequestHandler } from './$types';

// A route that is to be prerendered and has no file fails the build.
export const prerender = publishedSites().length > 0;

export const entries: EntryGenerator = () => publishedSites().map(({ id }) => ({ id }));

export const GET: RequestHandler = ({ params }) => {
	const found = siteOf(params.id);
	if (!found) error(404, 'No such site');
	return json(siteData(found));
};
