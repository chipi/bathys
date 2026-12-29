// A craft model as schema/model.schema.json has it, and what the pages and the viewer take from it.

export type Point = [number, number, number];
export type Span = [number, number];
export type Confidence = 'measured' | 'maker' | 'drawn' | 'seen' | 'unknown';

export interface Citation {
	key: string;
	page?: string;
	what?: string;
}

export interface Source {
	id: string;
	short: string;
	label: string;
	url: string;
	kind?: string;
	checked?: string;
}

/** The parameters of a shape. Which of them a shape reads is the geometry module's business. */
export interface Params {
	diameter?: number;
	diameter_end?: number;
	length?: number;
	width?: number;
	height?: number;
	depth?: number;
	thickness?: number;
	size?: Point;
	stretch?: Span;
	squash?: number;
	// loft
	stations?: Station[] | number[];
	round_half_width?: number;
	smooth?: boolean;
	// sphere slice, band and strap
	outer_diameter?: number;
	inner_diameter?: number;
	from?: number;
	to?: number;
	sphere_diameter?: number;
	offset?: number;
	azimuth?: number;
	reach?: number;
	tube?: number;
	outline_x_y?: Span[];
	plane?: string;
	// tower
	corner_radius?: number;
	wall?: number;
	opening_width?: number;
	opening_height?: number;
	blades?: number;
	hub_diameter?: number;
	blade_width?: number;
	// tube and line
	path?: Point[];
	segments?: Point[][] | number;
	// bulkhead
	within?: string[];
	hull_radius?: number;
	radius?: number;
	wave?: number;
	pitch?: number;
	profile?: Span[];
	capped?: boolean;
	lip?: number;
	bar?: number;
	thick?: number;
	sides?: number;
	points?: [number, number, number, number, number, number][];
	circle?: { count: number; radius: number; squash?: number };
	collar_diameter?: number;
	collar_length?: number;
	rings?: number;
	fill?: number;
	groove?: number;
	// compound
	elements?: Element[];
	groups?: Element[][];
	overall?: number[];
	flat?: { at: Point; normal: Point };
}

export interface Station {
	x: number;
	half: number;
	top: number;
	bottom: number;
}

export interface Element {
	shape: Shape;
	params: Params;
	at?: number[][];
	position?: Point;
	axis?: Point;
}

export type Shape =
	| 'lathe'
	| 'dome'
	| 'sphere_joint'
	| 'grating'
	| 'bolts'
	| 'cylinder'
	| 'cone'
	| 'sphere_slice'
	| 'sphere_band'
	| 'box'
	| 'torus'
	| 'limb'
	| 'compound'
	| 'loft'
	| 'plate'
	| 'tower'
	| 'propeller'
	| 'tube'
	| 'bulkhead'
	| 'sphere_strap'
	| 'line'
	| 'paint';

export interface Features {
	seams_y?: number[];
	girth_x?: number[];
	stem_x?: number[];
	weeps?: { runs?: [number, number, number, number][]; length?: number };
	paint_band?: { from: number; to: number; colour: string };
	flakes_below_y?: Span;
}

export interface ScenePart {
	id: string;
	finish: string;
	name: string;
	confidence: Confidence;
	modelled: boolean;
	shape?: Shape;
	params?: Params;
	position?: Point;
	axis?: Point;
	at?: number[][];
	mirror?: boolean;
	colour?: string;
	mount?: string;
	hidden_inside?: string;
	features?: Features;
	paint_targets?: string[];
	finish_zones?: { finish: string; x_below?: number; x_above?: number }[];
	lamp?: { facing: 1 | -1 };
	count: number;
}

export interface Part extends ScenePart {
	system: string;
	parent: string;
	does: string;
	does_basis: 'source' | 'reading';
	does_citations?: Citation[];
	citations: Citation[];
	uncertainty: { text: string };
	material?: string;
	material_citations?: Citation[];
	note?: string;
	size_text?: string;
	invented?: string[];
	reason?: string;
}

export interface Finish {
	color: string;
	roughness: number;
	metalness: number;
	chalk: number;
	mottle: number;
	streak: number;
	rust: number;
	chip: number;
	under: string;
	bump: number;
	label: string;
	evidence_words: string;
	citations?: Citation[];
	scheme?: string;
	inside_colour?: string;
	list_coloured?: boolean;
	physical?: Record<string, number>;
}

export interface PaintScheme {
	parts: string[];
	radius: number;
	waterline_y: number;
	bands_x: number[];
	band_width: number;
	kinked_band: { starboard_path_y_x: Span[]; port_x: number };
	colours: { below: string; above: string; band_below: string; band_above: string };
	rivet_pitch: number;
	stem_rivet_pitch: number;
}

export interface Decal {
	id: string;
	part: string;
	position: Point;
	size: Span;
	lines: { text: string; y: number; height: number }[];
	border?: boolean;
	oval?: boolean;
	// A frame with rounded ends.
	pill?: boolean;
	slant?: boolean;
	// Degrees anticlockwise, as seen by a reader facing the surface.
	turn?: number;
	colour?: string;
	surface?: boolean;
	normal?: Point;
}

export interface Preset {
	id: string;
	label: string;
	dir: Point;
	margin?: number;
	ids?: string[];
}

/** What `/model/{id}.json` holds: the geometry and the surfaces, and none of the page's text. */
export interface SceneData {
	overall_box: { x: Span; y: Span; z: Span };
	floor_y: number;
	contact_shadow: Span;
	colours: Record<string, string>;
	presets: Preset[];
	shells?: Record<string, string[]>;
	halves?: { plane: 'z'; parts: string[] };
	finishes: Record<string, Finish>;
	paint_schemes?: Record<string, PaintScheme>;
	decals?: Decal[];
	parts: ScenePart[];
}

export interface ModelFile extends SceneData {
	id: string;
	name: string;
	full_name: string;
	as_on: string;
	configuration: string;
	line: string;
	still: string;
	reviewed: false | { on: string; file: string };
	sources: Source[];
	// `counts` asks the build for the number of parts known in each way; `about` holds no number of its own.
	disclosure: { note: string; about_title: string; counts: string; about: string[] };
	views: { id: 'craft'; title: string; line: string }[];
	groups: { id: string; name: string; parent: string | null }[];
	parts: Part[];
	// The parts named where no model is drawn.
	principal: string[];
}

/** One source as a part's card names it. */
export interface Cited {
	id: string;
	text: string;
}

export interface PartView {
	id: string;
	name: string;
	count: number;
	modelled: boolean;
	confidence: Confidence;
	size: string;
	does: string;
	reading: boolean;
	mount: boolean;
	material?: string;
	partOf?: string;
	reason?: string;
	doesSources?: Cited[];
	materialSources?: Cited[];
	sizeSources?: Cited[];
	// The same citations, one entry to a source, as the list shows them.
	listSources?: string;
	accuracy: string;
	note?: string;
	invented?: string;
}
