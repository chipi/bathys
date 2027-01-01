const coast =
	'The coast is taken as the 0.25° grid draws it, so the distance is good to about one square, roughly 25\u00a0km; satellite analyses are less exact near a coast and smooth the narrow cold strip there.';

// The words of a value that arrives at run time, the same on every surface that shows one.
export const live = {
	loading: 'Loading',
	failed: 'Data unavailable',
	retry: 'Try again',
	noValue: 'No value is held.',
	notServed: 'No value is served.',
	asOf: (date: string) => `As of ${date}`,
	against: (period: string) => `against ${period}`,
	week: (change: string) => `${change} on a week earlier`,
	evidence: (of: string) => `Evidence for ${of}`,
	drawer: 'Evidence',
	close: 'Close evidence',
	claim: 'Claim',
	observed: 'Observation',
	source: 'Source',
	// Non-breaking spaces: the band's name wraps whole.
	band: 'Mean, 60°S\u00a0to\u00a060°N',
	area: 'Mean of the ocean from 60°S to 60°N, weighted by area.',
	// What stands under a figure of one stretch of coast, and in its drawer.
	coasts: {
		sst_california_coast: [
			'Sea off northern California, 38°N\u00a0to\u00a042°N, within 100\u00a0km of the coast: the mean, weighted by area.',
			coast
		],
		sst_anomaly_peru_coast: [
			'Sea off central Peru, 10°S\u00a0to\u00a015°S, within 200\u00a0km of the coast: the mean, weighted by area.',
			coast,
			'This box is not NOAA’s Niño 1+2 region.'
		]
	},
	// What stands under the count of Argo floats, and in its drawer.
	floats: (day: string) => [
		`Argo floats that sent at least one profile in the 30 days to ${day}, of every kind, worldwide, with or without a position.`,
		'Profiles that arrive late raise the count for past days.'
	],
	againstNoaa: (period: string) => `against NOAA’s ${period} climatology`,
	error: (value: string) =>
		`Provider’s error estimate: ±${value}. It is the mean of the estimates for the cells of the area: an upper bound, not the error of this mean.`,
	preliminary: 'preliminary',
	final: 'final',
	points: (change: string) => `${change} points on a week earlier`,
	shareArea: 'Share of the area of the ocean from 60°S to 60°N.',
	shareBand: 'Ocean area, 60°S\u00a0to\u00a060°N',
	shareMade: (period: string) =>
		`Worked out by Bathys from the provider’s daily sea surface temperature, by the 2016 definition, against ${period}. It can change once, when the provider’s final file replaces a preliminary one.`,
	licence: (licence: string) => `Licence: ${licence}`,
	provider: 'The source file',
	providers: 'The source files',
	citation: 'citation and licence',
	citationShown: 'Citation and licence'
} as const;
