import { searchIndex } from '#lib/server/search-index.ts';
import type { RequestHandler } from './$types';

export const prerender = true;

// The one file with a fixed address: it names the others, whose names change with their content.
export const GET: RequestHandler = () =>
	new Response(searchIndex().names, { headers: { 'content-type': 'application/json' } });
