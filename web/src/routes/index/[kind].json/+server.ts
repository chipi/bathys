import { error, json } from '@sveltejs/kit';
import { KINDS, kindOf } from '#lib/components/atlas/kinds.ts';
import { catalogueCards } from '../../atlas/views.server.ts';
import type { EntryGenerator, RequestHandler } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => KINDS.map(({ url }) => ({ kind: url }));

export const GET: RequestHandler = ({ params }) => {
	const kind = kindOf(params.kind);
	if (!kind) error(404, 'No such catalogue');
	return json(catalogueCards(kind.url));
};
