import { entryAddress, featureAddress } from '#lib/address.ts';
import { bandOf, firstDepth } from '#lib/components/atlas/depth.ts';
import { filtered } from '#lib/components/atlas/filter.ts';
import { plateId } from '#lib/components/atlas/groups.ts';
import {
	catalogueAddress,
	KINDS,
	kindOf,
	subkind,
	type CatalogueKind
} from '#lib/components/atlas/kinds.ts';
import { served } from '#lib/components/atlas/routes.ts';
import { ownLabel } from '#lib/components/feature/label.ts';
import type {
	CardData,
	EntryView,
	Frame,
	LinkGroup,
	LinkItem,
	MapPlate,
	MissionRow,
	Operator,
	Shot,
	Tile,
	VideoLink
} from '#lib/components/atlas/types.ts';
import {
	cardsOf,
	linksOf,
	listEntries,
	personOperators,
	type Link
} from '#lib/server/catalogue.ts';
import { content, type Content, type Entry } from '#lib/server/content.ts';
import { featureArticles, ordering } from '#lib/server/editorial.ts';
import { featureCards } from './articles/cards.server.ts';
import { nearestView } from '#lib/globe/labels.ts';
import { figureCard } from '#lib/server/interactive.ts';
import { graphic, picture, sourceOf, type Graphic, type Picture } from '#lib/server/media.ts';
import { diveOfMission, panelModel } from '#lib/server/models.ts';
import { visitOf } from '#lib/server/sites.ts';
import { release } from '#lib/server/release.ts';
import { NO_ENTRY } from '#lib/strings/todo.ts';
import { atlas, data, feature } from '#lib/strings/index.ts';

// The fields a kind's schema adds to what every entry has.
export interface FullEntry extends Entry {
	short?: string;
	colour?: string;
	about?: string[];
	depth?: number | null;
	depthNote?: string;
	depth_m?: number;
	service?: string;
	serviceLabel?: string;
	no_operator?: string;
	end_year_unknown?: { reason: string };
	no_position?: string;
	maps?: string[];
	videos?: {
		title: string;
		credit: string;
		licence: string;
		source: string;
		poster?: string;
		date?: string;
		length_s?: number;
	}[];
	checked?: { on: string; by: string };
	why?: string;
	sensitive?: string;
	where?: string;
	scientific_name?: { value: string };
	position?: { lon: number; lat: number };
	start_year?: { year: number };
	interactive?: string;
	story?: {
		art?: { path: string; alt: string; credit: string };
		beats?: { when: string; title: string; text: string }[];
		note?: string;
	};
}

const words = atlas.panel;
const NEUTRAL = '#9db3bf';
// Which drawing stands in for a thing with no photograph.
const STAND: Record<string, string> = {
	ship: 'ship',
	hov: 'hov',
	rov: 'rov',
	auv: 'auv',
	habitat: 'habitat',
	tow: 'tow',
	exp: 'exp',
	cruise: 'exp',
	prog: 'prog'
};
// Facts that the three tiles of an asset already say.
const SAID =
	/^(rated|depth|deepest|deepest sounding|in service|in water|years|owner|operator|run by|built)$/i;
const MISSION_FACT = /^mission_/;

// Unbuilt, every loader call reads all of content/ again. What one call here has read, it keeps.
let held: { kinds?: Content['kinds']; records: Map<string, Recorded | undefined> } | undefined;

function once<T>(work: () => T): T {
	if (held) return work();
	held = { records: new Map() };
	try {
		return work();
	} finally {
		held = undefined;
	}
}

function full(kind: string, id: string): FullEntry | undefined {
	const kinds = held ? (held.kinds ??= content().kinds) : content().kinds;
	return kinds.get(kind)?.get(id) as FullEntry | undefined;
}

type Recorded = (Picture | Graphic) & { src: string | null };

function record(id: string): Recorded | undefined {
	if (held?.records.has(id)) return held.records.get(id);
	const found = picture(id) ?? graphic(id);
	held?.records.set(id, found);
	return found;
}

type Credited = { credit: string; source?: string; drawn?: true; note?: string };

function credit(found: Recorded): Credited {
	if (!('author_or_credit' in found)) {
		const { note } = found;
		// A note that names the illustration is followed by the licence alone.
		const line = note
			? ownLabel(note, words.ownCredit) || data.credits.illustrationLicence
			: words.ownCredit;
		return { credit: line, drawn: true, ...(note && { note }) };
	}
	return {
		credit: `${found.author_or_credit} · ${found.licence}`,
		...(found.source_page_url && { source: found.source_page_url }),
		// Some drawings stand in pictures.json, where the author line says so.
		...(found.author_or_credit.includes(feature.illustration) && { drawn: true })
	};
}

// An asset's own picture is recorded under its id and named by no field; its gallery adds to it. A
// species has no other field for its plate than the gallery's first.
export function pictureId(kind: CatalogueKind, entry: FullEntry): string | undefined {
	return entry.pic ?? (kind === 'asset' ? entry.id : entry.gallery?.[0]);
}

export function frameOf(kind: CatalogueKind, entry: FullEntry, id = pictureId(kind, entry)): Frame {
	const found = id ? record(id) : undefined;
	if (found) {
		if (!found.src) return null;
		const focal = 'focal' in found ? found.focal : undefined;
		return {
			type: 'picture',
			src: found.src,
			alt: entry.name,
			...('alt' in found && found.alt && { description: found.alt }),
			...(focal && { focal }),
			...credit(found),
			// A ship's picture is the ship. One of a place, an expedition or an organization says what it
			// shows.
			...(kind !== 'asset' &&
				kind !== 'species' &&
				'caption' in found &&
				found.caption && {
					credit: `${found.caption.replace(/\.$/, '')} · ${credit(found).credit}`
				})
		};
	}
	if (kind === 'place' || kind === 'species') {
		return {
			type: 'art',
			icon: kind === 'place' ? 'pin' : entry.kind,
			alt: words.noPictureOf(entry.name)
		};
	}
	const stand = record(`kind-${STAND[entry.kind] ?? 'org'}`);
	if (!stand?.src) return null;
	const one = subkind(kind, entry.kind).one.toLowerCase();
	return {
		type: 'picture',
		src: stand.src,
		alt: words.standAlt(one, entry.name),
		credit: words.standCredit(one, entry.name),
		standIn: true,
		drawn: true
	};
}

// The content check holds a map's record to its words (ADR-026).
function mapsOf(entry: FullEntry): MapPlate[] {
	return (entry.maps ?? []).flatMap((id) => {
		const found = record(id) as (Picture & { src: string | null }) | undefined;
		if (!found) return [];
		const { src, alt = '', caption = '', narrow } = found;
		const small = narrow && sourceOf(narrow.file);
		return {
			src,
			alt,
			caption,
			credit: credit(found).credit,
			...(small && { narrow: { src: small, ...(narrow.alt && { alt: narrow.alt }) } })
		};
	});
}

function organization(id: string): Operator | undefined {
	const entry = full('organization', id);
	return (
		entry && {
			id,
			name: entry.name,
			short: entry.short ?? entry.name,
			colour: entry.colour ?? NEUTRAL,
			href: entryAddress('organization', id)
		}
	);
}

function operators(kind: CatalogueKind, entry: FullEntry): Operator[] {
	if (kind === 'organization') return [organization(entry.id)!];
	const people = personOperators(entry);
	if (people) return [{ name: people, short: people, colour: NEUTRAL }];
	return entry.relations
		.filter((r) => r.relation === 'operated_by' || r.relation === 'run_by')
		.flatMap((r) => organization(r.to_id) ?? []);
}

const facts = (entry: FullEntry) => entry.facts.filter((f) => !MISSION_FACT.test(f.key));
const pair = ({ label, value }: { label: string; value: string }): [string, string] => [
	label,
	value
];
const depthOf = (entry: FullEntry) => (typeof entry.depth === 'number' ? entry.depth : undefined);

// A fact that gives the depth again, under its own name or with the same number.
function repeatsDepth(fact: { label: string; value: string }, depth: number): boolean {
	const said = depth.toLocaleString('en-US').replace(/,/g, ',?');
	return (
		fact.label === atlas.columns.depth ||
		new RegExp(`(?<![\\d,.])${said}(\\.\\d+)? m\\b`).test(fact.value)
	);
}

// The depth first, then two facts. Where one of those two says the depth again, it says at least
// as much, so it stands first in the depth's place and the next fact follows.
export function assetFigures(entry: FullEntry, depth?: number): [string, string][] {
	const own = facts(entry);
	if (depth === undefined) return own.slice(0, 2).map(pair);
	const again = own.slice(0, 2).find((fact) => repeatsDepth(fact, depth));
	if (!again) {
		return [[atlas.columns.depth, atlas.metres(depth)], ...own.slice(0, 2).map(pair)];
	}
	const rest = own.filter((fact) => !repeatsDepth(fact, depth));
	return [pair(again), ...rest.slice(0, 2).map(pair)];
}

export const catalogueCards = (kind: CatalogueKind) => once(() => catalogueCardsOf(kind));

function catalogueCardsOf(kind: CatalogueKind): CardData[] {
	return cardsOf(kindOf(kind)!.folder).map((card) => {
		const entry = full(kind, card.id)!;
		const run = operators(kind, entry);
		const operator = run[0];
		const depth = depthOf(entry);
		// An asset's card shows its depth and two facts; the `card` keys of its file name fewer.
		const figures: [string, string][] =
			kind === 'asset' ? assetFigures(entry, depth) : card.figures.slice(0, 2).map(pair);
		return {
			kind,
			id: card.id,
			href: entryAddress(kind, card.id),
			name: card.name,
			subkind: card.subkind,
			type: card.type,
			status: card.status,
			years: card.years,
			curio: card.curio,
			figures,
			colour: operator?.colour ?? NEUTRAL,
			...(operator && { operator }),
			...((kind === 'asset' || kind === 'mission') && {
				by: run.map(({ id, name, short }) => ({ key: id ?? name, name: short, full: name })),
				places: entry.relations
					.filter((r) => r.relation === 'visited' || r.relation === 'dived_at')
					.flatMap((r) => full('place', r.to_id)?.name ?? [])
			}),
			...(depth !== undefined && { depth, depthNote: entry.depthNote }),
			frame: frameOf(kind, entry),
			...firstViewOf(kind, entry, depth)
		};
	});
}

// What a kind's first view adds to its card: only what the record holds.
function firstViewOf(kind: CatalogueKind, entry: FullEntry, depth?: number): Partial<CardData> {
	const fact = (key: string) => {
		const found = entry.facts.find((f) => f.key === key);
		return found && pair(found);
	};
	if (kind === 'place') {
		const metres = entry.depth_m ?? depth;
		return {
			...(entry.position && { side: nearestView(entry.position.lon, entry.position.lat) }),
			where: entry.where,
			depthText: fact('depth')?.[1] ?? (metres === undefined ? undefined : atlas.metres(metres))
		};
	}
	if (kind === 'species') {
		const plate = plateId(entry.gallery);
		const frame = plate ? frameOf(kind, entry, plate) : null;
		return {
			latin: entry.scientific_name?.value,
			...(frame?.type === 'picture' && { plate: frame }),
			standing: fact('iucn') ?? fact('status'),
			// A ray is measured across.
			length: fact('length') ?? fact('width')
		};
	}
	if (kind === 'mission') {
		return {
			startYear: entry.start_year?.year,
			...(entry.lede !== NO_ENTRY && { lede: entry.lede })
		};
	}
	return kind === 'organization' ? { short: entry.short } : {};
}

export const tilesOf = (kind: CatalogueKind) => once(() => tilesOfOf(kind));

function tilesOfOf(kind: CatalogueKind): Tile[] {
	const cards = catalogueCards(kind);
	const shot = ({ frame }: CardData) =>
		frame?.type === 'picture'
			? { src: frame.src, ...(frame.focal && { focal: frame.focal }) }
			: undefined;
	const own = (card: CardData) => {
		const id = pictureId(kind, full(kind, card.id)!);
		return !!id && !!record(id)?.src;
	};
	// A searched catalogue's tile shows a photograph where one of its entries has one.
	const photo = (card: CardData) =>
		filtered(kind) && card.frame?.type === 'picture' && !card.frame.drawn && own(card);
	const lead = (items: CardData[]) => items.find(photo) ?? items.find(own);
	const groups = Object.keys(atlas.kinds[kind].subkinds)
		.map((key) => ({ key, items: cards.filter((card) => card.subkind === key) }))
		.filter(({ items }) => items.length);
	const pictured = [
		...groups.flatMap(({ items }) => lead(items) ?? []),
		...cards.filter(photo),
		...cards.filter(own)
	];
	const shots = new Map(pictured.flatMap((card) => shot(card) ?? []).map((one) => [one.src, one]));
	const mosaic = [...shots.values()].slice(0, 4);
	return [
		{ key: 'all', name: atlas.all, count: cards.length, mosaic },
		...groups.map(({ key, items }) => ({
			key,
			name: subkind(kind, key).name,
			count: items.length,
			frame: (lead(items) ?? items[0]).frame,
			dots: items.map((card) => card.colour)
		}))
	];
}

function missionRow(id: string): MissionRow | [] {
	const entry = full('mission', id);
	if (!entry) return [];
	const frame = frameOf('mission', entry);
	return {
		key: id,
		name: entry.name,
		href: entryAddress('mission', id),
		type: entry.type,
		years: entry.years,
		curio: entry.curio,
		frame
	};
}

function linkItem(link: Link, name = `${link.phrase} ${link.name}`): LinkItem {
	return {
		key: `${link.relation}/${link.kind}/${link.id}`,
		name,
		href: served(link.href),
		kind: link.kind
	};
}

function assetCard(link: Link, note?: string): LinkItem {
	const entry = full('asset', link.id)!;
	return {
		...linkItem(link, entry.name),
		sub: note ?? entry.type,
		frame: frameOf('asset', entry)
	};
}

const READS: Record<string, (title: string) => string> = {
	'feature-article': words.feature,
	story: words.story,
	'science-article': words.science
};

function groupsOf(kind: CatalogueKind, id: string): { groups: LinkGroup[]; missions: string[] } {
	const { out, in: inward } = linksOf(kind, id);
	// By record: an entry and a piece that name each other list it once.
	const read = new Map<string, LinkItem>();
	const assets: LinkItem[] = [];
	const aboard: LinkItem[] = [];
	const carries: LinkItem[] = [];
	const other = new Map<string, LinkItem>();
	const missions: string[] = [];
	const links = [
		...out.map((link) => ({ link, out: true })),
		...inward.map((link) => ({ link, out: false }))
	];
	for (const { link, out: from } of links) {
		const { relation } = link;
		const title = READS[link.kind];
		if (title) {
			read.set(`${link.kind}/${link.id}`, linkItem(link, title(link.name)));
		} else if (from && (relation === 'operated_by' || relation === 'run_by')) {
			// Said by the operator's chip.
			continue;
		} else if (
			(kind === 'asset' && !from && relation === 'used') ||
			(kind === 'organization' && !from && relation === 'run_by')
		) {
			missions.push(link.id);
		} else if (
			(kind === 'mission' && from && relation === 'used') ||
			(kind === 'organization' && !from && relation === 'operated_by')
		) {
			assets.push(assetCard(link));
		} else if (from && relation === 'carried_by') {
			aboard.push(assetCard(link, link.note ?? words.supportShip));
		} else if (!from && relation === 'carried_by') {
			carries.push(assetCard(link));
		} else {
			const item = linkItem(link);
			other.set(`${link.phrase}/${link.kind}/${link.id}`, item);
		}
	}
	const groups: LinkGroup[] = [
		{ heading: words.read, style: 'links', items: [...read.values()] },
		{
			heading: kind === 'organization' ? words.runs : words.assets,
			style: 'cards',
			items: assets
		},
		{ heading: words.aboard, style: 'cards', items: aboard },
		{ heading: words.carries, style: 'cards', items: carries },
		{ heading: words.linked, style: 'links', items: [...other.values()] }
	];
	return { groups: groups.filter((group) => group.items.length), missions };
}

// The entry's own pictures, then those of what it is linked to; five at most.
function shotsOf(kind: CatalogueKind, entry: FullEntry, groups: LinkGroup[]) {
	const shots: Shot[] = [];
	let recorded = false;
	const add = (id: string | undefined, name: string, note?: string) => {
		const found = id ? record(id) : undefined;
		if (!found) return;
		recorded = true;
		if (!found.src || shots.some((shot) => shot.src === found.src)) return;
		const caption = 'caption' in found ? found.caption : undefined;
		const title = caption ?? (note ? `${name} (${note})` : name);
		const { focal } = found;
		shots.push({
			src: found.src,
			alt: ('alt' in found && found.alt) || caption || name,
			title,
			...(focal && { focal }),
			...credit(found)
		});
	};
	add(pictureId(kind, entry), entry.name);
	for (const id of entry.gallery ?? []) add(id, entry.name);
	const notes: Record<string, string> = {
		[words.aboard]: words.supportShip,
		[words.carries]: words.carriedAboard
	};
	for (const group of groups.filter((g) => g.style === 'cards')) {
		for (const item of group.items) {
			const asset = full('asset', item.key.split('/')[2])!;
			add(pictureId('asset', asset), asset.name, notes[group.heading]);
		}
	}
	// Five items at most in the gallery, the video among them.
	return { shots: shots.slice(0, entry.videos?.length ? 4 : 5), recorded };
}

// The tile's picture is ours and never a still of the video: the one the video names, else the
// entry's own opening picture, else none.
function videoOf(entry: FullEntry, own?: Shot): VideoLink | undefined {
	const video = entry.videos?.[0];
	if (!video) return undefined;
	const named = video.poster ? record(video.poster) : undefined;
	const poster = named?.src ? { src: named.src, focal: named.focal } : own;
	return {
		href: video.source,
		title: video.title,
		channel: video.credit,
		licence: video.licence,
		...(video.date && { date: day.format(new Date(video.date)) }),
		...(video.length_s && { length: words.videoLength(video.length_s) }),
		...(poster && { poster: { src: poster.src, ...(poster.focal && { focal: poster.focal }) } })
	};
}

function tilesAndTable(kind: CatalogueKind, entry: FullEntry, operator?: Operator) {
	if (kind === 'asset') {
		const depth = depthOf(entry);
		const years = entry.years ?? '';
		const service =
			entry.service ?? (/^\d{4}–$/.test(years) ? words.since(years.slice(0, 4)) : years);
		const std: [string, string][] = [];
		if (depth !== undefined) {
			const note = entry.depthNote ? ` ${entry.depthNote}` : '';
			std.push([atlas.columns.depth, `${atlas.metres(depth)}${note}`]);
		}
		std.push(
			...facts(entry)
				.filter((f) => /^built$/i.test(f.label))
				.map(pair)
		);
		if (service) {
			const by = operator ? ` · ${operator.short}` : '';
			std.push([entry.serviceLabel ?? words.inService, `${service}${by}`]);
		}
		// A fact goes only where a tile says its words; another value under the same label stays.
		const rest = facts(entry)
			.filter((f) => !/^built$/i.test(f.label))
			.filter((f) => !SAID.test(f.label) || !std.some(([, said]) => said.includes(f.value)))
			.map(pair);
		const table = [...std, ...rest];
		return { tiles: table.slice(0, 3), table };
	}
	const rows = facts(entry).map(pair);
	if (kind === 'place' && entry.where && !rows.some(([label]) => label === words.where)) {
		rows.splice(2, 0, [words.where, entry.where]);
	}
	if (entry.scientific_name) rows.push([words.scientificName, entry.scientific_name.value]);
	return { tiles: rows.slice(0, 3), table: rows };
}

const day = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

function artOf(story: NonNullable<FullEntry['story']>) {
	if (!story.art) return undefined;
	const { path, alt, credit: line } = story.art;
	const found = graphic(path.replace(/^.*\/|\.[a-z]+$/g, ''));
	return found?.file === path && found.src ? { src: found.src, alt, credit: line } : undefined;
}

export const entryView = (kind: CatalogueKind, id: string) => once(() => viewOf(kind, id));

function viewOf(
	kind: CatalogueKind,
	id: string
): { entry: EntryView; links: LinkGroup[]; pictures: Shot[] } {
	const entry = full(kind, id)!;
	const run = operators(kind, entry);
	const operator = run[0];
	const { groups, missions } = groupsOf(kind, id);
	const { shots, recorded } = shotsOf(kind, entry, groups);
	const rows = [...new Set(missions)].flatMap(missionRow);
	const loose = entry.facts
		.filter((f) => MISSION_FACT.test(f.key))
		.map((f) => f.value)
		.filter((name) => !rows.some((row) => row.name === name));
	const beats = entry.story?.beats ?? [];
	const written =
		entry.about ?? [entry.lede, entry.why, entry.sensitive].filter((p) => p !== undefined);
	const about = written.filter((p) => p !== NO_ENTRY);
	return {
		entry: {
			kind,
			id,
			name: entry.name,
			subkind: entry.kind,
			type: entry.type ?? (kind === 'place' ? subkind(kind, entry.kind).one : undefined),
			status: entry.status,
			curio: entry.curio,
			colour: operator?.colour ?? NEUTRAL,
			operator,
			frame: frameOf(kind, entry),
			maps: mapsOf(entry),
			...(entry.interactive && { figure: figureCard(entry.interactive) }),
			...tilesAndTable(kind, entry, operator),
			about,
			...(about.length < written.length && { noEntry: true as const }),
			runBy: kind === 'mission' && run.length > 1 ? run : [],
			noOperator: entry.no_operator,
			endYearUnknown: entry.end_year_unknown?.reason,
			noPosition: entry.no_position,
			story: entry.story && {
				art: artOf(entry.story),
				beats,
				note: entry.story.note
			},
			...(kind === 'asset' && panelModel(id) && { model: panelModel(id) }),
			...(kind === 'mission' && diveOfMission(id) && { dive: diveOfMission(id) }),
			...(visitOf(kind, id) && { visit: visitOf(kind, id) }),
			missions: rows,
			looseMissions: [...new Set(loose)],
			...(entry.videos?.length && { video: videoOf(entry, shots[0]) }),
			recorded,
			sources: entry.sources.map(({ id, label, url, kind }) => ({
				id,
				label,
				url,
				kind,
				host: new URL(url).host
			}))
		},
		links: groups,
		pictures: shots
	};
}

export interface FrontRead {
	href: string;
	animal?: string;
	// The kicker's last part: the sea or land of the article.
	where: string;
	kicker: string;
	title: string;
	// The picture the article opens with; `own` marks a drawing of ours.
	picture?: { src: string; focal?: [number, number]; own?: boolean };
}

export interface FrontDoor {
	key: CatalogueKind | 'articles';
	href: string;
	name: string;
	line: string;
	count: number;
	picture?: { src: string; focal?: [number, number] };
}

export interface AtlasFront {
	lead?: FrontRead & { line: string };
	doors: FrontDoor[];
	follow: FrontRead[];
	animals: number;
	dives: FrontRead[];
}

// The long reads that have a page.
const published = () => featureArticles().filter((article) => !release || article.reviewed);

function readOf(id: string): FrontRead | undefined {
	const article = featureArticles().find((one) => one.id === id);
	const place = full('place', id);
	if (!article || !place) throw new Error(`order.json: atlas: no feature article ${id}`);
	if (release && !article.reviewed) return undefined;
	const { kicker, title, animal } = article;
	const shown = featureCards().find((card) => card.href === featureAddress(id))?.picture;
	return {
		href: served(`${entryAddress('place', id)}/story`) ?? entryAddress('place', id),
		...(animal && { animal }),
		where: kicker.split(' · ').at(-1)!,
		kicker,
		title,
		...(shown && { picture: { src: shown.src, focal: shown.focal, own: shown.own } })
	};
}

// What the Atlas index opens with: content chooses the reads and each category's picture.
export const atlasFront = () => once(atlasFrontOf);

function atlasFrontOf(): AtlasFront {
	const chosen = ordering()?.atlas;
	const picture = (key: string) => {
		const id = chosen?.pictures[key];
		if (!id) return undefined;
		const found = record(id);
		if (!found) throw new Error(`order.json: atlas: no picture ${id}`);
		if (!found.src) return undefined;
		const focal = 'focal' in found ? found.focal : undefined;
		return { src: found.src, ...(focal && { focal }) };
	};
	const door = (key: FrontDoor['key'], href: string, name: string, count: number): FrontDoor => {
		const shown = picture(key);
		return {
			key,
			href,
			name,
			count,
			line: atlas.front.lines[key],
			...(shown && { picture: shown })
		};
	};
	const reads = (ids: string[] = []) => ids.flatMap((id) => readOf(id) ?? []);
	const lead = chosen && readOf(chosen.lead);
	const articles = published();
	return {
		...(lead && { lead: { ...lead, line: chosen.line } }),
		doors: [
			...KINDS.map(({ url, folder }) =>
				door(url, catalogueAddress(url), atlas.kinds[url].name, listEntries(folder).length)
			),
			door('articles', '/atlas/articles', atlas.front.longReads, articles.length)
		],
		follow: reads(chosen?.follow),
		animals: articles.filter((article) => article.animal).length,
		dives: reads(chosen?.dives)
	};
}

// Every feature article that has a page, under the kind of its place, in the order of the kind tiles.
export const featureIndex = () => once(featureIndexOf);

function featureIndexOf() {
	// A release has no page for an article without a recorded review.
	const found = featureArticles().flatMap((article) => {
		if (release && !article.reviewed) return [];
		const place = full('place', article.id);
		if (!place) throw new Error(`feature-article/${article.id}: no file for place/${article.id}`);
		return {
			kind: place.kind,
			animal: article.animal,
			title: article.title,
			line: article.dek,
			href: featureAddress(article.id),
			subject: { name: place.name, href: entryAddress('place', place.id) }
		};
	});
	const animals = found.filter((article) => article.animal);
	const rest = Object.keys(atlas.kinds.place.subkinds).flatMap((key) => {
		const articles = found.filter((article) => !article.animal && article.kind === key);
		return articles.length ? { name: subkind('place', key).name, articles } : [];
	});
	return animals.length ? [{ name: atlas.front.follow, articles: animals }, ...rest] : rest;
}

export interface Placed {
	id: string;
	name: string;
	href: string;
	type: string;
	depth: string;
	band: number;
}

export function placesByDepth(): { places: Placed[] } {
	const found = (listEntries('place') as FullEntry[])
		.flatMap((place) => {
			const fact = place.facts.find((f) => f.key === 'depth');
			const metres = (fact && firstDepth(fact.value)) ?? place.depth_m;
			if (metres === undefined) return [];
			return {
				id: place.id,
				name: place.name,
				href: entryAddress('place', place.id),
				type: subkind('place', place.kind).one,
				depth: fact?.value ?? atlas.metres(metres),
				metres
			};
		})
		.sort((a, b) => a.metres - b.metres);
	return {
		places: found.map(({ id, name, href, type, depth, metres }) => ({
			id,
			name,
			href,
			type,
			depth,
			band: bandOf(metres)
		}))
	};
}
