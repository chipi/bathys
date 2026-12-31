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
		eye: 'judged by eye',
		unknown: 'not documented'
	},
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
		readingSources: 'Our reading of the sources.',
		mount: 'Placed; mount not documented.',
		readingBuilding: 'Our reading of the plan, the pictures and the accounts.',
		doesReadingBuilding: 'What it does: our reading of the plan, the pictures and the accounts.',
		accuracyHeading: 'Sources and accuracy',
		does: 'What it does:',
		doesReading: 'What it does: our reading of the photographs.',
		doesReadingSources: 'What it does: our reading of the sources.',
		sizeAndPlace: 'Size and place:',
		materialFrom: 'Material:',
		sourceLink: (cited: string) => `${cited}, in the sources, opens in a new tab`,
		noSizeSource: 'Size and place: no source gives them.',
		accuracy: (text: string) => `Accuracy: ${text}.`,
		invented: (list: string) => `Invented here: ${list}.`
	},
	tour: {
		tab: 'The tour',
		listName: (name: string) => `${name}, the tour`,
		pageTitle: (name: string) => `${name}, the tour · Bathys`,
		sceneLabel: (name: string) => `${name}, a tour through the ship. Drag to look round.`,
		loading: 'Building the ship.',
		failed: 'The tour could not be drawn here. The picture and the words below tell it.',
		where: 'Where on the ship',
		fromBow: (metres: string, feet: string) => `about ${metres} m (${feet} ft) from the bow`,
		bow: 'bow',
		below: 'Scroll for more',
		deck: { upper: 'Upper deck', main: 'Main deck', below: 'Below deck' },
		stops: 'The tour in words',
		line: 'The stop',
		previous: 'Previous stop',
		next: 'Next stop',
		sources: 'Sources',
		about: 'About this reconstruction'
	},
	dive: {
		tab: 'The dive',
		listName: (name: string) => `${name}, the dive`,
		open: 'The dive, in the water',
		pageTitle: (name: string) => `${name}, the dive · Bathys`,
		sceneLabel: (name: string) => `${name} in the water on the dive. Drag to look round.`,
		loading: 'Building the dive.',
		gauge: 'Depth',
		everest: 'Everest',
		metres: (value: string) => `${value} m`,
		bar: (value: string) => `about ${value} bar`,
		feet: (value: string) => `${value} ft`,
		replay: 'Play the day again',
		more: 'More',
		less: 'Less',
		stops: 'The day, stop by stop',
		at: (clock: string, depth: string) => `${clock}, ${depth}`,
		said: (by: string) => by,
		told: 'Told from',
		from: 'Where to look from',
		outside: 'From outside',
		sphere: 'From the sphere',
		inside: 'Inside',
		window: 'Window',
		cabin: 'Cabin',
		look: 'Look about. Drag, or use the arrow keys.'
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
		title: 'Side by side',
		line: 'The craft and the buildings Bathys has rebuilt part by part, drawn to scale.',
		note: 'Each is drawn from its own model; choose one to see it.',
		list: 'The craft, largest first',
		model: 'See the model',
		scale: 'Scale',
		buildings: {
			title: 'The buildings',
			line: 'The houses of the undersea village of 1963, at the same scale as the craft, seen from the front.',
			list: 'The buildings, largest first'
		},
		ships: {
			title: 'The ships',
			line: 'The craft go down from ships. These stand at a scale of their own.',
			list: 'The ships, largest first'
		},
		diver: 'A diver with fins',
		diverNote: 'For scale: a drawing, taken as 1.8\u00a0m\u00a0(5.9\u00a0ft) tall.',
		outline: (name: string) => `Outline of ${name}, seen from one side`,
		// A figure and its unit are one word to the eye: no line breaks inside them.
		metres: (m: number) =>
			`${m.toLocaleString('en-GB', { maximumFractionDigits: m < 5 ? 2 : m < 100 ? 1 : 0 })}\u00a0m\u00a0(${(m * 3.28084).toLocaleString('en-GB', { maximumFractionDigits: m < 30 ? 1 : 0 })}\u00a0ft)`,
		// A building's sizes are rougher than a craft's: whole feet, and a depth of 20 m or more to
		// the nearest five.
		roughMetres: (m: number) => {
			const feet = m * 3.28084;
			return `${m.toLocaleString('en-GB', { maximumFractionDigits: 1 })}\u00a0m\u00a0(${(m < 20 ? Math.round(feet) : Math.round(feet / 5) * 5).toLocaleString('en-GB')}\u00a0ft)`;
		},
		// The figure that stands beside the ships, and the book it is drawn after.
		silver: 'Long John Silver',
		silverNote:
			'For scale: a drawing, taken as 1.8\u00a0m\u00a0(5.9\u00a0ft) tall. The parrot is Captain Flint.',
		silverSource: 'Long John Silver is drawn after Robert Louis Stevenson, Treasure Island, 1883.',
		// A scale bar is a round length, its feet rounded.
		bar: (m: number) => `${m}\u00a0m\u00a0(${Math.round(m * 3.28084)}\u00a0ft)`,
		year: 'Year',
		reached: 'Reached',
		stood: 'Stood at',
		rough: 'about',
		silverLarger: 'Here he is again, drawn larger.'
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
		ship: 'The ship',
		apart: 'Take it apart',
		blueprint: 'Blueprint',
		how: 'How it works',
		dive: 'The dive',
		tour: 'The tour',
		size: 'Size',
		// A building of a site has these two beside them: itself, and the place it stood.
		building: 'The building',
		sea: 'In the village'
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
			seen: 'judged from photographs',
			eye: 'judged by eye'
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
