import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { ComponentProps } from 'svelte';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Feature from '#lib/components/feature/Article.svelte';
import Science from '#lib/components/science/Article.svelte';
import KindTiles from '#lib/components/atlas/KindTiles.svelte';
import Story from './stories/[id]/+page.svelte';
import { edit, fixtureContent, removeCopies } from '../../tests/fixtures/content-copy';

vi.mock('$app/env', () => ({ building: false }));
afterEach(() => {
	removeCopies();
	vi.resetModules();
});

type Records = Record<string, Record<string, unknown>>;

const FILES = [
	'reef',
	'ship',
	'ship-deck',
	'feature-test-open',
	'science-test-open',
	'story-test-open'
];

function content(files: Record<string, (document: Records) => void> = {}) {
	const root = fixtureContent();
	const media = join(root, '_media');
	for (const name of FILES) {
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

const clean = (html: string) => html.replace(/<!--.*?-->/gs, '');

const text = (html: string) =>
	html
		.replace(/<[^>]*>/g, '')
		.replace(/\s+/g, ' ')
		.trim();

async function feature(id = 'test-range', changes: object = {}) {
	const { articleView } = await import('./atlas/[kind]/[id]/story/view.server');
	const { featureArticle } = await import('#lib/server/editorial.ts');
	const { getEntry } = await import('#lib/server/catalogue.ts');
	const view = articleView({ ...featureArticle(id)!, ...changes }, getEntry('place', id) as never)!;
	const html = clean(render(Feature, { props: { view } }).body);
	const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'));
	return { view, html, header };
}

describe('where the title of a feature article stands on its opening picture', () => {
	const at = async (fields: object) => {
		content({
			'graphics.json': record('feature-test-open', {
				no_free_area: undefined,
				focal: undefined,
				...fields
			})
		});
		return (await feature()).header;
	};

	it('is at the left when the subject is in the right half, and stops at its focal point', async () => {
		const header = await at({ focal: [0.7, 0.3] });

		expect(header).not.toContain('ft-right');
		expect(header).toContain('--ft-free: 70%');
	});

	it('is at the right when the subject is in the left half', async () => {
		const header = await at({ focal: [0.3, 0.5] });

		expect(header).toContain('ft-right');
		expect(header).toContain('--ft-free: 70%');
	});

	it('is as before when the record names no focal point', async () => {
		const header = await at({});

		expect(header).not.toContain('ft-right');
		expect(header).not.toContain('--ft-free');
		expect(header).not.toContain('ft-below');
	});

	it('is under the picture when the record says the picture has no free area', async () => {
		const header = await at({ focal: [0.7, 0.3], no_free_area: true });

		expect(header).toContain('ft-below');
		expect(header).not.toContain('--ft-free');
	});

	it('follows a photograph’s record too', async () => {
		content({ 'pictures.json': record('reef-photo', { focal: [0.2, 0.5] }) });

		expect((await feature('test-range', { hero: 'reef-photo' })).header).toContain('ft-right');
	});

	it('is under the picture on a phone, whatever the record says', () => {
		const sheet = readFileSync('src/lib/styles/70-feature.css', 'utf8');
		const phone = sheet.slice(sheet.indexOf('/* A phone: the picture whole'));

		expect(phone).toMatch(/^[^@]*@media \(max-width: 599px\)/);
		expect(phone).toMatch(/\.ft-open img \{[^}]*position: static;[^}]*height: auto;/);
		expect(phone).toMatch(/\.ft-open::after \{\s*content: none;/);
	});

	it('is under a drawing below 1400px, and over a photograph there', async () => {
		content();
		const drawn = (await feature()).header;
		const taken = (await feature('test-range', { hero: 'reef-photo' })).header;
		const sheet = readFileSync('src/lib/styles/70-feature.css', 'utf8');
		const tablet = sheet.slice(sheet.indexOf('/* A drawing below 1400px'));
		const whole = '.ft-open:has(.ft-drawn):not(.ft-below)';
		const rule = (selector: string) =>
			tablet.slice(tablet.indexOf(`${whole}${selector} {`)).split('}')[0];

		expect(drawn).toContain('ft-drawn');
		expect(taken).not.toContain('ft-drawn');
		expect(tablet).toMatch(/^[^@]*@media \(min-width: 600px\) and \(max-width: 1399px\)/);
		expect(rule(' img')).toContain('position: static;');
		expect(rule(' img')).toContain('height: auto;');
		expect(rule('::after')).toContain('content: none;');
		expect(rule(' .ft-open-t')).toContain('width: auto;');
		expect(rule(' .ft-open-t')).toContain('justify-self: stretch;');
	});
});

describe('the small tiles at the foot of a feature article', () => {
	it('call a drawing a Bathys illustration and leave a photograph alone', async () => {
		content();
		const { html } = await feature('test-migration');
		const [more] = html.match(/<div class="ft-more-row">.*?<\/div>/s)!;
		const tiles = more.match(/<a .*?<\/a>/gs)!;
		const drawn = tiles.filter((tile) => tile.includes('feature-test-open'));
		const taken = tiles.filter((tile) => tile.includes('reef.png'));

		expect(drawn).toHaveLength(1);
		expect(text(drawn[0])).toContain('Bathys illustration');
		expect(taken.length).toBeGreaterThan(0);
		for (const tile of taken) expect(text(tile)).not.toContain('Bathys illustration');
	});
});

describe('the photograph that opens a story', () => {
	async function caption(said?: string) {
		content({
			'story/test-story.json': (story) => {
				Object.assign(story.hero as object, {
					picture: 'reef-photo',
					...(said && { caption: said })
				});
			}
		});
		const { load } = await import('./stories/[id]/+page.server');
		const data = await load({ params: { id: 'test-story' } } as Parameters<typeof load>[0]);
		const html = clean(render(Story, { props: { data: data as never } }).body);
		return html.match(/<figcaption[^>]*>(.*?)<\/figcaption>/s)![1];
	}

	it('shows its author, its licence and a link to its source', async () => {
		const found = await caption();

		expect(text(found)).toContain('A photographer · CC BY 4.0');
		expect(found).toMatch(/<a href="https:/);
		expect(text(found)).not.toContain('Bathys illustration');
	});

	it('names them once when its caption gives them already', async () => {
		const found = await caption('A made-up reef. Photo: A photographer, CC BY 4.0.');

		expect(text(found).split('A photographer')).toHaveLength(2);
		expect(found).toMatch(/<a href="https:/);
	});
});

describe('a science photograph with no recorded author', () => {
	// The schema asks every photograph for an author, so the view is stripped of its credit here.
	it('is not called a Bathys illustration, at the opening or as a figure', async () => {
		content({
			'science-article/test-light.json': (article) => {
				article.hero.picture = 'reef-photo';
				Object.assign(article.figs['beam'] as object, { picture: 'reef-photo' });
			}
		});
		const { articleView } = await import('./science/views.server');
		const article = articleView('light', 'test-light')!;
		delete article.hero!.credit;
		for (const { figure } of article.parts) {
			if (figure?.type === 'explainer') delete figure.credit;
		}
		const props = { article } as ComponentProps<typeof Science>;
		const captions = clean(render(Science, { props }).body).match(
			/<figcaption[^>]*>.*?<\/figcaption>/gs
		)!;

		expect(captions.length).toBeGreaterThan(1);
		for (const caption of captions) expect(text(caption)).not.toContain('Bathys illustration');
	});
});

describe('a photograph’s focal point in the Atlas', () => {
	it('is kept in the kind tiles, the “All” tile among them, and in an entry’s gallery', async () => {
		content({ 'pictures.json': record('test-ship', { focal: [0.2, 0.9] }) });
		const { tilesOf, entryView } = await import('./atlas/views.server');
		const tiles = tilesOf('asset');
		const html = render(KindTiles, {
			props: { tiles, selected: 'all', label: 'Kinds', onselect: () => {} }
		}).body;
		const [all] = html.match(/<span class="ct-img ct-mosaic.*?<\/span>/s)!;
		const gallery = entryView('asset', 'test-ship')!.pictures;

		expect(all).toContain('object-position: 20% 90%');
		expect(gallery).toContainEqual(expect.objectContaining({ focal: [0.2, 0.9] }));
	});
});
