import { error, json } from '@sveltejs/kit';
import { filmData, publishedSites, siteOf } from '#lib/server/sites.ts';
import type { EntryGenerator, RequestHandler } from './$types';

const films = () =>
	publishedSites().flatMap(({ id, films }) => (films ?? []).map((film) => ({ id, film: film.id })));

export const prerender = films().length > 0;

export const entries: EntryGenerator = films;

export const GET: RequestHandler = ({ params }) => {
	const site = siteOf(params.id);
	const found = site && filmData(site, params.film);
	if (!found) error(404, 'No such film');
	return json(found);
};
