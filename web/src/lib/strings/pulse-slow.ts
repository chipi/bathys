import { monthLate } from './pulse-shared.ts';
// The words of the Slow changes view of Pulse. Every number, depth and year in them comes from
// the data; the statements that do not are sourced in RFC-014.
export const slow = {
	title: 'Slow changes',
	headline: 'The sea is changing too slowly to see.',
	line: 'The sea cut open from the surface to the floor, and four changes too slow to see in a day.',
	failed: 'The data could not be loaded.',
	loading: 'Loading.',
	retry: 'Try again',
	rows: { cut: 'Cut', colour: 'Colour', depth: 'Depth' },
	against: (month: string) => `${month} against usual`,
	touch: 'Touch or point at the picture to read the water at a place.',
	late: monthLate,
	cuts: {
		name: 'Where the sea is cut',
		world: 'Around the world',
		atlantic: 'Atlantic',
		pacific: 'Pacific',
		indian: 'Indian Ocean',
		equator: 'Along the Equator',
		own: 'Your own cut'
	},
	ends: {
		world: ['Greenland', 'Alaska'],
		atlantic: ['Greenland', 'Antarctica'],
		pacific: ['Alaska', 'Antarctica'],
		indian: ['Pakistan', 'Antarctica'],
		equator: ['Indonesia and New Guinea', 'Ecuador']
	},
	marks: {
		equator: 'Equator',
		africa: 'south of Africa',
		australia: 'south of Australia',
		atlantic: 'Atlantic',
		southern: 'Southern Ocean, around Antarctica',
		pacific: 'Pacific'
	},
	layers: {
		name: 'What the colour shows',
		oxygen: 'Oxygen',
		temperature: 'Temperature',
		salt: 'Salt',
		change: 'Change since the 1950s'
	},
	depths: { name: 'How deep the cut is drawn', floor: 'To the sea floor', upper: 'Upper 500 m' },
	// The colour in words, under the picture.
	says: {
		oxygen: 'The colour is oxygen: pale is rich, dark is almost none.',
		temperature: 'The colour is temperature: blue is cold, red is warm.',
		salt: 'The colour is salt: pale is fresher, pink is saltier.',
		change:
			'The colour is the change from 1955 to 1964 to 2015 to 2022. Grey is hardly measured: too few measurements nearby in one of the two.',
		month: (month: string, name: string, first: number, last: number) =>
			`The colour is ${month} against the usual, which is the average of that month from ${first} to ${last}: each ${name} of those years. Grey was not measured.`
	},
	opening: 'The sea cut open from the surface to the floor.',
	openingUpper: 'The upper 500 m of the sea, cut open.',
	equatorMean: 'Along the Equator this month is the mean from 2° south to 2° north.',
	// The newest month has a headline of its own: an El Niño is no slow change.
	monthHeadline: {
		warmer: (month: string) =>
			`In ${month}, water along this cut was far warmer than usual below the surface.`,
		cooler: (month: string) =>
			`In ${month}, water along this cut was far cooler than usual below the surface.`,
		plain: (month: string) => `The sea below the surface in ${month}.`
	},
	path: 'The dotted path is simplified.',
	averages: (first: number, last: number) =>
		`A mapped average of measurements from ${first} to ${last}, with the gaps filled, not the state of today.`,
	placesShown: (shown: number, near: number) =>
		`The picture names ${shown} of the ${near} places near this line that Bathys tells of.`,
	legend: {
		oxygen: ['rich in oxygen', 'less', 'almost none'],
		degrees: (value: number) => `${value} °C`,
		salt: (value: number) => `${value}`,
		cooler: (value: number) => `cooler by ${value} °C`,
		usual: 'as usual',
		unchanged: 'no change',
		warmer: (value: number) => `warmer by ${value} °C`,
		unmeasured: 'hardly measured',
		below: (depth: string) => `not measured below ${depth} m`
	},
	captions: {
		sinks: ['Cold water sinks', 'full of oxygen, near Greenland'],
		sinksShort: ['Cold water sinks', 'near Greenland, full of oxygen'],
		flows: [
			'It flows south, then east round Antarctica',
			'and what lives in it uses up its oxygen on the way'
		],
		left: (fraction: string): [string, string] => [
			'Deep water off Alaska',
			`holds ${fraction} as much oxygen as off Greenland`
		],
		breathes: ['The Atlantic breathes', 'even its deep water is rich in oxygen'],
		little: ['Little oxygen', 'this dark water has almost none'],
		south: ['Oxygen-rich water from the south', 'the North Pacific gets it last'],
		arabian: ['The Arabian Sea', 'one of the largest waters with almost no oxygen'],
		fromSouth: ['Oxygen comes from the south', 'with the deep water from around Antarctica']
	},
	fractions: [
		[0.2, 'a fifth'],
		[0.25, 'a quarter'],
		[1 / 3, 'a third'],
		[0.4, 'two fifths'],
		[0.5, 'half'],
		[0.6, 'three fifths'],
		[2 / 3, 'two thirds']
	] as [number, string][],
	shares: [
		[0.05, 'a twentieth'],
		[0.1, 'a tenth'],
		[1 / 8, 'an eighth'],
		[1 / 6, 'a sixth'],
		[0.2, 'a fifth'],
		[0.25, 'a quarter'],
		[1 / 3, 'a third']
	] as [number, string][],
	oxygen: {
		almostNone: 'almost no oxygen',
		tooLittle: 'too little for most fish',
		little: 'little oxygen',
		enough: 'enough oxygen',
		rich: 'rich in oxygen'
	},
	// The sentence about the cut that is drawn.
	about: {
		short: (deep: string) => `Under 10 km through the sea, down to about ${deep} m.`,
		shortTop: 'Under 10 km through the sea, the upper 500 m.',
		moved: {
			south: 'This line reached beyond 78° N and was moved south.',
			north: 'This line reached beyond 77° S and was moved north.'
		},
		long: (km: string, miles: string, deep: string) =>
			`${km} km (${miles} miles) through the sea, down to about ${deep} m.`,
		top: (km: string, miles: string) =>
			`${km} km (${miles} miles) through the sea, the upper 500 m.`,
		land: (percent: number) =>
			`${percent} per cent of this line crosses land or very shallow water.`,
		allLand: 'This line does not cross the sea.',
		oxygen: (depth: string, where: string, word: string) =>
			`The least oxygen is at about ${depth} m, near ${where}: ${word}.`,
		temperature: (low: string, high: string) => `The water goes from ${low} °C to ${high} °C.`,
		salt: (low: string, high: string) =>
			`The salt goes from ${low} to ${high} on the practical salinity scale.`,
		warmed: (value: string, depth: string, where: string) =>
			`Since the 1950s the water has warmed by up to ${value} °C in places, at about ${depth} m near ${where}`,
		cooled: (value: string, depth: string, where: string) =>
			`cooled by up to ${value} °C at about ${depth} m near ${where}`,
		onlyCooled: (value: string, depth: string, where: string) =>
			`Since the 1950s the water has cooled by up to ${value} °C in places, at about ${depth} m near ${where}`,
		steady: 'Since the 1950s no part of this cut has changed by half a degree.',
		warmer: (month: string, value: string, name: string, depth: string, where: string) =>
			`In ${month} the water was up to ${value} °C warmer than usual in ${name}, at about ${depth} m near ${where}`,
		cooler: (value: string, depth: string, where: string) =>
			`up to ${value} °C cooler at about ${depth} m near ${where}`,
		onlyCooler: (month: string, value: string, name: string, depth: string, where: string) =>
			`In ${month} the water was up to ${value} °C cooler than usual in ${name}, at about ${depth} m near ${where}`,
		asUsual: (month: string, name: string) =>
			`In ${month} no part of this cut was half a degree from its usual for ${name}.`,
		and: (first: string, second: string) => `${first}, and ${second}.`,
		unmeasured: 'This cut was hardly measured there.',
		there: (sentence: string, temperature: string) =>
			`${sentence}, where the water was ${temperature} °C`
	},
	longitude: (lon: number) => `${Math.abs(lon).toFixed(1)}° ${lon >= 0 ? 'E' : 'W'}`,
	runs: (parts: string) => `The picture runs, from left to right: ${parts}.`,
	least: 'least oxygen',
	warmest: 'warmest against the usual',
	map: {
		title: 'Draw a cut',
		how: 'Draw a line on the map, or drag its ends. With the keyboard, move an end with the arrow keys.',
		alt: 'A world map with the line of the cut.',
		start: 'Start of the cut',
		end: 'End of the cut'
	},
	picture: {
		alt: (cut: string, layer: string) =>
			`A cut through the sea, ${cut}, coloured by ${layer}. Arrow keys read the water at a place.`,
		floor: (depth: string) => `Sea floor at ${depth} m`,
		was: (temperature: string, difference: string) => `${temperature} °C, ${difference}`,
		after: (temperature: string, difference: string) =>
			`${temperature} °C in 2015 to 2022, ${difference}`,
		land: 'Land or shallow water',
		at: (depth: string, word: string) => `${depth} m: ${word}`,
		oxygen: (value: string) => `${value} micromoles a kilogram`,
		degrees: (value: string) => `${value} °C`,
		salt: (value: string) => `salt ${value}`,
		warmer: (value: string) => `${value} °C warmer than before`,
		warmerUsual: (value: string) => `${value} °C warmer than usual`,
		cooler: (value: string) => `${value} °C cooler than before`,
		coolerUsual: (value: string) => `${value} °C cooler than usual`,
		none: 'hardly measured',
		below: 'not measured this deep'
	},
	position: (lat: number, lon: number) =>
		`${Math.abs(lat).toFixed(0)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(0)}° ${lon >= 0 ? 'E' : 'W'}`,
	strip: {
		sea: (year: number, to: string) =>
			`higher than in ${year}, on average over the ocean, to ${to}`,
		acid: (from: number, to: number, first: string, last: string) =>
			`pH off Hawaii, ${from} to ${to}, from ${first} to ${last}: the water grows more acid`,
		oxygenValue: 'about 2%',
		oxygen: 'of the ocean’s oxygen lost since 1960, counted to 2010'
	},
	currents: {
		title: 'Four slow changes',
		lead: 'None of them can be felt on a day at the sea. Over a lifetime they change where animals can live, how high a storm reaches, and how hard it is to build a shell.',
		hint: 'Hold and slide on a chart to read a moment in all four; the arrow keys do the same.',
		times: 'Which years the charts show',
		ranges: { all: 'All', '1993': 'Since 1993', '20': '20 years', '10': '10 years' },
		open: 'Look closer',
		close: 'Close',
		openName: (name: string) => `Look closer: ${name}`,
		closeName: (name: string) => `Close: ${name}`,
		none: 'not measured yet',
		later: 'no value yet',
		between: 'no values between the two ends',
		noneHere: 'no value in these years',
		window: (from: number, to: number) => `${from} to ${to}`,
		since: (change: string, when: string) => `${change} since ${when}`,
		heat: 'Heat',
		heatIn: (year: number) => `in the upper 700 m, above where it stood in ${year}`,
		most: (year: number) => `the most in ${year}`,
		ofAll: (n: number, years: number, first: number, joules: string) =>
			`of all ${n} years. The top 700 m has taken up as much energy as people would use in about ${years} years at today’s rate (${joules} thousand billion billion joules since ${first}).`,
		mostWas: (year: number) => `the most was in ${year}`,
		energy: (years: number, more: boolean) =>
			`${more ? 'as much as' : 'less by as much as'} people would use in ${years ? `about ${years} years` : 'under a year'} at today’s rate`,
		joules: (value: string) => `${value} thousand billion billion joules`,
		sea: 'Sea level',
		seaSince: (year: number) => `higher than in ${year}, on average over the ocean`,
		rise: (cm: string) => `${cm} cm`,
		span: (first: number, last: number) => `${first} to ${last}, a year’s average each`,
		reaches: (year: number, day: string) => `${year} to ${day}`,
		acid: 'Acidity',
		acidSince: (from: number, to: number) =>
			`pH of the surface water off Hawaii, ${from} to ${to}; lower is more acid`,
		ph: (first: string, last: string) => `${first} to ${last}`,
		voyages: (n: number) => `the line through ${n} voyages`,
		oxygen: 'Oxygen',
		oxygenSince: 'in the whole ocean, since 1960',
		oxygenLess: 'about 2% less',
		noLine: 'there is no honest line year by year',
		ends: 'only the start and the end are known well enough; the way between is not drawn to scale',
		oxygenStart: '1960, where the study begins',
		oxygenEnd: 'about 2% less',
		stripes: 'Heat in the upper 700 m, year by year',
		year: 'Year',
		heatValue: (first: number) => `Heat more than in ${first}, thousand billion billion joules`,
		seaValue: (first: number) => `Higher than in ${first}, cm`,
		acidValue: 'pH, the average of the year’s voyages',
		label: (name: string) => `${name}: arrow keys read one moment after another`,
		figures: {
			title: (name: string, from: number, to: number) => `${name}, ${from} to ${to}`,
			start: 'At the start',
			now: 'At the end',
			change: 'Change',
			pace: 'Pace over ten years',
			fastest: 'Fastest ten years, from year averages',
			high: 'Highest',
			low: 'Lowest',
			span: (from: string, to: string, change: string) => `${from} to ${to}: ${change}`,
			dated: (value: string, when: string) => `${value}, ${when}`,
			single:
				'These are of single measurements; the figure over the chart compares the averages of whole years.',
			fitted:
				'Change and pace are of the straight line that fits the voyages best: single voyages swing with the seasons.'
		},
		detail: {
			heat: 'Every quarter year, as NOAA gives it.',
			sea: 'Every measurement the University of Colorado gives, about ten days apart, with the seasons taken out.',
			acid: 'Each voyage to the station is a point of its own.',
			oxygen:
				'Oxygen is measured in water samples and by sensors, few and unevenly spread. The study gives one figure for the whole fifty years, 1960 to 2010, with a wide margin: by our calculation between about 1 and 3 per cent. No years are drawn in between.',
			loading: 'Reading the finer record.',
			failed: 'The finer record could not be loaded.'
		},
		more: {
			heat: 'Most of the extra heat the planet gains goes into the sea: 91 per cent from 1971 to 2018, by the world’s climate panel. It is worked out from thermometer readings at many depths, by ships and, since the 2000s, by robot floats.',
			sea: 'Warmer water swells, and ice from the land melts into the sea; higher seas push storm surges farther inland. Satellites time a radar signal off the water.',
			acid: 'The sea takes up carbon dioxide and some of it turns into a weak acid, which makes shells and skeletons harder to build. Ships take water from one station north of Hawaii, visit after visit.',
			oxygen:
				'Warmer water holds less oxygen and mixes less with the water below. Large, fast fish such as tuna and sharks feel the loss first.'
		},
		article: {
			heat: 'Read: The ocean’s heat',
			sea: 'Read: Sea level rise',
			acid: 'Read: Carbon and acidity',
			oxygen: 'Read: Oxygen in the sea'
		},
		marks: {
			title: 'Marks in the line',
			'2023': '2023: NASA measured a jump, mostly from the warming climate and a strong El Niño.',
			'2025': '2025: NASA measured a small rise; La Niña kept water on land for a while.',
			source: 'NASA’s account'
		}
	},
	breathe: {
		title: 'Where the sea can hardly breathe',
		drawing: 'The map is being drawn.',
		failed: 'The map could not be loaded.',
		text: (share: string) =>
			`Oxygen at 400 m (1,300 ft). In the dark water, ${share} of the sea at this depth, there is too little for most fish: under 60 micromoles of oxygen a kilogram. Tuna and many sharks are kept above it; some squid can live in it. As the sea warms, it takes up less oxygen and stirs less down.`,
		alt: 'A world map of the oxygen at 400 m: little in the eastern tropical Pacific, the north Pacific and the north of the Indian Ocean.'
	},
	sources: {
		atlas: (edition: number) =>
			`Oxygen, temperature and salt: World Ocean Atlas ${edition} (NOAA), averages of many years (oxygen 1965 to 2022, temperature and salt 1955 to 2022) and not a single day, one value for each degree. The change compares 2015 to 2022 with 1955 to 1964, down to 2,000 m and only where both were measured.`,
		floor:
			'Sea floor: NOAA ETOPO1, the deepest value of each tenth of a degree. The depth scale is stretched near the surface.',
		month: (month: string, first: number, last: number) =>
			`${month}: Argo floats, mapped by Roemmich and Gilson, against the same month of ${first} to ${last}. These data were collected and made freely available by the International Argo Program and the national programs that contribute to it.`,
		heat: (year: number) => `Heat: NOAA NCEI, to ${year}.`,
		sea: (month: string) => `Sea level: University of Colorado, to ${month}.`,
		acid: (month: string) => `Acidity: Hawaii Ocean Time-series, station ALOHA, to ${month}.`,
		loss: 'Oxygen loss: Schmidtko and others, 2017, and IUCN, 2019.',
		energy:
			'World energy use: Energy Institute, Statistical Review of World Energy 2026, about 0.6 × 10²¹ joules in 2025.',
		cited: 'Citations',
		pace: 'Most of this changes a few times a year, not every day.'
	}
} as const;
