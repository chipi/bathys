import type { Credit } from '../feature/types.ts';

export type Tool = 'light' | 'pressure' | 'sound';

// A picture as a science page shows it: a photograph carries a credit, a drawing none.
export interface Shot {
	src: string | null;
	credit?: Credit;
	focal?: [number, number];
}

export interface Address {
	href: string;
	label: string;
}

export interface SectionCard {
	number: string;
	name: string;
	line: string;
	href: string;
	count: string;
}

export interface GlossaryLetter {
	letter: string;
	terms: { id: string; t: string; d: string; see: string }[];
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
	rail: (Address & { current: boolean })[];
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
	'columns'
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
}

export interface Live {
	h: string;
	rows: string[];
	links: { label: string; href: string | null }[];
	note?: string;
}

export interface ArticleView {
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
