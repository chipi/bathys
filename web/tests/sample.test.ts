// What the made-up sample is there to show (sample/README.md). These hold the sample by its own
// names, so they run on it whatever body of content the rest of the suite runs on.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { findMarks, textRuns, type Tree } from '#lib/lens.ts';
import { fixtureContent, removeCopies } from './fixtures/content-copy';

vi.mock('$app/env', () => ({ building: true }));

afterEach(() => {
	removeCopies();
	vi.resetModules();
});

async function site(release: boolean) {
	fixtureContent();
	vi.stubEnv('BATHYS_RELEASE', release ? '1' : '');
	vi.resetModules();
	const science = await import('../src/routes/science/views.server');
	const stories = await import('../src/routes/stories/views.server');
	const features = await import('../src/routes/atlas/[kind]/[id]/story/+page.server');
	const search = await import('#lib/server/search-index.ts');
	const rows = science.sectionView('temperature')!.rows.map((row) => row.title);
	return {
		rows,
		articles: science.fullArticles().map((one) => one.article),
		stories: stories.told().map((one) => one.id),
		features: (await features.entries()).map((one) => one.id),
		pages: search.documents().map((one) => one.h)
	};
}

describe('a release of the sample', () => {
	const HIDDEN = [
		'/science/temperature/draft-unreviewed',
		'/stories/draft-story',
		'/atlas/place/test-now/story'
	];

	it('shows the unfinished pieces while the content is being written', async () => {
		const found = await site(false);

		expect(found.rows).toContain('Test currents, planned');
		expect(found.articles).toContain('draft-unreviewed');
		expect(found.stories).toContain('draft-story');
		expect(found.features).toContain('test-now');
		for (const address of HIDDEN) expect(found.pages).toContain(address);
	});

	it('hides the unreviewed pieces and the planned article', async () => {
		const found = await site(true);

		expect(found.rows).toContain('Test surface warmth');
		expect(found.rows).not.toContain('Test currents, planned');
		expect(found.rows).not.toContain('Test draft that no reviewer read');
		expect(found.articles).not.toContain('draft-unreviewed');
		expect(found.stories).not.toContain('draft-story');
		expect(found.features).not.toContain('test-now');
		for (const address of HIDDEN) expect(found.pages).not.toContain(address);
	});
});

describe('the pictures of the sample', () => {
	it('give a record whose file is not there no address', async () => {
		const root = fixtureContent();
		mkdirSync(join(root, '_media', 'img', 'sample'), { recursive: true });
		writeFileSync(join(root, '_media', 'img', 'sample', 'reef.png'), '');
		vi.stubEnv('BATHYS_MEDIA_DIR', join(root, '_media'));
		const { picture } = await import('#lib/server/media.ts');

		expect(picture('reef-photo')?.src).toBe('/media/img/sample/reef.png');
		expect(picture('test-agency-photo')).toMatchObject({ src: null });
	});
});

describe('a Lens pattern of the sample', () => {
	const tree: Tree<string> = {
		tag: () => null,
		attribute: () => null,
		text: (node) => node,
		children: () => [],
		unseen: () => false
	};

	it('matches the word and not a longer word that begins with it', async () => {
		fixtureContent();
		const { lensNotes } = await import('../src/routes/lens/list.server');
		const notes = lensNotes();
		const marked = (text: string) =>
			findMarks(
				textRuns(text, tree).map((run) => run.text),
				notes
			).map((hit) => notes[hit.note].id);

		expect(marked('An eddy turns.')).toContain('gl-eddy');
		expect(marked('The Eddystone light.')).not.toContain('gl-eddy');
	});
});
