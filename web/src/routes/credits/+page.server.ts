import { manifests, type Shown } from '#lib/server/manifests.ts';
import { PROVIDERS_TERMS, type Graphic, type Picture } from '#lib/server/media.ts';
import { data as words } from '#lib/strings/index.ts';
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
	thumb: string | null;
	focal?: [number, number];
	usedOn: Shown['usedOn'];
}

type Recorded = Picture & { non_commercial?: boolean; no_derivatives?: boolean };

// A licence whose name does not say what it forbids gets the words after it.
function licenceOf(record: Recorded): string {
	const marks = [
		(record.non_commercial || /-NC(-|$)/.test(record.licence_id)) &&
			!/\bNC\b|non-?commercial/i.test(record.licence) &&
			text.nonCommercial,
		(record.no_derivatives || /-ND(-|$)/.test(record.licence_id)) &&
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
			modifications: record.modifications?.join(', ')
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
		focal: record.focal
	};
}

// Reused material by where it came from; what is Bathys's own stands apart, last.
function sourceOf(shown: Shown): { id: string; name: string; rank: number; host?: string } {
	const url = shown.from === 'pictures' ? (shown.record as Picture).source_page_url : '';
	if ((shown.record as Partial<Picture>).licence_id === PROVIDERS_TERMS) {
		return { id: 'bathys-renders', name: text.renders, rank: 2 };
	}
	if (!url) return { id: 'bathys-illustrations', name: text.illustrations, rank: 2 };
	const host = new URL(url).host;
	if (shown.own) return { id: 'our-photographs', name: text.photographs, rank: 1, host };
	const name = host === 'commons.wikimedia.org' ? text.commons : host.replace(/^www\./, '');
	return { id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, rank: 0, host };
}

export const load: PageServerLoad = () => {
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
			licences: text.perFile([...licences].sort((a, b) => a.localeCompare(b, 'en')).join(', ')),
			host: host && { name: host, url: `https://${host}` }
		}));
	return { sections, count: sections.reduce((n, s) => n + s.items.length, 0) };
};
