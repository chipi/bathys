import type { ComponentProps } from 'svelte';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Section from '#lib/components/science/Section.svelte';
import { edit, fixtureContent, removeCopies } from '../../../tests/fixtures/content-copy';

vi.mock('$app/env', () => ({ building: true }));

afterEach(() => {
	removeCopies();
	vi.unstubAllGlobals();
	vi.resetModules();
});

const LESSON = 'A made-up lesson nobody may miss.';
const SOURCE = 'https://example.org/the-lesson';
const REVIEW = { on: '2026-01-02', file: 'test-review.md' };

async function build(release: boolean, reviewed: false | typeof REVIEW) {
	const root = fixtureContent();
	edit(root, 'science-section/light.json', (section) => {
		Object.assign(section, {
			opener: [LESSON, 'Its second paragraph.'],
			reviewed,
			sources: [{ id: 's1', label: 'The lesson’s source', url: SOURCE }]
		});
	});
	edit(root, 'science-article/test-light.json', (article) => {
		Object.assign(article, { reviewed: REVIEW });
	});
	vi.stubEnv('BATHYS_RELEASE', release ? '1' : '');
	vi.stubGlobal('__BATHYS_RELEASE__', release);
	vi.resetModules();

	const views = await import('./views.server');
	const { documents } = await import('#lib/server/search-index.ts');
	const { manifests } = await import('#lib/server/manifests.ts');
	const section = views.sectionView('light')!;
	const props = { section } as ComponentProps<typeof Section>;
	return {
		section,
		html: render(Section, { props }).body,
		inTree: views.scienceTree().find((s) => s.href === '/science/light')!.opener,
		instruments: views.landingLinks().instruments.map((i) => i.href),
		searched: JSON.stringify(documents()),
		cited: manifests().sources.map((source) => source.url)
	};
}

function printed(page: Awaited<ReturnType<typeof build>>) {
	expect(page.html).toContain(LESSON);
	expect(page.inTree).toBe(true);
	expect(page.instruments).toContain('/science/light');
	expect(page.searched).toContain(LESSON);
	expect(page.cited).toContain(SOURCE);
}

describe('a section’s first lesson with no recorded review', () => {
	it('is printed while the content is being written', async () => {
		printed(await build(false, false));
	}, 60_000);

	it('is printed nowhere by a release, and the section still lists its articles', async () => {
		const page = await build(true, false);

		expect(page.section.opener).toBeNull();
		expect(page.html).not.toContain(LESSON);
		expect(page.html).not.toContain('sci-101');
		expect(page.section.rows.length).toBeGreaterThan(0);
		for (const row of page.section.rows) expect(page.html).toContain(row.href!);
		expect(page.inTree).toBe(false);
		expect(page.instruments).not.toContain('/science/light');
		expect(page.searched).not.toContain(LESSON);
		expect(page.cited).not.toContain(SOURCE);
	}, 60_000);
});

describe('a section’s first lesson with a recorded review', () => {
	it('is printed by a release', async () => {
		printed(await build(true, REVIEW));
	}, 60_000);
});
