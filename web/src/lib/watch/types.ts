// The one form in which a product answers, as RFC-023 sets it under "The answer a product
// publishes". The names are the routes' own. What is marked "asked for" is not in that form yet.
import type { EvidenceRecord } from '#lib/api.ts';

export const PRODUCT_IDS = [
	'ocean-temperature',
	'marine-heatwaves',
	'el-nino',
	'seas',
	'places-today',
	'reef-heat',
	'ocean-floats'
] as const;
export type ProductId = (typeof PRODUCT_IDS)[number];

// The questions the pages can draw.
export type WatchId =
	| 'ocean-temperature'
	| 'marine-heatwaves'
	| 'el-nino'
	| 'seas'
	| 'places-today'
	| 'reef-heat'
	| 'ocean-floats';

// Those whose product answers. Only these are built, listed and linked: reef heat joins when its
// product answers.
export const WATCH_IDS: readonly WatchId[] = [
	'ocean-temperature',
	'marine-heatwaves',
	'el-nino',
	'seas',
	'places-today',
	'ocean-floats'
];

export interface Fact {
	key: string;
	value: number | string | null;
	unit: string | null;
	day: string | null;
	subject: string | null;
	// Where a number is not the product's own.
	source: string | null;
}

export interface Today {
	id: WatchId;
	question: string;
	value: number;
	unit: string;
	of: number | null;
	subject: string;
	day: string;
	newest_input_day: string;
	last_loaded: string;
	lag_days: number;
	state: 'current' | 'late';
	preliminary: boolean;
	// Who measures, and how many days their file usually comes after its day.
	provider: string;
	provider_delay_days: number;
	facts: Fact[];
	revision: string;
	method_version: string;
	published_at: string;
	evidence: EvidenceRecord[];
}

export interface Series {
	key: string;
	name: string;
	choice: string;
	unit: string;
	step: 'day' | 'year';
	first: string;
	values: (number | null)[];
	usual: (number | null)[] | null;
	// A half-width: the value lies within it on each side.
	error: (number | null)[] | null;
	source: string | null;
}

export interface Mark {
	key: string;
	series: string;
	value: number;
	day: string;
}

export interface History {
	series: Series[];
	preliminary: string[];
	marks: Mark[];
}

export interface MapInfo {
	columns: number;
	rows: number;
	west: number;
	north: number;
	south: number;
	day: string;
	classes: { code: number; word: string }[];
	sentence: string;
	// Places on the map, each with its class, 0 for none.
	points: { lon: number; lat: number; code: number; name: string }[];
}

export interface Citation {
	text: string;
	credit_line: string;
	provider_url: string;
	licence: string;
	retrieved_at: string;
}

export interface Method {
	version: string;
	history_from: string;
	sources: { name: string; url: string; says: string }[];
	changes: { date: string; from_version: string; to_version: string; what: string }[];
}

export interface Answer {
	today: Today;
	history: History;
	map: MapInfo | null;
	citation: Citation;
	method: Method;
}

// A line of a drawing, one value a month from `first` (YYYY-MM).
export interface Line {
	key: string;
	name: string;
	first: string;
	values: (number | null)[];
}

// The small drawing of the list.
export type Drawing = { kind: 'line'; lines: Line[] } | { kind: 'map'; info: MapInfo };

export type Listed = Today & { drawing: Drawing | null };
