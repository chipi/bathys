import { error } from '@sveltejs/kit';
import { searchIndex } from '#lib/server/search-index.ts';
import type { EntryGenerator, RequestHandler } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () =>
	[...searchIndex().passages.keys()].map((file) => ({ file }));

export const GET: RequestHandler = ({ params }) => {
	const found = searchIndex().passages.get(params.file);
	if (!found) error(404, 'No such file');
	return new Response(found, { headers: { 'content-type': 'application/json' } });
};
