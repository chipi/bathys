// A surface ship's tour: the stops through her, and the same in words. The twin of a craft's dive.
import { error } from '@sveltejs/kit';
import { modelAddress, modelDataAddress, siteDataAddress } from '#lib/address.ts';
import { modelOf, modelView, stillOf, viewLinks } from '#lib/server/models.ts';
import { shareImage } from '#lib/server/share.ts';
import { publishedSites, siteStill, siteView, tourFor, tourOf } from '#lib/server/sites.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

const tours = () => publishedSites().filter((site) => tourOf(site) && modelOf(tourOf(site)!));

export const prerender = tours().length > 0;

export const entries: EntryGenerator = () =>
	tours().map((site) => ({ kind: 'asset', id: tourOf(site)! }));

export const load: PageServerLoad = ({ params }) => {
	const site = params.kind === 'asset' ? tourFor(params.id) : undefined;
	const model = site && modelOf(params.id);
	if (!site || !model) error(404, 'No tour of this craft');
	const view = modelView(model);
	const told = siteView(site);
	// Where along the ship each stop looks, as a share from the stern, and the metres from the bow.
	const [aft, fore] = model.overall_box.x;
	const where = Object.fromEntries(
		site.stops.map(({ id, look }) => [
			id,
			{ along: (look[0] - aft) / (fore - aft), fromBow: Math.round(fore - look[0]) }
		])
	);
	return {
		id: view.id,
		fullName: view.fullName,
		note: site.note,
		about: site.about,
		views: viewLinks(model, 'tour'),
		still: siteStill(site.still) ?? stillOf(model),
		outline: model.side ? stillOf(model, model.side)?.src : undefined,
		model: modelAddress(view.id),
		dataHref: siteDataAddress(site.id),
		shipHref: modelDataAddress(model.id),
		// The craft that stands on deck comes from its own model; with none, the tour goes without it.
		craftHref:
			site.saucer && modelOf(site.saucer.model) ? modelDataAddress(site.saucer.model) : null,
		stops: told.stops,
		where,
		sources: told.sources,
		share: shareImage(view.fullName, site.still)
	};
};
