import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { ComponentProps } from 'svelte';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AssetSheet from '#lib/components/atlas/AssetSheet.svelte';
import EntryCard from '#lib/components/atlas/EntryCard.svelte';
import EntryPanel from '#lib/components/atlas/EntryPanel.svelte';
import LinkedEntries from '#lib/components/atlas/LinkedEntries.svelte';
import PlaceRegions from '#lib/components/atlas/PlaceRegions.svelte';
import GlobeCard from '#lib/components/globe/Card.svelte';
import { edit, fixtureContent, removeCopies } from '../../../tests/fixtures/content-copy';

vi.mock('$app/env', () => ({ building: false }));
afterEach(() => {
	removeCopies();
	vi.resetModules();
});

type Records = Record<string, Record<string, unknown>>;

const LABEL = 'Bathys illustration';
const NOTE = 'Bathys illustration of a made-up fish. A drawing, not a photograph.';

const noted = (note: string) => ({
	'graphics.json': (records: Records) => {
		records['plate-fish'].note = note;
	}
});

const ours = {
	'pictures.json': (records: Records) => {
		records['sample-diver-photo'].author_or_credit = 'Bathys illustration, not a photograph';
	}
};

async function atlas(changes: Record<string, (document: Records) => void> = {}) {
	const root = fixtureContent();
	const media = join(root, '_media');
	for (const list of ['pictures.json', 'graphics.json']) {
		const records = JSON.parse(readFileSync(join(root, list), 'utf8'));
		for (const { file } of Object.values(records) as { file: string }[]) {
			mkdirSync(dirname(join(media, file)), { recursive: true });
			writeFileSync(join(media, file), '');
		}
	}
	vi.stubEnv('BATHYS_MEDIA_DIR', media);
	for (const [file, change] of Object.entries(changes)) {
		edit(root, file, change as (document: Record<string, never>) => void);
	}
	return import('./views.server');
}

type Views = Awaited<ReturnType<typeof atlas>>;

const clean = (html: string) => html.replace(/<!--.*?-->/gs, '');
const times = (html: string, words: string) => html.split(words).length - 1;

function card(views: Views, kind: 'place' | 'species', id: string) {
	const found = views.catalogueCards(kind).find((one) => one.id === id)!;
	return clean(render(EntryCard, { props: { card: found } }).body);
}

function figure(views: Views, kind: 'place' | 'species', id: string) {
	const { entry, links, pictures } = views.entryView(kind, id);
	const html = clean(
		render(EntryPanel, { props: { entry, links, pictures, closeHref: '/' } }).body
	);
	return html.match(/<figure class="cp-fig[^"]*">.*?<\/figure>/s)![0];
}

describe('a drawing as an entry’s picture', () => {
	it('carries the label on its card, and a photograph does not', async () => {
		const views = await atlas();

		expect(times(card(views, 'species', 'test-fish'), LABEL)).toBe(1);
		expect(times(card(views, 'place', 'test-wreck'), '<img')).toBe(1);
		expect(card(views, 'place', 'test-wreck')).not.toContain(LABEL);
	});

	it('is labelled where its file is a picture record that says it is our illustration', async () => {
		const views = await atlas(ours);

		expect(card(views, 'place', 'test-wreck')).toContain('Bathys illustration · CC BY 4.0');
	});

	it('prints its note once in the panel, with the illustration named once', async () => {
		const found = figure(await atlas(noted(NOTE)), 'species', 'test-fish');

		expect(times(found, NOTE)).toBe(1);
		expect(times(found, LABEL)).toBe(1);
		expect(times(found, 'CC BY 4.0')).toBe(1);
	});

	it('is labelled under a note that does not say whose it is', async () => {
		const found = figure(await atlas(noted('A made-up fish.')), 'species', 'test-fish');

		expect(times(found, 'A made-up fish.')).toBe(1);
		expect(times(found, 'Bathys illustration · CC BY 4.0')).toBe(1);
	});

	it('leaves the panel of a photograph without a note', async () => {
		const found = figure(await atlas(), 'place', 'test-wreck');

		expect(found).not.toContain('cp-note');
		expect(found).not.toContain(LABEL);
	});

	it('is labelled in the views by region and by sheet, and among linked entries', async () => {
		const views = await atlas(ours);
		const places = views.catalogueCards('place').filter((one) => one.id === 'test-wreck');
		const assets = views.catalogueCards('asset');
		const standIn = assets.filter((one) => one.frame?.type === 'picture' && one.frame.standIn);

		expect(times(render(PlaceRegions, { props: { cards: places } }).body, LABEL)).toBe(1);
		expect(standIn.length).toBeGreaterThan(0);
		expect(times(render(AssetSheet, { props: { cards: standIn } }).body, LABEL)).toBe(
			standIn.length
		);
		const links = [
			{
				heading: 'Linked',
				style: 'cards' as const,
				items: [{ key: 'a', name: 'A', href: '/', kind: 'asset', frame: standIn[0].frame }]
			}
		];
		expect(times(render(LinkedEntries, { props: { links } }).body, LABEL)).toBe(1);
	});

	it('is labelled on the card over the Globe', async () => {
		await atlas(ours);
		const { load } = await import('../globe/+page.server');
		const { points } = (load as () => { points: ComponentProps<typeof GlobeCard>['point'][] })();
		const shown = (id: string) => {
			const point = points.find((one) => one.id === id)!;
			return render(GlobeCard, { props: { point, onclose: () => {} } }).body;
		};

		expect(times(shown('test-wreck'), LABEL)).toBe(1);
		expect(shown('test-reef')).not.toContain(LABEL);
	});
});
