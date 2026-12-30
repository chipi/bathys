// The words of the Pulse page above its figures. Every number and name in them comes from the data.
export const front = {
	without: 'The ocean’s heat today',
	headline: (share: string) => `${share} the ocean is in a marine heatwave.`,
	fraction: {
		about: (of: string) => `About ${of}`,
		nearly: (of: string) => `Nearly ${of}`,
		more: (of: string) => `More than ${of}`,
		none: 'Almost none of',
		all: 'Nearly all of',
		ofThe: (words: string) => `${words} of`
	},
	fractions: [
		[0.05, 'one twentieth'],
		[0.1, 'a tenth'],
		[0.2, 'a fifth'],
		[0.25, 'a quarter'],
		[1 / 3, 'a third'],
		[0.4, 'two fifths'],
		[0.5, 'half'],
		[0.6, 'three fifths'],
		[2 / 3, 'two thirds'],
		[0.75, 'three quarters'],
		[0.8, 'four fifths'],
		[0.9, 'nine tenths']
	] as [number, string][],
	units:
		'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(
			' '
		),
	tens: 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' '),
	strength: ['moderate', 'strong', 'severe', 'extreme'],
	views: {
		name: 'What the display shows',
		strength: 'Strength',
		seasons: 'Seasons',
		latitude: 'Latitude',
		oceans: 'Oceans',
		nino: 'El Niño'
	},
	captions: {
		strength: (day: string) => `Share of the ocean in a heatwave, ${day}`,
		seasons: (first: string, now: string) =>
			`The same share, day by day: a ring a year since ${first}, ${now} in amber`,
		latitude: 'How much warmer than usual, from north to south',
		oceans: 'Share of each ocean in a heatwave; inner petal, strong or worse',
		nino: 'The sea off Peru against the usual: this El Niño beside that of 1997',
		ninoNot: 'The sea off Peru against the usual: this year and last beside 1997'
	},
	yearly: (from: string, to: string) => `From ${from} of the ocean to ${to}`,
	ofTheOcean: 'of the ocean',
	now: 'now',
	usual: 'usual',
	oceans: {
		pacific: 'Pacific',
		atlantic: 'Atlantic',
		indian: 'Indian',
		mediterranean: 'Mediterranean',
		caribbean: 'Caribbean'
	} as Record<string, string>,
	map: (share: string, day: string) =>
		`A map of the world’s sea from 60° N to 60° S, with the heatwaves of ${day} in four strengths over the shape of the sea floor. ${share}`,
	equator: 'Equator',
	callout: (strength: string, days: number, peak: string) =>
		`${strength} · ${days} days · peak ${peak}`,
	million: (value: string) => `${value} million km²`,
	strip: {
		sst: (day: string) => `the sea’s surface, ${day}`,
		anom: 'above the 1971 to 2000 average',
		peru: 'off Peru, where El Niño shows',
		peruNot: 'off Peru, against the 1971 to 2000 average'
	},
	stateLine: (day: string, late: boolean) =>
		`Data to ${day}${late ? ', late' : ''}. The newest weeks are preliminary.`,
	years: {
		title: 'Warmer, decade by decade',
		line: (first: string) => `Every line is one year since ${first}`,
		on: (day: string) => `on ${day}`,
		four: 'The four warmest years on this day of the year.',
		alt: (first: string, last: string) =>
			`The sea’s surface temperature through the year, one line for each year from ${first} to ${last}.`
	},
	stripes: {
		line: 'Each year’s average sea temperature up to this day of the year: blue cooler, red warmer',
		alt: 'Each year’s average',
		year: 'Year',
		value: 'Average, °C'
	},
	nino: {
		title: 'El Niño’s year',
		titleNot: 'The year in five seas',
		views: { name: 'How the year is shown', seas: 'Sea by sea', pacific: 'Across the Pacific' },
		lead: 'How much warmer than usual five seas were, on one scale, against the 1971 to 2000 average.',
		first: (peru: string, equator: string) =>
			`This year it showed off Peru first: 2 °C above usual there on ${peru}, at the Equator on ${equator}.`,
		below: 'Below, on the same months, today’s strong heatwaves.',
		seas: {
			peru: ['Off Peru', ''],
			nino34: ['The Pacific at the Equator', 'where El Niño is measured'],
			carib: ['The Caribbean', ''],
			med: ['The Mediterranean', ''],
			ocean: ['The whole ocean', '60° N to 60° S']
		} as Record<string, [string, string]>,
		day: 'Day',
		pacific:
			'The Equator from Indonesia to South America, through the year from top to bottom. The brighter, the warmer than usual. Against the 1982 to 2011 average of the day, lightly smoothed.',
		pacificAlt: (from: string, to: string, warmest: string) =>
			`The Equator across the Pacific from ${from} to ${to}. The warmest there on the last day is ${warmest} above usual.`,
		places: ['Indonesia and New Guinea', 'date line', 'Galápagos', 'America'],
		cooler: 'cooler',
		warmer: (value: string) => `${value} °C warmer`
	},
	strong: {
		title: 'Today’s strong heatwaves',
		views: { name: 'How they are shown', river: 'As they grew', all: (n: string) => `All ${n}` },
		river:
			'The wider a stream, the more sea it covered that day. The largest are shown; heatwaves can join and split.',
		circles:
			'Farther right, it has lasted longer; the larger the circle, the more sea it covered at its peak.',
		source: 'NOAA OISST v2.1, computed by Bathys. The newest weeks are preliminary.',
		days: (n: number) => `${n} days`,
		one: (name: string, days: number, area: string) => `${name}: ${days} days, ${area} at its peak`,
		point: 'Point at or tap one to read its name.'
	},
	figures: 'The figures',
	failed: 'The day’s data could not be loaded.'
} as const;
