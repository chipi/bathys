import type { Credit } from '#lib/components/feature/types.ts';
import type { Figure } from '#lib/components/science/types.ts';
import type { Exhibit, Verdict } from '#lib/server/editorial.ts';

export type { Exhibit, Verdict };

export type Part =
	| { type: 'text'; text: string }
	| { type: 'link'; text: string; href?: string; kind: string }
	| { type: 'evidence'; key: string; first: boolean };

export interface ChapterView {
	id: string;
	h: string;
	ps: Part[][];
	note?: string;
	verdicts: Verdict[];
	figure?: Extract<Figure, { type: 'explainer' }>;
	exhibit?: Exhibit;
}

export interface Link {
	label: string;
	href?: string;
}

export interface Source {
	id: string;
	label: string;
	url: string;
}

export interface Note {
	key: string;
	claim: string;
	observed: string;
	sourceText: string;
	sources: Source[];
}

export interface Shot {
	src: string;
	alt: string;
	credit: Credit | null;
	// A drawing of ours carries no author: its credit is ours.
	own: boolean;
	focal?: [number, number];
}

export interface Tally {
	word: string;
	count: number;
}

export interface Row {
	href: string;
	title: string;
	question: string;
	dek: string;
	collection: string;
	tally: Tally[];
	minutes?: number;
	picture?: Shot;
}
