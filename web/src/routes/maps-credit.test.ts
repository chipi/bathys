import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Explainer from '#lib/components/science/Explainer.svelte';
import { atlas } from '#lib/strings/atlas.ts';
import { data as words } from '#lib/strings/data.ts';
import { edit, fixtureContent, removeCopies } from '../../tests/fixtures/content-copy';

vi.mock('$app/env', () => ({ building: false }));
afterEach(() => {
	removeCopies();
	vi.resetModules();
});

type Records = Record<string, { file: string; map?: true }>;

// The sample with its files; `change` edits the copy first.
function site(change: (root: string) => void = () => {}) {
	const root = fixtureContent();
	change(root);
	const media = join(root, '_media');
	const records: Records = JSON.parse(readFileSync(join(root, 'pictures.json'), 'utf8'));
	for (const { file } of Object.values(records)) {
		mkdirSync(dirname(join(media, file)), { recursive: true });
		writeFileSync(join(media, file), '');
	}
	vi.stubEnv('BATHYS_MEDIA_DIR', media);
	return records;
}

const without = (root: string) => {
	for (const file of ['place/test-seamount', 'place/test-ridge', 'mission/test-expedition']) {
		edit(root, `${file}.json`, (document) => delete (document as Record<string, unknown>).maps);
	}
	// A figure's plan is a map too.
	edit(root, 'interactive/test-dive.json', (document) =>
		Object.assign((document as unknown as { plan: object }).plan, {
			picture: 'test-expedition-photo'
		})
	);
};

async function credits() {
	const { load } = await import('./credits/+page.server');
	return (load as () => { thanks: { data: string[] } })();
}

async function colophon() {
	const { load } = await import('./colophon/+page.server');
	type Section = { id: string; items: { made: string; on: { href: string | null }[] }[] };
	return (load as () => { sections: Section[] })().sections.find((s) => s.id === 'maps');
}

describe('the maps on the pages for credits', () => {
	it('name both sources of their data and say they are drawn by code', async () => {
		site();

		const { data } = (await credits()).thanks;
		expect(data).toContain(words.credits.thanks.coast);
		expect(data).toContain(words.credits.thanks.relief);
		const [item] = (await colophon())!.items;
		expect(item.made).toBe(words.colophon.maps.made);
		expect(item.on.map((page) => page.href)).toContain('/atlas/place/test-seamount');
	});

	it('say nothing of a map where none is shown', async () => {
		site(without);

		const { data } = (await credits()).thanks;
		expect(data).toContain(words.credits.thanks.coast);
		expect(data).not.toContain(words.credits.thanks.relief);
		expect(await colophon()).toBeUndefined();
	});
});

describe('a science figure', () => {
	// A figure of a sample article that names a picture record.
	const named = (picture: string) => (root: string) =>
		edit(root, 'science-article/test-sst.json', (document) => {
			const article = document as unknown as {
				figs: object;
				parts: { fig?: string }[];
			};
			article.figs = {
				made: { picture, alt: 'A made-up figure.', marks: [], keys: [], caption: 'Made up.' }
			};
			for (const part of article.parts) delete part.fig;
			article.parts[0].fig = 'made';
		});

	async function figure(picture: string) {
		const records = site(named(picture));
		const { articleView } = await import('./science/views.server');
		const found = articleView('temperature', 'test-sst')!.parts[0].figure;
		if (found?.type !== 'explainer') throw new Error('no figure');
		const html = render(Explainer, { props: { figure: found } }).body;
		return { html, record: records[picture] };
	}

	it('links a map to its full size', async () => {
		const { html, record } = await figure('test-locator-map');

		expect(html).toContain(`href="/media/${record.file}" target="_blank"`);
		expect(html).toContain(`aria-label="${atlas.panel.mapFull}"`);
	});

	it('links no other picture', async () => {
		const { html } = await figure('reef-photo');

		expect(html).toContain('<img');
		expect(html).not.toContain('<a class="sa-full-map');
		expect(html).not.toContain(atlas.panel.mapFull);
	});
});
