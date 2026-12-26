import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { render } from 'svelte/server';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { contentDir } from '#roots';
import { loader } from '#lib/search/load.ts';
import { grouped, match } from '#lib/search/match.ts';
import { snippet } from '#lib/search/snippet.ts';
import { load } from '../../routes/data/+page.server';
import Sources from '../../routes/data/+page.svelte';

const CONTENT = contentDir();

vi.mock('$app/env', () => ({ building: true }));

const REVIEW = { on: '2026-12-25', file: 'review.md' };

async function build(env: Record<string, string> = {}) {
	for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
	vi.resetModules();
	const made = await import('./search-index');
	const built = made.searchIndex();
	const index = loader((async (address: string) => {
		const [, folder, file] = address.match(/^\/search\/(?:(words|passages)\/)?(.+)$/)!;
		const found = folder ? built[folder as 'words' | 'passages'].get(file) : built.names;
		return new Response(found, { status: found ? 200 : 404 });
	}) as typeof fetch);
	const names = await index.names();
	const all = await index.words(names.words);
	const find = (query: string) => grouped(match(names.made, all, query));
	const records = names.made.map((one) => one.record);
	return { made, built, index, records, find };
}

type Build = Awaited<ReturnType<typeof build>>;

// Every route that shows a page, and for one with a parameter the addresses it makes pages for.
const routes = Object.keys(import.meta.glob('/src/routes/**/+page*.svelte')).map((file) =>
	file.slice('/src/routes'.length, file.lastIndexOf('/'))
);
const dynamic = import.meta.glob<{ entries?: () => unknown }>([
	'/src/routes/**/+page.server.ts',
	'/src/routes/**/+page.ts'
]);

// One shell for every event, at addresses that no record names (RFC-015 §3).
const SHELLS = ['/atlas/event'];

async function reachable(): Promise<string[]> {
	const found: string[] = [];
	for (const route of routes) {
		if (SHELLS.includes(route)) continue;
		if (!route.includes('[')) {
			found.push(route || '/');
			continue;
		}
		const load =
			dynamic[`/src/routes${route}/+page.server.ts`] ?? dynamic[`/src/routes${route}/+page.ts`];
		const entries = (await load?.())?.entries;
		if (!entries) throw new Error(`${route}: no entries() to make its addresses from`);
		for (const params of (await entries()) as Record<string, string>[]) {
			found.push(route.replace(/\[([^\]]+)\]/g, (_, name) => params[name]));
		}
	}
	return found.sort();
}

const pagesOf = (records: { h: string }[]) =>
	records
		.map((record) => record.h)
		.filter((address) => !address.includes('#'))
		.sort();

afterAll(() => vi.unstubAllEnvs());

describe('the index of the real content', () => {
	let real: Build;

	beforeAll(async () => {
		real = await build();
	}, 60_000);

	it('holds every page a visitor can reach, and no other', async () => {
		const pages = await reachable();

		expect(pages.length).toBeGreaterThan(50);
		expect(pagesOf(real.records)).toEqual(pages);
	}, 60_000);

	it('holds every glossary term', async () => {
		const { glossary } = await import('./glossary');

		expect(real.records.filter((r) => r.g === 'term').map((r) => r.h)).toEqual(
			glossary().map((term) => `/science#${term.id}`)
		);
	});

	it.each([
		['alvin', '/atlas/asset/alvin'],
		['WHOI', '/atlas/organization/whoi'],
		['Sphyrna lewini', '/atlas/species/scalloped-hammerhead'],
		['sphyrna', '/atlas/species/scalloped-hammerhead'],
		['Congloue', '/atlas/place/grand-congloue'],
		['galapag hammer', '/atlas/place/galapagos-hammerheads'],
		['okean', '/atlas/asset/okeanos-explorer'],
		['falkor', '/atlas/asset/falkor-too'],
		['Lucky Strike', '/atlas/place/lucky'],
		['challenger deep', '/atlas/place/challenger'],
		['Trieste', '/atlas/asset/trieste'],
		['anomaly', '/science#gl-anomaly'],
		['thermocline', '/science#gl-thermocline'],
		['chemosynth', '/science#gl-chemosynthesis'],
		['autonomous underwater vehicle', '/science#gl-auv'],
		['marine heatwaves', '/science/temperature/heatwaves'],
		['why did the common murres', '/stories/murres'],
		['following the bloom', '/atlas/place/blue-whales/story'],
		['library', '/library']
	])('puts the page asked for by "%s" first', (query, address) => {
		expect(real.find(query)[0]?.hits[0].record.h).toBe(address);
	});

	it.each([
		['hundredweight', '/atlas/mission/challenger-expedition'],
		['astronaut', '/stories/sealab'],
		['capelin', '/stories/murres'],
		['luciferin', '/science/light/bioluminescence'],
		['gannets', '/atlas/place/sardine-run/story']
	])(
		'finds "%s", a word of the text alone, with the passage that holds it',
		async (word, address) => {
			const [first] = real.find(word)[0].hits;

			expect(first.record.h).toBe(address);
			expect(first.rank).toBe(7);
			const passage = (await real.index.passages(first.record.p))[first.passage!];
			const marked = snippet(passage, word).filter((piece) => piece.mark);
			expect(marked.map((piece) => piece.text.toLowerCase())).toContain(word);
		}
	);

	it('gives the same files and the same order each time', () => {
		const again = real.made.indexOf(real.made.documents());

		expect(again).toEqual(real.built);
		const order = () => real.find('a').flatMap((g) => g.hits.map((hit) => hit.record.h));
		expect(order()).toEqual(order());
	}, 60_000);

	it('writes no link or evidence marker into a passage, and names no file by a record', () => {
		for (const passage of real.built.passages.values()) expect(passage).not.toMatch(/\]\(|\{ev:/);
		for (const file of real.built.passages.keys()) expect(file).toMatch(/^[0-9a-f]{12}\.json$/);
	});
});

describe('content of our own', () => {
	let root: string;

	function change<T>(path: string, edit: (document: T) => void) {
		const file = join(root, path);
		const document = JSON.parse(readFileSync(file, 'utf8'));
		edit(document);
		writeFileSync(file, JSON.stringify(document, null, '\t'));
	}

	type Article = { reviewed: unknown; body: unknown[]; parts: { ps?: string[] }[] };
	type Told = { chapters: { ps: string[] }[] };

	beforeAll(() => {
		root = mkdtempSync(join(tmpdir(), 'search-content-'));
		cpSync(CONTENT, root, { recursive: true });
		change('feature-article/blue-whales.json', (d: Article) => (d.reviewed = REVIEW));
		change('feature-article/gray-whales.json', (d: Article) => {
			d.reviewed = false;
			d.body.push({ type: 'p', text: 'The last block says zyzzyva.' });
		});
		change('science-article/sst.json', (d: Article) => {
			d.reviewed = REVIEW;
			d.parts.at(-1)!.ps = [...(d.parts.at(-1)!.ps ?? []), 'The last part says quetzalcoatl.'];
		});
		change('science-article/heatwaves.json', (d: Article) => (d.reviewed = false));
		change('story/vents.json', (d: Told) =>
			d.chapters.at(-1)!.ps.push('The last chapter says xyloglot.')
		);
	});

	afterAll(() => rmSync(root, { recursive: true }));

	it('finds a word planted in the last block of an article or a story', async () => {
		const { find } = await build({ BATHYS_CONTENT_DIR: root, BATHYS_RELEASE: '' });
		const first = (word: string) => find(word)[0]?.hits[0].record.h;

		expect(first('zyzzyva')).toBe('/atlas/place/gray-whales/story');
		expect(first('quetzalcoatl')).toBe('/science/temperature/sst');
		expect(first('xyloglot')).toBe('/stories/vents');
	}, 60_000);

	it('holds in a release no page that the release withholds, and no word of one', async () => {
		const { records, find } = await build({ BATHYS_CONTENT_DIR: root, BATHYS_RELEASE: '1' });

		expect(pagesOf(records)).toEqual(await reachable());
		const addresses = records.map((record) => record.h);
		expect(addresses).toContain('/atlas/place/blue-whales/story');
		expect(addresses).not.toContain('/atlas/place/gray-whales/story');
		expect(addresses).toContain('/science/temperature/sst');
		expect(addresses).not.toContain('/science/temperature/heatwaves');
		expect(find('zyzzyva')).toEqual([]);
		expect(find('quetzalcoatl')[0].hits[0].record.h).toBe('/science/temperature/sst');
	}, 60_000);
});

describe('the line of the Sources page', () => {
	const listed = { provider: 'B', dataset_id: 'sea', show: 'yes' };
	let folder: string;

	beforeAll(() => {
		vi.unstubAllEnvs();
		folder = mkdtempSync(join(tmpdir(), 'search-datasets-'));
	});

	afterAll(() => rmSync(folder, { recursive: true }));

	it.each([
		['with no dataset listed', []],
		['with a dataset listed', [listed]]
	])(
		'is in the index as the page renders it, %s',
		async (name, snapshot) => {
			const file = join(folder, `${name}.json`);
			writeFileSync(file, JSON.stringify(snapshot));
			const { records, index } = await build({ BATHYS_DATASETS: file });

			const { head } = render(Sources, { props: { data: load() } });
			const record = records.find((one) => one.h === '/data')!;
			const [passage] = await index.passages(record.p);

			expect(head).toContain(`<meta name="description" content="${passage}"`);
		},
		60_000
	);
});
