export const lists = {
	reading: {
		name: 'Reading list',
		title: 'Reading list · Science · Bathys',
		line: 'Books, essays and magazines about the sea, from a first picture book to a university textbook.'
	},
	watching: {
		name: 'Watch list',
		title: 'Watch list · Science · Bathys',
		line: 'Films, podcasts and live dives, from an evening with a child to a ship’s robot in the dark.'
	},
	ours: 'None of it is ours. Each line says what a work is about and what is known of it, from its makers, publishers, catalogues and reviews; it is not a review of our own.',
	seeAlso: 'See also the',
	and: 'and the',
	library: 'Library',
	librarySources: 'of the sources our pages cite.',
	covers: 'The small covers only identify each work; all rights in them stay with their holders.',
	rights: 'Rights holders',
	proof: 'The sources of the facts on this page are in the Library.',
	goes: 'Goes with',
	contents: 'On this page',
	level: { all: 'For all', some: 'Some background', study: 'For study' },
	ages: (from: number, to: number) => `Ages ${from} to ${to}`,
	since: (year: number) => `Since ${year}`,
	translated: (year: number, t: { language: string; year: number; by: string }) =>
		`${year} in ${t.language}, ${t.year} in English by ${t.by}`,
	empty: 'This list is not written yet.'
};
