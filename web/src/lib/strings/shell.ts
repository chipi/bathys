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
		sourcesWhat: 'Where every number and picture comes from',
		aboutRow: 'About this project',
		aboutWhat: 'What Bathys is, and who makes it',
		privacyRow: 'Privacy',
		privacyWhat: 'What your visit leaves behind'
	},
	footer: {
		line: 'Bathys follows the ocean from the surface to the seabed, with the source of every number.',
		licences:
			'Text and illustrations CC BY 4.0 · photographs as credited · code MIT · provider data stays with its providers.',
		sources: 'Sources and credits',
		credits: 'Credits',
		colophon: 'Colophon',
		library: 'Library',
		about: 'About this project',
		privacy: 'Privacy',
		source: 'Source code'
	},
	state: {
		current: 'current',
		late: 'late',
		unavailable: 'unavailable'
	},
	placeholder: {
		pulse: 'Pulse is built in a later part.'
	}
} as const;
