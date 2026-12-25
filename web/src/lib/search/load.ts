import { prepare, vocabulary, type Prepared, type Vocabulary } from './match.ts';
import type { NamesFile, WordsFile } from './types.ts';

export interface Names {
	made: Prepared[];
	words: string[];
}

// The index of this site, from its own origin. Nothing of a query goes into an address: every word
// file is fetched whatever is typed, and a passage file is named by its content alone.
export function loader(get: typeof fetch = (input, init) => fetch(input, init)) {
	const held = new Map<string, Promise<unknown>>();

	function once<T>(path: string): Promise<T> {
		let found = held.get(path);
		if (!found) {
			found = get(`/search/${path}`).then((response) => {
				if (!response.ok) throw new Error(`${path}: ${response.status}`);
				return response.json();
			});
			// A failed fetch is not kept, so that a retry fetches again.
			found.catch(() => held.delete(path));
			held.set(path, found);
		}
		return found as Promise<T>;
	}

	return {
		names: async (): Promise<Names> => {
			const file = await once<NamesFile>('names.json');
			return { made: prepare(file.records), words: file.words };
		},
		words: async (files: string[]): Promise<Vocabulary> =>
			vocabulary(await Promise.all(files.map((file) => once<WordsFile>(`words/${file}`)))),
		passages: (file: string) => once<string[]>(`passages/${file}`)
	};
}
