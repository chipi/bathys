export const lens = {
	name: 'Science Lens',
	close: 'Turn the Lens off',
	count: (total: number) => `of ${total} on this page`,
	previous: 'Previous',
	next: 'Next',
	mark: (number: number, term: string) => `Science note ${number}: ${term}, more information`,
	readArticle: (name: string) => `Read the science article: ${name}`,
	readSection: (name: string) => `Read the science section: ${name}`,
	inGlossary: 'In the glossary',
	nothing: 'Nothing on this page has a note yet.',
	open: 'Open Science',
	inScience:
		'You are in Science. The Lens marks, on every other page, what these science articles explain.',
	failed: 'The notes could not be loaded.'
} as const;
