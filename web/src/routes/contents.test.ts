// Every piece is on a list: the front page of its section, or a list one click from it. The contents
// page names them all. A kind of content that no list here knows fails the first test.
import { readdirSync } from 'node:fs';
import { createRawSnippet, type Component } from 'svelte';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SiteFooter from '#lib/components/shell/SiteFooter.svelte';
import { atlas, contents as words } from '#lib/strings/index.ts';
import { all, CONTENT, read } from '../../tests/body';

const state = vi.hoisted(() => ({
	page: {
		url: new URL('http://localhost/'),
		status: 404,
		state: {},
		data: {} as object,
		params: {} as Record<string, string>
	}
}));
vi.mock('$app/env', () => ({ building: true }));
vi.mock('$app/state', () => state);
vi.mock('$app/navigation', () => ({
	afterNavigate: () => {},
	goto: () => {},
	preloadData: () => {}
}));

const pages = import.meta.glob<{ default: Component<Record<string, unknown>> }>([
	'./**/+{page,layout}*.svelte',
	'./+error.svelte'
]);
const loads = import.meta.glob<Record<string, unknown>>('./**/+{page,layout}.server.ts');

const load = async (file: string, params: Record<string, string> = {}) =>
	((await loads[file]()).load as (event: { params: object }) => object)({ params });

async function drawn(file: string, data?: object, params: Record<string, string> = {}) {
	state.page.data = data ?? {};
	state.page.params = params;
	const children = createRawSnippet(() => ({ render: () => '<div></div>' }));
	return render((await pages[file]()).default, { props: { data, children } }).body;
}

const page = async (route: string) =>
	drawn(`./${route}/+page.svelte`, await load(`./${route}/+page.server.ts`));

async function catalogue(kind: string) {
	const layout = await load('./atlas/[kind]/+layout.server.ts', { kind });
	const own = await load('./atlas/[kind]/+page.server.ts', { kind });
	return drawn('./atlas/[kind]/+layout.svelte', { ...layout, ...own }, { kind });
}

const hrefs = (html: string) => [...html.matchAll(/<a[^>]*?\shref="([^"]*)"/g)].map((m) => m[1]);
const plain = (html: string) =>
	html
		.replace(/<!--.*?-->/g, '')
		.replace(/<[^>]+>/g, ' ')
		.replace(/&amp;/g, '&')
		.replace(/\s+/g, ' ');

interface Record_ {
	id: string;
}
interface Article extends Record_ {
	section: string;
	title: string;
	state: 'full' | 'planned';
	reviewed?: unknown;
}
interface Feature extends Record_ {
	title: string;
	dek: string;
	reviewed?: unknown;
}

const KINDS = ['place', 'species', 'asset', 'mission', 'organization'];
const REFERENCE = ['/data', '/credits', '/colophon', '/library', '/about', '/privacy'];
const ids = (folder: string) => all<Record_>(folder).map((one) => one.id);
const written = () => all<Article>('science-article').filter((a) => a.state === 'full');

// Each kind of content: the addresses of its pieces and the list in their own section.
const LISTS: Record<string, { list: () => Promise<string>; pieces: () => string[] }> = {
	'science-section': {
		list: () => page('science'),
		pieces: () => ids('science-section').map((id) => `/science/${id}`)
	},
	'science-article': {
		list: () => page('science/articles'),
		pieces: () => written().map((a) => `/science/${a.section}/${a.id}`)
	},
	story: { list: () => page('stories'), pieces: () => ids('story').map((id) => `/stories/${id}`) },
	'feature-article': {
		list: () => page('atlas/articles'),
		pieces: () => ids('feature-article').map((id) => `/atlas/place/${id}/story`)
	},
	...Object.fromEntries(
		KINDS.map((kind) => [
			kind,
			{ list: () => catalogue(kind), pieces: () => ids(kind).map((id) => `/atlas/${kind}/${id}`) }
		])
	)
};

afterEach(() => vi.unstubAllEnvs());

describe('every piece is on a list', () => {
	it('knows the list of every kind of content', () => {
		const folders = readdirSync(CONTENT, { withFileTypes: true })
			.filter((found) => found.isDirectory())
			.map((found) => found.name);

		expect(folders.filter((folder) => !(folder in LISTS))).toEqual([]);
	});

	it.each(Object.keys(LISTS))(
		'each %s is on the list of its section',
		async (kind) => {
			const { list, pieces } = LISTS[kind];
			const listed = new Set(hrefs(await list()));

			expect(pieces().length).toBeGreaterThan(0);
			expect(pieces().filter((address) => !listed.has(address))).toEqual([]);
		},
		120_000
	);

	it('has each list on the front page of its section or one click from it', async () => {
		const atlasFront = hrefs(await page('atlas'));
		expect(atlasFront).toEqual(
			expect.arrayContaining(['/atlas/articles', ...KINDS.map((kind) => `/atlas/${kind}`)])
		);
		expect(hrefs(await page('science'))).toContain('/science/articles');
	}, 120_000);

	it('has every glossary term on the Science page', async () => {
		const html = await page('science');
		const { terms } = read<{ terms: Record_[] }>('glossary');

		expect(terms.filter((term) => !html.includes(`id="${term.id}"`))).toEqual([]);
	});

	it('has every page without a record on the contents page or in the bar', async () => {
		// Home, the two live surfaces, the contents page itself and the one shell of every event.
		const elsewhere = ['/', '/globe', '/pulse', '/contents', '/atlas/event'];
		const routes = Object.keys(pages)
			.filter((file) => /\+page[^/]*$/.test(file) && !file.includes('['))
			.map((file) => file.slice(1, file.lastIndexOf('/')) || '/');
		const listed = new Set(hrefs(await page('contents')));
		// A list page is named by its own link at the head or foot of its part.
		expect(routes.filter((route) => !elsewhere.includes(route) && !listed.has(route))).toEqual([]);
		expect(hrefs(render(SiteFooter, { props: { lensOn: false } }).body)).toEqual(
			expect.arrayContaining(REFERENCE)
		);
	}, 120_000);
});

describe('the list of every feature article', () => {
	it('gives each its title, its one line and its subject', async () => {
		const html = await page('atlas/articles');
		const said = plain(html);
		const places = new Map(all<Record_ & { name: string }>('place').map((p) => [p.id, p.name]));

		for (const { id, title, dek } of all<Feature>('feature-article')) {
			expect(said).toContain(title);
			expect(said).toContain(dek.replace(/\s+/g, ' '));
			expect(said).toContain(places.get(id));
			expect(hrefs(html)).toContain(`/atlas/place/${id}`);
		}
	});

	it('is linked from every feature article', async () => {
		const html = await drawn(
			'./atlas/[kind]/[id]/story/+page@.svelte',
			await load('./atlas/[kind]/[id]/story/+page.server.ts', {
				kind: 'place',
				id: all<Feature>('feature-article')[0].id
			})
		);

		expect(hrefs(html)).toContain('/atlas/articles');
	});
});

describe('the contents page', () => {
	it('names every piece and every reference page', async () => {
		const html = await page('contents');
		const listed = new Set(hrefs(html));
		const pieces = Object.values(LISTS).flatMap((one) => one.pieces());

		expect([...pieces, ...REFERENCE].filter((address) => !listed.has(address))).toEqual([]);
		for (const kind of KINDS) expect(listed).toContain(`/atlas/${kind}`);
		for (const name of Object.values(atlas.kinds).map((kind) => kind.name)) {
			expect(plain(html)).toContain(name);
		}
		expect(plain(html)).toContain(words.title);
	}, 120_000);

	it('shows a planned article with its note and no link while the content is written', async () => {
		const html = await page('contents');
		const planned = all<Article>('science-article').filter((a) => a.state === 'planned');

		for (const { id, section, title } of planned) {
			expect(plain(html)).toContain(title);
			expect(hrefs(html)).not.toContain(`/science/${section}/${id}`);
		}
		expect((html.match(/class="todo/g) ?? []).length).toBeGreaterThanOrEqual(planned.length);
	});

	it('is offered by the not-found page', async () => {
		expect(hrefs(await drawn('./+error.svelte'))).toContain('/contents');
	});

	// Last: it loads the modules afresh, and nothing renders after it.
	it('names in a release nothing the release withholds', async () => {
		vi.stubEnv('BATHYS_RELEASE', '1');
		vi.resetModules();
		const route = await import('./contents/+page.server');
		// The load's own data: a second copy of the modules cannot be rendered here.
		const data = JSON.stringify((route.load as () => object)());
		const listed = [...data.matchAll(/"href":"([^"]*)"/g)].map((m) => m[1]);
		const withheld = [
			...all<Article>('science-article')
				.filter((a) => a.state !== 'full' || !a.reviewed)
				.map((a) => `/science/${a.section}/${a.id}`),
			...all<Article>('story')
				.filter((s) => !s.reviewed)
				.map((s) => `/stories/${s.id}`),
			...all<Feature>('feature-article')
				.filter((f) => !f.reviewed)
				.map((f) => `/atlas/place/${f.id}/story`)
		];

		expect(listed.length).toBeGreaterThan(0);
		expect(listed.filter((address) => withheld.includes(address))).toEqual([]);
		vi.resetModules();
	});
});
