// Every prerendered page, rendered by the views and components its route uses, asked for Lens notes.
import { parse, type AST } from 'svelte/compiler';
import { createRawSnippet, type Component } from 'svelte';
import { render } from 'svelte/server';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { findMarks, textRuns, type LensNote, type Tree } from '#lib/lens.ts';

vi.mock('$app/env', () => ({ building: true }));
const state = vi.hoisted(() => ({
	page: {
		params: {} as Record<string, string>,
		data: {} as Record<string, unknown>,
		url: new URL('http://localhost/'),
		status: 200
	}
}));
vi.mock('$app/state', () => state);
vi.mock('$app/navigation', () => ({
	afterNavigate: () => {},
	onNavigate: () => {},
	goto: () => Promise.resolve()
}));

type Node = AST.Fragment['nodes'][number] | AST.Fragment;

const elementOf = (node: Node) => (node.type === 'RegularElement' ? node : undefined);

const attributeOf = (node: Node, name: string): string | null => {
	const found = elementOf(node)?.attributes.find((a) => a.type === 'Attribute' && a.name === name);
	if (found?.type !== 'Attribute') return null;
	const { value } = found;
	if (value === true) return '';
	return (Array.isArray(value) ? value : [value])
		.map((part) => (part.type === 'Text' ? part.data : ''))
		.join('');
};

const childrenOf = (node: Node): Node[] =>
	node.type === 'Fragment' ? node.nodes : (elementOf(node)?.fragment.nodes ?? []);

const tree: Tree<Node> = {
	tag: (node) => elementOf(node)?.name ?? null,
	attribute: attributeOf,
	text: (node) => (node.type === 'Text' ? node.data : null),
	children: childrenOf,
	// On arrival an entry's panel shows its overview; the other sections wait behind their tabs.
	unseen: (node) =>
		attributeOf(node, 'role') === 'tabpanel' && attributeOf(node, 'id') !== 'section-overview'
};

function find(node: Node, wanted: (node: Node) => boolean): Node[] {
	return wanted(node) ? [node] : childrenOf(node).flatMap((child) => find(child, wanted));
}

// The same roots, in the same order, as the Lens reads in the browser.
function textOf(html: string): string[] {
	const root = parse(html.replace(/\{/g, '&#123;'), { modern: true }).fragment;
	const panels = find(root, (n) => !!attributeOf(n, 'class')?.split(/\s+/).includes('cat-panel'));
	const mains = find(root, (n) => elementOf(n)?.name === 'main');
	return [...panels, ...mains].flatMap((from) => textRuns(from, tree)).map((run) => run.text);
}

const modules = import.meta.glob<Record<string, unknown>>(['../**/+page*.ts', '../**/+layout*.ts']);
const components = import.meta.glob<{ default: Component<Record<string, unknown>> }>(
	'../**/+{page,layout}*.svelte'
);

async function loaded(file: string, params: Record<string, string>) {
	const module = await modules[`../${file}`]();
	return (module.load as (event: unknown) => object)({ params }) as Record<string, unknown>;
}

async function listed(file: string): Promise<Record<string, string>[]> {
	const module = await modules[`../${file}`]();
	return (module.entries as () => Record<string, string>[])();
}

async function drawn(file: string, data?: object, params: Record<string, string> = {}) {
	const Page = (await components[`../${file}`]()).default;
	state.page.params = params;
	state.page.data = (data ?? {}) as Record<string, unknown>;
	const children = createRawSnippet(() => ({ render: () => '<div></div>' }));
	return render(Page, { props: { data, children } }).body;
}

interface Route {
	page: string;
	load?: string;
	// Its addresses, when the route has more than one.
	entries?: string;
	address: (params: Record<string, string>) => string;
}

const ROUTES: Route[] = [
	{ page: '+page.svelte', load: '+page.server.ts', address: () => '/' },
	{ page: 'globe/+page.svelte', address: () => '/globe' },
	{ page: 'pulse/+page.svelte', address: () => '/pulse' },
	{ page: 'stories/+page.svelte', load: 'stories/+page.server.ts', address: () => '/stories' },
	{
		page: 'stories/[id]/+page.svelte',
		load: 'stories/[id]/+page.server.ts',
		entries: 'stories/[id]/+page.server.ts',
		address: (p) => `/stories/${p.id}`
	},
	{ page: 'atlas/+page.svelte', load: 'atlas/+page.server.ts', address: () => '/atlas' },
	{
		page: 'atlas/[kind]/[id]/story/+page@.svelte',
		load: 'atlas/[kind]/[id]/story/+page.server.ts',
		entries: 'atlas/[kind]/[id]/story/+page.server.ts',
		address: (p) => `/atlas/${p.kind}/${p.id}/story`
	},
	{ page: 'atlas/event/+page.svelte', address: () => '/atlas/event' },
	{ page: 'data/+page.svelte', address: () => '/data' },
	{ page: 'credits/+page.svelte', load: 'credits/+page.server.ts', address: () => '/credits' },
	{ page: 'colophon/+page.svelte', load: 'colophon/+page.server.ts', address: () => '/colophon' },
	{ page: 'library/+page.svelte', load: 'library/+page.server.ts', address: () => '/library' }
];

// The catalogue and the panel over it are drawn by a layout and two pages, so they are put
// together by hand.
const CATALOGUE = [
	'atlas/[kind]/+layout.svelte',
	'atlas/[kind]/+page.svelte',
	'atlas/[kind]/[id]/+page.svelte'
];

// Each page's HTML, and each entry's panel by itself.
async function pages() {
	const made = new Map<string, string>();
	const panels = new Map<string, string>();
	for (const route of ROUTES) {
		for (const params of route.entries ? await listed(route.entries) : [{}]) {
			const data = route.load ? await loaded(route.load, params) : undefined;
			made.set(route.address(params), await drawn(route.page, data, params));
		}
	}

	const behind = new Map<string, string>();
	for (const { kind } of await listed('atlas/[kind]/+page.server.ts')) {
		const layout = await loaded('atlas/[kind]/+layout.server.ts', { kind });
		const own = await loaded('atlas/[kind]/+page.server.ts', { kind });
		const html = await drawn(CATALOGUE[0], { ...layout, ...own }, { kind });
		behind.set(kind, html);
		made.set(`/atlas/${kind}`, html);
	}
	for (const params of await listed('atlas/[kind]/[id]/+page.server.ts')) {
		const data = await loaded('atlas/[kind]/[id]/+page.server.ts', params);
		const panel = await drawn(CATALOGUE[2], data, params);
		made.set(`/atlas/${params.kind}/${params.id}`, behind.get(params.kind) + panel);
		panels.set(`/atlas/${params.kind}/${params.id}`, panel);
	}
	return { pages: made, panels };
}

// Pages of the site that no pattern of content/lens.json finds anything on. The remedy is a pattern
// for a term Science or the glossary explains, or text that uses one.
const UNCOVERED = [
	'/atlas/event',
	'/atlas/mission',
	'/atlas/mission/conshelf-two',
	'/atlas/mission/deepsea-challenge',
	'/atlas/mission/go-ship',
	'/atlas/mission/ocean-decade',
	'/atlas/mission/titanic-1985',
	'/atlas/mission/trieste-challenger-deep',
	'/atlas/organization',
	'/atlas/organization/cousteau',
	'/atlas/organization/cousteausoc',
	'/atlas/organization/deep',
	'/atlas/organization/fiu',
	'/atlas/organization/noaa',
	'/atlas/organization/oet',
	'/atlas/organization/pogo',
	'/atlas/organization/rn',
	'/atlas/organization/rs',
	'/atlas/organization/sbma',
	'/atlas/organization/soi',
	'/atlas/organization/tamu',
	'/atlas/place/blue-whales/story',
	'/atlas/species',
	'/atlas/species/blue-whale',
	'/atlas/species/humpback-whale',
	'/atlas/species/marine-iguana',
	'/atlas/species/orca',
	'/atlas/species/sardine',
	'/colophon',
	'/data',
	'/globe',
	'/pulse'
];

// Entries whose panel holds no term: their only marks stand on the catalogue behind it, where the
// scrim keeps a reader from them.
const BEHIND_ONLY = [
	'/atlas/asset/angus',
	'/atlas/asset/aquarius',
	'/atlas/asset/atlantis-ii',
	'/atlas/asset/calypso',
	'/atlas/asset/deep-cabin',
	'/atlas/asset/le-suroit',
	'/atlas/asset/saucer-hangar',
	'/atlas/asset/seirios',
	'/atlas/asset/starfish-house',
	'/atlas/place/blue-whales',
	'/atlas/place/challenger',
	'/atlas/place/galapagos-hammerheads',
	'/atlas/place/gibraltar',
	'/atlas/place/great-barrier-reef',
	'/atlas/place/humpbacks-polynesia',
	'/atlas/place/marine-iguanas',
	'/atlas/place/sardine-run',
	'/atlas/place/sargasso-sea',
	'/atlas/place/southern-residents',
	'/atlas/place/thistlegorm',
	'/atlas/place/whoi'
];

let notes: LensNote[];
let found: Map<string, string[]>;
let panels: Map<string, string[]>;

const marked = (html: string) => findMarks(textOf(html), notes).map((hit) => notes[hit.note].id);

beforeAll(async () => {
	notes = (await import('./list.server')).lensNotes();
	const made = await pages();
	found = new Map([...made.pages].map(([address, html]) => [address, marked(html)]));
	panels = new Map([...made.panels].map(([address, html]) => [address, marked(html)]));
}, 300_000);

const without = (from: Map<string, string[]>) =>
	[...from].filter(([, terms]) => !terms.length).map(([address]) => address);

describe('every page has at least one note', () => {
	it('asks every page route of the site', () => {
		const asked = [...ROUTES.map((r) => r.page), ...CATALOGUE];
		const there = Object.keys(components)
			.map((file) => file.slice('../'.length))
			.filter((file) => !file.startsWith('science/') && /\+page[^/]*$/.test(file));
		expect(there.filter((file) => !asked.includes(file))).toEqual([]);
	});

	it('finds none only on the pages listed here', () => {
		expect(without(found).sort()).toEqual(UNCOVERED);
	});

	it('finds an entry only behind its panel only on the pages listed here', () => {
		const behind = without(panels).filter((address) => found.get(address)!.length);

		expect(behind.sort()).toEqual(BEHIND_ONLY);
	});
});
