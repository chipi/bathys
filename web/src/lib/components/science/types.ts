import type { Credit } from '../feature/types.ts';
import type { FigureCard } from '../interactive/types.ts';

export type Tool = 'light' | 'pressure' | 'sound';

// A picture as a science page shows it: a photograph carries a credit, a drawing is marked as ours.
export interface Shot {
	src: string | null;
	credit?: Credit;
	// A drawing of ours, by its record.
	own?: true;
	// A map of ours: its labels need the full size to be read.
	map?: true;
	// A chart of ours, drawn as a picture: its words too need the full size.
	chart?: true;
	focal?: [number, number];
}

export interface Address {
	href: string;
	label: string;
}

// A science section with its science articles, as the tree of Science lists them.
export interface TreeSection {
	name: string;
	href: string;
	// Without a 101 the section's own page is called an overview.
	opener: boolean;
	// Null for a planned science article, which has no page.
	articles: { title: string; href: string | null }[];
}

export interface GlossaryLetter {
	letter: string;
	terms: {
		id: string;
		t: string;
		d: string;
		// The names of the terms it points to, and their ids in the same order.
		see: string[];
		seeIds: string[];
		sources: { label: string; url: string }[];
		// The science article or section that explains the term, where one is written.
		article: Address | null;
	}[];
}

export interface Row {
	title: string;
	line?: string;
	// Null for a planned science article, which has no page.
	href: string | null;
	thumb: string | null;
	focal?: [number, number];
}

export interface SectionView {
	id: string;
	name: string;
	line: string;
	subject: string;
	opener: string[] | null;
	tool: Tool | null;
	count: string;
	rows: Row[];
	previous: Address | null;
	next: Address | null;
}

// The diagrams the page draws by code; scripts/todo_list.py names the same keys.
export const DRAWN = [
	'year',
	'below',
	'weeks',
	'window',
	'curves',
	'lamps',
	'layers',
	'columns',
	'colourdepth',
	'balloon',
	'partials',
	'squares',
	'depths',
	'depthrecords',
	'heads',
	'overlap',
	'walls',
	'squeeze',
	'bulges',
	'orbits',
	'rays',
	'vertical',
	'dives',
	'bump',
	'atlantic',
	'crowded',
	'sinking',
	'bounce',
	'stripes',
	'choices',
	'core',
	'reach',
	'coast',
	'equator',
	'reefbelt'
] as const;
export type Drawn = (typeof DRAWN)[number];

export const isDrawn = (key: string | undefined): key is Drawn =>
	(DRAWN as readonly string[]).includes(key ?? '');

export type Figure =
	| { type: Drawn; alt: string; caption: string }
	| (Shot & {
			type: 'explainer';
			alt: string;
			marks: [number, number][];
			keys: [string, string][];
			caption: string;
	  });

export interface PartView {
	h: string;
	ps: string[];
	quote: [string, string] | null;
	// The paragraph the quotation follows; null puts it after the part's list and table.
	quoteAfter: number | null;
	list: string[] | null;
	table: { head: string[]; rows: string[][]; note?: string } | null;
	figure: Figure | null;
	// An interactive figure the part points to; null where there is none or it is not published.
	interactive?: FigureCard | null;
}

export interface Live {
	h: string;
	rows: string[];
	links: { label: string; href: string | null }[];
	note?: string;
}

export interface ArticleView {
	address: string;
	title: string;
	line: string;
	section: Address;
	hero: (Shot & { src: string; alt: string; caption: string }) | null;
	short: string[];
	parts: PartView[];
	live: Live | null;
	atlas: Address[];
	terms: Address[];
	more: { label: string; href: string | null }[];
	sources: { label: string; url: string }[];
	reviewed: string | null;
	previous: Address | null;
	next: Address | null;
}
