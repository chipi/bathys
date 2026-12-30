export const shell = {
	wordmark: 'bathys',
	home: 'Home',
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
		close: 'Turn the Lens off'
	},
	search: {
		button: 'Search',
		name: 'Search Bathys',
		placeholder: 'A place, a species, a ship, an expedition, a source',
		escape: 'Esc',
		close: 'Close search'
	},
	share: {
		name: 'Share this page',
		copied: 'Link copied',
		failed: 'The link could not be copied. The address of this page:'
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
			'Text and illustrations CC BY 4.0 · photographs as credited · code MIT · maps and data stay under their providers’ terms.',
		sources: 'Sources and credits',
		credits: 'Credits',
		colophon: 'Colophon',
		library: 'Library',
		about: 'About this project',
		privacy: 'Privacy',
		source: 'Source code'
	},
	cite: {
		name: 'Cite this page',
		checked: (date: string) => `Checked ${date}.`
	},
	state: {
		current: 'current',
		late: 'late',
		unavailable: 'unavailable'
	}
} as const;
