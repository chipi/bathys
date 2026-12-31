export const lists = {
	reading: {
		name: 'Reading list',
		title: 'Reading list · Science · Bathys',
		line: 'Books, essays and magazines about the sea, from a first picture book to a university textbook. None of them is ours.'
	},
	watching: {
		name: 'Watch list',
		title: 'Watch list · Science · Bathys',
		line: 'Films, podcasts and live cameras, from an evening with a child to a ship’s robot in the dark. None of them is ours.'
	},
	from: 'What each line says comes from makers, publishers, catalogues, encyclopedias and reviews: see the',
	library: 'Library',
	pictures:
		'The small pictures (covers, posters, stills and marks) only identify each work; all rights stay with their holders.',
	rights: 'Rights holders',
	also: 'Also the',
	still: 'Still',
	goes: 'Goes with',
	level: {
		all: 'No background needed',
		some: 'Some background',
		study: 'For study',
		grown: 'For grown-ups',
		small: 'Not for small children'
	},
	ages: (from: number, to: number) => `Ages ${from} to ${to}`,
	since: (year: number) => `Since ${year}`,
	translated: (year: number, t: { language: string; year: number; by: string }) =>
		`First published in ${t.language} in ${year}; this English translation ${t.year}, by ${t.by}`,
	empty: 'This list is not written yet.'
};
