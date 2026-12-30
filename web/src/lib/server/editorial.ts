import type { Relation, Source } from './content';
import { files, single } from './files';
import { release } from './release';
import type { Ref } from './refs';

export type Reviewed = false | { on: string; file: string };

interface Piece {
	id: string;
	reviewed?: Reviewed;
	checked?: { on: string; by: string };
	sources?: Source[];
}

export interface ScienceSection extends Piece {
	name: string;
	line: string;
	opener?: [string, string];
	tool: 'light' | 'pressure' | 'sound' | null;
	articles: string[];
}

export interface Part {
	h: string;
	ps?: string[];
	list?: string[];
	fig?: string;
	interactive?: string;
	quote?: [string, string];
	quoteAfter?: number;
	head?: string[];
	cases?: string[][];
	note?: string;
}

// A planned article carries its id, section, title and state, and perhaps its line: nothing else.
export interface ScienceArticle extends Piece {
	section: string;
	title: string;
	state: 'full' | 'planned';
	line?: string;
	short?: [string, string, string];
	hero?: { picture: string; alt: string; caption: string };
	figs?: Record<
		string,
		{
			picture?: string;
			alt: string;
			marks: [number, number][];
			keys: [string, string][];
			caption: string;
		}
	>;
	parts?: Part[];
	live?: { h: string; rows: { label: string }[]; links: Ref[]; note?: string };
	relations?: Relation[];
	terms?: string[];
	more?: string[];
}

export interface Verdict {
	idea: string;
	word: 'Holds' | 'Weakened' | 'Open' | 'Not found' | 'Ruled out';
	scope: string;
}

export type Exhibit = { title: string; caption: string } & (
	| {
			type: 'bars';
			unit: string;
			max: number;
			rows: [string, number, ([number, number] | string)?][];
			mark?: [number, string];
			source: string;
	  }
	| {
			type: 'line';
			unit: string;
			rows: [string, number | null][];
			min?: number;
			max?: number;
			mark?: [number, string];
			alt?: string;
			source: string;
	  }
	| { type: 'table'; head: string[]; rows: string[][] }
	| { type: 'scorecard' }
);

export interface Chapter {
	id: string;
	h: string;
	ps: string[];
	note?: string;
	verdicts?: Verdict[];
	figure?: { picture: string; alt: string; caption: string };
	exhibit?: Exhibit;
}

export interface Story extends Piece {
	title: string;
	question: string;
	dek: string;
	collection: string;
	// Its place beside the lead on the front of Stories.
	beside?: number;
	published: string;
	interactive?: string;
	hero?: { picture: string; alt: string; caption: string };
	evidence: Record<
		string,
		{ claim: string; observed: string; source_text: string; sources: string[] }
	>;
	chapters: Chapter[];
	follow: { atlas: Ref[]; science: Ref[]; data: Ref[] };
}

export type Block =
	| { type: 'p' | 'h'; text: string }
	| { type: 'quote'; text: string; who: string }
	| { type: 'fig'; picture: string; caption: string }
	| {
			type: 'afig';
			picture: string;
			caption: string;
			labels: [number, number, string, string, 'l' | 'r'][];
	  }
	| { type: 'sketch' | 'chart' | 'scale' | 'plate' | 'map' | 'season' };

export interface FeatureArticle extends Piece {
	kicker: string;
	title: string;
	dek: string;
	hero?: string;
	// The one animal the article follows, where it follows one.
	animal?: string;
	body: Block[];
	relations: Relation[];
}

export interface Ordering {
	atlas: {
		lead: string;
		line: string;
		follow: string[];
		dives: string[];
		pictures: Partial<Record<string, string>>;
	};
	sections: string[];
	lead_story: string;
	// Their order is the order of the rows on the front of Stories.
	collections: {
		id: string;
		title: string;
		line: string;
		stories: string[];
		// The shape of its row; a list where none is given.
		shape?: 'tall' | 'wide';
		// The collection whose row it stands in, and a title for a row that two share.
		row?: string;
		row_title?: string;
	}[];
}

function pieces<T>(kind: string): Map<string, T> {
	return (files().written.get(kind) ?? new Map()) as Map<string, T>;
}

export function ordering(): Ordering | undefined {
	return single<Ordering>('order');
}

// The landing shows an introduction only once a review of it is recorded.
export function scienceIntro(): string[] | null {
	const record = single<{ intro: string[]; reviewed: Piece['reviewed'] }>('science');
	return record?.reviewed ? record.intro : null;
}

// Sections that order.json does not name come last, in the order of their file names.
export function scienceSections(): ScienceSection[] {
	const order = ordering()?.sections ?? [];
	const place = (id: string) => (order.indexOf(id) + 1 || order.length + 1) - 1;
	return [...pieces<ScienceSection>('science-section').values()].sort(
		(a, b) => place(a.id) - place(b.id)
	);
}

// A release prints a first lesson only once a review of it is recorded (ADR-019).
export function firstLesson(section: ScienceSection): [string, string] | null {
	return release && !section.reviewed ? null : (section.opener ?? null);
}

export function scienceArticle(id: string): ScienceArticle | undefined {
	return pieces<ScienceArticle>('science-article').get(id);
}

export function stories(): Story[] {
	const lead = ordering()?.lead_story;
	return [...pieces<Story>('story').values()].sort(
		(a, b) => Number(b.id === lead) - Number(a.id === lead)
	);
}

export function story(id: string): Story | undefined {
	return pieces<Story>('story').get(id);
}

export function featureArticles(): FeatureArticle[] {
	return [...pieces<FeatureArticle>('feature-article').values()];
}

export function featureArticle(placeId: string): FeatureArticle | undefined {
	return pieces<FeatureArticle>('feature-article').get(placeId);
}
