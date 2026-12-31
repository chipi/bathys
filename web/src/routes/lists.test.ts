// Every piece is on a list: the front page of its section, or a list one click from it. A kind of
// content that no list here knows fails the first test.
import { readdirSync } from 'node:fs';
import { createRawSnippet, type Component } from 'svelte';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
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
const ids = (folder: string) => all<Record_>(folder).map((one) => one.id);
const written = () => all<Article>('science-article').filter((a) => a.state === 'full');
// A site is a village, reached from its mission, or a tour, reached from its craft.
const sites = () => all<{ id: string; mission: string; tour?: string }>('site');
const villages = () => sites().filter((site) => !site.tour);
const tours = () => sites().flatMap((site) => (site.tour ? [site.tour] : []));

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
	// A craft model is reached from the panel of its asset; a body of content may hold none.
	...(ids('model').length > 0 && {
		model: {
			list: async () => {
				const panels = ids('model').map(async (id) =>
					drawn(
						'./atlas/[kind]/[id]/+page.svelte',
						await load('./atlas/[kind]/[id]/+page.server.ts', { kind: 'asset', id }),
						{ kind: 'asset', id }
					)
				);
				return (await Promise.all(panels)).join('');
			},
			pieces: () => ids('model').map((id) => `/atlas/asset/${id}/model`)
		}
	}),
	// A visit is reached from the panel of its mission; a body of content may hold none.
	...(ids('site').length > 0 && {
		site: {
			list: async () => {
				const panels = villages().map(async ({ mission }) => {
					const params = { kind: 'mission', id: mission };
					return drawn(
						'./atlas/[kind]/[id]/+page.svelte',
						await load('./atlas/[kind]/[id]/+page.server.ts', params),
						params
					);
				});
				return (await Promise.all(panels)).join('');
			},
			pieces: () => villages().map((s) => `/atlas/mission/${s.mission}/visit`)
		}
	}),
	// A tour is a view of its craft's model, reached from that model's page.
	...(tours().length > 0 && {
		tour: {
			list: async () => {
				const models = tours().map(async (id) => {
					const params = { kind: 'asset', id };
					return drawn(
						'./atlas/[kind]/[id]/model/+page@.svelte',
						await load('./atlas/[kind]/[id]/model/+page.server.ts', params),
						params
					);
				});
				return (await Promise.all(models)).join('');
			},
			pieces: () => tours().map((id) => `/atlas/asset/${id}/model/tour`)
		}
	}),
	// A figure is listed on the landing of Science; a body of content may hold none.
	...(ids('interactive').length > 0 && {
		interactive: {
			list: () => page('science'),
			pieces: () => ids('interactive').map((id) => `/science/figures/${id}`)
		}
	}),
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

	it('has every glossary term on the glossary’s page', async () => {
		const html = await page('science/glossary');
		const { terms } = read<{ terms: Record_[] }>('glossary');

		expect(terms.filter((term) => !html.includes(`id="${term.id}"`))).toEqual([]);
	});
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
