import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { contentDir } from '#roots';

const CONTENT = contentDir();

vi.mock('$app/env', () => ({ building: true }));

const REVIEW = { on: '2026-12-25', file: 'review.md' };
let root: string;

function change(path: string, changes: object) {
	const file = join(root, path);
	writeFileSync(
		file,
		JSON.stringify({ ...JSON.parse(readFileSync(file, 'utf8')), ...changes }, null, '\t')
	);
}

// Content of our own, so that a review recorded in the real files changes nothing here.
beforeAll(() => {
	root = mkdtempSync(join(tmpdir(), 'release-content-'));
	cpSync(CONTENT, root, { recursive: true });
	change('feature-article/blue-whales.json', { reviewed: REVIEW });
	change('feature-article/gray-whales.json', { reviewed: false });
	change('science-article/sst.json', { reviewed: REVIEW });
});

afterAll(() => {
	vi.unstubAllEnvs();
	rmSync(root, { recursive: true });
});

async function build(release: boolean) {
	vi.stubEnv('BATHYS_CONTENT_DIR', root);
	vi.stubEnv('BATHYS_RELEASE', release ? '1' : '');
	vi.resetModules();
	const science = await import('./science/views.server');
	const story = await import('./atlas/[kind]/[id]/story/+page.server');
	const { served } = await import('#lib/components/atlas/routes.ts');
	const pages = (await story.entries()).map((e) => e.id);
	const open = (id: string) =>
		story.load({ params: { kind: 'place', id } } as Parameters<typeof story.load>[0]);
	const view = (id: string) => (open(id) as { view: { more: { href: string }[] } }).view;
	return { science, pages, open, view, served };
}

const planned = () => {
	const section = JSON.parse(readFileSync(join(root, 'science-section/temperature.json'), 'utf8'));
	const found = (section.articles as string[])
		.map((id) => JSON.parse(readFileSync(join(root, `science-article/${id}.json`), 'utf8')))
		.find((article) => article.state === 'planned');
	return found as { id: string; title: string };
};

describe('while the content is being written', () => {
	it('lists a planned article and gives an unreviewed feature article its page', async () => {
		const { science, pages, view, served } = await build(false);
		const titles = science.sectionView('temperature')!.rows.map((row) => row.title);

		expect(titles).toContain(planned().title);
		expect(pages).toContain('gray-whales');
		expect(pages).toContain('blue-whales');
		expect(view('blue-whales').more.map((m) => m.href)).toContain('/atlas/place/gray-whales/story');
		expect(served('/atlas/place/gray-whales/story')).not.toBeNull();
	}, 60_000);
});

describe('a release', () => {
	it('leaves a planned article off its section page and out of "go on reading"', async () => {
		const { science } = await build(true);
		const section = science.sectionView('temperature')!;

		expect(section.rows.map((row) => row.title)).not.toContain(planned().title);
		expect(section.rows.length).toBeGreaterThan(0);
		expect(section.rows.every((row) => row.href)).toBe(true);
		expect(science.articleView('temperature', 'sst')!.more.every((m) => m.href)).toBe(true);
	}, 60_000);

	it('makes no page for an unreviewed feature article and links to none', async () => {
		const { pages, open, view, served } = await build(true);

		expect(pages).toContain('blue-whales');
		expect(pages).not.toContain('gray-whales');
		expect(() => open('gray-whales')).toThrow();
		expect(view('blue-whales').more.map((m) => m.href)).not.toContain(
			'/atlas/place/gray-whales/story'
		);
		expect(served('/atlas/place/gray-whales/story')).toBeNull();
		expect(served('/atlas/place/blue-whales/story')).not.toBeNull();
	}, 60_000);
});
