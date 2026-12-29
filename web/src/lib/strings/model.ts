// The interface words of a craft model's page and tab. What a model says about its craft is content.
export const model = {
	open: 'Open the model',
	pageTitle: (name: string) => `${name}, the model · Bathys`,
	back: (name: string) => `${name} in the Atlas`,
	trail: 'Model',
	listName: (name: string) => `${name}, the model`,
	stageLabel: (name: string) => `The model of ${name}. Drag to turn it.`,
	loading: 'Building the model.',
	failed: 'The model could not be drawn here. The picture and the text stand.',
	noWebgl:
		'This browser cannot draw the model: WebGL 2 is not there. The picture and the text stand.',
	keys: 'With the model in focus, the arrow keys step through its parts, Home and End go to the first and last, and Escape closes the card.',
	announce: (
		name: string,
		at: number,
		of: number,
		confidence: string,
		size: string,
		does: string
	) => `${name}, part ${at} of ${of}. ${confidence}. ${size}. ${does}`,
	camera: 'Camera',
	tint: 'Colour by confidence',
	legend: 'How each part is known',
	legendCount: (word: string, parts: number) =>
		`${word} (${parts} ${parts === 1 ? 'part' : 'parts'})`,
	confidence: {
		measured: 'measured',
		maker: 'published figure',
		drawn: 'drawn from a plan',
		seen: 'seen in photographs',
		unknown: 'not documented'
	},
	unreviewed: 'Draft: this model has not had its independent review.',
	reviewed: (date: string) => `Reviewed ${date}`,
	parts: {
		heading: 'Parts',
		system: (name: string, count: number) => `${name} (${count})`,
		counted: (name: string, count: number) => `${name} (${count})`,
		notDrawn: 'not drawn',
		show: 'Show on the model',
		showName: (name: string) => `Show on the model: ${name}`,
		size: 'Size',
		confidence: 'Confidence',
		sources: 'Sources'
	},
	card: {
		label: 'Chosen part',
		close: 'Close the part card',
		size: 'Size',
		count: 'Count',
		material: 'Material',
		noMaterial: 'Not stated in the sources',
		confidence: 'Confidence',
		partOf: 'Part of',
		notDrawn: 'Not drawn',
		reading: 'Our reading of the photographs.',
		mount: 'Placed; mount not documented.',
		accuracyHeading: 'Sources and accuracy',
		does: 'What it does:',
		doesReading: 'What it does: our reading of the photographs.',
		sizeAndPlace: 'Size and place:',
		materialFrom: 'Material:',
		sourceLink: (cited: string) => `${cited}, in the sources, opens in a new tab`,
		noSizeSource: 'Size and place: no source gives them.',
		accuracy: (text: string) => `Accuracy: ${text}.`,
		invented: (list: string) => `Invented here: ${list}.`
	},
	apart: {
		pageTitle: (name: string) => `${name}, taken apart · Bathys`,
		listName: (name: string) => `${name}, taken apart`,
		stageLabel: (name: string) => `${name}, taken apart. Drag to turn it, or press a piece.`,
		loading: 'Building the model.',
		layout: 'How the parts stand',
		layouts: { exploded: 'Pulled apart', laid: 'Laid out' },
		play: 'Take it apart',
		back: 'Put it back',
		howFar: 'How far apart',
		assembled: 'Assembled',
		full: 'Fully apart',
		moving: (stage: string) => `Moving: ${stage}`,
		previous: 'Back a stage',
		next: 'On a stage',
		pause: 'Pause',
		scale: (metres: number) =>
			metres >= 1 ? `${metres} m` : `${Math.round(metres * 1000) / 10} cm`
	},
	sizeView: {
		pageTitle: (name: string) => `${name}, how big it is · Bathys`,
		listName: (name: string) => `${name}, size`,
		list: 'What is drawn, and how long each is',
		sources: 'Sources of the sizes',
		metres: (value: number) => `${value} m`
	},
	howView: {
		pageTitle: (name: string) => `${name}, how it works · Bathys`,
		listName: (name: string) => `${name}, how it works`,
		stageLabel: (name: string) => `${name} at work, step by step. Drag to turn it.`,
		loading: 'Building the model.',
		steps: 'The steps',
		previous: 'The step before',
		next: 'The next step',
		step: (at: number, of: number) => `Step ${at} of ${of}`,
		sources: 'Sources',
		depth: 'Depth',
		surface: 'surface',
		about: (metres: string, feet: string) => `about ${metres} m (${feet} ft)`
	},
	lineUp: {
		title: 'The craft, side by side',
		line: 'The machines Bathys has rebuilt part by part, seen from their right, all at one scale.',
		note: 'Each is drawn from its own model; choose one to see it.',
		list: 'The craft, largest first',
		model: 'See the model',
		scale: 'Scale',
		diver: 'A diver with fins',
		diverNote: 'For scale: a drawing, taken as 1.8\u00a0m\u00a0(5.9\u00a0ft) tall.',
		outline: (name: string) => `Outline of ${name}, seen from its right`,
		// A figure and its unit are one word to the eye: no line breaks inside them.
		metres: (m: number) =>
			`${m.toLocaleString('en-GB', { maximumFractionDigits: m < 10 ? 2 : m < 100 ? 1 : 0 })}\u00a0m\u00a0(${(m * 3.28084).toLocaleString('en-GB', { maximumFractionDigits: m < 30 ? 1 : 0 })}\u00a0ft)`,
		year: 'Year',
		reached: 'Reached'
	},
	blueprintView: {
		pageTitle: (name: string) => `${name}, the drawing · Bathys`,
		listName: (name: string) => `${name}, the drawing`,
		stageLabel: (name: string) => `The drawing of ${name}. Press a part to mark it.`,
		loading: 'Drawing.',
		views: 'Views on the drawing',
		sheet: 'Sheet',
		cut: 'Cutaway',
		figures: 'The figures on the drawing',
		sources: 'Sources of the numbers',
		metres: (value: number) => `${value} m`
	},
	views: {
		label: 'Views of the model',
		craft: 'The craft',
		apart: 'Take it apart',
		blueprint: 'Blueprint',
		how: 'How it works',
		size: 'Size'
	},
	principal: 'The main parts',
	finishes: 'Colours and finishes',
	finishGroup: (evidence: string, names: string) => `${names}: ${evidence}.`,
	sources: 'Sources',
	sourcesCount: (count: number) => `Sources (${count})`,
	sourcesPage: {
		pageTitle: (name: string) => `${name}, sources of the model · Bathys`,
		listName: (name: string) => `${name}, sources of the model`,
		line: (name: string) => `What the model of ${name} was built from.`,
		back: 'Back to the model'
	},
	open_source: (short: string) => `Open ${short}`,
	size: {
		notModelled: 'Not modelled',
		paint: 'Surface colour',
		unknown: 'Size not documented',
		judged: {
			drawn: 'judged from a plan or drawing',
			seen: 'judged from photographs'
		},
		about: (figures: string, basis: string) => `about ${figures} (${basis})`,
		each: (count: number, figures: string) => `${count} of them; each ${figures}`,
		eachAbout: (count: number, figures: string) => `${count} of them; each about ${figures}`,
		metres: (value: string) => `${value} m`,
		centimetres: (value: number) => `${value} cm`,
		acrossLong: (across: string, long: string) => `${across} across, ${long} long`,
		tapered: (from: string, to: string, deep: string) => `${from} to ${to} across, ${deep} deep`,
		box: (sides: string[]) => sides.join(' x '),
		ring: (across: string, section: string) => `ring ${across} across, section ${section}`,
		longWide: (long: string, wide: string) => `${long} long, up to ${wide} wide`,
		shell: (outer: string, inner: string) => `${outer} outside, ${inner} inside`,
		band: (wide: string, thick: string) => `${wide} wide, ${thick} thick`,
		plate: (long: string, high: string, thick: string) =>
			`${long} long, ${high} high, ${thick} thick`,
		tower: (long: string, wide: string, high: string) => `${long} long, ${wide} wide, ${high} high`,
		screw: (across: string, blades: number) => `${across} across, ${blades} blades`,
		tube: (thick: string, run: string) => `${thick} thick, ${run} of run`,
		line: (run: string) => `${run} drawn`,
		walls: (count: number) => `${count} of them across the hull`,
		acrossTall: (across: string, long: string) => `${across} across, ${long} long`,
		grating: (long: string, wide: string) => `${long} x ${wide}`,
		dome: (across: string, deep: string) => `${across} across, ${deep} deep`,
		limb: (rings: number, across: string, run: string) =>
			`${rings} rings of ${across}, ${run} of run`,
		limbEach: (count: number, rings: number, across: string, run: string) =>
			`${count} of them; ${rings} rings a side of ${across}, ${run} of run`,
		across: (across: string) => `${across} across`
	}
};
