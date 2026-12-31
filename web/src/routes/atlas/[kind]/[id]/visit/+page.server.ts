// A visit: the site a mission built, walked round, and the same in words.
import { error } from '@sveltejs/kit';
import { entryAddress, modelDataAddress, siteDataAddress } from '#lib/address.ts';
import { modelOf } from '#lib/server/models.ts';
import { shareImage } from '#lib/server/share.ts';
import { publishedSites, siteView, tourOf } from '#lib/server/sites.ts';

// A ship's tour is a view of her model, not a visit.
const visits = () => publishedSites().filter((site) => !tourOf(site));
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = visits().length > 0;

export const entries: EntryGenerator = () =>
	visits().map(({ mission }) => ({ kind: 'mission', id: mission }));

export const load: PageServerLoad = ({ params }) => {
	const site =
		params.kind === 'mission' ? visits().find((found) => found.mission === params.id) : undefined;
	if (!site) error(404, 'No visit here');
	const view = siteView(site);
	return {
		...view,
		back: entryAddress('mission', site.mission),
		dataHref: siteDataAddress(site.id),
		// The craft that stands in the scene comes from its own model; with none, the scene stands without it.
		craftHref: modelOf(site.saucer.model) ? modelDataAddress(site.saucer.model) : null,
		assetLinks: Object.fromEntries(site.assets.map((id) => [id, entryAddress('asset', id)])),
		share: shareImage(view.fullName, site.still)
	};
};
