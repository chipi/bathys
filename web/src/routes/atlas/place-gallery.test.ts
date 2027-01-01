import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import EntryPanel from '#lib/components/atlas/EntryPanel.svelte';
import { edit, fixtureContent, removeCopies } from '../../../tests/fixtures/content-copy';

vi.mock('$app/env', () => ({ building: false }));
afterEach(() => {
	removeCopies();
	vi.resetModules();
});

const MAIN = '/media/img/sample/diver.png';
const BOW = '/media/img/sample/wreck-bow.png';
const HOLD = '/media/img/sample/wreck-hold.png';
// A photograph shown by permission says so after its licence.
const DIVER =
	'Photo © A Sample Diver · All rights reserved, shown with the photographer’s permission';

// The sample with its picture files, less the ones named.
function site(...missing: string[]) {
	const root = fixtureContent();
	const media = join(root, '_media');
	for (const name of ['pictures', 'graphics']) {
		const records = JSON.parse(readFileSync(join(root, `${name}.json`), 'utf8'));
		for (const { file } of Object.values(records) as { file: string }[]) {
			mkdirSync(dirname(join(media, file)), { recursive: true });
			writeFileSync(join(media, file), '');
		}
	}
	for (const file of missing) rmSync(join(media, file));
	vi.stubEnv('BATHYS_MEDIA_DIR', media);
	return root;
}

async function panel(id: string) {
	const { entryView } = await import('./views.server');
	const view = entryView('place', id);
	const html = render(EntryPanel, {
		props: { entry: view.entry, links: view.links, pictures: view.pictures, closeHref: '/atlas' }
	}).body.replace(/<!--.*?-->/gs, '');
	const section = html.slice(html.indexOf('id="section-pictures"')).split('</section>')[0];
	return {
		view,
		html,
		figure: html.match(/<figure class="cp-fig[^"]*">.*?<\/figure>/s)![0],
		thumbnails: section.match(/<button\b/g)?.length ?? 0
	};
}

describe('a place with a gallery', () => {
	it('shows its pic first and then its gallery, each with its own caption and credit', async () => {
		site();
		const { view, thumbnails, html } = await panel('test-wreck');

		expect(view.pictures.map(({ src, title, credit }) => [src, title, credit])).toEqual([
			[MAIN, 'A made-up wreck.', DIVER],
			[BOW, 'The made-up bow.', 'A photographer · CC BY 4.0'],
			[HOLD, 'The made-up hold.', 'A photographer · CC BY 4.0']
		]);
		expect(thumbnails).toBe(3);
		expect(html).toMatch(/id="tab-pictures"[^>]*>\s*Pictures\s*<span class="cp-n">3</);
	});

	it('keeps the main picture and its line', async () => {
		site();
		const { view, figure } = await panel('test-wreck');

		expect(view.entry.frame).toMatchObject({
			src: MAIN,
			credit: `A made-up wreck · ${DIVER}`
		});
		expect(figure).not.toContain(BOW);
	});

	it('shows five at most, the pic and four of its gallery', async () => {
		const root = site();
		edit(root, 'place/test-wreck.json', (entry) =>
			Object.assign(entry, {
				gallery: ['test-wreck-bow-photo', 'test-wreck-hold-photo', 'reef-photo', 'test-ship-deck']
			})
		);
		const { view } = await panel('test-wreck');

		expect(view.pictures).toHaveLength(5);
		expect(view.pictures[0].src).toBe(MAIN);
	});

	it('names the place under each of its pictures on Credits', async () => {
		site();
		const { load } = await import('../credits/+page.server');
		type Section = { items: { key: string; usedOn: { href: string | null }[] }[] };
		const items = (load as unknown as () => { sections: Section[] })().sections.flatMap(
			(section) => section.items
		);

		for (const id of ['test-wreck-bow-photo', 'test-wreck-hold-photo']) {
			const found = items.find((item) => item.key === `pictures-${id}`)!;
			expect(found.usedOn.map((page) => page.href)).toContain('/atlas/place/test-wreck');
		}
	});

	it('gives the share picture where the file of its pic is not there', async () => {
		site('img/sample/diver.png');
		const { load } = await import('./[kind]/[id]/+page.server');
		const data = (await load({ params: { kind: 'place', id: 'test-wreck' } } as never)) as {
			share: { path: string };
		};

		expect(data.share.path).toContain('test-wreck-bow-photo');
	});
});

describe('a place without a gallery', () => {
	it('shows its one picture, as before', async () => {
		site();
		const { view, thumbnails, html } = await panel('test-reef');

		expect(view.pictures.map((one) => one.src)).toEqual(['/media/img/sample/reef.png']);
		expect(view.entry.frame).toMatchObject({ src: view.pictures[0].src });
		expect(thumbnails).toBe(1);
		expect(html).toMatch(/id="tab-pictures"[^>]*>\s*Pictures\s*<span class="cp-n">1</);
	});
});
