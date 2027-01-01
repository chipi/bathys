import { averageOf, dataLate, stateLine } from './pulse-shared.ts';
// The words of the Pulse page above its figures. Every number and name in them comes from the data.
export const front = {
	without: 'The ocean’s heat now',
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
		latitude: 'How much warmer than the 1971 to 2000 average, from north to south',
		oceans:
			'Share of each ocean in a heatwave; inner petal, strong or worse. The Caribbean is counted apart from the Atlantic.',
		nino: 'The sea off Peru against its 1971 to 2000 average: this El Niño beside that of 1997',
		newYear: (year: string) => `; the dot is ${year}`,
		ninoNot: 'The sea off Peru against its 1971 to 2000 average: this year and last beside 1997'
	},
	yearly: 'Each year’s average share',
	yearlyAlt: (first: number, from: string, last: number, to: string, running: boolean) =>
		`From ${from} of the ocean in ${first} to ${to} in ${last}${running ? ' so far' : ''}.`,
	ofTheOcean: 'of the ocean',
	baseline: '1971–2000',
	baselineAcross: '1982–2011',
	mapKey: 'Strength of heatwave',
	yearShare: (year: number, share: string, running: boolean) =>
		`${year}${running ? ' so far' : ''}, ${share}`,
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
		share: (day: string, soFar: string) =>
			`of the ocean in a heatwave, ${day}${soFar ? `; the year so far averages ${soFar}` : ''}`,
		anom: 'above usual',
		peru: 'off Peru'
	},
	stateLine: (temperatures: string, heatwaves: string, late: boolean, day: string) =>
		stateLine(
			`Temperatures to ${temperatures}, heatwaves to ${heatwaves}`,
			averageOf(1971, 2000),
			late ? dataLate(day) : ''
		),
	years: {
		title: 'Warmer, decade by decade',
		line: (first: string) => `Every line is one year since ${first}`,
		on: (day: string) => `on ${day}`,
		shade: 'Lines shaded by year',
		four: 'The four warmest years on this day of the year.',
		alt: (first: string, last: string) =>
			`The sea’s surface temperature through the year, one line for each year from ${first} to ${last}.`
	},
	stripes: {
		line: 'Each year’s average up to this day of the year',
		whole: 'Each year’s average over the whole year',
		alt: 'Each year’s average',
		year: 'Year',
		value: 'Average, °C'
	},
	nino: {
		title: 'El Niño’s year',
		titleNot: 'The year in five seas',
		views: {
			name: 'How the year is shown',
			seas: 'Sea by sea',
			pacific: 'Across the Pacific',
			under: 'Under the surface'
		},
		lead: 'How much warmer than the 1971 to 2000 average five seas were, on one scale.',
		first: (peru: string, equator: string, year: string | null) =>
			`${year ? `In ${year}` : 'This year'} it showed off Peru first: 2 °C above usual there on ${peru}, at the Equator on ${equator}.`,
		below: 'Below, on the same months, the strong heatwaves of the newest day.',
		seas: {
			peru: ['Off Peru', ''],
			nino34: ['The Pacific at the Equator', 'where El Niño is measured'],
			carib: ['The Caribbean', ''],
			med: ['The Mediterranean', ''],
			ocean: ['The whole ocean', '60° N to 60° S']
		} as Record<string, [string, string]>,
		day: 'Day',
		pacific:
			'The Equator from Indonesia to South America, through the year from top to bottom. The brighter, the warmer than the 1982 to 2011 average of the day. Lightly smoothed.',
		pacificAlt: (from: string, to: string, warmest: string) =>
			`The Equator across the Pacific from ${from} to ${to}. The warmest there on the last day is ${warmest} above the 1982 to 2011 average.`,
		places: ['Indonesia and New Guinea', 'date line', 'Galápagos', 'America'],
		cooler: 'cooler',
		warmer: (value: string) => `${value} °C warmer`
	},
	strong: {
		title: 'Strong heatwaves now',
		views: { name: 'How they are shown', river: 'As they grew', all: (n: string) => `All ${n}` },
		river:
			'The wider a stream, the more sea it covered that day. The largest are shown; heatwaves can join and split.',
		circles: 'The area of the circle is the sea it covered at its peak.',
		reference: '1 million km²',
		source: 'NOAA OISST v2.1, computed by Bathys. The newest weeks are preliminary.',
		days: (n: number) => `${n} days`,
		one: (name: string, days: number, area: string) => `${name}: ${days} days, ${area} at its peak`,
		point: 'Point at or tap one to read its name.'
	},
	look: {
		title: 'Look closer',
		what: 'What the chart shows',
		kinds: { anomaly: 'Warmer than average', sst: 'Temperature', share: 'Share in a heatwave' },
		move: 'Move along the line to read any day.',
		less: 'Against the warmer years 1991 to 2020, less of the ocean counts.',
		lessInstead: 'Chosen instead, 1991 to 2020 is warmer, and less of the ocean counts.',
		anomaly: 'Against the 1971 to 2000 average, 60°S to 60°N.',
		sst: 'The mean of the ocean from 60°S to 60°N.',
		highest: (value: string, day: string) => `highest: ${value}, ${day}`,
		preliminary: 'preliminary',
		slider: 'Day read from the chart',
		none: 'There are no values for this choice.',
		failed: 'The daily values are not here just now.',
		to: (day: string) => `To ${day}.`,
		table: 'First, last, lowest and highest day'
	},
	where: {
		title: 'Where they are',
		line: 'Each with the sea it covered at its peak; each opens its own page.',
		other: (n: string) => `Show the other ${n}`,
		days: (n: number) => (n === 1 ? 'day' : 'days'),
		million: 'million km²',
		since: (date: string) => `since ${date}`,
		centre: (where: string) => `centred ${where}`
	},
	foot: {
		data: 'The data',
		dataLine: (first: string) => `NOAA OISST v2.1, daily sea surface temperature since ${first}.`,
		fresh: (day: string, late: boolean) =>
			`To ${day}${late ? ', late' : ''}; the newest weeks are preliminary.`,
		method: 'The method',
		methodLine:
			'A heatwave is at least five days in a row above the 90th percentile of the sea’s temperature for that place and date, after Hobday and others, 2016. Our version of the method is still marked a draft.',
		take: 'To take along',
		tables: 'Every figure as a table, with its source and citation'
	},
	failed: 'The day’s data could not be loaded.',
	// What a finger, the pointer or the arrow keys read from the drawings.
	read: {
		hint: 'Touch or point at a chart to read it; the arrow keys do the same.',
		nino: 'Off Peru, two showings side by side: arrow keys read one day',
		seasons: 'The share of the ocean in a heatwave, through each year: arrow keys read one day',
		yearly: 'The share of each year: arrow keys read one year',
		years: 'Every year’s temperature: arrow keys read one day',
		seas: 'Five seas over twelve months: arrow keys read one day in all five',
		degrees: (name: string | number, value: string) => `${name}: ${value} °C`,
		share: (year: string | number, value: string) => `${year}: ${value}% of the ocean`,
		none: (name: string | number) => `${name}: no value for this day`,
		coldest: (year: string, value: string) => `coldest, ${year}: ${value} °C`,
		warmest: (year: string, value: string) => `warmest, ${year}: ${value} °C`,
		least: (year: string, value: string) => `least, ${year}: ${value}%`,
		most: (year: string, value: string) => `most, ${year}: ${value}%`,
		compare: 'Compare with',
		no: 'no year'
	}
} as const;
