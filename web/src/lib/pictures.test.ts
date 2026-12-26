import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { render } from 'svelte/server';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import EntryPanel from '#lib/components/atlas/EntryPanel.svelte';
import Feature from '#lib/components/feature/Article.svelte';
import Science from '#lib/components/science/Article.svelte';
import { load as entry } from '../routes/atlas/[kind]/[id]/+page.server';
import { load as feature } from '../routes/atlas/[kind]/[id]/story/+page.server';
import CreditsPage from '../routes/credits/+page.svelte';
import { load as credits } from '../routes/credits/+page.server';
import { load as science } from '../routes/science/[section]/[article]/+page.server';
import StoryIndex from '../routes/stories/+page.svelte';
import { load as storyIndex } from '../routes/stories/+page.server';
import StoryPage from '../routes/stories/[id]/+page.svelte';
import { load as story } from '../routes/stories/[id]/+page.server';
import { imageAttrs, rung, sizes } from './pictures.ts';
import { all, first, read } from '../../tests/body';

vi.mock('$app/env', () => ({ building: true }));

const named = {
	...read<Record<string, { file: string }>>('pictures'),
	...read<Record<string, { file: string }>>('graphics')
};
const records = Object.values(named);

type Pictured = { id: string; section: string; pic?: string; gallery?: string[]; hero?: unknown };
const SPECIES = first('species with a picture', all<Pictured>('species'), (one) =>
	Object.hasOwn(named, one.gallery?.[0] ?? '')
).id;
const PLACE = first('place with a picture', all<Pictured>('place'), (one) =>
	Object.hasOwn(named, one.pic ?? '')
).id;
const FEATURE = first(
	'feature article with an opening picture',
	all<Pictured>('feature-article'),
	(one) => one.hero
).id;
const ARTICLE = first(
	'science article with an opening picture',
	all<Pictured>('science-article'),
	(one) => one.hero
);

let media: string;

beforeAll(() => {
	media = mkdtempSync(join(tmpdir(), 'bathys-ladder-'));
	for (const { file } of records) {
		mkdirSync(dirname(join(media, file)), { recursive: true });
		writeFileSync(join(media, file), '');
		sizes[`/media/${file}`] = [1000, 500, [320, 480, 960, 1000]];
	}
	vi.stubEnv('BATHYS_MEDIA_DIR', media);
});

afterAll(() => {
	vi.unstubAllEnvs();
	rmSync(media, { recursive: true, force: true });
	for (const key of Object.keys(sizes)) delete sizes[key];
});

type Load = (event: never) => unknown;
const data = async (load: Load, params: object = {}) => (await load({ params } as never)) as never;

async function panel(kind: string, id: string): Promise<string> {
	const found = (await data(entry, { kind, id })) as { entry: never; links: never; pictures: [] };
	return render(EntryPanel, {
		props: { entry: found.entry, links: found.links, pictures: found.pictures, closeHref: '/atlas' }
	}).body;
}

const pages: [string, () => Promise<string>, number][] = [
	['a species', () => panel('species', SPECIES), 1],
	['a place', () => panel('place', PLACE), 1],
	[
		'a feature article',
		async () =>
			render(Feature, { props: await data(feature, { kind: 'place', id: FEATURE }) }).body,
		1
	],
	[
		'a science article',
		async () =>
			render(Science, {
				props: await data(science, { section: ARTICLE.section, article: ARTICLE.id })
			}).body,
		1
	],
	['a story', async () => render(StoryPage, { props: { data: await firstStory() } }).body, 1],
	[
		'the stories',
		async () => render(StoryIndex, { props: { data: await data(storyIndex) } }).body,
		1
	],
	['the credits', async () => render(CreditsPage, { props: { data: await data(credits) } }).body, 0]
];

async function firstStory(): Promise<never> {
	const index = (await data(storyIndex)) as { lead: { href: string } };
	return data(story, { id: index.lead.href.split('/').at(-1) });
}

const images = (html: string) => html.match(/<img\b[^>]*>/g) ?? [];

describe('a picture', () => {
	it('offers each rung of its ladder and the size of its place', () => {
		const found = imageAttrs(`/media/${records[0].file}`, '96px');

		expect(found.srcset).toContain(`/media/${records[0].file}.320.webp 320w`);
		expect(found.srcset).toContain('.1000.webp 1000w');
		expect(found).toMatchObject({
			sizes: '96px',
			width: 1000,
			height: 500,
			loading: 'lazy',
			decoding: 'async'
		});
		expect(found.fetchpriority).toBeUndefined();
	});

	it('comes first and at once where it leads its page', () => {
		const found = imageAttrs(`/media/${records[0].file}`, '96px', true);

		expect(found.fetchpriority).toBe('high');
		expect(found.loading).toBeUndefined();
	});

	it('is the original alone where no ladder was made', () => {
		const found = imageAttrs('/media/img/unmade.jpg', '96px');

		expect(found).toEqual({ loading: 'lazy', decoding: 'async' });
		expect(rung('/media/img/unmade.jpg', 960)).toBe('/media/img/unmade.jpg');
		expect(rung(`/media/${records[0].file}`, 960)).toBe(`/media/${records[0].file}.960.webp`);
	});
});

describe.each(pages)('the page of %s', (_name, page, main) => {
	it('gives every picture its size and a choice of widths', async () => {
		const found = images(await page());

		expect(found.length).toBeGreaterThan(0);
		for (const image of found) {
			expect(image).toMatch(/ width="\d+"/);
			expect(image).toMatch(/ height="\d+"/);
			expect(image).toMatch(/ srcset="[^"]*\.320\.webp 320w/);
			expect(image).toMatch(/ sizes="[^"]+"/);
		}
	});

	it('has one picture of high priority at most, and it is not lazy', async () => {
		const found = images(await page());
		const high = found.filter((image) => image.includes('fetchpriority="high"'));

		expect(high).toHaveLength(main);
		for (const image of found) {
			expect(image.includes('loading="lazy"')).toBe(!high.includes(image));
		}
	});
});
