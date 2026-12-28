import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { ComponentProps } from 'svelte';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Feature from '#lib/components/feature/Article.svelte';
import Science from '#lib/components/science/Article.svelte';
import Story from './stories/[id]/+page.svelte';
import { edit, fixtureContent, removeCopies } from '../../tests/fixtures/content-copy';

vi.mock('$app/env', () => ({ building: false }));
afterEach(() => {
	removeCopies();
	vi.resetModules();
});

type Records = Record<string, Record<string, unknown>>;

function content(files: Record<string, (document: Records) => void> = {}) {
	const root = fixtureContent();
	const media = join(root, '_media');
	for (const name of ['reef', 'feature-test-open', 'science-test-open', 'story-test-open']) {
		const file = join(media, `img/sample/${name}.png`);
		mkdirSync(dirname(file), { recursive: true });
		writeFileSync(file, '');
	}
	vi.stubEnv('BATHYS_MEDIA_DIR', media);
	for (const [file, change] of Object.entries(files)) {
		edit(root, file, change as (document: Record<string, never>) => void);
	}
}

const record = (id: string, fields: object) => (records: Records) => {
	Object.assign(records[id], fields);
};

const text = (html: string) =>
	html
		.replace(/<[^>]*>/g, '')
		.replace(/\s+/g, ' ')
		.trim();

const labels = (html: string) => text(html).split('Bathys illustration').length - 1;

async function feature(changes: object = {}) {
	const { articleView } = await import('./atlas/[kind]/[id]/story/view.server');
	const { featureArticle } = await import('#lib/server/editorial.ts');
	const { getEntry } = await import('#lib/server/catalogue.ts');
	const view = articleView(
		{ ...featureArticle('test-range')!, ...changes },
		getEntry('place', 'test-range') as never
	);
	const html = render(Feature, { props: { view } }).body.replace(/<!--.*?-->/gs, '');
	const open = html.slice(0, html.indexOf('</header>'));
	const credit = open.match(/<p class="ft-credit[^"]*">(.*?)<\/p>/s)?.[1] ?? '';
	return { view, html, open, credit: text(credit) };
}

describe('the opener of a feature article that is a drawing', () => {
	it('shows the record’s caption, names the illustration once and keeps its focal point', async () => {
		content();
		const { open, credit } = await feature();

		expect(credit).toBe('Bathys illustration of a made-up range. Drawn from nothing.');
		expect(open).toContain('alt="A made-up drawing of a made-up range."');
		expect(open).toContain('object-position: 70% 30%');
	});

	it('is labelled when its caption does not say whose it is', async () => {
		content({ 'graphics.json': record('feature-test-open', { note: 'A made-up range.' }) });

		expect((await feature()).credit).toBe('A made-up range. Bathys illustration');
	});

	it('is labelled when its record has no caption', async () => {
		content({ 'graphics.json': record('feature-test-open', { note: undefined }) });

		expect((await feature()).credit).toBe('Bathys illustration');
	});

	it('leaves a photograph credited and not called an illustration', async () => {
		content();
		const { credit } = await feature({ hero: 'reef-photo' });

		expect(credit).toContain('A photographer');
		expect(credit).not.toContain('Bathys illustration');
	});

	it('is labelled where it stands as a figure in the text', async () => {
		content();
		const body = [{ type: 'fig', picture: 'feature-test-open', caption: 'A made-up figure.' }];
		const { html } = await feature({ hero: 'reef-photo', body });
		const captions = html.match(/<figcaption[^>]*>.*?<\/figcaption>/gs)!.map(text);

		expect(captions).toContain('A made-up figure. Bathys illustration');
	});
});

describe('the opener of a science article that is a drawing', () => {
	it('does not name the illustration twice, and keeps its focal point', async () => {
		content({
			'graphics.json': record('science-test-open', { focal: [0.4, 0.1] }),
			'science-article/test-light.json': (article) => {
				article.hero.caption = 'Bathys illustration of a made-up beam.';
			}
		});
		const { articleView, sectionView } = await import('./science/views.server');
		const article = articleView('light', 'test-light')!;
		const props = { article } as ComponentProps<typeof Science>;
		const html = render(Science, { props }).body.replace(/<!--.*?-->/gs, '');
		const [caption] = html.match(/<figcaption[^>]*>.*?<\/figcaption>/s)!;

		expect(labels(caption)).toBe(1);
		expect(html).toContain('object-position: 40% 10%');
		expect(sectionView('light')!.rows).toContainEqual(
			expect.objectContaining({ focal: [0.4, 0.1] })
		);
	});
});

describe('the opener of a story that is a drawing', () => {
	async function story(caption: string) {
		content({
			'graphics.json': record('story-test-open', { focal: [0.1, 0.9] }),
			'story/test-story.json': (story) => {
				story.hero.caption = caption;
			}
		});
		const { load } = await import('./stories/[id]/+page.server');
		const data = await load({ params: { id: 'test-story' } } as Parameters<typeof load>[0]);
		const html = render(Story, { props: { data: data as never } }).body.replace(/<!--.*?-->/gs, '');
		return { html, caption: text(html.match(/<figcaption[^>]*>(.*?)<\/figcaption>/s)![1]) };
	}

	it('is labelled and keeps its focal point', async () => {
		const found = await story('A made-up cast.');

		expect(found.caption).toBe('A made-up cast. Bathys illustration');
		expect(found.html).toContain('object-position: 10% 90%');
	});

	it('is not labelled twice', async () => {
		const found = await story('Bathys illustration of a made-up cast.');

		expect(found.caption).toBe('Bathys illustration of a made-up cast.');
	});
});
