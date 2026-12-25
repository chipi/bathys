export const shell = {
	wordmark: 'bathys',
	nav: {
		label: 'Main',
		globe: 'Globe',
		pulse: 'Pulse',
		stories: 'Stories',
		atlas: 'Atlas',
		science: 'Science',
		data: 'Data'
	},
	lens: {
		button: 'Lens',
		buttonLabel: 'Science Lens: the science behind what is on this page',
		name: 'Science Lens',
		close: 'Turn the Lens off',
		unbuilt: 'The notes of the Lens are built in a later part. Nothing on this page is marked yet.'
	},
	search: {
		button: 'Search',
		name: 'Search Bathys',
		placeholder: 'A place, a species, a ship, a mission, a source',
		escape: 'Esc',
		close: 'Close search',
		unbuilt: 'Search is built in a later part. Nothing is searched yet.'
	},
	bottom: {
		label: 'Main, mobile',
		more: 'More',
		scienceRow: 'Science',
		scienceWhat: 'Science sections, science articles, the glossary',
		sourcesRow: 'Sources and credits',
		sourcesWhat: 'Where every number and picture comes from'
	},
	footer: {
		line: 'Bathys follows the ocean from the surface to the seabed, with the source of every number.',
		licences:
			'Text and illustrations CC BY 4.0 · code MIT · provider data stays with its providers:',
		sources: 'sources and credits',
		credits: 'Credits',
		colophon: 'Colophon',
		library: 'Library'
	},
	state: {
		current: 'current',
		late: 'late',
		unavailable: 'unavailable'
	},
	placeholder: {
		globe: 'The Globe is built in a later part.',
		pulse: 'Pulse is built in a later part.'
	}
} as const;
