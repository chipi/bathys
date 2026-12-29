import { describe, expect, it } from 'vitest';
import { loader } from './load.ts';
import { grouped, match, prepare, vocabulary } from './match.ts';
import { snippet } from './snippet.ts';
import { fold, words } from './text.ts';
import type { SearchRecord, WordsFile } from './types.ts';

const record = (t: string, more: Partial<SearchRecord> = {}): SearchRecord => ({
	g: 'place',
	t,
	l: '',
	h: `/${t}`,
	p: 'x.json',
	...more
});

const ranked = (records: SearchRecord[], query: string, files: WordsFile[] = []) =>
	match(prepare(records), vocabulary(files), query)
		.sort((a, b) => a.rank - b.rank)
		.map((hit) => [hit.record.t, hit.rank]);

describe('folding', () => {
	it('takes away case, accents and the letters that do not decompose', () => {
		expect(fold('Congloué Đorđe Ørsted Łódź')).toBe('congloue dorde orsted lodz');
	});

	it('keeps a number with its thousands and drops an okina', () => {
		expect(words('rated to 6,500 m, Hawaiʻi, 3, 4')).toEqual([
			'rated',
			'to',
			'6500',
			'm',
			'hawaii',
			'3',
			'4'
		]);
	});
});

describe('ranking', () => {
	it('keeps the order of RFC-012 §3', () => {
		const records = [
			record('in the text'),
			record('line only', { l: 'a reef by the shore' }),
			record('Coreefs'),
			record('an alias', { a: ['reef fish'] }),
			record('The ribbon reefs'),
			record('Reef system'),
			record('Reef'),
			record('spread over two')
		];
		const files: WordsFile[] = [{ reefs: [[0, 0]], reef: [[7, 1]] }];

		expect(ranked(records, 'reef', files)).toEqual([
			['Reef', 1],
			['Reef system', 2],
			['The ribbon reefs', 3],
			['an alias', 4],
			['Coreefs', 5],
			['line only', 6],
			['in the text', 7],
			['spread over two', 7]
		]);
	});

	it('wants every word, in one passage before anywhere in the record', () => {
		const records = [record('apart'), record('together'), record('half')];
		const files: WordsFile[] = [
			{
				cold: [
					[0, 0],
					[1, 2],
					[2, 0]
				]
			},
			{
				water: [
					[0, 1],
					[1, 2]
				]
			}
		];

		expect(ranked(records, 'cold water', files)).toEqual([
			['together', 7],
			['apart', 8]
		]);
	});

	it('takes a word from the name and another from the text', () => {
		const files: WordsFile[] = [{ titanium: [[0, 3]] }];

		expect(ranked([record('Alvin')], 'alvin titan', files)).toEqual([['Alvin', 8]]);
	});

	it('orders equals by name, and text matches by how often the words occur', () => {
		const records = [record('b'), record('a'), record('d whale'), record('c whale')];
		const files: WordsFile[] = [
			{
				whale: [
					[0, 0, 0, 1],
					[1, 0]
				]
			}
		];
		const [found] = grouped(match(prepare(records), vocabulary(files), 'whale'));

		expect(found.hits.map((hit) => hit.record.t)).toEqual(['c whale', 'd whale', 'b', 'a']);
	});

	it('puts a page that holds the word before a name that only begins with it', () => {
		const records = [record('Fishermoon'), record('The seabirds', { g: 'story', h: '/story' })];
		const files: WordsFile[] = [{ fisher: [[1, 0]], fishermoon: [[0, 0]] }];
		const [first, second] = grouped(match(prepare(records), vocabulary(files), 'fisher'));

		expect(first.hits[0].record.t).toBe('The seabirds');
		expect(second.hits[0].record.t).toBe('Fishermoon');
		// Until the text has arrived, the names stand as they are.
		expect(match(prepare(records), undefined, 'fisher').map((hit) => hit.tier)).toEqual([0]);
	});

	const found = (records: SearchRecord[], query: string, files: WordsFile[]) =>
		grouped(match(prepare(records), vocabulary(files), query)).flatMap((group) =>
			group.hits.map((hit) => hit.record.t)
		);

	it('leaves a name first while the word asked may still be growing', () => {
		const records = [record('Capstan'), record('Headland')];

		expect(found(records, 'cap', [{ cap: [[1, 0]] }])).toEqual(['Capstan', 'Headland']);
	});

	it('leaves a name first where no page holds the word whole', () => {
		const records = [record('Fishermoon'), record('Other')];

		expect(found(records, 'fishe', [{ fisher: [[1, 0]] }])).toEqual(['Fishermoon', 'Other']);
	});

	it('leaves a page its place where it holds the word itself, or its plural', () => {
		const records = [record('Fishermoon'), record('Fishers'), record('Other')];
		const files: WordsFile[] = [
			{
				fisher: [
					[0, 0],
					[2, 0]
				]
			}
		];

		expect(found(records, 'fisher', files)).toEqual(['Fishermoon', 'Fishers', 'Other']);
	});

	it('asks every long word of a query to be held, whichever page matched by name', () => {
		const records = [record('Cold waterfall'), record('Other')];
		const files: WordsFile[] = [
			{
				cold: [[1, 0]],
				water: [[1, 0]]
			}
		];

		expect(found(records, 'cold water', files)).toEqual(['Other', 'Cold waterfall']);
	});

	it('orders the groups by their best result', () => {
		const records = [
			record('old reef wreck'),
			record('Reef', { g: 'term', h: '/term' }),
			record('Reef fish', { g: 'species', h: '/species' })
		];

		expect(grouped(match(prepare(records), undefined, 'reef')).map((g) => g.group)).toEqual([
			'term',
			'species',
			'place'
		]);
	});

	it('finds nothing for no words', () => {
		expect(match(prepare([record('Reef')]), undefined, ' … ')).toEqual([]);
	});
});

describe('a snippet', () => {
	const passage = `${'Before the whales arrive, '.repeat(5)}the Congloué wrecks lie off Marseille, ${'and after them '.repeat(20)}the end.`;

	it('marks the matched words as the text writes them and is short', () => {
		const pieces = snippet(passage, 'congloue wreck');

		expect(pieces.filter((piece) => piece.mark).map((piece) => piece.text)).toEqual([
			'Congloué',
			'wrecks'
		]);
		expect(pieces.map((piece) => piece.text).join('').length).toBeLessThan(160);
		expect(pieces[0].text).toBe('… ');
		expect(pieces.at(-1)!.text).toBe(' …');
	});

	it('is the whole of a short passage', () => {
		const pieces = snippet('A layer where sound travels slowest.', 'sound');

		expect(pieces.map((piece) => piece.text).join('')).toBe('A layer where sound travels slowest.');
	});

	it('is nothing where no word matches', () => {
		expect(snippet(passage, 'penguin')).toEqual([]);
	});
});

describe('loading', () => {
	const files: Record<string, unknown> = {
		'/search/names.json': { records: [record('Alvin')], words: ['0-aaa.json', '1-bbb.json'] },
		'/search/words/0-aaa.json': { titanium: [[0, 0]] },
		'/search/words/1-bbb.json': {},
		'/search/passages/x.json': ['A titanium sphere.']
	};

	function server(fail: Set<string> = new Set()) {
		const asked: string[] = [];
		const get = (async (address: string) => {
			asked.push(address);
			return fail.delete(address)
				? new Response('', { status: 503 })
				: new Response(JSON.stringify(files[address]));
		}) as typeof fetch;
		return { asked, index: loader(get) };
	}

	it('asks for the same files whatever is searched, each of them once', async () => {
		const { asked, index } = server();
		for (let visit = 0; visit < 2; visit++) {
			const names = await index.names();
			const all = await index.words(names.words);
			expect(match(names.made, all, 'titanium')).toHaveLength(1);
		}

		expect(asked).toEqual([
			'/search/names.json',
			'/search/words/0-aaa.json',
			'/search/words/1-bbb.json'
		]);
	});

	it('fetches again what failed', async () => {
		const { asked, index } = server(new Set(['/search/names.json']));

		await expect(index.names()).rejects.toThrow('503');
		await expect(index.names()).resolves.toMatchObject({ words: ['0-aaa.json', '1-bbb.json'] });
		expect(asked).toHaveLength(2);
	});
});
