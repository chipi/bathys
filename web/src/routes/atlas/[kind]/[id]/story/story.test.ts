import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { served } from '#lib/components/atlas/routes.ts';
import Article from '#lib/components/feature/Article.svelte';
import { drawScale, lengthText } from '#lib/components/feature/scale.ts';
import { runs } from '#lib/components/feature/season.ts';
import type { ArticleView } from '#lib/components/feature/types.ts';
import { getEntry } from '#lib/server/catalogue.ts';
import { featureArticle } from '#lib/server/editorial.ts';
import { feature } from '#lib/strings/index.ts';
import { entryView } from '../../../views.server';
import { entries, load } from './+page.server';
import { articleView, type FeaturePlace } from './view.server';
import { all, CONTENT, first } from '../../../../../../tests/body';

vi.mock('$app/env', () => ({ building: true }));

interface File {
	id: string;
	title: string;
	body: { type: string; text?: string }[];
}

const folder = `${CONTENT}/feature-article`;
const files: File[] = readdirSync(folder).map((name) =>
	JSON.parse(readFileSync(`${folder}/${name}`, 'utf8'))
);
const graphics = JSON.parse(readFileSync(`${CONTENT}/graphics.json`, 'utf8'));

// The article a changed copy is rendered from.
const SOME = files[0].id;

const escaped = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

function view(id: string): ArticleView {
	const data = load({ params: { kind: 'place', id } } as Parameters<typeof load>[0]);
	return (data as { view: ArticleView }).view;
}

const html = (found: ArticleView) => render(Article, { props: { view: found } }).body;

const place = (id: string) => getEntry('place', id) as FeaturePlace;

const fixture = (id: string, changes: object = {}) =>
	articleView({ ...featureArticle(id)!, ...changes }, place(id));

// A media folder that holds an empty file for each record named.
function media(...records: string[]): string {
	const root = mkdtempSync(join(tmpdir(), 'feature-media-'));
	for (const record of records) {
		const file = join(root, graphics[record].file);
		mkdirSync(dirname(file), { recursive: true });
		writeFileSync(file, '');
	}
	vi.stubEnv('BATHYS_MEDIA_DIR', root);
	return root;
}

afterEach(() => vi.unstubAllEnvs());

describe('feature articles', () => {
	it('has one page for each file and no other', async () => {
		const made = await entries();
		expect(made.map((e) => `${e.kind}/${e.id}`).sort()).toEqual(
			files.map((f) => `place/${f.id}`).sort()
		);
		const without = first(
			'place with no feature article',
			all<{ id: string }>('place'),
			(place) => !files.some((file) => file.id === place.id)
		);
		for (const params of [
			{ kind: 'place', id: without.id },
			{ kind: 'asset', id: SOME }
		]) {
			expect(() => load({ params } as Parameters<typeof load>[0])).toThrow();
		}
	});

	it('shows the title and every paragraph and quote in the order of the file', () => {
		for (const file of files) {
			const page = html(view(file.id));
			expect(page).toContain(escaped(file.title));
			let at = 0;
			for (const block of file.body.filter((b) => b.type === 'p' || b.type === 'quote')) {
				const words = block.text!.replace(/\[([^\]]+)\]\([a-z-]+:[a-z0-9-]+\)/g, '$1');
				const next = page.replace(/<[^>]*>/g, '').indexOf(escaped(words), at);
				expect(next, `${file.id}: ${block.text!.slice(0, 40)}`).toBeGreaterThan(-1);
				at = next + 1;
			}
		}
	});

	it('draws the length each place records on one ruler with the diver', () => {
		const sized = files.map((f) => place(f.id)).filter((p) => p.size);
		expect(sized.length).toBeGreaterThan(0);
		for (const found of sized) {
			const root = media(`sil-${found.route}`, 'diver');
			const [length] = found.size!;
			const made = fixture(found.id);
			const block = made.blocks.find((b) => b.type === 'scale');
			if (block?.type !== 'scale') throw new Error(`${found.id}: no scale figure`);
			expect(block.scale.length).toBe(length);
			const at = drawScale(block.scale);
			expect(at.aw / at.dw).toBeCloseTo(length / graphics.diver.length_m);
			expect(Math.max(at.aw, at.dw)).toBeCloseTo(392);
			expect(html(made)).toContain(`${found.size!.at(-1)}, ${lengthText(length)}.`);
			rmSync(root, { recursive: true });
		}
	});

	it('renders no <img> and no <image> for a picture that is not there', () => {
		const root = media();
		for (const file of files) {
			const page = html(fixture(file.id));
			expect(page, file.id).not.toContain('<img');
			expect(page, file.id).not.toContain('<image');
		}
		rmSync(root, { recursive: true });
	});

	it('says it is not reviewed exactly when the file says so', () => {
		expect(html(fixture(SOME, { reviewed: false }))).toContain(feature.notReviewed);
		const done = html(fixture(SOME, { reviewed: { on: '2026-12-25', file: 'review.md' } }));
		expect(done).not.toContain(feature.notReviewed);
		expect(done).toContain('Reviewed on 25 December 2026.');
	});

	it('lists the sources of the place', () => {
		for (const { id } of files) {
			expect(view(id).sources.map((s) => s.url)).toEqual(place(id).sources.map((s) => s.url));
		}
	});

	it('links only to pages that are served, and back to its entry', () => {
		for (const file of files) {
			const links = [...html(view(file.id)).matchAll(/<a [^>]*href="([^"]*)"/g)].map((m) => m[1]);
			expect(links).toContain(`/atlas/place/${file.id}`);
			for (const href of links.filter((l) => !/^https?:/.test(l))) {
				expect(served(href), `${file.id}: ${href}`).toBe(href);
				const [, kind, id] = href.match(/^\/atlas\/([a-z]+)\/([a-z0-9-]+)/) ?? [];
				if (kind) expect(getEntry(kind, id), href).toBeDefined();
			}
		}
	});

	it('is linked from the entry of its place', () => {
		for (const file of files) {
			const hrefs = entryView('place', file.id).links.flatMap((group) =>
				group.items.map((item) => item.href)
			);
			expect(hrefs, file.id).toContain(`/atlas/place/${file.id}/story`);
		}
	});

	it('splits a phase that runs over New Year', () => {
		expect(runs([11, 12, 1])).toEqual([
			[1, 1],
			[11, 12]
		]);
	});
});
