import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import EntryPanel from '#lib/components/atlas/EntryPanel.svelte';
import { atlas as strings } from '#lib/strings/atlas.ts';
import { fixtureContent, removeCopies } from '../../../tests/fixtures/content-copy';

vi.mock('$app/env', () => ({ building: false }));
afterEach(() => {
	removeCopies();
	vi.resetModules();
});

const words = strings.panel;

// The sample, with a file for every picture but those whose name says it is missing.
async function site() {
	const root = fixtureContent();
	const media = join(root, '_media');
	const records: Record<
		string,
		{ file: string; alt?: string; caption?: string; narrow?: { file: string } }
	> = JSON.parse(readFileSync(join(root, 'pictures.json'), 'utf8'));
	for (const { file } of Object.values(records).flatMap((one) =>
		one.narrow ? [one, one.narrow] : [one]
	)) {
		if (file.includes('missing-')) continue;
		mkdirSync(dirname(join(media, file)), { recursive: true });
		writeFileSync(join(media, file), '');
	}
	vi.stubEnv('BATHYS_MEDIA_DIR', media);
	const views = await import('./views.server');
	const { manifests } = await import('#lib/server/manifests.ts');
	return { records, views, manifests };
}

const clean = (html: string) => html.replace(/<!--.*?-->/gs, '');

async function panel(kind: 'place' | 'mission', id: string) {
	const made = await site();
	const { entry, links, pictures } = made.views.entryView(kind, id);
	const html = clean(
		render(EntryPanel, { props: { entry, links, pictures, closeHref: '/' } }).body
	);
	const figures = html.match(/<figure class="cp-map[ "].*?<\/figure>/gs) ?? [];
	return { ...made, entry, html, figures };
}

describe('the map of an entry', () => {
	it('is shown whole in the overview, linked to its file, with its caption and credit', async () => {
		const { records, html, figures } = await panel('place', 'test-seamount');
		const record = records['test-locator-map'];

		expect(figures).toHaveLength(1);
		const [map] = figures;
		expect(map).toContain(
			`<a href="/media/${record.file}" target="_blank" rel="noopener external"`
		);
		// The link is named by its words and described by the picture's text.
		expect(map).toContain(`aria-label="${words.mapFull}"`);
		const described = map!.match(/aria-describedby="([^"]+)"/)![1];
		expect(map).toContain(`<img id="${described}"`);
		expect(map).toContain(`alt="${record.alt}"`);
		expect(map).toContain(words.mapFull);
		expect(map).toContain(record.caption);
		expect(map).toContain('Bathys · CC BY 4.0');
		// The frame of a photograph would cut its title and its edges.
		expect(map).not.toContain('cp-img');
		const overview = html.slice(
			html.indexOf('id="section-overview"'),
			html.indexOf('id="section-pictures"')
		);
		expect(overview).toContain(map);
	});

	it('has its narrow file offered to a phone, and the wide one linked', async () => {
		const { records, figures } = await panel('place', 'test-seamount');
		const record = records['test-locator-map'];
		const [map] = figures;

		expect(map).toMatch(
			new RegExp(`<source media="\\(max-width: 599px\\)" srcset="/media/${record.narrow!.file}"`)
		);
		expect(map).toContain(`<a href="/media/${record.file}"`);
		// Rendered for a wide screen: the record's own text.
		expect(map).toContain(`alt="${record.alt}"`);
	});

	it('offers a phone nothing of its own where the record has no narrow file', async () => {
		const { figures } = await panel('mission', 'test-expedition');

		expect(figures[0]).toContain('<img');
		expect(figures[0]).not.toContain('<source');
	});

	it('is not the entry’s picture and is in no gallery', async () => {
		const { records, entry, views } = await panel('place', 'test-seamount');
		const src = `/media/${records['test-locator-map'].file}`;
		const { pictures } = views.entryView('place', 'test-seamount');

		expect(entry.frame).not.toMatchObject({ src });
		expect(pictures.map((one) => one.src)).not.toContain(src);
	});

	it('stands in the order the entry names, and says so where a file is missing', async () => {
		const { records, figures } = await panel('mission', 'test-expedition');
		const [track, section] = [records['test-track-map'], records['test-section-map']];

		expect(figures).toHaveLength(2);
		expect(figures[0]).toContain(`/media/${track.file}`);
		expect(figures[1]).toContain(words.mapGone);
		expect(figures[1]).toContain(`>${section.alt}</p>`);
		expect(figures[1]).toContain(section.caption);
		expect(figures[1]).not.toContain('<img');
		expect(figures[1]).not.toContain('<a ');
	});

	it('leaves no region on an entry without one', async () => {
		const { html, figures } = await panel('place', 'test-wreck');

		expect(figures).toEqual([]);
		expect(html).not.toContain('cp-map');
	});

	it('is credited as used on the entry that names it, and under maps of our own', async () => {
		const { manifests } = await site();
		const { sourceOf } = await import('#lib/server/credit-groups.ts');
		const shown = manifests().ownWork.find((one) => one.id === 'test-locator-map');

		expect(sourceOf(shown!).id).toBe('bathys-maps');

		expect(shown?.usedOn.map((page) => page.href)).toEqual(['/atlas/place/test-seamount']);
	});
});
