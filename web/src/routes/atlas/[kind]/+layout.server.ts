import { error } from '@sveltejs/kit';
import { kindOf } from '#lib/components/atlas/kinds.ts';
import { publishedModels } from '#lib/server/models.ts';
import { tilesOf } from '../views.server.ts';
import type { LayoutServerLoad } from './$types';

export const prerender = true;

// The tiles and no card: cards in every entry page would grow the output with the square of a kind.
export const load: LayoutServerLoad = ({ params }) => {
	const kind = kindOf(params.kind);
	if (!kind) error(404, 'No such catalogue');
	// The research assets lead to the page that stands the craft side by side.
	const lineUp = kind.url === 'asset' && publishedModels().length > 0;
	return { kind: kind.url, tiles: tilesOf(kind.url), lineUp };
};
