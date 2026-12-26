// The words of a value that arrives at run time, the same on every surface that shows one.
export const live = {
	loading: 'Loading',
	failed: 'Data unavailable',
	retry: 'Try again',
	noValue: 'No value is held.',
	notServed: 'No value is served.',
	asOf: (date: string) => `as of ${date}`,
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
