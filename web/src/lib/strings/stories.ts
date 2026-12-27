const months = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December'
];

const longDate = (iso: string) => {
	const [year, month, day] = iso.split('-');
	return `${Number(day)} ${months[Number(month) - 1]} ${year}`;
};

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const stories = {
	name: 'Stories',
	title: 'Stories · Bathys',
	line: 'Long reads about the ocean, every story with its sources, every chart with its source.',
	more: 'Stories: one question each',
	features: 'Feature articles: places and animals',
	allFeatures: (n: number) => `All ${count(n, 'feature article', 'feature articles')}`,
	minutes: (n: number) => `about ${n} min`,
	tally: (word: string, n: number) => `${word} ${n}`,
	collections: 'Collections',
	chapters: (n: number) => count(n, 'chapter', 'chapters'),
	sourceCount: (n: number) => count(n, 'source', 'sources'),
	storyCount: (n: number) => count(n, 'story', 'stories'),
	date: longDate,
	story: 'Story',
	question: 'The question',
	note: 'Note',
	verdict: 'Verdict',
	chapterNav: 'Chapters',
	draft: 'a draft',
	evidence: {
		marker: 'Evidence',
		title: 'Evidence',
		close: 'Close evidence',
		claim: 'Claim',
		observed: 'Observation',
		source: 'Source'
	},
	score: ['Idea', 'Verdict', 'Scope and evidence'],
	values: 'The values',
	noValue: 'no full year',
	interval: (low: number, high: number) => `${low} to ${high}`,
	barsMark: (label: string, value: number) => `The line marks ${label}: ${value}.`,
	lineMark: (label: string, value: number) => `The dashed line marks ${label}: ${value}.`,
	follow: { atlas: 'In the Atlas', science: 'In Science', data: 'In the data' },
	sources: 'Sources',
	drafted: (reviewedOn?: string) =>
		`Drafted with a language model from these sources${
			reviewedOn
				? ` and reviewed by an independent scientific reviewer on ${longDate(reviewedOn)}`
				: '; a draft'
		} (ADR-002).`
};
