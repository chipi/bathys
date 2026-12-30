// The sites of the content, places that are walked round, and what their pages, panels and data files
// take from them.
import { visitAddress } from '#lib/address.ts';
import { citer } from '#lib/model/cite.ts';
import type { SiteData, SiteFile } from '#lib/site/types.ts';
import { files } from './files';
import { picture } from './media';
import { release } from './release';

/** A release has no page, link, data file or credit for a site with no recorded review. */
export function publishedSites(): SiteFile[] {
	const all = [...((files().written.get('site')?.values() ?? []) as Iterable<SiteFile>)];
	return all.filter((found) => !release || found.reviewed);
}

export const siteOf = (id: string): SiteFile | undefined =>
	publishedSites().find((found) => found.id === id);

/** The visit a mission, a craft or habitat, or a place is part of. */
export function visitOf(kind: string, id: string): string | undefined {
	const found = publishedSites().find(
		(site) =>
			(kind === 'mission' && site.mission === id) ||
			(kind === 'asset' && site.assets.includes(id)) ||
			(kind === 'place' && site.place === id)
	);
	if (!found) return undefined;
	const stop = kind === 'asset' ? found.things.find((one) => one.asset === id)?.stop : undefined;
	return stop ? `${visitAddress(found.mission)}#${stop}` : visitAddress(found.mission);
}

/** A picture of a site's page, where its file is there. */
export function siteStill(id: string) {
	const found = picture(id);
	if (!found?.src) return undefined;
	return {
		src: found.src,
		alt: found.alt ?? found.caption ?? found.title,
		credit: `${found.author_or_credit} · ${found.licence}`,
		source: found.source_page_url || undefined
	};
}

// What the scene draws; the words stay on the page.
// The site as it is at its later time: what is gone is left out, and what the time says stands instead.
function asToday(site: SiteFile): SiteFile {
	const { gone, stops, parts, figures, life, bubbles, lights, reef } = site.today!;
	const left = new Set(gone);
	return {
		...site,
		stops,
		parts: [...site.parts.filter((part) => !left.has(part.group)), ...parts],
		buildings: site.buildings.filter((one) => !left.has(one.group)),
		ships: left.has('ships') ? [] : site.ships,
		figures,
		life,
		bubbles,
		lights,
		reef
	};
}

export function siteData(asked: SiteFile, today = false): SiteData {
	const site = today ? asToday(asked) : asked;
	const {
		finishes,
		glow,
		parts,
		figures,
		reef,
		life,
		bubbles,
		lights,
		water,
		ships,
		saucer,
		places,
		buildings
	} = site;
	const stops = site.stops.map(({ id, eye, look, eye_narrow, look_narrow, hide, wide }) => ({
		id,
		eye,
		look,
		eye_narrow,
		look_narrow,
		hide,
		wide
	}));
	return {
		finishes,
		glow,
		parts,
		figures,
		reef,
		life,
		bubbles,
		lights,
		water,
		ships,
		buildings,
		saucer,
		places,
		stops
	};
}

export function siteView(site: SiteFile) {
	const cite = citer(site.sources);
	const then = site.then_now;
	const [before, after] = then ? [siteStill(then.then), siteStill(then.now)] : [];
	return {
		id: site.id,
		fullName: site.full_name,
		title: site.title,
		line: site.line,
		moment: site.moment,
		note: site.note,
		about: site.about,
		still: siteStill(site.still),
		stillId: site.still,
		stops: site.stops.map((stop) => ({
			id: stop.id,
			title: stop.title,
			text: stop.text,
			ours: stop.ours,
			sources: cite.grouped(stop.citations)
		})),
		things: site.things.map((thing) => ({
			name: thing.name,
			asset: thing.asset,
			how: thing.how,
			sources: cite.grouped(thing.citations)
		})),
		thenNow:
			then && before && after
				? { ...then, before, after, sources: cite.grouped(then.citations) }
				: undefined,
		sources: site.sources,
		today: site.today && {
			label: site.today.label,
			// The saucer is drawn from its own model; a time without it asks for none.
			craft: !site.today.gone.includes('saucer'),
			stops: site.today.stops.map((stop) => ({
				id: stop.id,
				title: stop.title,
				text: stop.text,
				ours: stop.ours,
				sources: cite.grouped(stop.citations)
			}))
		}
	};
}
