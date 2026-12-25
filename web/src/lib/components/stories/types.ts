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
