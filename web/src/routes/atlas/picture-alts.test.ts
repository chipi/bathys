import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import EntryCard from '#lib/components/atlas/EntryCard.svelte';
import EntryPanel from '#lib/components/atlas/EntryPanel.svelte';
import { atlas } from '#lib/strings/atlas.ts';
import { edit, fixtureContent, removeCopies } from '../../../tests/fixtures/content-copy';

vi.mock('$app/env', () => ({ building: false }));
afterEach(() => {
	removeCopies();
	vi.resetModules();
});

const SEEN = 'A made-up reef with a made-up fish over it.';

// The sample with its picture files, and a description on the reef photograph.
async function site() {
	const root = fixtureContent();
	const media = join(root, '_media');
	for (const name of ['pictures', 'graphics']) {
		const records = JSON.parse(readFileSync(join(root, `${name}.json`), 'utf8'));
		for (const { file } of Object.values(records) as { file: string }[]) {
			mkdirSync(dirname(join(media, file)), { recursive: true });
			writeFileSync(join(media, file), '');
		}
	}
	vi.stubEnv('BATHYS_MEDIA_DIR', media);
	edit(root, 'pictures.json', (records) => Object.assign(records['reef-photo'], { alt: SEEN }));
	edit(root, 'asset/test-sub.json', (entry) =>
		Object.assign(entry, { gallery: ['reef-photo', 'plate-fish'] })
	);
	return root;
}

const tags = (html: string, name: string) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'g')) ?? [];

describe('the description a picture record carries', () => {
	it('is read where the picture is looked at, and not where a card names the thing', async () => {
		const root = await site();
		// An asset's own picture is the record under its id.
		edit(root, 'pictures.json', (records) =>
			Object.assign(records, { 'test-sub': records['reef-photo'] })
		);
		const { entryView, catalogueCards } = await import('./views.server');
		const view = entryView('asset', 'test-sub');
		const panel = render(EntryPanel, {
			props: { entry: view.entry, links: view.links, pictures: view.pictures, closeHref: '/atlas' }
		}).body;
		const card = catalogueCards('asset').find((one) => one.id === 'test-sub')!;
		const listed = render(EntryCard, { props: { card } }).body;

		expect(tags(panel, 'img').find((tag) => tag.includes('cp-img'))).toContain(`alt="${SEEN}"`);
		expect(tags(listed, 'img')[0]).toContain(`alt="${card.name}"`);
		expect(listed).not.toContain(SEEN);
	});

	it('is the gallery picture’s own, and names its thumbnail’s button apart from the rest', async () => {
		await site();
		const { entryView } = await import('./views.server');
		const view = entryView('asset', 'test-sub');
		const panel = render(EntryPanel, {
			props: { entry: view.entry, links: view.links, pictures: view.pictures, closeHref: '/atlas' }
		}).body;

		expect(view.pictures.map((one) => one.alt)).toContain(SEEN);
		expect(panel).toContain(`aria-label="${atlas.panel.showPicture(SEEN)}"`);
		// A drawing has no description of its own yet: it keeps what names it.
		expect(view.pictures.every((one) => one.alt)).toBe(true);
	});

	it('gives way to the words a piece wrote for the place it shows the picture', async () => {
		await site();
		const { photo } = await import('./[kind]/[id]/story/view.server');

		expect(photo('reef-photo')!.alt).toBe(SEEN);
		expect(photo('reef-photo', 'Written for here.')!.alt).toBe('Written for here.');
	});
});

describe('the caption a photograph carries', () => {
	const SHOWS = 'The made-up quay, ten years after.';

	async function panelOf(kind: 'asset' | 'mission' | 'organization', id: string, picture: string) {
		const root = await site();
		edit(root, 'pictures.json', (records) => Object.assign(records[picture], { caption: SHOWS }));
		const { entryView } = await import('./views.server.ts');
		return entryView(kind, id).entry.frame;
	}

	it('opens the line under the picture of an expedition and of an organization', async () => {
		for (const [kind, id] of [
			['mission', 'test-expedition'],
			['organization', 'test-agency']
		] as const) {
			expect(await panelOf(kind, id, `${id}-photo`)).toMatchObject({
				credit: expect.stringMatching(/^The made-up quay, ten years after · /)
			});
		}
	});

	it('is not under a ship, which is what its picture shows', async () => {
		const frame = await panelOf('asset', 'test-ship', 'test-ship');
		expect(JSON.stringify(frame)).not.toContain('The made-up quay');
	});
});
