import { words } from './text.ts';
import { GROUPS, type Group, type SearchRecord, type WordsFile } from './types.ts';

export interface Prepared {
	record: SearchRecord;
	name: string;
	aliases: string[];
	line: string;
}

export function prepare(records: SearchRecord[]): Prepared[] {
	const flat = (text: string) => words(text).join(' ');
	return records.map((record) => ({
		record,
		name: flat(record.t),
		aliases: (record.a ?? []).map(flat),
		line: flat(record.l)
	}));
}

export interface Vocabulary {
	sorted: string[];
	found: Map<string, number[][]>;
}

export function vocabulary(files: WordsFile[]): Vocabulary {
	const found = new Map(files.flatMap((file) => Object.entries(file)));
	return { sorted: [...found.keys()].sort(), found };
}

// Every record that has a word starting so, with how often it does in each of its passages.
function starting(all: Vocabulary, prefix: string): Map<number, Map<number, number>> {
	let low = 0;
	let high = all.sorted.length;
	while (low < high) {
		const middle = (low + high) >> 1;
		if (all.sorted[middle] < prefix) low = middle + 1;
		else high = middle;
	}
	const records = new Map<number, Map<number, number>>();
	for (let i = low; all.sorted[i]?.startsWith(prefix); i++) {
		for (const [record, ...passages] of all.found.get(all.sorted[i])!) {
			let held = records.get(record);
			if (!held) records.set(record, (held = new Map()));
			for (const passage of passages) held.set(passage, (held.get(passage) ?? 0) + 1);
		}
	}
	return records;
}

export interface Hit {
	id: number;
	record: SearchRecord;
	// 1 to 8 as in RFC-012 §3; 7 and 8 were found in the text.
	rank: number;
	// Set only where a name merely begins a word: such a hit follows those that hold the word.
	tier: number;
	count: number;
	// The passage a snippet is taken from.
	passage?: number;
}

const startsAWord = (field: string, word: string) =>
	field.startsWith(word) || field.includes(` ${word}`);

function nameRank(made: Prepared, whole: string, query: string[]): number | undefined {
	const names = [made.name, ...made.aliases];
	if (names.includes(whole)) return 1;
	if (made.name.startsWith(whole)) return 2;
	if (query.every((word) => startsAWord(made.name, word))) return 3;
	if (made.aliases.some((alias) => query.every((word) => startsAWord(alias, word)))) return 4;
	if (query.every((word) => names.some((name) => name.includes(word)))) return 5;
	if (query.every((word) => made.line.includes(word))) return 6;
	return undefined;
}

// A shorter word is more often the start of the one still being typed than a word of its own: "cap",
// "man", "sea".
const FINISHED = 5;

function holds(made: Prepared, id: number, all: Vocabulary, word: string): boolean {
	if (word.length < FINISHED) return true;
	const forms = [word, `${word}s`, `${word}es`];
	const fields = [made.name, ...made.aliases, made.line].flatMap((field) => field.split(' '));
	return forms.some(
		(form) => fields.includes(form) || !!all.found.get(form)?.some(([record]) => record === id)
	);
}

export function match(made: Prepared[], all: Vocabulary | undefined, query: string): Hit[] {
	const asked = words(query);
	if (!asked.length) return [];
	const whole = asked.join(' ');
	const text = all && asked.map((word) => starting(all, word));
	const complete = (one: Prepared, id: number) =>
		!all || asked.every((word) => holds(one, id, all, word));
	const hits = made.flatMap((one, id): Hit | [] => {
		const { record } = one;
		const rank = nameRank(one, whole, asked);
		if (rank) return { id, record, rank, tier: complete(one, id) ? 0 : 2, count: 0 };
		if (!text) return [];
		const held = text.map((found) => found.get(id));
		const elsewhere = (word: string) =>
			[one.name, ...one.aliases, one.line].some((field) => field.includes(word));
		if (!asked.every((word, i) => held[i] || elsewhere(word))) return [];

		let count = 0;
		const passages = new Map<number, number>();
		for (const found of held) {
			for (const [passage, times] of found ?? []) {
				count += times;
				passages.set(passage, (passages.get(passage) ?? 0) + 1);
			}
		}
		// The first of the passages that hold the most of the words.
		const [best] = [...passages].sort(([a, m], [b, n]) => n - m || a - b);
		return {
			id,
			record,
			rank: best?.[1] === asked.length ? 7 : 8,
			tier: complete(one, id) ? 1 : 3,
			count,
			...(best && { passage: best[0] })
		};
	});
	// With no such name, the order of the ranks stands as it is.
	return hits.some((hit) => hit.tier === 2) ? hits : hits.map((hit) => ({ ...hit, tier: 0 }));
}

const byText = (a: string, b: string) => a.localeCompare(b, 'en');

export function compare(a: Hit, b: Hit): number {
	return (
		a.tier - b.tier ||
		a.rank - b.rank ||
		(a.rank > 6 ? b.count - a.count : 0) ||
		byText(a.record.t, b.record.t) ||
		GROUPS.indexOf(a.record.g) - GROUPS.indexOf(b.record.g) ||
		byText(a.record.h, b.record.h)
	);
}

export interface Grouped {
	group: Group;
	hits: Hit[];
}

// Groups stand in the order of their best results.
export function grouped(hits: Hit[]): Grouped[] {
	const groups = new Map<Group, Hit[]>();
	for (const hit of [...hits].sort(compare)) {
		const held = groups.get(hit.record.g);
		if (held) held.push(hit);
		else groups.set(hit.record.g, [hit]);
	}
	return [...groups].map(([group, found]) => ({ group, hits: found }));
}
