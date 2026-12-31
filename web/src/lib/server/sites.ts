// The sites of the content, places that are walked round, and what their pages, panels and data files
// take from them.
import { modelTourAddress, visitAddress } from '#lib/address.ts';
import { citer } from '#lib/model/cite.ts';
import type { FilmData, FilmView } from '#lib/site/film.ts';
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

/** A tour is a site of one craft, drawn from that craft's model: it is walked through, not round, and
 * it stands as a view of that model. */
export const tourOf = (site: SiteFile): string | undefined =>
	site.assets.length === 1 && site.buildings[0]?.model === site.assets[0]
		? site.assets[0]
		: undefined;

export const tourFor = (asset: string): SiteFile | undefined =>
	publishedSites().find((site) => tourOf(site) === asset);

export const siteAddress = (site: SiteFile): string => {
	const craft = tourOf(site);
	return craft ? modelTourAddress(craft) : visitAddress(site.mission);
};

/** The visit a mission, a craft or habitat, or a place is part of. */
export function visitOf(kind: string, id: string): string | undefined {
	const found = publishedSites().find(
		(site) =>
			!tourOf(site) &&
			((kind === 'mission' && site.mission === id) ||
				(kind === 'asset' && site.assets.includes(id)) ||
				(kind === 'place' && site.place === id))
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
export function siteData(site: SiteFile): SiteData {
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

// What a film's run needs, fetched when it is started; its words stay on the page.
export function filmData(site: SiteFile, id: string): FilmData | undefined {
	const film = site.films?.find((one) => one.id === id);
	if (!film) return undefined;
	const { lamps, tracks, things, cues, props, gauge, without } = film;
	const shots = film.shots.map(
		({
			id,
			seconds,
			eye,
			look,
			eye_narrow,
			look_narrow,
			hide,
			wide,
			across,
			lean,
			stop,
			sound
		}) => ({
			id,
			seconds,
			eye,
			look,
			eye_narrow,
			look_narrow,
			hide,
			wide,
			across,
			lean,
			stop,
			sound
		})
	);
	return { id, lamps, tracks, things, cues, props, gauge, without, shots };
}

function filmViews(site: SiteFile, cite: ReturnType<typeof citer>): FilmView[] {
	return (site.films ?? []).map(({ id, title, button, mark, note, card, shots }) => ({
		id,
		title,
		button,
		mark,
		note,
		card: card && { text: card.text, sources: cite.grouped(card.citations) },
		shots: shots.map((shot) => ({
			id: shot.id,
			seconds: shot.seconds,
			text: shot.text,
			stop: shot.stop,
			status: shot.status,
			sources: cite.grouped(shot.citations),
			still: shot.still ? siteStill(shot.still) : undefined
		}))
	}));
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
		films: filmViews(site, cite),
		sources: site.sources
	};
}
