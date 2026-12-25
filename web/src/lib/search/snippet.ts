import { tokens, words } from './text.ts';

export interface Piece {
	text: string;
	mark: boolean;
}

const BEFORE = 50;
const LENGTH = 150;

// A short piece of the passage around its first match, cut between words.
export function snippet(passage: string, query: string): Piece[] {
	const asked = words(query);
	const all = tokens(passage);
	const matched = all.filter((token) => asked.some((word) => token.word.startsWith(word)));
	if (!matched.length) return [];
	const first = matched[0];
	const from = all.find((token) => token.start >= first.start - BEFORE)!.start;
	const last = all.findLast((token) => token.end <= from + LENGTH);
	const to = Math.max(last?.end ?? 0, first.end);
	const start = from === all[0].start ? 0 : from;
	const end = to === all.at(-1)!.end ? passage.length : to;

	const pieces: Piece[] = [];
	const add = (text: string, mark: boolean) => text && pieces.push({ text, mark });
	if (start > 0) add('… ', false);
	let at = start;
	for (const token of matched) {
		if (token.start < start || token.end > end) continue;
		add(passage.slice(at, token.start), false);
		add(passage.slice(token.start, token.end), true);
		at = token.end;
	}
	add(passage.slice(at, end), false);
	if (end < passage.length) add(' …', false);
	return pieces;
}
