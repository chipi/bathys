import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { ComponentProps } from 'svelte';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Article from '#lib/components/science/Article.svelte';
import { edit, fixtureContent, removeCopies } from '../../../tests/fixtures/content-copy';

vi.mock('$app/env', () => ({ building: false }));
afterEach(() => {
	removeCopies();
	vi.resetModules();
});

const CREDIT = 'A photographer · CC BY 4.0';
const OWN = 'All rights reserved, shown with the photographer';

function content(change: (article: Record<string, never>) => void = () => {}) {
	const root = fixtureContent();
	const media = join(root, '_media');
	for (const file of ['img/sample/reef.png', 'img/sample/science-test-open.png']) {
		mkdirSync(dirname(join(media, file)), { recursive: true });
		writeFileSync(join(media, file), '');
	}
	vi.stubEnv('BATHYS_MEDIA_DIR', media);
	edit(root, 'pictures.json', (records) =>
		Object.assign(records['reef-photo'], { focal: [0.2, 0.8] })
	);
	edit(root, 'science-article/test-light.json', change);
	return root;
}

const hero = (id: string) => (article: Record<string, never>) =>
	Object.assign(article.hero, { picture: id });

const figure = (id: string) => (article: Record<string, never>) =>
	Object.assign(article.figs['beam'], { picture: id });

async function page() {
	const { articleView } = await import('./views.server');
	const article = articleView('light', 'test-light')!;
	const props = { article } as ComponentProps<typeof Article>;
	const html = render(Article, { props }).body.replace(/<!--.*?-->/gs, '');
	const captions = [...html.matchAll(/<figcaption[^>]*>(.*?)<\/figcaption>/gs)].map((m) =>
		m[1]
			.replace(/<[^>]*>/g, '')
			.replace(/\s+/g, ' ')
			.trim()
	);
	return { html, captions };
}

describe('the picture of a science article', () => {
	it('is credited, and called no illustration, when it opens with a photograph', async () => {
		content(hero('reef-photo'));
		const { html, captions } = await page();

		expect(captions[0]).toContain(`A caption ${CREDIT}`);
		expect(captions[0]).toContain('example.org');
		expect(captions[0]).not.toContain('Bathys illustration');
		expect(html).toContain('href="https://example.org/reef"');
		expect(html).toContain('object-position: 20% 80%');
	});

	it('is called a Bathys illustration when it is a drawing', async () => {
		content();
		const { captions } = await page();

		expect(captions[0]).toBe('A caption Bathys illustration.');
	});

	it('is credited in a figure that is a photograph', async () => {
		content(figure('reef-photo'));
		const { captions } = await page();

		expect(captions[1]).toContain(`A beam of light. ${CREDIT}`);
		expect(captions[1]).not.toContain('Bathys illustration');
		expect(captions[1]).not.toContain('not to scale');
	});

	it('keeps a drawn figure as it was', async () => {
		content(figure('science-test-open'));
		const { captions } = await page();

		expect(captions[1]).toBe('A beam of light. Bathys illustration; not to scale.');
	});

	it('carries its focal point to the section row', async () => {
		content(hero('reef-photo'));
		const { sectionView } = await import('./views.server');

		expect(sectionView('light')!.rows[0]).toMatchObject({
			thumb: '/media/img/sample/reef.png',
			focal: [0.2, 0.8]
		});
	});

	it('is refused when its id names a drawing and a photograph', async () => {
		const root = content();
		edit(root, 'pictures.json', (records) =>
			Object.assign(records, { 'science-test-open': records['reef-photo'] })
		);
		const { articleView } = await import('./views.server');

		expect(() => articleView('light', 'test-light')).toThrow('science-test-open');
	});

	// The fixture's article has no page in the real routes, so it is listed by its title alone.
	it('that is the owner’s photograph is listed in the colophon and the credits', async () => {
		const root = content(hero('reef-photo'));
		edit(root, 'pictures.json', (records) =>
			Object.assign(records['reef-photo'], {
				own: true,
				author_or_credit: 'Photo © A photographer',
				licence: 'All rights reserved',
				licence_id: 'all-rights-reserved'
			})
		);
		const { captions } = await page();
		const colophon = await import('../colophon/+page.server');
		const credits = await import('../credits/+page.server');
		const shelf = (await colophon.load({} as never)) as {
			sections: { id: string; items: { on: { title: string }[] }[] }[];
		};
		const listed = (await credits.load({} as never)) as {
			sections: { items: { author: string; usedOn: { title: string }[] }[] }[];
		};

		expect(captions[0]).toContain(OWN);
		const photographs = shelf.sections.find((section) => section.id === 'photographs')!;
		expect(photographs.items[0].on.map((on) => on.title)).toContain('Light in the test sea');
		const credited = listed.sections
			.flatMap((section) => section.items)
			.find((item) => item.author === 'Photo © A photographer')!;
		expect(credited.usedOn.map((on) => on.title)).toContain('Light in the test sea');
	});
});
