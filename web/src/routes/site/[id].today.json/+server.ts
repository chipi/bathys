import { error, json } from '@sveltejs/kit';
import { publishedSites, siteData, siteOf } from '#lib/server/sites.ts';
import type { EntryGenerator, RequestHandler } from './$types';

// Only a site that tells a second time has this file.
const told = () => publishedSites().filter((found) => found.today);

export const prerender = told().length > 0;

export const entries: EntryGenerator = () => told().map(({ id }) => ({ id }));

export const GET: RequestHandler = ({ params }) => {
	const found = siteOf(params.id);
	if (!found?.today) error(404, 'No such time');
	return json(siteData(found, true));
};
