// A site as schema/site.schema.json has it: a place that is walked round, not a craft on a day.
import type { Citation, Finish, Point, ScenePart, Source } from '#lib/model/types.ts';

export interface SitePart extends Pick<ScenePart, 'id' | 'finish' | 'position' | 'axis' | 'at'> {
	group: string;
	// A lid is left out by the stops that look inside.
	layer?: string;
	shape: 'box' | 'cylinder' | 'torus' | 'tube' | 'lathe' | 'sweep' | 'prism' | 'gores' | 'faces';
	params: Record<string, unknown>;
}

export interface Figure {
	group: string;
	pose: 'sit' | 'stand' | 'swim';
	suit: 'plain' | 'silver' | 'black';
	at: Point;
	turn: number;
}

export interface Reef {
	seed: number;
	// The cut through the reef from the open sea to the lagoon, as [x, y] in metres.
	profile: [number, number][];
	width: [number, number];
	// Level ground where nothing grows: [x, z, half x, half z].
	clear: [number, number, number, number][];
	corals: Record<CoralKind, number>;
	grottoes: Point[];
	// Where a stop looks at the reef from close by: its coral there is finer and thicker.
	close: Point[];
	// Pieces set where the site says, on the nearest of the reef's surface.
	placed: { kind: CoralKind; at: Point; size: number }[];
	trigger: Point;
}

export type CoralKind =
	'table' | 'branching' | 'soft' | 'brain' | 'fan' | 'fire' | 'black' | 'crust' | 'sponge' | 'whip';

export interface Life {
	kind:
		| 'fusilier'
		| 'goldie'
		| 'butterflyfish'
		| 'soldierfish'
		| 'sardine'
		| 'sleeper'
		| 'trigger'
		| 'barracuda'
		| 'grouper'
		| 'lionfish'
		| 'shark'
		| 'moray'
		| 'basketstar'
		| 'parrot'
		| 'eggs';
	at: Point;
	spread: Point;
	count: number;
	// Metres from nose to tail; with `size_to`, each of a school takes a length between the two.
	size: number;
	size_to?: number;
	// The way they head, in radians from +x, and the nose up, in degrees.
	heading?: number;
	tilt?: number;
}

export interface SiteStop {
	id: string;
	eye: Point;
	look: Point;
	// The view for a picture taller than it is wide.
	eye_narrow?: Point;
	look_narrow?: Point;
	hide?: string[];
	// A close room is seen with a wider eye.
	wide?: boolean;
}

export interface Water {
	// [depth in metres, colour, share of the day's light], from the surface down.
	colours: [number, string, number][];
	fog: number;
}

/** What `/site/{id}.json` holds: what is drawn, and none of the page's words. */
export interface SiteData {
	finishes: Record<string, Finish>;
	glow: Record<string, number>;
	parts: SitePart[];
	figures: Figure[];
	reef: Reef;
	life: Life[];
	bubbles: { at: Point; count: number; spread: number }[];
	lights: { at: Point; colour: string; intensity: number; reach: number }[];
	water: Water;
	// `leave` names parts of the model that are not drawn here.
	saucer: { model: string; position: Point; turn: number; leave?: string[] };
	places: { name: string; at: Point }[];
	stops: SiteStop[];
}

export interface SiteFile extends Omit<SiteData, 'stops'> {
	id: string;
	name: string;
	full_name: string;
	mission: string;
	place: string;
	assets: string[];
	title: string;
	line: string;
	moment: string;
	still: string;
	reviewed: false | { on: string; file: string };
	note: string;
	about: string[];
	things: { name: string; asset?: string; how: string; citations: Citation[] }[];
	stops: (SiteStop & { title: string; text: string; citations: Citation[] })[];
	then_now?: {
		title: string;
		then: string;
		then_label: string;
		now: string;
		now_label: string;
		text: string;
		citations: Citation[];
	};
	species: string[];
	sources: (Omit<Source, 'short'> & { short: string })[];
}
