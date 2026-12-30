// A film inside a visit, as schema/site.schema.json has it: shots that drive the camera, and things with a
// path and moving parts of their own, all from one clock.
import type { Citation, Point } from '#lib/model/types.ts';

export type Pose = 'sit' | 'stand' | 'walk' | 'climb' | 'swim' | 'hover' | 'work';

export type Sound = 'breath' | 'water' | 'dome' | 'room';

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
}

export interface Thing {
	id: string;
	kind: 'person';
	suit: 'plain' | 'silver' | 'black';
	// Mask, air cylinders and fins.
	gear?: boolean;
	torch?: boolean;
	bubbles?: boolean;
	// When it is in the picture at all.
	from: number;
	to: number;
	keys: Key[];
	// Its own moving parts, by name.
	tracks?: Record<string, Track>;
}

export interface FilmData {
	id: string;
	// The lamps of the site that the film brings up, by their number, and how bright over time.
	lamps?: { which: number[]; level: Track };
	// Other things of the scene that move, by name: `trigger`, the height of the fish in the hatch.
	tracks?: Record<string, Track>;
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
	shots: FilmShot[];
}

/** What a page holds of a film: its words and its pictures. */
export interface FilmView {
	id: string;
	title: string;
	button: string;
	mark: string;
	note: string;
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
