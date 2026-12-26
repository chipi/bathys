const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const home = {
	title: 'Bathys',
	headline: 'The whole ocean, from the surface to the seabed.',
	line: 'Bathys is an orrery for the ocean: a platform for its live and historic data, its places, species and expeditions, with the source of every number.',
	search: 'Search:',
	searchPlaceholder: 'A place, a species, a vessel, a dataset',
	openGlobe: 'Open the globe',
	try: 'Try',
	todayLead: 'Bathys follows the whole ocean, from the surface to the seabed.',
	today: 'The ocean today',
	openPulse: 'Open Pulse',
	figures: {
		sst_anomaly: 'Sea surface, against 1971–2000',
		sst: 'Sea surface temperature'
	},
	figureSource: 'OISST v2.1',
	heatwave: {
		label: 'Ocean area in marine heatwave',
		source: 'Bathys detection on OISST, against 1982–2011'
	},
	todayMissing: 'No figure is loaded yet.',
	goDown: 'Go down',
	zoneLines: {
		sunlit: 'Most of the light and most of the life you know',
		twilight: 'Lanternfish rise every night to feed',
		midnight: 'The only light is made by animals',
		abyss: 'Plains of soft sediment, then the trenches'
	} as Record<string, string>,
	continue: 'Continue',
	story: 'Story',
	science: 'Science',
	library: 'Library',
	libraryTitle: 'Every source our pages cite, grouped by kind',
	ways: 'Ways in',
	stories: (n: number) => count(n, 'story', 'stories'),
	entries: (n: number) => count(n, 'entry', 'entries'),
	articles: (n: number) => count(n, 'science article', 'science articles'),
	sources: (n: number) => count(n, 'source', 'sources'),
	notFound: 'Not found',
	notFoundLine: 'Bathys has no page at this address.',
	failed: 'Something went wrong',
	failedLine: 'This page could not be shown.',
	goHome: 'Go to Home'
} as const;
