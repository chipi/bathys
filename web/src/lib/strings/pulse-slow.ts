// The words of the Slow changes view of Pulse. Every number, depth and year in them comes from
// the data; the statements that do not are sourced in RFC-014.
export const slow = {
	title: 'Slow changes',
	headline: 'The sea is changing too slowly to see.',
	line: 'The sea cut open from the surface to the floor, and four changes too slow to see in a day.',
	failed: 'The data could not be loaded.',
	loading: 'Loading.',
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
		equator: ['New Guinea', 'Ecuador']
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
		oxygen: 'The colour is measured oxygen: pale is rich, dark is almost none.',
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
		`An average of many years, ${first} to ${last}, not the state of today.`,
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
		unmeasured: 'hardly measured'
	},
	captions: {
		sinks: ['Cold water sinks', 'full of oxygen, near Greenland'],
		sinksShort: ['Cold water sinks', 'near Greenland, full of oxygen'],
		flows: [
			'It flows south, then east round Antarctica',
			'and gives off oxygen to everything that lives in it'
		],
		left: (fraction: string): [string, string] => [
			`${fraction} of the oxygen is left`,
			'when the deep water reaches Alaska'
		],
		breathes: ['The Atlantic breathes', 'even its deep water is rich in oxygen'],
		little: ['Little oxygen', 'this dark water has almost none'],
		south: ['Fresh water from the south', 'the North Pacific gets it last'],
		arabian: ['The Arabian Sea', 'one of the largest waters with almost no oxygen'],
		fromSouth: ['Oxygen comes from the south', 'with the deep water from around Antarctica']
	},
	fractions: [
		[0.2, 'A fifth'],
		[0.25, 'A quarter'],
		[1 / 3, 'A third'],
		[0.4, 'Two fifths'],
		[0.5, 'Half'],
		[0.6, 'Three fifths'],
		[2 / 3, 'Two thirds']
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
			`Since the 1950s the water has warmed by up to ${value} °C, at about ${depth} m near ${where}`,
		cooled: (value: string, depth: string, where: string) =>
			`cooled by up to ${value} °C at about ${depth} m near ${where}`,
		onlyCooled: (value: string, depth: string, where: string) =>
			`Since the 1950s the water has cooled by up to ${value} °C, at about ${depth} m near ${where}`,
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
		none: 'hardly measured'
	},
	position: (lat: number, lon: number) =>
		`${Math.abs(lat).toFixed(0)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(0)}° ${lon >= 0 ? 'E' : 'W'}`,
	strip: {
		sea: (year: number) => `the sea surface since ${year}`,
		acid: (year: number, first: string, last: string) =>
			`pH off Hawaii since ${year}, from ${first} to ${last}: the water grows more acid`,
		oxygenValue: 'about 2%',
		oxygen: 'of the ocean’s oxygen lost since the 1950s'
	},
	currents: {
		title: 'Four slow currents',
		lead: 'None of them can be felt on a day at the sea. Over a lifetime they change where animals can live, how high a storm reaches, and whether a shell can grow.',
		heat: 'Heat',
		heatIn: (year: number) => `in the upper 700 m, above where it stood in ${year}`,
		most: (year: number) => `the most in ${year}`,
		ofAll: (n: number, more: string, first: number) =>
			`of all ${n} years: ${more} thousand billion billion joules more than in ${first}`,
		mostWas: (year: number) => `the most was in ${year}`,
		last: (more: string, year: number, first: number) =>
			`${year}: ${more} thousand billion billion joules more than in ${first}`,
		sea: 'Sea level',
		seaSince: (year: number) => `measured from space, above where it stood in ${year}`,
		rise: (cm: string) => `${cm} cm`,
		span: (first: number, last: number) => `${first} to ${last}, a year’s average each`,
		acid: 'Acidity',
		acidSince: (year: number) =>
			`pH of the surface water off Hawaii, since ${year}; lower is more acid`,
		ph: (first: string, last: string) => `${first} to ${last}`,
		voyages: (n: number) => `the line through ${n} voyages`,
		oxygen: 'Oxygen',
		oxygenSince: 'in the whole ocean, since the 1950s',
		oxygenLess: 'about 2% less',
		noLine: 'there is no honest line year by year',
		ends: 'only the start and the end are known well enough; the way between is not drawn to scale',
		stripes: 'Heat in the upper 700 m, year by year',
		year: 'Year',
		heatValue: (first: number) => `Heat more than in ${first}, thousand billion billion joules`,
		alt: (lines: string[]) => `Four records over the years. ${lines.join(' ')}`
	},
	breathe: {
		title: 'Where the sea can hardly breathe',
		text: (share: string) =>
			`Oxygen at 400 m (1,300 ft). In the dark water, ${share} of the sea at this depth, there is too little for most fish: under 60 micromoles of oxygen a kilogram. Tuna and sharks stay above it; some squid can live in it. As the sea warms, it takes up less oxygen and stirs less down.`,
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
		loss: 'Oxygen loss: IUCN, 2019.',
		pace: 'Most of this changes a few times a year, not every day.'
	}
} as const;
