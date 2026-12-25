// In the order the groups stand when their best results are equal.
export const GROUPS = [
	'place',
	'journey',
	'species',
	'asset',
	'mission',
	'organization',
	'feature',
	'story',
	'science',
	'term',
	'page'
] as const;

export type Group = (typeof GROUPS)[number];

export interface SearchRecord {
	g: Group;
	t: string;
	a?: string[];
	l: string;
	h: string;
	// The name of the file that holds its passages.
	p: string;
}

export interface NamesFile {
	records: SearchRecord[];
	words: string[];
}

// For each word, the records that hold it: the record, then a passage number for every time it occurs.
export type WordsFile = Record<string, number[][]>;
