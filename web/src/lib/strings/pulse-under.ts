// The words of "Under the surface" in El Niño's year. under.test.ts holds each to its condition.
export const under = {
	lead: (first: number, last: number) =>
		`The Pacific cut open along the Equator, from Indonesia and New Guinea to Ecuador, down to 400 m (1,300 ft): how much warmer or cooler the water is than usual for the month, the average of ${first} to ${last}.`,
	moved: 'Through these months, unusual warmth below the surface has built up from west to east.',
	eased: (month: string) => `Since ${month} it has eased in the middle of the ocean.`,
	lines:
		'The solid line is the lower edge of the warm water, the dashed one is where it usually lies.',
	slope: {
		gone: (month: string) => `By ${month} its slope has nearly gone.`,
		level: (month: string) => `In ${month} it lies nearly level.`,
		reversed: (month: string) => `In ${month} it slopes the other way, deeper in the east.`,
		flatter: (month: string) => `In ${month} it slopes less than usual.`,
		usual: (month: string) => `In ${month} it slopes much as usual.`,
		steeper: (month: string) => `In ${month} it slopes more steeply than usual.`
	},
	warmest: (value: string, depth: string) => `${value} °C warmer than usual, ${depth} down`,
	coolest: (value: string, depth: string) => `${value} °C cooler than usual, ${depth} down`,
	none: (value: string) => `Nowhere more than ${value} °C warmer than usual`,
	depth: (metres: string, feet: string) => `${metres} m (${feet} ft)`,
	alt: (month: string, warmest: string, at: string) =>
		`The Pacific cut open along the Equator in ${month}, 0 to 400 m. ${warmest}${at ? `, at ${at}` : ''}.`,
	places: ['160° E', '180°', '150° W', '120° W', 'Galápagos'],
	ends: ['Indonesia and New Guinea', 'Ecuador'],
	key: ['cooler by 4 °C', 'as usual', 'warmer by 4 °C', 'by 7 °C', 'by 10 °C'],
	keyLines: { now: 'edge of the warm water', usual: 'where it usually lies' },
	surface: 'surface',
	late: (month: string) => `The newest month here is ${month}; the next one is late.`,
	months: 'The last months, one picture each',
	play: 'Play the months',
	stop: 'Stop',
	table: 'The water furthest from its usual in each month, warmer or cooler',
	columns: ['Month', 'From usual, °C', 'Depth, m', 'Longitude'],
	source: (first: number, last: number) =>
		`Argo floats, mapped by the Scripps Institution of Oceanography, against the same months of ${first} to ${last}, 2° north to 2° south. The warm water ends where it cools to 20 °C. A new month appears about ten days after its end. Each picture is a smooth monthly map worked out from scattered floats; single places can differ by about a degree. Depths are hugely exaggerated against distance.`,
	noaa: 'What an El Niño does here: the trade winds relax, the edge sinks in the east and rises in the west, and so lies flatter.',
	noaaLink: 'NOAA explains it',
	noaaAddress: 'https://www.pmel.noaa.gov/elnino/what-is-el-nino',
	loading: 'Reading the months.',
	failed: 'The months could not be loaded.'
} as const;
