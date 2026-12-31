// The head of each kind of page, as the page writes it from the content the site is built from.
import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import { head as words } from '#lib/strings/head.ts';
import { DESCRIPTION } from '../../scripts/share-facts.mjs';
import * as entryRoute from './atlas/[kind]/[id]/+page.server';
import * as featureRoute from './atlas/[kind]/[id]/story/+page.server';
import * as homeRoute from './+page.server';
import * as atlasRoute from './atlas/+page.server';
import * as featuresRoute from './atlas/articles/+page.server';
import * as kindRoute from './atlas/[kind]/+page.server';
import * as colophonRoute from './colophon/+page.server';
import * as creditsRoute from './credits/+page.server';
import * as dataRoute from './data/+page.server';
import * as globeRoute from './globe/+page.server';
import * as libraryRoute from './library/+page.server';
import * as pulseRoute from './pulse/+page.server';
import * as scienceRoute from './science/+page.server';
import * as glossaryRoute from './science/glossary/+page.server';
import * as indexRoute from './science/articles/+page.server';
import * as readingRoute from './science/reading-list/+page.server';
import * as watchingRoute from './science/watch-list/+page.server';
import * as sectionRoute from './science/[section]/+page.server';
import * as storiesRoute from './stories/+page.server';
import * as articleRoute from './science/[section]/[article]/+page.server';
import * as storyRoute from './stories/[id]/+page.server';

vi.mock('$app/env', () => ({ building: true }));
vi.mock('$app/state', () => ({
	page: { url: new URL('http://localhost/'), status: 404, state: {}, data: {}, params: {} }
}));
vi.mock('$app/navigation', () => ({
	afterNavigate: () => {},
	goto: () => {},
	preloadData: () => {}
}));

const pages = import.meta.glob<{ default: Component<Record<string, unknown>> }>([
	'./**/+page.svelte',
	'./**/+page@.svelte',
	'./+error.svelte'
]);

type Load = (event: { params: Record<string, string> }) => unknown;

async function headOfPage(file: string, data?: unknown) {
	const page = (await pages[file]()).default;
	const { head } = render(page, { props: data ? { data } : {} });
	const all = (pattern: RegExp) => [...head.matchAll(pattern)].map((found) => found[1]);
	return {
		titles: all(/<title>([^<]*)<\/title>/g),
		descriptions: all(/<meta name="description" content="([^"]*)"/g),
		types: all(/<meta property="og:type" content="([^"]*)"/g),
		head
	};
}

// What a page's server load hands it, for the first address its entries name.
async function loaded(route: { load: unknown; entries?: unknown }) {
	const [params = {}] = route.entries ? await (route.entries as () => Promise<object[]>)() : [];
	return (route.load as Load)({ params: params as Record<string, string> });
}

const table: [string, string, 'website' | 'article', (() => unknown)?][] = [
	['home', './+page.svelte', 'website', () => loaded(homeRoute)],
	['the Atlas entry', './atlas/[kind]/[id]/+page.svelte', 'article', () => loaded(entryRoute)],
	[
		'a feature article',
		'./atlas/[kind]/[id]/story/+page@.svelte',
		'article',
		() => loaded(featureRoute)
	],
	['a story', './stories/[id]/+page.svelte', 'article', () => loaded(storyRoute)],
	[
		'a science article',
		'./science/[section]/[article]/+page.svelte',
		'article',
		() => loaded(articleRoute)
	],
	['About', './about/+page.svelte', 'website'],
	['the Atlas index', './atlas/+page.svelte', 'website', () => loaded(atlasRoute)],
	[
		'a catalogue',
		'./atlas/[kind]/+page.svelte',
		'website',
		async () => ({
			...((await (kindRoute.load as Load)({ params: { kind: 'place' } })) as object),
			kind: 'place'
		})
	],
	['the stories', './stories/+page.svelte', 'website', () => loaded(storiesRoute)],
	[
		'every feature article',
		'./atlas/articles/+page.svelte',
		'website',
		() => loaded(featuresRoute)
	],
	['the Science page', './science/+page.svelte', 'website', () => loaded(scienceRoute)],
	['the glossary', './science/glossary/+page.svelte', 'website', () => loaded(glossaryRoute)],
	['a science section', './science/[section]/+page.svelte', 'website', () => loaded(sectionRoute)],
	[
		'the reading list',
		'./science/reading-list/+page.svelte',
		'website',
		() => loaded(readingRoute)
	],
	['the watch list', './science/watch-list/+page.svelte', 'website', () => loaded(watchingRoute)],
	['every science article', './science/articles/+page.svelte', 'website', () => loaded(indexRoute)],
	['Sources and credits', './data/+page.svelte', 'website', () => loaded(dataRoute)],
	['Library', './library/+page.svelte', 'website', () => loaded(libraryRoute)],
	['Credits', './credits/+page.svelte', 'website', () => loaded(creditsRoute)],
	['Colophon', './colophon/+page.svelte', 'website', () => loaded(colophonRoute)],
	['Pulse', './pulse/+page.svelte', 'website', () => loaded(pulseRoute)],
	['the Globe', './globe/+page.svelte', 'website', () => loaded(globeRoute)],
	['the not-found page', './+error.svelte', 'website'],
	['the event shell', './atlas/event/+page.svelte', 'website', () => ({ places: {} })]
];

describe('the head of each kind of page', () => {
	it.each(table)(
		'%s has one title, one description within bounds and its type',
		async (_, file, type, data) => {
			const head = await headOfPage(file, await data?.());
			expect(head.titles).toHaveLength(1);
			expect(head.descriptions).toHaveLength(1);
			expect(head.descriptions[0].length).toBeGreaterThanOrEqual(DESCRIPTION.min);
			// The entities of the markup are longer than the characters they stand for.
			expect(head.descriptions[0].replace(/&[#\w]+;/g, '_').length).toBeLessThanOrEqual(
				DESCRIPTION.max
			);
			expect(head.types).toEqual([type]);
			// A test reads no developer's settings: no address, so nothing that needs one.
			expect(head.head).not.toMatch(/rel="canonical"|og:url|og:image|twitter:image/);
		},
		120_000
	);

	it('keeps the one shell of every event out of search engines', async () => {
		const head = await headOfPage('./atlas/event/+page.svelte', { places: {} });
		expect(head.head).toContain('<meta name="robots" content="noindex"');
		expect(head.descriptions).toEqual([words.line]);
	});
});
