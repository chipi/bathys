import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { modelView, divingModels, publishedModels } from './models';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { figureCards, figureView, publishedFigures } from './interactive';
import { contentDir } from '#roots';
import { KINDS } from '#lib/components/atlas/kinds.ts';
import { load as home } from '../../routes/+page.server';
import {
	articleView as feature,
	type FeaturePlace
} from '../../routes/atlas/[kind]/[id]/story/view.server';
import { load as featureList } from '../../routes/atlas/articles/+page.server';
import { load as lineUpPage } from '../../routes/atlas/models/+page.server';
import { atlasFront, catalogueCards, entryView } from '../../routes/atlas/views.server';
import { articleView as science, sectionView } from '../../routes/science/views.server';
import { index, page } from '../../routes/stories/views.server';
import { getEntry, listEntries } from './catalogue';
import { featureArticles, scienceArticle, scienceSections, stories } from './editorial';
import { listView } from './lists';
import { manifests, type Manifests } from './manifests';
import { load as dive } from '../../routes/atlas/[kind]/[id]/model/dive/+page.server';
import { load as tour } from '../../routes/atlas/[kind]/[id]/model/tour/+page.server';
import { load as visit } from '../../routes/atlas/[kind]/[id]/visit/+page.server';
import { publishedSites } from './sites';

const CONTENT = contentDir();

vi.mock('$app/env', () => ({ building: true }));

const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const records = {
	...json(`${CONTENT}/pictures.json`),
	...json(`${CONTENT}/graphics.json`)
} as Record<string, { file: string }>;

// Every file under content/ with a list of sources, read without the loaders.
function citedInFiles(folder = CONTENT): Set<string> {
	const urls = new Set<string>();
	const walk = (value: unknown) => {
		if (!value || typeof value !== 'object') return;
		for (const [key, inner] of Object.entries(value)) {
			if (key === 'sources' && Array.isArray(inner)) {
				for (const source of inner) if (source?.url) urls.add(source.url);
			}
			walk(inner);
		}
	};
	for (const item of readdirSync(folder, { withFileTypes: true, recursive: true })) {
		const path = join(item.parentPath, item.name);
		if (item.isFile() && item.name.endsWith('.json')) walk(json(path));
	}
	return urls;
}

function pictured(value: unknown, found: string[] = []): string[] {
	if (typeof value === 'string') {
		if (value.startsWith('/media/')) found.push(value.slice('/media/'.length));
	} else if (value && typeof value === 'object') {
		for (const inner of Object.values(value)) pictured(inner, found);
	}
	return found;
}

// Each page of the site that draws from content/, with what its own view builder puts on it. Built
// once and read by both tests, which change nothing in it.
let built: [string, unknown][] | undefined;
const sitePages = (): [string, unknown][] => (built ??= buildPages());

function buildPages(): [string, unknown][] {
	const pages: [string, unknown][] = [
		['/', home({} as Parameters<typeof home>[0])],
		['/atlas', atlasFront()],
		['/atlas/articles', featureList({} as Parameters<typeof featureList>[0])],
		['/atlas/models', lineUpPage({} as Parameters<typeof lineUpPage>[0])],
		['/stories', index()],
		['/science', figureCards()],
		['/science/reading-list', listView('reading')],
		['/science/watch-list', listView('watching')]
	];
	for (const model of publishedModels()) {
		pages.push([`/atlas/asset/${model.id}/model`, modelView(model)]);
	}
	for (const { model } of divingModels()) {
		const params = { kind: 'asset', id: model.id };
		pages.push([
			`/atlas/asset/${model.id}/model/dive`,
			dive({ params } as Parameters<typeof dive>[0])
		]);
	}
	for (const { tour: craft } of publishedSites()) {
		if (!craft) continue;
		const params = { kind: 'asset', id: craft };
		pages.push([
			`/atlas/asset/${craft}/model/tour`,
			tour({ params } as Parameters<typeof tour>[0])
		]);
	}
	for (const { mission } of publishedSites().filter((site) => !site.tour)) {
		const params = { kind: 'mission', id: mission };
		pages.push([
			`/atlas/mission/${mission}/visit`,
			visit({ params } as Parameters<typeof visit>[0])
		]);
	}
	for (const { id } of publishedFigures()) pages.push([`/science/figures/${id}`, figureView(id)]);
	for (const { url, folder } of KINDS) {
		pages.push([`/atlas/${url}`, catalogueCards(url)]);
		for (const { id } of listEntries(folder)) {
			pages.push([`/atlas/${url}/${id}`, entryView(url, id)]);
		}
	}
	for (const article of featureArticles()) {
		const place = getEntry('place', article.id) as FeaturePlace;
		pages.push([`/atlas/place/${article.id}/story`, feature(article, place)]);
	}
	for (const section of scienceSections()) {
		pages.push([`/science/${section.id}`, sectionView(section.id)]);
		for (const id of section.articles) {
			const view = science(section.id, id);
			if (view) pages.push([`/science/${section.id}/${id}`, view]);
		}
	}
	for (const story of stories()) pages.push([`/stories/${story.id}`, page(story)]);
	return pages;
}

describe('manifests', () => {
	let media: string;
	let made: Manifests;

	beforeAll(() => {
		media = mkdtempSync(join(tmpdir(), 'bathys-media-'));
		for (const { file } of Object.values(records)) {
			mkdirSync(dirname(join(media, file)), { recursive: true });
			writeFileSync(join(media, file), '');
		}
		vi.stubEnv('BATHYS_MEDIA_DIR', media);
		made = manifests();
	});

	afterAll(() => {
		vi.unstubAllEnvs();
		rmSync(media, { recursive: true, force: true });
	});

	it('lists every picture a page shows, with that page', () => {
		const missing: string[] = [];
		for (const [address, view] of sitePages()) {
			for (const file of new Set(pictured(view))) {
				const listed = made.shown.filter((shown) => shown.record.file === file);
				const here = listed.some((shown) => shown.usedOn.some((on) => on.href === address));
				// The tiles over a catalogue repeat its own cards' pictures.
				if (!here) missing.push(`${address}: ${file}`);
			}
		}
		expect(missing).toEqual([]);
	});

	it('claims no page for a picture that the page does not show', () => {
		const onPage = new Map(sitePages().map(([address, view]) => [address, pictured(view)]));
		const claimed = made.shown.flatMap((shown) =>
			shown.usedOn.flatMap(({ href }) =>
				href && !onPage.get(href)?.includes(shown.record.file) ? [`${href}: ${shown.id}`] : []
			)
		);
		expect(claimed).toEqual([]);
	});

	it('holds our own work apart: every drawing and each picture marked own', () => {
		const own = made.shown.filter((s) => s.from === 'graphics' || 'own' in s.record);
		expect(made.ownWork).toEqual(own);
		expect(own.length).toBeGreaterThan(0);
	});

	it('lists every source a content file cites, once', () => {
		const listed = made.sources.map((source) => source.url);
		expect(new Set(listed).size).toBe(listed.length);
		expect(new Set(listed)).toEqual(citedInFiles());
		for (const source of made.sources) {
			expect(source.citedBy.length, source.url).toBeGreaterThan(0);
			expect(source.kind, source.url).not.toBe('source');
		}
	});
});

describe('manifests in a release', () => {
	afterAll(() => {
		vi.unstubAllEnvs();
		vi.resetModules();
	});

	it('name no piece that a release gives no page', async () => {
		vi.stubEnv('BATHYS_RELEASE', '1');
		vi.resetModules();
		const released = (await import('./manifests')).manifests();
		const held = [
			...featureArticles(),
			...[...scienceSections()]
				.flatMap((section) => section.articles)
				.map((id) => scienceArticle(id)!)
		]
			.filter((piece) => !piece.reviewed)
			.map((piece) => piece.title);
		const named = [
			...released.shown.flatMap((shown) => shown.usedOn),
			...released.sources.flatMap((source) => source.citedBy)
		].map((page) => page.title);

		expect(named.filter((title) => held.includes(title))).toEqual([]);
	}, 60_000);
});
