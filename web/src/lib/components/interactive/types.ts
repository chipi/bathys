import type { Credit } from '../feature/types.ts';
import type { Said } from './years.ts';

export type Group = 'animal' | 'craft' | 'place';
export type Layout = 'narrow' | 'wide';

export interface Drawing {
	src: string | null;
	alt: string;
	// Its width on a phone; a wider screen shows it larger.
	width: number;
	aspect: number;
	note?: string;
}

// A piece that shows a figure: the still, one line and a link.
export interface FigureCard {
	href: string;
	title: string;
	line: string;
	still: { src: string | null; alt: string; credit?: Credit; own?: true };
}

export interface Placed {
	// The mark's true depth, and the label's top, in px from the surface.
	y: number;
	top: number;
	// The height the label was placed with.
	height: number;
	side: 1 | -1;
	pale: boolean;
	// The water under it suits neither ink.
	ground?: true;
}

export interface Thing {
	name: string;
	href: string;
	group: Group;
	depth: number;
	line: string;
	placed?: 'deeper' | 'middle';
	drawing?: Drawing;
	narrow: Placed;
	wide: Placed;
}

export interface Band {
	type: 'zone' | 'fact' | 'scale';
	depth: number;
	text: string;
	note?: string;
	tighter?: boolean;
	drawing?: Drawing;
	narrow: { top: number; height: number; pale: boolean; ground: string };
	wide: { top: number; height: number; pale: boolean; ground: string };
}

export interface Stage {
	height: number;
	// The depth at each change of scale, for reading a depth off a position.
	points: [depth: number, y: number][];
	lines: { y: number; pale: boolean; firm: boolean }[];
	grades: { y: number; depth: number; pale: boolean; ground: string }[];
	ground: string;
}

export interface ColumnView {
	alt: string;
	firstZone: string;
	pressure: import('./section.ts').Pressure;
	floorDepth: number;
	floor: {
		name: string;
		href: string;
		text: string[];
		note?: string;
		things: Omit<Thing, 'narrow' | 'wide'>[];
	};
	things: Thing[];
	bands: Band[];
	narrow: Stage;
	wide: Stage;
}

export interface FigureView {
	id: string;
	address: string;
	title: string;
	line: string;
	intro: string[];
	notes: { h: string; text: string }[];
	sources: { label: string; url: string }[];
	reviewed: string | null;
	// One of the two, by the figure's type.
	column?: ColumnView;
	section?: SectionView;
	years?: YearsView;
	map?: MapView;
}

export interface Stop {
	id: string;
	minute: number;
	title: string;
	text: string;
	clock: string;
	workedClock: boolean;
	feet?: number;
	workedDepth: boolean;
	lamps: 'off' | 'blink' | 'on';
	bar: number;
	signs: ('shot' | 'silt')[];
	quote?: { text: string; by: string };
	// Who it is told from: a source of the figure, or a page of the site.
	told: { label: string; href?: string }[];
}

export interface Image {
	src: string | null;
	alt: string;
	aspect: number;
}

export interface SectionView {
	alt: string;
	// Minutes after midnight at which the dive begins, and its length.
	start: number;
	length: number;
	rest: number;
	stops: Stop[];
	timeline: [number, number][];
	pressure: import('./section.ts').Pressure;
	plateNote: { text: string; short: string };
	levels: { name: 'gauge' | 'today' | 'everest' | 'daylight'; depth: number; text: string }[];
	profile: { km: number; landing: number; points: [number, number][] };
	// A name beside the landing carries the depths told there.
	names: { text: string; km: number; depth: number; beside?: true }[];
	plan: Image & {
		w: number;
		h: number;
		a: [number, number];
		b: [number, number];
		land: [number, number];
		today: [number, number];
	};
	craft: Image & { sphere: [number, number] };
}

export interface Sea {
	id: 'ocean' | 'med' | 'coral';
	tab: string;
	heading: string;
	decimals: number;
	low: number;
	high: number;
	ticks: number[];
	area: string;
	says: Said[];
}

export interface YearsView {
	alt: string;
	// The last day held when the still was taken; a sentence's `{to}` until the values are in.
	to: string;
	still: { src: string | null; alt: string };
	seas: Sea[];
}

export interface MapView {
	alt: string;
	// The last day held when the still was taken; a sentence's `{to}` until the values are in.
	to: string;
	still: { src: string | null; alt: string };
	// The sea floor under the classes, and the land and coast over them: pictures without words.
	under: string | null;
	over: string | null;
	names: { text: string; lon: number; lat: number; kind: 'sea' | 'place' | 'land' }[];
	boxed: { west: number; south: number; east: number; north: number };
	editions: {
		id: string;
		first: number;
		last: number;
		tab: string;
		heading: string;
		says: string[];
	}[];
}
