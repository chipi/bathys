export interface Credit {
	author: string;
	licence: string;
	href: string;
	from: string;
}

export interface Photo {
	src: string;
	alt: string;
	credit: Credit | null;
	// A drawing of ours, and what its record says under it.
	own?: true;
	caption?: string;
	// The point that stays in view when a frame crops the picture, as fractions of its sides.
	focal?: [number, number];
	// The subject fills the frame: no title is laid over it.
	noFreeArea?: true;
}

export interface Drawing {
	src: string;
	aspect: number;
}

export interface Plate extends Drawing {
	name: string;
	sci?: string;
	look?: string;
	reference: string;
}

export interface Sketch extends Drawing {
	placed: { title: string; text: string }[];
	listed: { title: string; text: string }[];
	note?: string;
	reference: string;
}

export interface Scale {
	length: number;
	name: string;
	unverified: boolean;
	animal: Drawing;
	diver: Drawing & { length: number };
}

export interface Route {
	name: string;
	where: string;
	base: string | null;
	pos: Record<string, number[]>;
	labels: string[];
	pts: number[][];
	segs: [number, number, 'dash'?][];
	phases: [string, string, number[]][];
	months: Record<string, string>;
	callouts: [number, string, string, number, number][];
	mapLabels: [number, number, string, string][];
}

// Text of an article, cut at its links. A link with no page yet is read as its words.
export type Prose = string | { type: 'text' | 'link'; text: string; href?: string }[];

export type FeatureBlock =
	| { type: 'p'; text: Prose; first: boolean }
	| { type: 'h'; text: string }
	| { type: 'quote'; text: Prose; who: string }
	| { type: 'fig'; photo: Photo; caption: Prose }
	| {
			type: 'afig';
			photo: Photo;
			caption: Prose;
			labels: [number, number, string, Prose, 'l' | 'r'][];
	  }
	| { type: 'sketch'; sketch: Sketch }
	| { type: 'scale'; scale: Scale }
	| { type: 'season' };

export interface ArticleView {
	id: string;
	kicker: string;
	title: string;
	dek: string;
	hero: Photo | null;
	reviewed: string | null;
	place: { name: string; href: string };
	facts: { label: string; value: string }[];
	globeHref: string | null;
	colophonHref: string | null;
	creditsHref: string | null;
	plate: Plate | null;
	route: Route | null;
	season: Pick<Route, 'phases' | 'months'> | null;
	blocks: FeatureBlock[];
	science: boolean;
	related: { name: string; href: string | null }[];
	data: string | null;
	sources: { label: string; url: string }[];
	more: {
		href: string;
		src: string | null;
		focal?: [number, number];
		own?: true;
		kicker: string;
		title: string;
	}[];
}

export interface Card {
	href: string;
	title: string;
	kicker: string;
	dek: string;
	minutes: number;
	picture?: import('#lib/components/stories/types.ts').Shot;
	subject?: { name: string; href: string };
}
