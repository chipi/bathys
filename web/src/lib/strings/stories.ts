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

const units =
	'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(
		' '
	);
const tens = 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');

/** A count under a hundred as words; from there on, in figures. */
export const inWords = (n: number): string => {
	if (n < 20) return units[n];
	if (n >= 100) return String(n);
	const ten = tens[Math.floor(n / 10) - 2];
	return n % 10 ? `${ten}-${units[n % 10]}` : ten;
};

export const stories = {
	name: 'Stories',
	title: 'Stories · Bathys',
	line: 'Each story follows one question the ocean has not fully answered, and says what holds, what weakened and what is still open.',
	heading: (n: number) => {
		const said = inWords(n);
		return `${said.charAt(0).toUpperCase()}${said.slice(1)} ${n === 1 ? 'question' : 'questions'}`;
	},
	allFeatures: (n: number) => `All ${count(n, 'long read', 'long reads')}`,
	// Every verdict word the tallies can carry, in the order they are written.
	counts:
		'Under a story: how many of the ideas it weighs hold, are weakened, are open, were not found or are ruled out.',
	minutes: (n: number) => `about ${n} min`,
	tally: (word: string, n: number) => `${word} ${n}`,
	chapters: (n: number) => count(n, 'chapter', 'chapters'),
	sourceCount: (n: number) => count(n, 'source', 'sources'),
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
