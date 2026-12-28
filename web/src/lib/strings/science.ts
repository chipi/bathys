const MADE_UP = 'A made-up reef, not a measurement';

export const science = {
	name: 'Science',
	title: 'Science · Bathys',
	line: 'An encyclopedia of how the ocean works, from the light at its surface to the life at its floor, with the data behind each claim.',
	crossSection: 'The ocean in section',
	zones: [
		{
			id: 'sunlit',
			name: 'Sunlit',
			depth: '0–200 m',
			line: 'Light enough to photosynthesise; most life you know'
		},
		{
			id: 'twilight',
			name: 'Twilight',
			depth: '200–1,000 m',
			line: 'Blue light fades out; animals rise each night to feed'
		},
		{
			id: 'midnight',
			name: 'Midnight',
			depth: '1,000–4,000 m',
			line: 'No sunlight; most light is made by animals'
		},
		{
			id: 'abyss',
			name: 'Abyss and trenches',
			depth: '4,000–10,935 m',
			line: 'Near freezing, crushing pressure, soft sediment plains'
		}
	],
	zonesStamp: 'Zone depths are conventional bands; real boundaries move with light and season.',
	tree: {
		contents: 'Contents',
		opener: '101 · The first lesson',
		overview: 'Overview',
		position: (section: string, at: number, of: number) => `${section}, ${at} of ${of}`,
		skipArticle: 'Skip to the article',
		skipContents: 'Skip the contents'
	},
	startLight: 'Start with light',
	alsoHere: 'Also here',
	count: (all: number, written: number) =>
		`${all} science articles` + (written < all ? ` · ${written} written` : ''),
	glossary: 'Glossary',
	glossaryLine:
		'The words Bathys uses for the ocean, one meaning each. Every term is also in search.',
	letters: 'Glossary letters',
	seeAlso: 'See also:',
	termSource: 'Source:',
	index: {
		title: 'Every science article',
		line: 'All the science articles of Bathys on one page, under their science sections.',
		link: 'Every science article'
	},
	badge: '101',
	firstLesson: (subject: string) => `${subject}, the first lesson`,
	articles: 'Science articles',
	neighbours: 'Other science sections',
	moreIn: (section: string) => `More in ${section}`,
	kicker: (section: string) => `Science article · ${section}`,
	illustration: 'Bathys illustration.',
	notToScale: 'Bathys illustration; not to scale.',
	short: 'The short version',
	diagram: 'Diagram',
	cases: 'Cases',
	liveMissing:
		'Live values are not available yet. The rest of this science article does not depend on them.',
	inAtlas: 'In the Atlas',
	words: 'Words used here',
	goOn: 'Go on in Science',
	sources: 'Sources',
	reviewed: (date: string) =>
		`Checked ${date}. Drafted with a language model from these sources and reviewed by an independent scientific reviewer (ADR-002).`,
	unreviewed: 'Drafted with a language model from these sources; a draft (ADR-002).',
	light: {
		colours: [
			{ name: 'red', colour: '#ff5a4a', bar: '5%', gone: 15 },
			{ name: 'orange', colour: '#ff9a3c', bar: '6.3%', gone: 19 },
			{ name: 'yellow', colour: '#ffd84a', bar: '16.3%', gone: 49 },
			{ name: 'green', colour: '#5ef2a0', bar: '23.3%', gone: 70 },
			{ name: 'blue', colour: '#3fa0ff', bar: '83%', gone: 250 }
		],
		picture:
			'Depth at which about 1 % of each colour of sunlight is left in the clearest ocean water: red about 15 m, orange 19 m, yellow 49 m, green 70 m, blue 250 m',
		axis: ['0 m', '150 m', '300 m'],
		caption:
			'Depth at which about 1 % of each colour is left in the clearest ocean water (at 620, 600, 575, 550 and 475 nm). Our calculation from the values compiled by Smith and Baker (1981); approximate, and shallower near coasts.',
		title: 'Try it: light at depth',
		slider: 'Depth for the light instrument, in metres',
		stamp:
			'A colour is shown while more than about 1 % of it is left, in the clearest ocean water. Faint blue goes on far deeper. Coastal water takes the colours sooner and in a different order.'
	},
	pressure: {
		title: 'Try it: pressure at depth',
		slider: 'Depth for the pressure instrument, in metres',
		stamp:
			'About 1 bar for every 10 m of seawater, plus 1 bar of air at the surface, and a little more with depth, since sea water is heavier than the round rule and gets denser as it is squeezed: about 3 % more at the deepest point.'
	},
	sound: {
		title: 'Try it: time an echo',
		label: 'Depth of the seafloor',
		slider: 'Depth of the seafloor for the echo timer, in metres',
		stamp:
			'The time for a sound to reach the bottom straight below the ship and return, at 1,500 m/s. A real survey measures the speed of sound in the water, which varies by a few percent.'
	},
	depth: 'Depth',
	year: {
		months: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'],
		usual: 'usual for the date',
		threshold: 'threshold',
		heatwave: 'one marine heatwave, 47 days',
		short: '3 days: too short',
		peak: 'peak, measured from usual',
		strong: 'strong',
		severe: 'severe'
	},
	below: {
		unlit: 'no lights: a clear shadow',
		lit: 'lights on: the shadow fades'
	},
	weeks: {
		made: MADE_UP,
		hotspot: 'HotSpot',
		starts: (above: number) => `Adding starts, ${above} °C above`,
		month: (at: number) => `Hottest usual month, ${at} °C`,
		sum: 'Degree heating weeks',
		week: 'Week',
		summary: (n: {
			month: number;
			starts: number;
			temperatures: number[];
			weeks: number;
			rise: number[];
			peak: number;
			holds: number;
			fall: number[];
			marks: number[];
		}) => {
			const settled = n.temperatures.length;
			return [
				`${MADE_UP}.`,
				`The hottest usual month is ${n.month} °C, and heat adds up from ${n.starts} °C.`,
				`Sea temperature of weeks 1 to ${settled}: ${n.temperatures.join(', ')} °C` +
					(settled < n.weeks ? `, then ${n.temperatures.at(-1)} °C to week ${n.weeks}.` : '.'),
				n.peak
					? `Degree heating weeks at the end of weeks 1 to ${n.rise.length}: ${n.rise.join(', ')}.`
					: `Degree heating weeks stay at 0 to the end of week ${n.weeks}.`,
				n.peak && n.holds > n.rise.length
					? `They stay at ${n.peak} to the end of week ${n.holds}.`
					: '',
				n.fall.length
					? `At the end of weeks ${n.holds + 1} to ${n.weeks}: ${n.fall.join(', ')}.`
					: '',
				n.marks.length ? `Lines mark ${n.marks.join(' and ')} degree heating weeks.` : ''
			]
				.filter(Boolean)
				.join(' ');
		}
	},
	window: {
		sky: 'sky',
		mirror: 'mirror',
		window: (width: number) => `Snell’s window, about ${width} degrees`,
		floor: 'sea floor',
		summary: (n: {
			index: number;
			width: number;
			times: string;
			heights: number[];
			under: number[];
		}) =>
			`Worked out by the rule of refraction for flat water with a refractive index of ${n.index}. ` +
			`The window is about ${n.width} degrees across, and its circle on the surface is ` +
			`${n.times} times as wide as the eye is deep. ` +
			`Light from a sun ${n.heights.join(', ')} degrees above the horizon travels in the water ` +
			`at ${n.under.join(', ')} degrees from the vertical. ` +
			`A line of sight outside the window reflects off the surface and ends on the sea floor.`
	},
	curves: {
		only: (nm: number) => `Blue light only (${nm} nm)`,
		water: (coastal: boolean, type: string) => `${coastal ? 'Coastal' : 'Open ocean'} type ${type}`,
		key: (name: string, end: number) => `${name}: 1% at ${end} m`,
		share: 'Share left',
		depth: 'Depth, m',
		summary: (n: {
			wavelength: number;
			at: number;
			waters: { name: string; end: number; share: number }[];
		}) =>
			`Calculated for blue light only, at ${n.wavelength} nm, not all of the sun’s energy, ` +
			`from the values that define each water type. ` +
			n.waters
				.map((w) => `${w.name}: ${w.share}% is left at ${n.at} m and 1% at ${w.end} m. `)
				.join('') +
			`The water is taken to be the same all the way down.`
	},
	lamps: {
		beside: 'Lamp by the lens',
		aside: 'Lamp to the side',
		camera: 'camera',
		lamp: 'lamp',
		subject: 'subject',
		both: 'lit and seen: specks can shine',
		summary:
			'Two views from above, drawn from the shapes of a beam and a view, not measured and not to ' +
			'scale. With the lamp beside the lens, the two overlap from just in front of the lens. With ' +
			'the lamp to the side they first overlap farther out, and the specks close to the lens stay ' +
			'unlit.'
	},
	colourdepth: {
		axis: 'depth, m',
		doubt: (nearer: number) => `faded: blue may end near ${nearer} m`,
		summary: (colours: readonly { name: string; gone: number }[], nearer: number) =>
			'Depth at which about 1 part in 100 of each colour is left, in the clearest open ocean: ' +
			colours.map((c) => `${c.name} ${c.gone} m`).join(', ') +
			`. The figure for blue is the least certain and could be nearer ${nearer} m.`
	},
	balloon: {
		litres: (part: number) => (part === 1 ? '1 litre' : `1/${part} litre`),
		summary: (all: { depth: number; litres: string }[]) =>
			'The air in one balloon, at one temperature: ' +
			all.map((b) => `${b.litres} at ${b.depth} m`).join(', ') +
			'.'
	},
	partials: {
		nitrogen: 'nitrogen',
		oxygen: 'oxygen',
		rest: 'everything else',
		bar: (pressure: string) => `${pressure} bar`,
		at: (total: number) => `${total} bar`,
		summary: (all: { total: number; gases: { name: string; pressure: string }[] }[]) =>
			'Worked out for dry air. ' +
			all
				.map(
					({ total, gases }) =>
						`At ${total} bar: ` + gases.map((g) => `${g.name} ${g.pressure} bar`).join(', ') + '.'
				)
				.join(' ') +
			' The rest is everything else.'
	},
	squares: {
		upper: 'ocean, upper 700 m',
		middle: 'ocean, 700 to 2,000 m',
		deep: 'ocean, below 2,000 m',
		other: 'land, ice and air',
		key: (parts: number, name: string) => `${parts} ${name}`,
		summary: (all: { name: string; parts: number }[]) =>
			'Of every 100 parts of the extra heat of 1971 to 2020: ' +
			all.map((s) => `${s.parts} in ${s.name}`).join(', ') +
			'.'
	},
	depths: {
		places: [
			'Challenger Deep, Pacific',
			'Horizon Deep, Pacific',
			'Brownson Deep, Atlantic',
			'South Sandwich Trench, Southern',
			'Java Trench, Indian',
			'Molloy Hole, Arctic'
		],
		everest: 'Mount Everest, height',
		metres: (value: number) => `${value.toLocaleString('en-GB')} m`,
		about: (value: number) => `about ${value.toLocaleString('en-GB')} m`,
		summary: (all: { name: string; stated: string }[]) =>
			all.map((r) => `${r.name}: ${r.stated}.`).join(' ')
	},
	depthrecords: {
		animals: [
			'Cuvier’s beaked whale',
			'Northern bottlenose whale',
			'Northern elephant seal',
			'Sperm whale'
		],
		collapse: 'Sea lion: lungs collapse',
		oneStudy: (value: number) => `${value.toLocaleString('en-GB')} m, one study`,
		metres: (value: number) => `${value.toLocaleString('en-GB')} m`,
		about: (value: number) => `about ${value.toLocaleString('en-GB')} m`,
		summary: (all: { name: string; stated: string; mark?: boolean }[]) =>
			'Deepest recorded: ' +
			all
				.filter((r) => !r.mark)
				.map((r) => `${r.name}, ${r.stated}`)
				.join('; ') +
			'. Not a record: ' +
			all
				.filter((r) => r.mark)
				.map((r) => `${r.stated}, where one sea lion’s lungs collapsed`)
				.join('; ') +
			'.'
	},
	heads: {
		winghead: 'winghead',
		bonnethead: 'bonnethead',
		share: (from: number, to: number) => `${from} to ${to}%`,
		atMost: (percent: number) => `about ${percent}% or less`,
		same: 'drawn at the same length',
		summary: (winghead: readonly [number, number], bonnethead: number) =>
			'Two sharks from above, drawn at the same length, their outlines schematic. ' +
			`The head of the winghead shark is ${winghead[0]} to ${winghead[1]} per cent as wide as ` +
			`the shark is long; that of the bonnethead about ${bonnethead} per cent or less.`
	},
	overlap: {
		scalloped: 'scalloped hammerhead',
		ordinary: 'ordinary sharks',
		about: (degrees: number) => `about ${degrees}°`,
		pair: (one: number, other: number) => `${one}° and ${other}°`,
		both: 'seen by both eyes',
		summary: (scalloped: number, ordinary: readonly [number, number]) =>
			`The views of the two eyes overlap over about ${scalloped} degrees in the scalloped ` +
			`hammerhead, against ${ordinary[0]} and ${ordinary[1]} degrees in two ordinary sharks, ` +
			'of which the narrower is drawn.'
	},
	profile: {
		temperature: 'Temperature, °C',
		depth: 'Depth, m',
		summary: (all: { name: string; readings: [string | null, string][] }[]) =>
			'Drawn from the table of temperatures, with its points joined by straight lines. ' +
			all
				.map(
					(s) =>
						`${s.name}: ` +
						s.readings.map(([d, t]) => `${d ? `${d} m` : 'surface'} ${t}`).join(', ') +
						'.'
				)
				.join(' ')
	}
} as const;
