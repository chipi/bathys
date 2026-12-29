import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Explainer from '#lib/components/science/Explainer.svelte';
import Chapter from '#lib/components/stories/Chapter.svelte';
import { served } from '#lib/components/atlas/routes.ts';
import { atlas } from '#lib/strings/atlas.ts';
import { data as words } from '#lib/strings/data.ts';
import { fixtureContent, removeCopies } from '../../tests/fixtures/content-copy';
import StoryPage from './stories/[id]/+page.svelte';

vi.mock('$app/env', () => ({ building: false }));
afterEach(() => {
	removeCopies();
	vi.resetModules();
});

function site() {
	const root = fixtureContent();
	const media = join(root, '_media');
	const records: Record<string, { file: string }> = JSON.parse(
		readFileSync(join(root, 'pictures.json'), 'utf8')
	);
	for (const { file } of Object.values(records)) {
		mkdirSync(dirname(join(media, file)), { recursive: true });
		writeFileSync(join(media, file), '');
	}
	vi.stubEnv('BATHYS_MEDIA_DIR', media);
	return records;
}

const opensAtFullSize = (html: string, file: string) => {
	expect(html).toContain(`href="/media/${file}" target="_blank"`);
	expect(html).toContain(`aria-label="${atlas.panel.mapFull}"`);
};

async function storyChapters() {
	const { page, toldStory } = await import('./stories/views.server');
	return page(toldStory('test-story')!).chapters;
}

describe('a chart drawn as a picture', () => {
	it('stands in the chapter of a story that names it, and opens at full size', async () => {
		const records = site();
		const [first, last] = await storyChapters();

		const html = render(Chapter, {
			props: { chapter: first, verdicts: [], onEvidence: () => {} }
		}).body;
		opensAtFullSize(html, records['test-chart'].file);
		expect(html).toContain('Chart by Bathys.');
		expect(last.figure).toBeUndefined();
	});

	// The pages' own tests run with no picture files, so only here does a story page link to one.
	it('adds to a story page no link but to a page or to a picture the page shows', async () => {
		const records = site();
		const { load } = await import('./stories/[id]/+page.server');
		const data = await load({ params: { id: 'test-story' } } as Parameters<typeof load>[0]);
		const html = render(StoryPage, { props: { data: data as never } }).body;

		const inside = [...html.matchAll(/href="(\/[^"#?]*)/g)].map((found) => found[1]);
		expect(inside).toContain(`/media/${records['test-chart'].file}`);
		for (const address of inside) {
			if (address.startsWith('/media/')) expect(html).toContain(`src="${address}"`);
			else expect(served(address), address).toBe(address);
		}
	});

	it('opens at full size as the third figure of a science article', async () => {
		const records = site();
		const { articleView } = await import('./science/views.server');
		const figure = articleView('temperature', 'test-sst')!.parts.find(
			(part) => part.h === 'A list'
		)!.figure;
		if (figure?.type !== 'explainer') throw new Error('no figure');

		opensAtFullSize(render(Explainer, { props: { figure } }).body, records['test-chart'].file);
	});

	it('is credited as a chart, not as a generated illustration', async () => {
		site();
		const { load: credits } = await import('./credits/+page.server');
		const listed = (await credits({} as never)) as {
			sections: { id: string; items: { usedOn: { href: string | null }[] }[] }[];
		};
		const charts = listed.sections.find((section) => section.id === 'bathys-charts')!;
		const on = charts.items.flatMap((item) => item.usedOn.map((page) => page.href));
		expect(on).toContain('/stories/test-story');

		const { load: colophon } = await import('./colophon/+page.server');
		const shelf = (await colophon({} as never)) as {
			sections: { id: string; items: { name: string }[] }[];
		};
		const named = shelf.sections.find((section) => section.id === 'profiles-and-charts')!;
		expect(named.items.map((item) => item.name)).toContain(words.colophon.dataCharts.name);
	});
});
