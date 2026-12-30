// A visit: the site a mission built, walked round, and the same in words.
import { error } from '@sveltejs/kit';
import { entryAddress, modelDataAddress, siteDataAddress, siteTodayAddress } from '#lib/address.ts';
import { modelOf } from '#lib/server/models.ts';
import { shareImage } from '#lib/server/share.ts';
import { publishedSites, siteView } from '#lib/server/sites.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = publishedSites().length > 0;

export const entries: EntryGenerator = () =>
	publishedSites().map(({ mission }) => ({ kind: 'mission', id: mission }));

export const load: PageServerLoad = ({ params }) => {
	const site =
		params.kind === 'mission'
			? publishedSites().find((found) => found.mission === params.id)
			: undefined;
	if (!site) error(404, 'No visit here');
	const view = siteView(site);
	return {
		...view,
		back: entryAddress('mission', site.mission),
		dataHref: siteDataAddress(site.id),
		today: view.today && { ...view.today, dataHref: siteTodayAddress(site.id) },
		// The craft that stands in the scene comes from its own model; with none, the scene stands without it.
		craftHref: modelOf(site.saucer.model) ? modelDataAddress(site.saucer.model) : null,
		assetLinks: Object.fromEntries(site.assets.map((id) => [id, entryAddress('asset', id)])),
		share: shareImage(view.fullName, site.still)
	};
};
