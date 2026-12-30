// The interactive figures of the content, and what their pages and cards take from them.
import { figureAddress } from '#lib/address.ts';
import { boxes, place, SCALE, type BandInput } from '#lib/components/interactive/layout.ts';
import { clockOf } from '#lib/components/interactive/section.ts';
import type {
	Band,
	ColumnView,
	Drawing,
	FigureCard,
	FigureView,
	Group,
	SectionView,
	YearsView,
	MapView,
	Thing
} from '#lib/components/interactive/types.ts';
import { interactive as words } from '#lib/strings/interactive.ts';
import type { Source } from './content';
import { files } from './files';
import { creditOf, graphic, picture } from './media';
import { resolveRef, type Ref } from './refs';
import { release } from './release';

export interface DrawingFile {
	graphic: string;
	subject: string;
	width: number;
	note?: string;
}

export interface ColumnFile {
	id: string;
	type: 'column';
	title: string;
	line: string;
	intro: string[];
	still: string;
	alt: string;
	// The still shows a part of the figure only, and may need words of its own.
	'still-alt'?: string;
	pressure: {
		'metres-per-bar': number;
		deepest?: { m: number; bar: number };
		ref: Ref;
		quoted: string[];
		note?: string;
	};
	zones: { 'from-m': number; text: string; note?: string; ref: Ref; quoted: string[] }[];
	items: {
		ref: Ref;
		name: string;
		group: Group;
		'depth-m': number;
		placed?: 'deeper' | 'middle';
		line: string;
		quoted: string[];
		'on-floor'?: true;
		drawing?: DrawingFile;
	}[];
	facts: { 'depth-m': number; text: string; ref: Ref; quoted: string[]; drawing?: DrawingFile }[];
	floor: { name: string; 'depth-m': number; text: string[]; note?: string; ref: Ref };
	notes: { h: string; text: string }[];
	sources: Source[];
	reviewed: false | { on: string; file: string };
}

interface Held {
	ref?: Ref;
	source?: string;
	quoted: string[];
}

export interface SectionFile {
	id: string;
	type: 'section';
	title: string;
	line: string;
	intro: string[];
	still: string;
	alt: string;
	'still-alt'?: string;
	start: string;
	stops: {
		id: string;
		minute: number;
		title: string;
		text: string;
		clock?: string;
		feet?: number;
		worked?: ('clock' | 'depth')[];
		lamps: 'off' | 'blink' | 'on';
		bar: number;
		signs?: ('shot' | 'silt')[];
		quote?: { text: string; by: string; source: string };
		held: Held[];
	}[];
	timeline: [number, number][];
	pressure: {
		'metres-per-bar': number;
		deepest?: { m: number; bar: number };
		ref: Ref;
		quoted: string[];
	};
	'plate-note': { text: string; short: string };
	levels: {
		name: SectionView['levels'][number]['name'];
		'value-m': number;
		text: string;
	}[];
	profile: { km: number; 'landing-km': number; points: [number, number][] };
	names: { text: string; km: number; 'depth-m': number; beside?: true }[];
	plan: {
		picture: string;
		w: number;
		h: number;
		a: [number, number];
		b: [number, number];
		land: [number, number];
		today: [number, number];
	};
	craft: { graphic: string; sphere: [number, number] };
	'source-names': Record<string, string>;
	notes: { h: string; text: string }[];
	sources: Source[];
	reviewed: false | { on: string; file: string };
}

export interface YearsFile {
	id: string;
	type: 'years';
	title: string;
	line: string;
	intro: string[];
	still: string;
	alt: string;
	'still-alt'?: string;
	to: string;
	seas: (Omit<YearsView['seas'][number], 'says'> & { says: { text: string }[] })[];
	notes: { h: string; text: string }[];
	sources: Source[];
	reviewed: false | { on: string; file: string };
}

export interface MapFile {
	id: string;
	type: 'map';
	title: string;
	line: string;
	intro: string[];
	still: string;
	alt: string;
	'still-alt'?: string;
	to: string;
	under: string;
	over: string;
	'place-names': MapView['names'];
	boxed: MapView['boxed'];
	editions: (Omit<MapView['editions'][number], 'says'> & { says: { text: string }[] })[];
	notes: { h: string; text: string }[];
	sources: Source[];
	reviewed: false | { on: string; file: string };
}

export type FigureFile = ColumnFile | SectionFile | YearsFile | MapFile;

/** A release has no page, card, link, search record or credit for a figure with no review. */
export function publishedFigures(): FigureFile[] {
	const all = [...((files().written.get('interactive')?.values() ?? []) as Iterable<FigureFile>)];
	return all.filter((found) => !release || found.reviewed);
}

export const figureOf = (id: string): FigureFile | undefined =>
	publishedFigures().find((found) => found.id === id);

// A still is a drawing of ours or a picture by others, which then carries its credit.
function stillOf(figure: FigureFile): FigureCard['still'] {
	const alt = figure['still-alt'] ?? figure.alt;
	const drawn = graphic(figure.still);
	if (drawn) return { src: drawn.src, alt, own: true };
	const taken = picture(figure.still);
	if (!taken) throw new Error(`interactive/${figure.id}: no picture record ${figure.still}`);
	const credit = creditOf(taken);
	return { src: taken.src, alt, ...(credit && { credit }) };
}

export function figureCard(id: string): FigureCard | undefined {
	const found = figureOf(id);
	if (!found) return undefined;
	const { title, line } = found;
	return { href: figureAddress(id), title, line, still: stillOf(found) };
}

export const figureCards = (): FigureCard[] => publishedFigures().map((f) => figureCard(f.id)!);

function drawingOf(drawing: DrawingFile | undefined): Drawing | undefined {
	if (!drawing) return undefined;
	const record = graphic(drawing.graphic);
	if (!record) throw new Error(`no graphic record ${drawing.graphic}`);
	const look = (record as { look?: string }).look;
	const name = record.name ?? drawing.subject;
	return {
		src: record.src,
		alt: look ? `${name}: ${look}` : name,
		width: drawing.width,
		aspect: record.aspect,
		...(drawing.note && { note: drawing.note })
	};
}

// What the page takes of a thing: not where the file says it belongs.
function shown<T extends { onFloor?: true }>(thing: T): Omit<T, 'onFloor'> {
	const rest = { ...thing };
	delete rest.onFloor;
	return rest;
}

function columnView(figure: ColumnFile): ColumnView {
	const floorDepth = figure.floor['depth-m'];
	const things = figure.items.map((item) => ({
		name: item.name,
		href: resolveRef(item.ref).href,
		group: item.group,
		depth: item['depth-m'],
		line: item.line,
		...(item.placed && { placed: item.placed }),
		...(item.drawing && { drawing: drawingOf(item.drawing) }),
		onFloor: item['on-floor']
	}));
	const inColumn = things
		.filter((thing) => !thing.onFloor)
		.sort((a, b) => a.depth - b.depth || a.name.localeCompare(b.name, 'en'));
	const zones = figure.zones.filter((zone) => zone['from-m'] > 0);
	// The changes of scale that no zone marks are said where they happen.
	const unmarked = SCALE.flatMap(([to]) =>
		to !== null && to < floorDepth && !zones.some((zone) => zone['from-m'] === to) ? [to] : []
	);
	const bands: (BandInput & { drawing?: Drawing })[] = [
		...zones.map((zone) => ({
			type: 'zone' as const,
			depth: zone['from-m'],
			text: zone.text,
			...(zone.note && { note: zone.note }),
			tighter: words.column.tighter(zone['from-m'])
		})),
		...figure.facts.map((fact) => ({
			type: 'fact' as const,
			depth: fact['depth-m'],
			text: fact.text,
			...(fact.drawing && { drawing: drawingOf(fact.drawing) })
		})),
		...unmarked.map((depth) => ({
			type: 'scale' as const,
			depth,
			text: words.column.tighter(depth)
		}))
	];
	const labels = inColumn.map((thing) => ({
		name: thing.name,
		line: thing.line,
		depth: thing.depth,
		...(thing.placed && { placed: words.column.placed[thing.placed] }),
		...(thing.drawing && { drawing: thing.drawing })
	}));
	const narrow = place(boxes(labels, bands, 'narrow'), floorDepth);
	const wide = place(boxes(labels, bands, 'wide'), floorDepth);

	const placedThings: Thing[] = inColumn.map((thing, k) => ({
		...shown(thing),
		narrow: narrow.items[k],
		wide: wide.items[k]
	}));
	const placedBands: Band[] = bands
		.map(({ tighter, ...band }, k) => ({
			...band,
			...(tighter && { tighter: true }),
			narrow: narrow.bands[k],
			wide: wide.bands[k]
		}))
		.sort((a, b) => a.depth - b.depth);
	return {
		alt: figure.alt,
		firstZone: figure.zones.find((zone) => zone['from-m'] === 0)?.text ?? '',
		pressure: pressureRule(figure.pressure),
		floorDepth,
		floor: {
			name: figure.floor.name,
			href: resolveRef(figure.floor.ref).href,
			text: [...figure.floor.text, ...(figure.pressure.note ? [figure.pressure.note] : [])],
			...(figure.floor.note && { note: figure.floor.note }),
			things: things
				.filter((thing) => thing.onFloor)
				.sort((a, b) => a.depth - b.depth)
				.map(shown)
		},
		things: placedThings,
		bands: placedBands,
		narrow: narrow.stage,
		wide: wide.stage
	};
}

const pressureRule = (pressure: ColumnFile['pressure'] | SectionFile['pressure']) => ({
	metresPerBar: pressure['metres-per-bar'],
	...(pressure.deepest && { deepest: { m: pressure.deepest.m, bar: pressure.deepest.bar } })
});

function sectionView(figure: SectionFile): SectionView {
	const [hours, minutes] = figure.start.split(':').map(Number);
	const start = hours * 60 + minutes;
	const length = figure.timeline[figure.timeline.length - 1][0];
	const stops = figure.stops.map((stop) => {
		const told = new Map<string, { label: string; href?: string }>();
		for (const held of stop.held) {
			if (held.source) {
				const label = figure['source-names'][held.source];
				if (!label) throw new Error(`interactive/${figure.id}: no name for ${held.source}`);
				told.set(held.source, { label });
			} else if (held.ref) {
				const { href, label } = resolveRef(held.ref);
				told.set(href, { href, label });
			}
		}
		return {
			id: stop.id,
			minute: stop.minute,
			title: stop.title,
			text: stop.text,
			clock: stop.clock ?? clockOf(start, stop.minute),
			workedClock: !stop.clock || !!stop.worked?.includes('clock'),
			...(stop.feet !== undefined && { feet: stop.feet }),
			workedDepth: !!stop.worked?.includes('depth'),
			lamps: stop.lamps,
			bar: stop.bar,
			signs: stop.signs ?? [],
			...(stop.quote && { quote: { text: stop.quote.text, by: stop.quote.by } }),
			told: [...told.values()]
		};
	});
	// The page is built at the moment the craft reached the floor: the deepest stop's first.
	const deepest = Math.max(...stops.map((stop) => stop.feet ?? 0));
	const craft = drawingOf({ graphic: figure.craft.graphic, subject: '', width: 320 })!;
	const plan = picture(figure.plan.picture);
	if (!plan) throw new Error(`interactive/${figure.id}: no picture ${figure.plan.picture}`);
	const { w, h, a, b, land, today } = figure.plan;
	return {
		alt: figure.alt,
		start,
		length,
		rest: stops.find((stop) => stop.feet === deepest && !stop.workedDepth)?.minute ?? 0,
		stops,
		timeline: figure.timeline,
		pressure: pressureRule(figure.pressure),
		plateNote: { text: figure['plate-note'].text, short: figure['plate-note'].short },
		levels: figure.levels.map((level) => ({
			name: level.name,
			depth: level['value-m'],
			text: level.text
		})),
		profile: {
			km: figure.profile.km,
			landing: figure.profile['landing-km'],
			points: figure.profile.points
		},
		names: figure.names.map((name) => ({
			text: name.text,
			km: name.km,
			depth: name['depth-m'],
			...(name.beside && { beside: true as const })
		})),
		plan: { src: plan.src, alt: plan.alt ?? '', aspect: w / h, w, h, a, b, land, today },
		craft: { src: craft.src, alt: craft.alt, aspect: craft.aspect, sphere: figure.craft.sphere }
	};
}

const day = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

export function figureView(id: string): FigureView | undefined {
	const figure = figureOf(id);
	if (!figure) return undefined;
	const shared = {
		id,
		address: figureAddress(id),
		title: figure.title,
		line: figure.line,
		intro: figure.intro,
		sources: figure.sources.map(({ label, url }) => ({ label, url })),
		reviewed: figure.reviewed ? day.format(new Date(`${figure.reviewed.on}T00:00:00Z`)) : null
	};
	if (figure.type === 'map') {
		const { src, alt } = stillOf(figure);
		const layer = (ident: string) => graphic(ident)?.src ?? picture(ident)?.src ?? null;
		return {
			...shared,
			notes: figure.notes,
			map: {
				alt: figure.alt,
				to: figure.to,
				still: { src, alt },
				under: layer(figure.under),
				over: layer(figure.over),
				names: figure['place-names'],
				boxed: figure.boxed,
				editions: figure.editions.map((edition) => ({
					...edition,
					says: edition.says.map((said) => said.text)
				}))
			}
		};
	}
	if (figure.type === 'years') {
		const { src, alt } = stillOf(figure);
		return {
			...shared,
			notes: figure.notes,
			years: {
				alt: figure.alt,
				to: figure.to,
				still: { src, alt },
				seas: figure.seas.map((sea) => ({ ...sea, says: sea.says.map((said) => said.text) }))
			}
		};
	}
	if (figure.type === 'section') {
		const notes = figure.notes.map(({ h, text }) => ({ h, text }));
		return { ...shared, notes, section: sectionView(figure) };
	}
	const floor = figure.floor['depth-m'];
	return {
		...shared,
		notes: [
			...figure.notes,
			{ h: words.column.scaleHead, text: words.column.scale(scaleUsed(floor)) },
			{
				h: words.column.pressureHead,
				text: words.column.pressureNote(
					figure.pressure['metres-per-bar'],
					!!figure.pressure.deepest
				)
			}
		],
		column: columnView(figure)
	};
}

function scaleUsed(floor: number): { pxPerMetre: number; to: number | null }[] {
	const used = [];
	for (const [to, pxPerMetre] of SCALE) {
		used.push({ pxPerMetre, to: to === null || to >= floor ? null : to });
		if (to === null || to >= floor) break;
	}
	return used;
}
