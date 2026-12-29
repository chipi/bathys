import { error } from '@sveltejs/kit';
import { entryAddress } from '#lib/address.ts';
import { content } from '#lib/server/content.ts';
import { modelOf, modelView, publishedModels, viewLinks } from '#lib/server/models.ts';
import { shareImage } from '#lib/server/share.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

// A route that is to be prerendered and has no page fails the build.
export const prerender = publishedModels().length > 0;

export const entries: EntryGenerator = () =>
	publishedModels().map(({ id }) => ({ kind: 'asset', id }));

export const load: PageServerLoad = ({ params }) => {
	const found = params.kind === 'asset' ? modelOf(params.id) : undefined;
	if (!found) error(404, 'No such model');
	const entry = content().kinds.get('asset')?.get(found.id);
	if (!entry) throw new Error(`model/${found.id}: no file for asset/${found.id}`);
	const view = modelView(found);
	return {
		view,
		views: viewLinks(found, 'craft'),
		entry: { name: entry.name, href: entryAddress('asset', entry.id) },
		share: shareImage(view.fullName, view.stillId)
	};
};
