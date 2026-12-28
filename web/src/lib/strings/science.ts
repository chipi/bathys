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
	walls: {
		craft: [
			{ name: ['Trieste'], width: 'inside about 1.9 m', thick: 'wall about 13–18 cm' },
			{ name: ['DEEPSEA', 'CHALLENGER'], width: 'inside 1.09 m', thick: 'wall 6.4 cm' },
			{ name: ['Limiting Factor'], width: 'inside 1.5 m', thick: 'wall 9 cm' },
			{
				name: ['Alvin, present', 'sphere'],
				width: 'inside about 2.1 m',
				thick: 'wall about 7.6 cm'
			}
		],
		summary: (all: { name: readonly string[]; width: string; thick: string }[]) =>
			'Crew spheres cut through, to one scale: ' +
			all.map((c) => `${c.name.join(' ')}, ${c.width}, ${c.thick}`).join('; ') +
			'. The width inside the Trieste’s is our subtraction from its outer width and wall.'
	},
	squeeze: {
		air: { name: 'air', litres: '500 litres', depth: 'at 10 m' },
		water: { name: 'cold sea water', litres: 'about 956 litres', depth: 'at about 10,935 m' },
		before: 'dashed: 1,000 litres before',
		summary: (full: number, air: number, water: number) =>
			`A balloon of air taken 10 m down holds half as much room: ${full.toLocaleString('en-GB')} ` +
			`litres would fill ${air}. By our calculation, ${full.toLocaleString('en-GB')} litres of ` +
			`cold sea water from the surface would fill only about ${water} litres at about 10,935 m.`
	},
	bulges: {
		pull: 'The Moon’s pull',
		left: ['Compared with the pull', 'on the centre'],
		far: 'far',
		centre: 'centre',
		near: 'near',
		moon: 'Moon',
		toMoon: 'to Moon',
		none: 'none',
		heaps: 'two heaps of water',
		summary:
			'Above, the Moon pulls hardest on the side of the Earth facing it, less on the centre and ' +
			'least on the far side. Below, with the pull on the centre taken away, the near side is ' +
			'pulled towards the Moon and the far side is left behind: on a smooth Earth covered all ' +
			'over in deep water, there would be two heaps.'
	},
	orbits: {
		travels: 'the wave travels',
		wavelength: 'wavelength',
		half: 'about half a wavelength down',
		summary:
			'Near the surface the water moves in a circle about as wide as the wave is high, forward ' +
			'under each crest and back in each trough. Deeper down the circles shrink; by about half ' +
			'the wavelength there is hardly any motion.'
	},
	rays: {
		speed: 'sound speed',
		paths: 'sound paths',
		depth: 'depth',
		source: 'source',
		slowest: 'slowest layer',
		summary:
			'On the left, sound is faster above and below a slowest layer. On the right, a low sound ' +
			'that sets out gently upwards from that layer is turned back down, and one that sets out ' +
			'downwards is turned back up.'
	},
	vertical: {
		metres: (depth: number) => `${depth} m`,
		sunrise: 'sunrise',
		sunset: 'sunset',
		hour: 'hour of the day',
		sinks: (speed: number) => `sinks about ${(speed * 100).toFixed(1)} cm a second`,
		rises: (speed: number) => `rises about ${(speed * 100).toFixed(1)} cm a second`,
		band: (day: readonly [number, number]) => `by day: about ${day[0]} to ${day[1]} m,`,
		voyage: 'averages on one voyage',
		summary: (rise: number, sink: number, day: readonly [number, number]) =>
			'One layer of animals over a day, with sunrise taken at 06 h and sunset at 18 h. On ' +
			'average it leaves the surface about 20 minutes before sunrise and is back about 20 ' +
			`minutes after sunset; it sinks at about ${(sink * 100).toFixed(1)} cm a second and rises ` +
			`at about ${(rise * 100).toFixed(1)}. On one voyage the average depth of the twilight ` +
			'layers by day lay ' +
			`between about ${day[0]} and ${day[1]} m.`
	},
	dives: {
		animals: ['Oceanic manta, one study', 'Sicklefin devil ray, one study'],
		metres: (value: number) => `${value.toLocaleString('en-GB')} m`,
		summary: (all: { name: string; stated: string }[]) =>
			'Deepest dive recorded by the tags: ' +
			all.map((r) => `${r.name}, ${r.stated}`).join('; ') +
			'.'
	},
	bump: {
		satellite: 'satellite',
		radar: 'radar height',
		bump: ['bump a few', 'metres high'],
		drawn: 'water is drawn in',
		mountain: 'mountain a few km high',
		summary:
			'A mountain on the sea floor pulls water towards it and raises a broad bump in the sea ' +
			'surface: a mountain a few kilometres high makes a bump only a few metres high. A ' +
			'satellite measures the height of the sea with radar, after allowing for effects such as ' +
			'waves and tides.'
	},
	atlantic: {
		south: 'Antarctica',
		north: 'Labrador Sea and Nordic seas',
		rises: ['rises at the ring', 'of current'],
		inflow: 'surface water flows in',
		northWater: 'North Atlantic Deep Water',
		bottomWater: 'Antarctic Bottom Water',
		sides: ['south', 'north'],
		summary:
			'In the north, the Labrador Sea and the Nordic seas, water sinks and more surface water ' +
			'flows in to take its place. North Atlantic Deep Water flows south at depth to the ring of ' +
			'current round Antarctica, where it rises. Antarctic Bottom Water, denser still, forms ' +
			'at several places round the edge of Antarctica and slides underneath it.'
	},
	crowded: {
		even: ['nudge the same', 'everywhere'],
		crowded: ['nudge grows away', 'from the Equator'],
		west: 'west',
		east: 'east',
		equator: 'Equator to the south',
		summary:
			'Two model oceans seen from above, drawn for the northern hemisphere, each with loops of ' +
			'flow turning clockwise. Where ' +
			'the sideways nudge is the same everywhere, the loops are even. Where it grows with ' +
			'distance from the Equator, they are squeezed against the western side.'
	},
	sinking: {
		sea: 'sea surface',
		about: 'about',
		metres: (depth: number) => `${depth.toLocaleString('en-GB')} m`,
		crest: 'ridge crest',
		age: 'age of floor, million years',
		summary: (all: readonly (readonly [number, number])[]) =>
			'Computed average depth of the sea floor in the North Pacific and North Atlantic: ' +
			all
				.map(
					([age, depth]) =>
						`about ${depth.toLocaleString('en-GB')} m ` +
						(age ? `after ${age} million years` : 'at the ridge crest')
				)
				.join(', ') +
			'. Any one spot can differ.'
	},
	bounce: {
		calm: 'flat calm',
		wind: 'high wind',
		height: (degrees: number) => `sun ${degrees} degrees up`,
		about: (percent: number) => `about ${percent}%`,
		summary: (all: readonly (readonly [number, number, number])[]) =>
			'Share of the sun’s direct light reflected, as calculated by Burt in 1954, not measured ' +
			'at sea. ' +
			all
				.map(
					([height, calm, wind]) =>
						`Sun ${height} degrees up: about ${calm} per cent on a flat calm, about ${wind} ` +
						'per cent in a high wind.'
				)
				.join(' ')
	},
	stripes: {
		above: 'sea floor from above',
		ridge: 'ridge',
		older: 'older',
		one: 'magnetised one way',
		other: 'magnetised the other way',
		summary:
			'Seen from above, bands of rock magnetised one way alternate with bands magnetised the ' +
			'other way, roughly matching on both sides of a ridge. The farther from the crest, the ' +
			'older the floor. The widths and number of bands are made up.'
	},
	choices: {
		titles: ['Years that stay put', 'Years that move on', 'Warming taken out'],
		chosen: 'the chosen years',
		line: 'unusual above this line',
		above: 'a value above the line',
		axes: 'up: temperature; along: year',
		summary:
			'The numbers are made up: a steady warming with swings of the same size. In each graph the ' +
			'chosen 30 years are shaded and the values above the line are marked. With years that stay ' +
			'put the line is flat. With years that move on it steps up every ten years. With the ' +
			'warming taken out it climbs with the warming, and about one value in ten stays above.'
	},
	core: {
		funafuti: 'Funafuti',
		enewetak: 'Enewetak',
		metres: (depth: number) => `${depth.toLocaleString('en-GB')} m`,
		about: (depth: number) => `about ${depth.toLocaleString('en-GB')} m`,
		shallow: ['such corals', 'do well: top', '50 m or so'],
		unfound: ['no volcanic', 'rock found'],
		limestone: 'limestone',
		basalt: 'basalt',
		corals: [
			'in the lowest limestone: reef',
			'corals of kinds that do well',
			'only in the top 50 m or so'
		],
		summary: (funafuti: number, enewetak: number, shallow: number) =>
			`The hole on Funafuti brought up limestone to about ${funafuti} m and reached no volcanic ` +
			`rock. One hole on Enewetak met basalt about ${enewetak.toLocaleString('en-GB')} m down. In ` +
			`the lowest limestone there were reef corals of kinds that do well only in the top ${shallow} ` +
			'm or so of the sea.'
	},
	reach: {
		title: ['Where absorption alone has', 'halved a sound’s energy'],
		row: (hertz: number, metres: number) =>
			`${hertz.toLocaleString('en-GB')} hertz: ` +
			(metres === 100
				? 'less than 100 m'
				: `${metres === 3_000_000 ? 'some' : 'about'} ${(metres / 1000).toLocaleString('en-GB')} km`),
		tick: (metres: number) =>
			metres < 1000 ? `${metres} m` : `${(metres / 1000).toLocaleString('en-GB')} km`,
		scale: 'each step is ten times farther',
		summary:
			'Water at 10 °C near the surface. Absorption alone halves the energy of a sound of 100 hertz ' +
			'after some 3,000 kilometres, of 1,000 hertz after about 50, of 10,000 hertz after about 3, ' +
			'and of 100,000 hertz in less than 100 metres. The scale is logarithmic.'
	},
	coast: {
		wind: 'wind, towards you',
		out: ['surface water', 'moves out to sea'],
		rises: ['colder water', 'rises'],
		west: 'west',
		east: 'east',
		view: 'Northern Hemisphere, looking north',
		summary:
			'One case, a west coast in the Northern Hemisphere: the wind blows along the shore towards ' +
			'you, surface water moves out to sea and colder water rises to the surface next to the land.'
	},
	equator: {
		winds: 'trade winds, into the picture',
		equator: 'Equator',
		cold: 'colder water',
		rises: 'water rises',
		south: 'south',
		north: 'north',
		view: 'eastern Pacific, looking west',
		summary:
			'The trade winds blow westwards, away from you. Just north of the Equator the surface water ' +
			'is turned northwards and just south of it southwards; the two streams part and water rises between ' +
			'them.'
	},
	map: {
		base:
			'Equal Earth projection, centred on 155° E; coastlines simplified, small islands left out. ' +
			'Base map: Natural Earth.'
	},
	reefbelt: {
		north: 'about 35° N',
		equator: 'Equator',
		south: 'about 35° S',
		summary:
			'A world map with the Pacific in the middle. A line at about 35 degrees north crosses the ' +
			'Mediterranean, Japan and the southern United States, and one at about 35 degrees south ' +
			'passes by the tip of Africa, southern Australia, the north of New Zealand and the middle ' +
			'of Chile. The Equator runs midway between them.'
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
