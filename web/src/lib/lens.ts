// The Science Lens's matching: which words of a page get a mark. Pure, so that the browser and the
// tests decide with the same code.

export interface LensNote {
	id: string;
	title: string;
	line: string;
	href: string;
	link: string;
	match: string[];
}

export interface Hit {
	run: number;
	start: number;
	end: number;
	note: number;
}

export interface Tree<N> {
	// null when the node is not an element.
	tag(node: N): string | null;
	attribute(node: N, name: string): string | null;
	// null when the node is not text.
	text(node: N): string | null;
	children(node: N): Iterable<N>;
	// What only the reader's screen knows, such as an element that is not drawn.
	unseen?(node: N): boolean;
}

export interface Run<N> {
	node: N;
	text: string;
}

const SKIPPED = new Set(
	(
		'a h1 h2 h3 h4 h5 h6 th nav button summary label select option textarea input ' +
		'code pre kbd samp small svg script style noscript'
	).split(' ')
);
const SKIPPED_ROLES = new Set(['link', 'button', 'tab', 'heading']);
// `vh` is read but not drawn; `credit` is a picture's credit line, wherever it stands, and
// `ft-credit` the one under an opening picture.
const SKIPPED_CLASSES = ['vh', 'credit', 'ft-credit', 'lens-panel', 'todo'];

export function textRuns<N>(root: N, tree: Tree<N>): Run<N>[] {
	const runs: Run<N>[] = [];
	const walk = (node: N, inCaption: boolean) => {
		const text = tree.text(node);
		if (text !== null) {
			if (text.trim()) runs.push({ node, text });
			return;
		}
		const tag = tree.tag(node);
		if (tag !== null) {
			const classes = tree.attribute(node, 'class')?.split(/\s+/) ?? [];
			// A figure's credit is a stamp on or in its caption.
			const credit = (inCaption || tag === 'figcaption') && classes.includes('stamp');
			if (
				credit ||
				SKIPPED.has(tag) ||
				SKIPPED_ROLES.has(tree.attribute(node, 'role') ?? '') ||
				SKIPPED_CLASSES.some((name) => classes.includes(name)) ||
				tree.attribute(node, 'hidden') !== null ||
				tree.unseen?.(node)
			) {
				return;
			}
		}
		for (const child of tree.children(node)) walk(child, inCaption || tag === 'figcaption');
	};
	walk(root, false);
	return runs;
}

const WHOLE: Record<string, string> = { đ: 'd', ø: 'o', ł: 'l', æ: 'ae', œ: 'oe', ß: 'ss' };
const unmarked = (text: string) =>
	text
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.replace(/[đøłæœß]/g, (letter) => WHOLE[letter]);

// The folded text and, for each of its units, where in the original it came from.
function fold(text: string): { folded: string; from: number[]; to: number[] } {
	let folded = '';
	const from: number[] = [];
	const to: number[] = [];
	let at = 0;
	for (const letter of text) {
		const plain = unmarked(letter.toLowerCase());
		for (let i = 0; i < plain.length; i++) {
			from.push(at);
			to.push(at + letter.length);
		}
		// A combining mark belongs to the letter before it.
		if (!plain && to.length) to[to.length - 1] = at + letter.length;
		folded += plain;
		at += letter.length;
	}
	return { folded, from, to };
}

export function wholeWords(pattern: string): RegExp {
	const source = unmarked(pattern).replaceAll(' ', '\\s+');
	return new RegExp(`(?<![\\p{L}\\p{N}])(?:${source})(?![\\p{L}\\p{N}])`, 'giu');
}

// The first place of each term, in the order of the page. Where two terms claim the same words,
// the longer match has them.
export function findMarks(runs: string[], notes: Pick<LensNote, 'match'>[]): Hit[] {
	const patterns = notes.map((note) => note.match.map(wholeWords));
	const marked = new Set<number>();
	const hits: Hit[] = [];
	runs.forEach((text, run) => {
		const { folded, from, to } = fold(text);
		const found = patterns.flatMap((own, note) =>
			own.flatMap((pattern) =>
				[...folded.matchAll(pattern)]
					.filter((match) => match[0])
					.map((match) => ({
						run,
						note,
						start: from[match.index],
						end: to[match.index + match[0].length - 1]
					}))
			)
		);
		found.sort((a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start);
		const held: Hit[] = [];
		for (const hit of found) {
			if (held.every((other) => hit.end <= other.start || hit.start >= other.end)) held.push(hit);
		}
		for (const hit of held.sort((a, b) => a.start - b.start)) {
			if (marked.has(hit.note)) continue;
			marked.add(hit.note);
			hits.push(hit);
		}
	});
	return hits;
}
