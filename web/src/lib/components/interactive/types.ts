import type { Credit } from '../feature/types.ts';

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
	metresPerBar: number;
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
	column: ColumnView;
}
