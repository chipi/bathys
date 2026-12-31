import type { FigureCard } from '../interactive/types.ts';
import type { ViewId } from '#lib/globe/views.ts';
import type { CatalogueKind } from './kinds.ts';

// A picture that is recorded but whose file is missing is null: nothing stands in its place.
export type Frame =
	| {
			type: 'picture';
			src: string;
			alt: string;
			// What the picture shows, in its record's words, for where it is looked at; `alt` names the thing.
			description?: string;
			focal?: [number, number];
			credit: string;
			source?: string;
			// A drawing of its kind stands where the entry has no picture of its own.
			standIn?: true;
			// A drawing, and what its record says under it.
			drawn?: true;
			note?: string;
	  }
	| { type: 'art'; icon: string; alt: string }
	| null;

export interface Operator {
	// A person has no entry, so neither an id nor an address.
	id?: string;
	name: string;
	short: string;
	colour: string;
	href?: string;
}

export interface CardData {
	kind: CatalogueKind;
	id: string;
	href: string;
	name: string;
	subkind: string;
	type?: string;
	status?: string;
	years?: string;
	curio?: string;
	figures: [string, string][];
	colour: string;
	operator?: Operator;
	// Everyone who ran it, and the places it went to or dived at: what its catalogue is searched by.
	by?: { key: string; name: string; full: string }[];
	places?: string[];
	depth?: number;
	depthNote?: string;
	frame: Frame;
	// What one kind's first view is laid out by or shows, where the record holds it.
	side?: ViewId;
	where?: string;
	depthText?: string;
	latin?: string;
	plate?: Frame;
	standing?: [string, string];
	length?: [string, string];
	startYear?: number;
	lede?: string;
	short?: string;
}

export interface Tile {
	key: string;
	name: string;
	count: number;
	// Four pictures for "All", one frame for a kind.
	mosaic?: { src: string; focal?: [number, number] }[];
	frame?: Frame;
	dots?: string[];
}

export interface Shot {
	src: string;
	alt: string;
	title: string;
	credit: string;
	source?: string;
	// A drawing's, for the frames that crop it.
	focal?: [number, number];
	drawn?: true;
	note?: string;
}

// A video is a link to its own site: nothing of it is on this one.
export interface VideoLink {
	href: string;
	title: string;
	channel: string;
	licence: string;
	date?: string;
	length?: string;
	// A picture of ours behind the play sign; none leaves the tile plain.
	poster?: { src: string; focal?: [number, number] };
}

export interface LinkItem {
	key: string;
	name: string;
	// Null where no page serves the target yet.
	href: string | null;
	kind: string;
	sub?: string;
	frame?: Frame;
}

export interface LinkGroup {
	heading: string;
	style: 'cards' | 'links';
	items: LinkItem[];
}

export interface MissionRow {
	key: string;
	name: string;
	href: string;
	type?: string;
	years?: string;
	curio?: string;
	frame: Frame;
}

// A map of the entry's own, shown whole. Its words are pixels, so `alt` says what it shows.
export interface MapPlate {
	// Null where the file of a recorded map is missing: the panel says so, and gives the words.
	src: string | null;
	alt: string;
	caption: string;
	credit: string;
	// The same map drawn for a phone, with a text of its own where it names less.
	narrow?: { src: string; alt?: string };
}

export interface EntryView {
	kind: CatalogueKind;
	id: string;
	name: string;
	subkind: string;
	type?: string;
	status?: string;
	curio?: string;
	colour: string;
	operator?: Operator;
	frame: Frame;
	maps: MapPlate[];
	tiles: [string, string][];
	about: string[];
	table: [string, string][];
	runBy: Operator[];
	noOperator?: string;
	endYearUnknown?: string;
	noPosition?: string;
	checked?: string;
	// The interactive figure the entry points to; absent where it is not published.
	figure?: FigureCard;
	story?: {
		art?: { src: string; alt: string; credit: string };
		beats: { when: string; title: string; text: string }[];
		note?: string;
	};
	// A research asset with a craft model has a Model view.
	model?: {
		href: string;
		// The craft's dive, where the model has one.
		dive?: string;
		still?: { src: string; alt: string; credit: string };
		line: string;
		note: string;
	};
	// A mission whose day a craft's dive shows.
	dive?: string;
	// The site this entry is part of, walked round in three dimensions.
	visit?: string;
	missions: MissionRow[];
	looseMissions: string[];
	video?: VideoLink;
	recorded: boolean;
	// The file holds a placeholder where the entry's text should be.
	noEntry?: true;
	sources: { id: string; label: string; url: string; host: string; kind?: string }[];
}
