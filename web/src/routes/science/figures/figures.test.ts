// A figure's page as it is built, which is what a reader without scripts has, and what a release does
// with a figure no reviewer read.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dated, sentence, type Said } from '#lib/components/interactive/years.ts';
import { all, CONTENT } from '../../../../tests/body';
import { edit, fixtureContent, removeCopies } from '../../../../tests/fixtures/content-copy';

vi.mock('$app/env', () => ({ building: true }));
vi.mock('$app/state', () => ({ page: { url: new URL('http://localhost/'), params: {} } }));

interface Figure {
	id: string;
	title: string;
	type: 'column' | 'section' | 'years' | 'map';
	to?: string;
	seas?: { heading: string; says: { text: string }[] }[];
	editions?: { heading: string; says: { text: string }[] }[];
	stops?: { title: string; text: string; quote?: { text: string } }[];
	items: { name: string; line: string; 'depth-m': number; 'on-floor'?: true }[];
}

const figures = all<Figure>('interactive');
const REVIEW = { on: '2026-01-02', file: 'test-review.md' };

afterEach(() => {
	removeCopies();
	vi.resetModules();
});

async function page(id: string) {
	const route = await import('./[id]/+page.server');
	const data = (route.load as unknown as (event: object) => object)({ params: { id } });
	const { render } = await import('svelte/server');
	const Page = (await import('./[id]/+page.svelte')).default;
	return render(Page, { props: { data: data as never } }).body.replace(/<!--.*?-->/gs, '');
}

const plain = (html: string) =>
	html
		.replace(/<[^>]+>/g, ' ')
		.replace(/&amp;/g, '&')
		.replace(/\s+/g, ' ');

describe.skipIf(!figures.length)(`a figure's page on ${CONTENT}`, () => {
	it('holds every thing without scripts, in depth order, each a link to its piece', async () => {
		for (const figure of figures.filter((f) => f.type === 'column')) {
			const html = await page(figure.id);
			const said = plain(html);
			for (const item of figure.items) {
				expect(said).toContain(item.name);
				expect(said).toContain(item.line);
			}
			const depths = [...html.matchAll(/data-depth="([^"]+)"/g)].map((m) => Number(m[1]));
			expect(depths).toEqual([...depths].sort((a, b) => a - b));
			expect(depths).toHaveLength(figure.items.filter((item) => !item['on-floor']).length);
			expect(html.match(/<h1/g)).toHaveLength(1);
			expect(html).toContain('href="/science"');
		}
	});

	it('holds every stop of a dive without scripts, in the order of the day', async () => {
		for (const figure of figures.filter((f) => f.type === 'section')) {
			const html = await page(figure.id);
			const list = plain(html.slice(html.indexOf('<details', html.indexOf('ifig-section'))));
			let from = 0;
			for (const stop of figure.stops!) {
				for (const said of [stop.title, stop.text, stop.quote?.text ?? '']) {
					const at = list.indexOf(said, from);
					expect(at, said).toBeGreaterThanOrEqual(0);
					from = at;
				}
			}
			expect(html.match(/<h1/g)).toHaveLength(1);
		}
	});

	it.runIf(figures.some((figure) => figure.id === 'test-dive'))(
		'says how long the way down and up took, from the timeline',
		async () => {
			expect(plain(await page('test-dive'))).toContain(
				'By Piccard’s clock: 1 h 0 min down, and about 0 h 40 min up.'
			);
		}
	);

	it('holds every sentence of the years without scripts, under the still', async () => {
		for (const figure of figures.filter((f) => f.type === 'years')) {
			const html = await page(figure.id);
			const said = plain(html);
			for (const sea of figure.seas!) {
				expect(said).toContain(sea.heading);
				for (const one of sea.says)
					expect(said).toContain(sentence(one as unknown as Said, undefined, figure.to!));
			}
		}
	});

	it('holds every sentence of a map’s editions without scripts, under the still', async () => {
		for (const figure of figures.filter((f) => f.type === 'map')) {
			const said = plain(await page(figure.id));
			for (const edition of figure.editions!) {
				expect(said).toContain(edition.heading);
				for (const one of edition.says) expect(said).toContain(dated(one.text, figure.to!));
			}
		}
	});

	it.runIf(figures.some((figure) => figure.id === 'test-dive'))(
		'tells a depth in metres first, with the account’s feet in brackets',
		async () => {
			expect(plain(await page('test-dive'))).toMatch(/about [\d,]+ m \([\d,]+ ft\)/);
		}
	);

	it('gives every drawing its size and a text alternative, and loads none ahead', async () => {
		for (const figure of figures) {
			const images = (await page(figure.id)).match(/<img\b[^>]*>/g) ?? [];
			for (const image of images) {
				expect(image).toMatch(/\salt="[^"]+"/);
				expect(image).toMatch(/\swidth="\d+"/);
				expect(image).toMatch(/\sheight="\d+"/);
				expect(image).toContain('loading="lazy"');
			}
		}
	});
});

describe('a release and a figure with no recorded review', () => {
	// A body of content may hold no figure at all, and the build must not fail for it.
	it('does not ask the build to find a page', async () => {
		expect((await import('./[id]/+page.server')).prerender).toBe('auto');
	});

	async function as(release: boolean) {
		const root = fixtureContent();
		for (const { id } of all<Figure>('interactive')) {
			edit(root, `interactive/${id}.json`, (d) => Object.assign(d, { reviewed: false }));
		}
		edit(root, 'science-article/test-light.json', (d) =>
			Object.assign(d, { reviewed: REVIEW, state: 'full' })
		);
		if (release) vi.stubEnv('BATHYS_RELEASE', '1');
		vi.resetModules();
		const { entries } = await import('./[id]/+page.server');
		const { articleView, landingLinks } = await import('../views.server');
		const { documents } = await import('#lib/server/search-index.ts');
		const { manifests } = await import('#lib/server/manifests.ts');
		const { served } = await import('#lib/components/atlas/routes.ts');
		const made = manifests();
		const address = '/science/figures/test-column';
		return {
			pages: (await entries()).length,
			card: articleView('light', 'test-light')!.parts.filter((part) => part.interactive).length,
			landing: landingLinks().figures.length,
			search: documents().filter((d) => d.h.startsWith('/science/figures/')).length,
			credits: made.shown.filter((s) => s.usedOn.some((on) => on.href === address)).length,
			cited: made.sources.filter((s) => s.citedBy.some((on) => on.href === address)).length,
			link: served(address)
		};
	}

	// The sample holds the figures this asks about.
	const sample = figures.some((figure) => figure.id === 'test-column');

	it.runIf(sample)(
		'shows it while it is being written',
		async () => {
			const found = await as(false);
			expect(found).toMatchObject({ pages: 5, card: 1, landing: 5, search: 5 });
			expect(found.cited).toBeGreaterThan(0);
			expect(found.link).toBe('/science/figures/test-column');
		},
		60_000
	);

	it.runIf(sample)(
		'has no page, card, link, search record or credit for it',
		async () => {
			expect(await as(true)).toEqual({
				pages: 0,
				card: 0,
				landing: 0,
				search: 0,
				credits: 0,
				cited: 0,
				link: null
			});
		},
		60_000
	);
});

describe('a drawing that code drew', () => {
	it.runIf(figures.some((figure) => figure.id === 'test-column'))(
		'is listed apart on Credits, and not counted among the generated illustrations',
		async () => {
			const listed = async (tool: string) => {
				const root = fixtureContent();
				edit(root, 'graphics.json', (records) =>
					Object.assign((records as Record<string, object>)['draw-test-sub'], { tool })
				);
				vi.resetModules();
				const { manifests } = await import('#lib/server/manifests.ts');
				const { sourceOf } = await import('#lib/server/credit-groups.ts');
				const found = manifests().shown.find((shown) => shown.id === 'draw-test-sub')!;
				return sourceOf(found).id;
			};
			expect(await listed('image model')).toBe('bathys-illustrations');
			expect(await listed('drawn-by-code')).toBe('bathys-drawn');
		},
		60_000
	);
});
