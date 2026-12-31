// A film inside a visit, as schema/site.schema.json has it: shots that drive the camera, and things with a
// path and moving parts of their own, all from one clock.
import type { Citation, Point } from '#lib/model/types.ts';

export type Pose = 'sit' | 'stand' | 'walk' | 'climb' | 'swim' | 'hover' | 'work' | 'lie';

export type Sound = 'breath' | 'water' | 'dome' | 'room' | 'winch' | 'rush' | 'pump' | 'turn';

/** A sound that happens once, at a second of the film. */
export type Cue = [number, 'clank' | 'clunk' | 'ping' | 'splash'];

/** A value over the film's time, as [second, value], in the order of the seconds. */
export type Track = [number, number][];

export interface Shot {
	id: string;
	seconds: number;
	// The way the eye goes and the point it looks at, through these places.
	eye: Point[];
	look: Point[];
	// For a picture taller than it is wide.
	eye_narrow?: Point[];
	look_narrow?: Point[];
	hide?: string[];
	wide?: boolean;
	// What this shot leaves undrawn, so that its frames stay within their triangles: `fine` for the
	// buildings' small fittings, `growth` for what grows beyond arm's reach, `life` for the animals, `far`
	// for the coral far off, and the names of groups.
	lean?: string[];
	// How wide the eye sees from side to side, in degrees, where the usual does not do.
	across?: number;
	// The stop of the walk a reader can leave for.
	stop?: string;
	sound?: Sound[];
}

export interface Key {
	t: number;
	// The floor under the feet for one who sits, stands, walks or climbs; the hips for one in the water.
	at: Point;
	pose?: Pose;
	// Where it faces, in radians from +x towards +z; without it, the way it goes.
	heading?: number;
	// The nose up, in radians.
	pitch?: number;
}

export interface Thing {
	id: string;
	// A person of the village's family, or a craft of the content drawn from its own model.
	kind: 'person' | 'craft';
	suit?: 'plain' | 'silver' | 'black';
	// A craft's model; the parts that move, by set; and the parts left off.
	model?: string;
	sets?: Record<string, string[]>;
	leave?: string[];
	// Mask, air cylinders and fins.
	gear?: boolean;
	beanie?: boolean;
	wear?: 'dress' | 'tunic';
	// In the dry though the water is all round: inside a craft.
	dry?: boolean;
	// Which of the family of figures, so that one person is the same in two things.
	who?: number;
	torch?: boolean;
	bubbles?: boolean;
	// When it is in the picture at all.
	from: number;
	to: number;
	keys: Key[];
	// Its own moving parts, by name.
	tracks?: Record<string, Track>;
}

/** A light, a growth or a stream of bubbles that the film sets in the scene for some of its seconds. */
export interface Prop {
	// The water's light moving on a wall; light falling through a hatch; a coral whose colour a torch
	// brings out; bubbles rising from a place.
	kind: 'gleam' | 'shaft' | 'bloom' | 'stream';
	at: Point;
	radius: number;
	from: number;
	to: number;
}

export interface FilmData {
	id: string;
	// The lamps of the site that the film brings up, by their number, and how bright over time.
	lamps?: { which: number[]; level: Track };
	// Other things of the scene that move, by name: `cable`, the winch's.
	tracks?: Record<string, Track>;
	cues?: Cue[];
	// The craft whose depth stands in a corner all through.
	gauge?: string;
	// Layers or finishes of the site that this film draws for itself, by group and finish.
	without?: string[];
	props?: Prop[];
	shots: Shot[];
	things: Thing[];
}

export interface FilmShot extends Shot {
	text: string;
	citations: Citation[];
	// Told by a source, likely from one, or of our own making.
	status: 'told' | 'likely' | 'ours';
	// The picture that stands for the shot where no film runs.
	still?: string;
}

export interface FilmFile extends Omit<FilmData, 'shots'> {
	title: string;
	button: string;
	// The line that stays on the screen all through.
	mark: string;
	note: string;
	// What stands on the screen when the film is over, with its sources.
	card?: { text: string; citations: Citation[] };
	shots: FilmShot[];
}

/** What a page holds of a film: its words and its pictures. */
export interface FilmView {
	id: string;
	title: string;
	button: string;
	mark: string;
	note: string;
	card?: { text: string; sources: { id: string; text: string }[] };
	shots: {
		id: string;
		seconds: number;
		text: string;
		stop?: string;
		status: FilmShot['status'];
		sources: { id: string; text: string }[];
		still?: { src: string; alt: string };
	}[];
}
