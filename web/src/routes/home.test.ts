import { render } from 'svelte/server';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { home as words } from '#lib/strings/home.ts';
import { all as files, read } from '../../tests/body';
import Page from './+page.svelte';
import { load } from './+page.server';

vi.mock('$app/env', () => ({ building: true }));

const unbuilt = vi.hoisted(() => new Set<string>());
// What the list of pictures answers for Home's still; 'content' is what the content itself holds.
const held = vi.hoisted(() => ({ still: 'content' as 'content' | 'no file' | 'held' }));

vi.mock('#lib/server/media.ts', async (original) => {
	const real = await original<typeof import('#lib/server/media.ts')>();
	const made = { file: 'img/globe/globe.webp', caption: 'Sea surface temperature, 2 May 2001' };
	return {
		...real,
		picture: (id: string) => {
			if (id !== 'globe-still' || held.still === 'content') return real.picture(id);
			return { ...made, src: held.still === 'held' ? `/media/${made.file}` : null };
		}
	};
});

vi.mock('#lib/components/shell/links.ts', async (original) => {
	const real = await original<typeof import('#lib/components/shell/links.ts')>();
	return {
		...real,
		pageHref: (path: string, lensOn: boolean) =>
			unbuilt.has(path) ? undefined : (real.pageHref(path, lensOn) ?? path)
	};
});

const WAYS = ['/globe', '/pulse', '/stories', '/atlas', '/science', '/data'];

type Piece = { state?: string; sources?: { url: string }[] };

type Data = Parameters<typeof Page>[1]['data'];
let data: Data;

const html = () => render(Page, { props: { data } }).body;
const ways = (page: string) => page.match(/<nav[^>]*>.*?<\/nav>/s)![0];
const today = (page: string) => page.match(/<section class="h-today[^"]*".*?<\/section>/s)![0];

beforeAll(async () => {
	data = (await load({} as Parameters<typeof load>[0])) as Data;
}, 60_000);

type Lists = Record<'reading' | 'watching', { entries: Piece[] }[]>;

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
		const written = files<Piece>('science-article').filter((a) => a.state === 'full').length;
		const counts = Object.fromEntries(data.ways.map((way) => [way.path, way.count]));

		expect(counts['/atlas']).toBe(words.entries(entries));
		expect(counts['/stories']).toBe(words.stories(files('story').length));
		expect(counts['/science']).toBe(words.articles(written));
		expect(counts['/data']).toBeUndefined();
	});

	it('counts each cited source once, on the way to the library', () => {
		const glossary = read<Piece>('glossary');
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
				'feature-article',
				'model',
				'interactive',
				'site'
			]
				.flatMap((folder) => files<Piece>(folder))
				.concat(glossary)
				// The reading list and the watch list cite for each entry.
				.concat(
					[read<Lists>('lists').reading, read<Lists>('lists').watching]
						.flat()
						.flatMap((section) => section.entries)
				)
				.flatMap((piece) => piece.sources ?? [])
				.map((source) => source.url)
		);

		expect(data.pieces.find((piece) => piece.path === '/library')?.meta).toBe(
			words.sources(cited.size)
		);
	});

	it('features the lead story of the order file', () => {
		const { lead_story } = read<{ lead_story: string }>('order');

		expect(data.pieces[0].path).toBe(`/stories/${lead_story}`);
	});

	it('takes the still picture of the Globe from its record, where the file is there', async () => {
		const still = async (as: typeof held.still) => {
			held.still = as;
			const found = ((await load({} as Parameters<typeof load>[0])) as Data).still;
			held.still = 'content';
			return found;
		};

		expect(await still('held')).toEqual({
			src: '/media/img/globe/globe.webp',
			caption: 'Sea surface temperature, 2 May 2001'
		});
		expect(await still('no file')).toBeUndefined();
		// A body with no such record, as the sample is, has no picture.
		const { 'globe-still': recorded } = read<Record<string, unknown>>('pictures');
		if (!recorded) expect(await still('content')).toBeUndefined();
	});

	it('shows the ocean lately as unavailable, with no sample number', () => {
		const block = today(html()).replace(/<[^>]*>/g, ' ');

		expect(block.match(/unavailable/g)).toHaveLength(1);
		expect(block).not.toContain('marine heatwave');
		for (const sample of ['0.6', '°C', '21 %', '11.2', 'km²', '2026', 'Dec']) {
			expect(block).not.toContain(sample);
		}
		expect(today(html())).not.toContain('<svg');
	});
});
