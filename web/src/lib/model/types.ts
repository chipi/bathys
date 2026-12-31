// A craft model as schema/model.schema.json has it, and what the pages and the viewer take from it.

export type Point = [number, number, number];
export type Span = [number, number];
export type Confidence = 'measured' | 'maker' | 'drawn' | 'seen' | 'eye' | 'unknown';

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
	// loft, and the upright hull of `plan_loft`
	stations?: Station[] | PlanStation[] | number[];
	// plan loft
	outline?: Span[];
	samples?: number;
	step?: number;
	facets?: [number, number, number, number][];
	soften?: number;
	recesses?: Recess[];
	skin?: { x?: Span; y?: Span; z?: Span; lift?: number };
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
	sharp?: boolean;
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
	// skin
	rows?: Point[][];
	ribbons?: number;
	crease?: number;
	// The height a sheet's outer side looks away from, for its ribbons.
	centre?: number;
	// compound
	move?: Point;
	// rail
	every?: number;
	bars?: number;
}

export interface Station {
	x: number;
	half: number;
	top: number;
	bottom: number;
}

/** One height of a `plan_loft` hull: its after and forward ends and its half width. */
export interface PlanStation {
	y: number;
	aft: number;
	fore: number;
	half: number;
}

/** A place where a `plan_loft` surface is drawn back to a flat floor. */
export interface Recess {
	axis?: 'x' | 'z';
	x?: Span;
	y?: Span;
	z?: Span;
	floor?: number;
	round?: number;
	// A hollow: its rim as [z, y] points, the centre and the share of the way that is flat.
	outline?: Span[];
	centre?: Span;
	inner?: number;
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
	| 'skin'
	| 'rail'
	| 'plan_loft'
	| 'plate'
	| 'tower'
	| 'propeller'
	| 'tube'
	| 'bulkhead'
	| 'sphere_strap'
	| 'line'
	| 'sweep'
	| 'prism'
	| 'gores'
	| 'faces'
	| 'paint';

export interface Features {
	seams_y?: number[];
	girth_x?: number[];
	stem_x?: number[];
	weeps?: { runs?: [number, number, number, number][]; length?: number };
	paint_band?: { from: number; to: number; colour: string };
	flakes_below_y?: Span;
}

// Where a part goes when the craft is taken apart, and in which stage it moves.
export interface Explode {
	offset: Point;
	order: number;
	mirror_z?: boolean;
	follows?: string;
	// Rings of a limb draw apart along it, this far for each place in the stack.
	spread?: Point;
}

export interface ScenePart {
	explode?: Explode;
	// The plane that opens this part where a view shows a section.
	cut?: string;
	// Set on a piece of a step: shown only where a step names it.
	aside?: boolean;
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
	lamp?: { facing: 1 | -1; intensity?: number; cone?: Span; direction?: Point };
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
	// A clear cover or a pane: how much of it hides what is behind, and whether it stands in the
	// way of what is drawn after it.
	see_through?: { opacity: number; writes_depth: boolean };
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
	// A shell whose parts are taken off for this view, as a roof is to look in.
	hide?: string;
	// The direction where the stage stands taller than it is wide: a long thing turned to fill it.
	tall?: Point;
	// The parts whose port side is taken away, to look in; and the parts left out altogether.
	open?: string[];
	without?: string[];
	// The sea's surface is drawn, at the model's water level.
	water?: boolean;
}

/** Another model drawn standing in this one, as a craft in its garage. */
export interface Holds {
	model: string;
	position: Point;
	turn: number;
	// The parts of it that are not drawn here.
	leave: string[];
}

/** One flat shape of the Size view, in metres with y upward. */
export interface SizeShape {
	ink: 'ink' | 'dark';
	z: number;
	path?: (string | number)[][];
	circle?: [number, number, number];
}

/** The craft beside things of known size, all to one scale. */
export interface Size {
	title: string;
	line: string;
	note: string;
	frame: { x: Span; y: Span };
	// Degrees about the upright axis, for the side the craft shows.
	turn: number;
	// The systems the outline leaves out: what is inside.
	leave_out: string[];
	centre_labels: boolean;
	ground: { x: Span; y: number }[];
	shapes: SizeShape[];
	// What stands beside the craft, the craft itself among them, with the size of each.
	things: {
		label: string;
		at: Span;
		length_m: number;
		citations?: Citation[];
		convention?: string;
	}[];
	notes: { text: string; at: Span }[];
	inset: {
		aria: string;
		view_box: string;
		svg: string;
		text: { text: string; citations: Citation[] }[];
	};
}

export interface Shift {
	parts: string[];
	by: Point;
}

/** What a section passes through, by the kind of wall. */
export type Section =
	| { type: 'shell_slices'; parts: string[] }
	| { type: 'hull'; body: string; ends: string[]; wall: number }
	| { type: 'walls'; parts: string[]; wall: number };

interface Liquid {
	colour: string;
	opacity: number;
}

/** What the steps draw on and in the craft. */
export interface Diagram {
	cut: Record<string, { normal: Point; at: number }>;
	sections: Section[];
	section_colour: string;
	tanks: { from: number; to: number; walls: string; walls_within: Span };
	gas: Liquid & { radius: number; rest: number; released: number };
	sea: Liquid & { radius: number; rest: number; rising: number };
	flood: Liquid & { parts: string[]; trunk: string; empty: number; full: number };
	shot: { outlets: string[]; count: number; size: number; fall: number };
	held: { tubs: string[]; radius: number; height: number };
	bubbles: { from: string; count: number; size: number; rise: number };
	// The parts seen through where a step shows each thing.
	ghost: Record<string, string[]>;
	floor_point_y: { rest: number; shot: number };
}

export interface HowStep {
	hide?: string[];
	shift?: Shift;
	water?: boolean;
	ring?: Point;
	view: { dir: Point; only?: string[]; expand?: number };
	show: string[];
	depth_ft?: number;
	highlight?: string;
	// The parts seen through, where the step is not a diagram's.
	ghost?: string[];
}

export interface Told {
	text: string;
	citations: Citation[];
}

export type ViewKey = 'side' | 'front' | 'top';

/** One view of the drawing: where it looks from, and the metres it holds across and up. */
export interface SheetView {
	title: string;
	dir: Point;
	up: Point;
	u: Span;
	v: Span;
}

export interface Dimension {
	view: ViewKey;
	a: Point;
	b: Point;
	from: Point;
	to: Point;
	text: string;
	drop_when_small?: boolean;
}

export interface Leader {
	view: ViewKey;
	from: Point;
	to: Point;
	text: string;
	cut_only?: boolean;
}

/** The drawing as the file says it. */
export interface BlueprintPlan {
	title: string;
	line: string;
	note: string;
	name_block: { name: string; subtitle: string; note: string };
	// The view a narrow screen opens on.
	phone_view: ViewKey | 'sheet';
	views: Record<ViewKey, SheetView>;
	dimensions: (Dimension & { citations: Citation[] })[];
	notes: (Leader & { citations: Citation[] })[];
	cut: Record<string, { normal: Point; at: number }>;
	sections: Section[];
	// The systems whose hidden lines are drawn only in the cut view, and the parts that have none.
	inner: string[];
	unhidden: string[];
}

/** The same for the drawing: each figure with the number of its sources, and the parts by id. */
export interface BlueprintScene extends Pick<
	BlueprintPlan,
	'phone_view' | 'views' | 'cut' | 'sections'
> {
	dimensions: (Dimension & { ref: number })[];
	notes: (Leader & { ref: number })[];
	inner: string[];
	unhidden: string[];
}

/** How the craft works, as the file says it. */
export interface HowPlan {
	title: string;
	line: string;
	note: string;
	full_depth_ft: number;
	// Said under a step that draws the liquids and has no note of its own.
	liquid_note: string;
	diagram: Diagram;
	steps: (HowStep & {
		title: string;
		text: Told[];
		label?: string;
		note?: string;
		note_citations?: Citation[];
		times?: { time: string; what: string; citations: Citation[] }[];
		source_line?: string;
	})[];
}

/** How the craft works, told on the model itself: no liquids, no depth. */
export interface ExplainPlan {
	title: string;
	line: string;
	note: string;
	steps: {
		title: string;
		text: Told[];
		view: HowStep['view'];
		ghost: string[];
		// The parts set aside that this step shows, those it takes away, those it moves and by how
		// much, and whether the sea is drawn.
		show?: string[];
		hide?: string[];
		shift?: Shift;
		water?: boolean;
		// Disturbed water round a thing afloat: [x, z, radius].
		ring?: Point;
		highlight?: string;
		figure?: { view_box: string; svg: string; aria: string; caption: string };
		note?: string;
		note_citations?: Citation[];
	}[];
}

/** How the craft comes apart, as the file says it. */
export interface ApartPlan {
	title: string;
	line: string;
	note: string;
	stages: string[];
	view: Point;
	// What rides on another: the parts that name it go with it first.
	carriers: Record<string, { offset: Point; order: number }>;
	// The order of the systems' rows where the parts are laid out.
	rows: string[];
	// The systems whose parts trail no line back to their place.
	inner: string[];
}

/** The same for the drawing: each row's parts and the parts without a line, worked out by the build. */
export interface Apart extends Omit<ApartPlan, 'rows' | 'inner'> {
	rows: { name: string; ids: string[] }[];
	unguided: string[];
}

/** The water a craft's dive is shown in. The stops and the times are the figure's, named here. */
export interface SceneWorld extends ShippedScene {
	// The scene's own day, where no figure tells it. Times are given for every stop or for none.
	stops?: OwnStop[];
	// The stop of its own day the page opens on, where that is not the deepest.
	opens?: string;
	// The scene is reviewed apart from its model; a release draws none that is not.
	reviewed: false | { on: string; file: string };
}

/** A scene as the data file carries it: everything but its review record. */
export interface ShippedScene {
	// The figure of a section whose stops the scene follows, unless it carries its own.
	figure?: string;
	// The scene's own picture, and the missions whose day it shows.
	still: string;
	missions: string[];
	note: string;
	// [feet, colour, share of daylight], from the surface down.
	water: [number, string, number][];
	floor: { colour: string; y: number };
	silt: { centre: Point; spread: Point; count: number; colour: string };
	snow: Point;
	view: { dir: Point; include: Point };
	// What a stop shows that its words in the figure do not carry, by the stop's id.
	moments?: Record<
		string,
		{ particles?: Particles; glimmer?: boolean; rings?: boolean; view?: 'hatch' }
	>;
	// Light that is not the craft's own, as of a submarine standing by.
	lamps?: { position: Point; direction: Point; intensity?: number }[];
	// Bamboo coral on the floor, `at` [x, z]: rings of light run up it where a stop says so.
	coral?: { height: number; at: [number, number][] };
	// The views from inside: through a window, round the cabin, and a drawing through the hatch.
	window?: { part: string; half_angle: number; look: number; note: string };
	cabin?: {
		note: string;
		eye: Point;
		look: Point;
		light: Point;
		parts: string[];
		labels: { part: string; text: string }[];
	};
	hatch?: { note: string; view_box: string; svg: string };
	// The sea floor of the dive, where the scene has one in place of the flat floor.
	bottom?: Bottom;
	// A bare soft floor: built in code for the dive it belongs to, seen from outside or from a window.
	plain?: Plain;
	// The floor of a rift, where the scene has that instead: lava, warm water and what lives by it.
	rift?: Rift;
}

export interface Plain {
	// The lamps' colour, and what the water takes of red, green and blue in each metre.
	lamp: string;
	loss: Point;
	// What each stop shows, by the stop's id.
	sights: Record<string, Sight>;
	// The line over the picture that says what of it is ours, and the longer one under it.
	ours?: string;
	outside?: string;
}

export interface Rift {
	// The depth of the floor under her, in metres.
	datum_m: number;
	ours: string;
	outside: string;
	// How far the living area reaches from its middle.
	radius_m: number;
	// The height of a fault step in the floor.
	step_m: number;
	// As over a bottom; `up` is how far above the floor she hangs.
	stops: Record<string, BottomStop>;
}

export type Sight =
	'pale-shape' | 'shrimp' | 'jellies' | 'thinning' | 'amphipods' | 'close-life' | 'oiled-window';

/** A place on the bottom: metres east and north of the landing point. */
export type Spot = [number, number];

export interface Told {
	text: string;
	citations: Citation[];
}

/** Where the craft stands at a stop, and from where it is looked at. */
export interface BottomStop {
	at: Spot;
	// Compass degrees her bow points to.
	heading: number;
	// Metres above the floor; 0 where her skids stand on it.
	up: number;
	// The outside camera in the craft frame, and the one for an upright screen.
	eye: Point;
	aim: Point;
	phone: { eye: Point; aim: Point };
	// What is in view, said under the stop's words.
	seen: Told;
	// Where her arm's sampler or probe reaches, in the craft frame.
	reach?: Point;
}

export type ThingKind = 'experiment' | 'marker' | 'bone' | 'wood' | 'plates';

export interface Bottom {
	// The depth of the landing point, in metres: the floor's zero.
	datum_m: number;
	// The one line that stays on the screen: what of the picture is ours.
	ours: string;
	// What that line leaves out, said under "More".
	outside: string;
	// Where the water goes, in compass degrees, and how fast, in metres a second.
	current: { toward: number; speed: number };
	// A step in the floor along an east line: its north side stands lower, until `east`.
	cliff: { north: number; drop: number; east: [number, number] };
	// Broad rises and hollows of the floor.
	rises: { at: Spot; radius: number; height: number }[];
	chimneys: {
		at: Spot;
		height: number;
		radius: number;
		shrimp: number;
		anemones: number;
		snails: number;
		breaks: boolean;
	}[];
	// The stop from which the chimney that breaks stands broken.
	broken_from: string;
	// A field of anemones, apart from the chimneys.
	field: { at: Spot; radius: number; anemones: number; snails: number };
	// Small chimneys by warm cracks, where the brittle stars were recorded with shrimp.
	chimlets: { at: Spot; radius: number; stars: number };
	lobsters: Spot[];
	rattail: Spot;
	// Things on the floor, each from one stop until another.
	things: { kind: ThingKind; at: Spot; turn: number; from: string; until: string }[];
	stops: Record<string, BottomStop>;
}

export interface OwnStop {
	id: string;
	title: string;
	text: string;
	feet: number;
	lamps: 'off' | 'blink' | 'on';
	citations: Citation[];
	minute?: number;
	clock?: string;
	bar?: number;
	signs?: ('shot' | 'silt')[];
	quote?: { text: string; by: string; source: string };
}

export type Particles = 'none' | 'snow' | 'plankton' | 'mud';

/** The sea a ship floats in: the height of its surface in the model's frame. */
export interface Water {
	level: number;
	colour: string;
	// Where the hull meets the surface on the starboard side, as [x, z]; the other side is its mirror.
	line?: Span[];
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
	// Built by How it works alone.
	step_parts?: ScenePart[];
	water?: Water;
	apart?: Apart;
	how?: { steps: HowStep[]; diagram?: Diagram; full_depth_ft?: number };
	blueprint?: BlueprintScene;
	scene?: ShippedScene;
	// Where the data of a model held in this one is served.
	holds?: Omit<Holds, 'model'> & { href: string };
}

export interface ModelFile extends Omit<
	SceneData,
	'apart' | 'how' | 'blueprint' | 'scene' | 'holds' | 'step_parts'
> {
	blueprint?: BlueprintPlan;
	how?: HowPlan;
	explain?: ExplainPlan;
	apart?: ApartPlan;
	size?: Size;
	lineup?: Lineup;
	scene?: SceneWorld;
	// A building of a site, drawn as a craft is; it has no place among the craft.
	of?: 'building';
	holds?: Holds;
	id: string;
	name: string;
	full_name: string;
	as_on: string;
	configuration: string;
	line: string;
	still: string;
	// The craft seen from its right, cut to its outline: what an outline turns into side by side.
	side?: string;
	reviewed: false | { on: string; file: string };
	sources: Source[];
	// `counts` asks the build for the number of parts known in each way; `about` holds no number of its own.
	disclosure: { note: string; about_title: string; counts: string; about: string[] };
	views: { id: 'craft'; title: string; line: string }[];
	groups: { id: string; name: string; parent: string | null }[];
	parts: Part[];
	drawn_words?: string;
	// Pieces only a step of How it works shows: no parts of the craft, listed and counted nowhere.
	step_parts?: Part[];
	// The parts named where no model is drawn.
	principal: string[];
}

/** One source as a part's card names it. */
export interface Cited {
	id: string;
	text: string;
}

export interface PartView {
	// The model's own words for `drawn`, where its shapes come from something other than a plan.
	how?: string;
	id: string;
	name: string;
	count: number;
	modelled: boolean;
	confidence: Confidence;
	size: string;
	does: string;
	reading: boolean;
	// A part of a building, whose reading rests on more than photographs.
	building?: boolean;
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

/** What stands under a craft on the page that shows the craft side by side. */
export interface Lineup {
	// A ship stays on the surface: it stands in a row of its own, with no depth reached.
	kind?: 'ship';
	length_m: number;
	// "long" or "tall".
	measure: string;
	year: number;
	depth_m?: number;
	depth_note?: string;
	citations: Citation[];
}
