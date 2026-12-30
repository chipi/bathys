import { sourceOf } from '#lib/server/credit-groups.ts';
import { inOneRead } from '#lib/server/files.ts';
import { manifests, type Shown } from '#lib/server/manifests.ts';
import type { Graphic, Picture } from '#lib/server/media.ts';
import { data as words, globe } from '#lib/strings/index.ts';
import { load as sources } from '../data/+page.server.ts';
import type { PageServerLoad } from './$types';

export const prerender = true;

const text = words.credits;

interface Item {
	key: string;
	title: string;
	author: string;
	licence: string;
	licenceUrl?: string;
	original?: string;
	checkedAgainst?: { name: string; url: string };
	modifications?: string;
	// The words the provider of a chart's data asks for, as its own page gives them.
	acknowledgement?: string;
	thumb: string | null;
	focal?: [number, number];
	usedOn: Shown['usedOn'];
}

type Recorded = Picture & {
	non_commercial?: boolean;
	no_derivatives?: boolean;
	acknowledgement?: string;
};

// A licence whose name does not say what it forbids gets the words after it.
function licenceOf(
	record: Pick<Recorded, 'licence' | 'licence_id' | 'non_commercial' | 'no_derivatives'>
): string {
	const marks = [
		(record.non_commercial || /-NC(-|$)/.test(record.licence_id ?? '')) &&
			!/\bNC\b|non-?commercial/i.test(record.licence) &&
			text.nonCommercial,
		(record.no_derivatives || /-ND(-|$)/.test(record.licence_id ?? '')) &&
			!/\bND\b|no ?derivatives/i.test(record.licence) &&
			text.noDerivatives
	].filter(Boolean);
	return [record.licence, ...marks].join(', ');
}

function drawingTitle({ id, record, usedOn }: Shown): string {
	const { name } = record as Graphic;
	if (name) return name;
	if (id.startsWith('kind-')) {
		const kind = id.slice('kind-'.length);
		return text.standIn(text.standKinds[kind] ?? kind);
	}
	return text.drawingFor(usedOn[0].title);
}

function item(shown: Shown): Item {
	const { id, from, src, usedOn } = shown;
	const base = { key: `${from}-${id}`, thumb: src, usedOn };
	if (from === 'graphics') {
		const { reference, ...record } = shown.record as Graphic & { modifications?: string[] };
		return {
			...base,
			title: drawingTitle(shown),
			author: text.illustration,
			licence: text.illustrationLicence,
			licenceUrl: text.illustrationLicenceUrl,
			...(reference.url && {
				checkedAgainst: {
					name: reference.file.replace(/\.(jpe?g|png|tiff?)$/i, ''),
					url: reference.url
				}
			}),
			modifications: record.modifications?.join(', '),
			focal: record.focal
		};
	}
	const record = shown.record as Recorded;
	return {
		...base,
		// A record keeps the file's name where its provider gave no other title.
		title: record.title.replace(/^File:/, '').replace(/\.(jpe?g|png|tiff?|gif|svg|webp)$/i, ''),
		author: record.author_or_credit,
		licence: licenceOf(record),
		licenceUrl: record.licence_url || undefined,
		original: record.source_page_url || undefined,
		acknowledgement: record.acknowledgement,
		focal: record.focal
	};
}

// A video site's own licence name carries no address: its page about that licence is the link.
const VIDEO_LICENCES: Record<string, string> = {
	'Creative Commons Attribution': 'https://support.google.com/youtube/answer/2797468'
};

// The videos entries link to: listed like a picture, so that all under one licence can be found.
function videos(): { id: string; name: string; items: Item[] } {
	const items = manifests().videos.map((video) => ({
		key: `video-${video.id}`,
		title: video.title,
		author: video.credit,
		licence: licenceOf({ ...video, licence_id: video.licence_id ?? '' }),
		original: video.source,
		licenceUrl: VIDEO_LICENCES[video.licence],
		thumb: null,
		usedOn: video.usedOn
	}));
	return { id: 'videos', name: text.videos, items };
}

// The names alone: a credit's tail after a slash or a dot says where the file was, not who made it.
function creditedTo(shown: Shown[]): string[] {
	const names = shown.flatMap((one) => {
		if (sourceOf(one).rank !== 0) return [];
		const name = (one.record as Picture).author_or_credit
			.split(/ \/ | · /)[0]
			.replace(/^© /, '')
			.trim();
		return /^(unknown|unidentified|unlisted)\b/i.test(name) ? [] : [name];
	});
	return [...new Set(names)].sort((a, b) => a.localeCompare(b, 'en'));
}

// The makers of the Globe's base map and of the coastline of the pages' own maps, and the provider of
// each dataset the Sources page lists.
function dataFrom(): string[] {
	const { gebco, nasa, eox, emodnet, osm } = globe.credits.names;
	// The relief is named where a map drawn from it is shown.
	const relief = manifests().shown.some(({ record }) => 'map' in record)
		? [text.thanks.relief]
		: [];
	const maps = [gebco, nasa, eox, emodnet, osm.replace(/^© /, ''), text.thanks.coast, ...relief];
	return [...new Set([...maps, ...sources().snapshot.map((dataset) => dataset.provider)])];
}

const page = () => {
	const groups = new Map<
		string,
		{ source: ReturnType<typeof sourceOf>; licences: Set<string>; items: Item[] }
	>();
	for (const shown of manifests().shown) {
		const source = sourceOf(shown);
		let group = groups.get(source.id);
		if (!group) groups.set(source.id, (group = { source, licences: new Set(), items: [] }));
		const made = item(shown);
		group.licences.add(made.licence);
		group.items.push(made);
	}
	const sections = [...groups.values()]
		.sort((a, b) => a.source.rank - b.source.rank || b.items.length - a.items.length)
		.map(({ source: { id, name, host }, licences, items }) => ({
			id,
			name,
			items,
			...(id === 'our-photographs' && { note: words.ownPhotographs }),
			...(id === 'covers' && { note: text.coversNote }),
			licences: text.perFile([...licences].sort((a, b) => a.localeCompare(b, 'en')).join(', ')),
			host: host && { name: host, url: `https://${host}` }
		}));
	const linked = videos();
	if (linked.items.length) {
		const licences = [...new Set(linked.items.map((item) => item.licence))];
		sections.push({
			...linked,
			licences: text.perFile(licences.sort((a, b) => a.localeCompare(b, 'en')).join(', ')),
			host: undefined
		});
	}
	return {
		sections,
		count: sections.reduce((n, s) => n + s.items.length, 0),
		thanks: { pictures: creditedTo(manifests().shown), data: dataFrom() }
	};
};

export const load: PageServerLoad = () => inOneRead(page);
