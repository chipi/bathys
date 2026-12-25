import { error } from '@sveltejs/kit';
import { KINDS, kindOf } from '#lib/components/atlas/kinds.ts';
import { catalogueCards } from '../views.server.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => KINDS.map(({ url }) => ({ kind: url }));

export const load: PageServerLoad = ({ params }) => {
	const kind = kindOf(params.kind);
	if (!kind) error(404, 'No such catalogue');
	return { cards: catalogueCards(kind.url) };
};
