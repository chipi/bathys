import { readdirSync, readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { contentDir } from '#roots';
import Page from './+page.svelte';
import { load } from './+page.server';

const CONTENT = contentDir();

vi.mock('$app/env', () => ({ building: true }));

const unbuilt = vi.hoisted(() => new Set<string>());

vi.mock('#lib/components/shell/links.ts', async (original) => {
	const real = await original<typeof import('#lib/components/shell/links.ts')>();
	return {
		...real,
		pageHref: (path: string, lensOn: boolean) =>
			unbuilt.has(path) ? undefined : (real.pageHref(path, lensOn) ?? path)
	};
});

const WAYS = ['/globe', '/pulse', '/stories', '/atlas', '/science', '/data'];

const files = (name: string) =>
	readdirSync(`${CONTENT}/${name}`)
		.filter((file) => file.endsWith('.json'))
		.map((file) => JSON.parse(readFileSync(`${CONTENT}/${name}/${file}`, 'utf8')));

type Data = Parameters<typeof Page>[1]['data'];
let data: Data;

const html = () => render(Page, { props: { data } }).body;
const ways = (page: string) => page.match(/<nav[^>]*>.*?<\/nav>/s)![0];
const today = (page: string) => page.match(/<section class="h-today[^"]*".*?<\/section>/s)![0];

beforeAll(async () => {
	data = (await load({} as Parameters<typeof load>[0])) as Data;
}, 60_000);

describe('home', () => {
	it('offers the six ways in', () => {
		const hrefs = [...ways(html()).matchAll(/href="([^"]*)"/g)].map((m) => m[1]);

		expect(hrefs).toEqual(WAYS);
		expect(html()).toContain('<h1');
	});

	it('renders a way in whose page is not built as text', () => {
		unbuilt.add('/data');
		const page = html();
		unbuilt.clear();

		expect(ways(page)).not.toContain('href="/data"');
		expect(ways(page)).toContain('Data');
		expect(page).not.toContain('href="/data"');
	});

	it('counts what the content holds', () => {
		const entries = ['place', 'species', 'asset', 'mission', 'organization'].reduce(
			(sum, kind) => sum + files(kind).length,
			0
		);
		const written = files('science-article').filter((a) => a.state === 'full').length;
		const counts = Object.fromEntries(data.ways.map((way) => [way.path, way.count]));

		expect(counts['/atlas']).toBe(`${entries} entries`);
		expect(counts['/stories']).toBe(`${files('story').length} stories`);
		expect(counts['/science']).toBe(`${written} science articles`);
		expect(counts['/data']).toBeUndefined();
	});

	it('counts each cited source once, on the way to the library', () => {
		const glossary = JSON.parse(readFileSync(`${CONTENT}/glossary.json`, 'utf8'));
		const cited = new Set(
			[
				'place',
				'species',
				'asset',
				'mission',
				'organization',
				'science-section',
				'science-article',
				'story',
				'feature-article'
			]
				.flatMap(files)
				.concat(glossary)
				.flatMap((piece) => piece.sources ?? [])
				.map((source) => source.url)
		);

		expect(data.pieces.find((piece) => piece.path === '/library')?.meta).toBe(
			`${cited.size} sources`
		);
	});

	it('features the lead story of the order file', () => {
		const { lead_story } = JSON.parse(readFileSync(`${CONTENT}/order.json`, 'utf8'));

		expect(data.pieces[0].path).toBe(`/stories/${lead_story}`);
	});

	it('shows the ocean today as unavailable, with no sample number', () => {
		const block = today(html()).replace(/<[^>]*>/g, ' ');

		expect(block.match(/unavailable/g)).toHaveLength(1);
		expect(block).not.toContain('marine heatwave');
		for (const sample of ['0.6', '°C', '21 %', '11.2', 'km²', '2026', 'Dec']) {
			expect(block).not.toContain(sample);
		}
		expect(today(html())).not.toContain('<svg');
	});
});
