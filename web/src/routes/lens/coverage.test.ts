// Every prerendered page, rendered by the views and components its route uses, asked for Lens notes.
import { parse, type AST } from 'svelte/compiler';
import { createRawSnippet, type Component } from 'svelte';
import { render } from 'svelte/server';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { findMarks, textRuns, type LensNote, type Tree } from '#lib/lens.ts';
import { creditOf, pictureOf, type Picture } from '#lib/server/media.ts';
import { checks, read } from '../../../tests/body';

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
	{
		page: 'pulse/ice/+page.svelte',
		load: 'pulse/ice/+page.server.ts',
		address: () => '/pulse/ice'
	},
	{
		page: 'pulse/reefs/+page.svelte',
		load: 'pulse/reefs/+page.server.ts',
		address: () => '/pulse/reefs'
	},
	{
		page: 'pulse/slow-changes/+page.svelte',
		load: 'pulse/slow-changes/+page.server.ts',
		address: () => '/pulse/slow-changes'
	},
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
	{
		page: 'atlas/[kind]/[id]/model/+page@.svelte',
		load: 'atlas/[kind]/[id]/model/+page.server.ts',
		entries: 'atlas/[kind]/[id]/model/+page.server.ts',
		address: (p) => `/atlas/${p.kind}/${p.id}/model`
	},
	{
		page: 'atlas/[kind]/[id]/model/apart/+page@.svelte',
		load: 'atlas/[kind]/[id]/model/apart/+page.server.ts',
		entries: 'atlas/[kind]/[id]/model/apart/+page.server.ts',
		address: (p) => `/atlas/${p.kind}/${p.id}/model/apart`
	},
	{
		page: 'atlas/[kind]/[id]/model/size/+page@.svelte',
		load: 'atlas/[kind]/[id]/model/size/+page.server.ts',
		entries: 'atlas/[kind]/[id]/model/size/+page.server.ts',
		address: (p) => `/atlas/${p.kind}/${p.id}/model/size`
	},
	{
		page: 'atlas/[kind]/[id]/model/how/+page@.svelte',
		load: 'atlas/[kind]/[id]/model/how/+page.server.ts',
		entries: 'atlas/[kind]/[id]/model/how/+page.server.ts',
		address: (p) => `/atlas/${p.kind}/${p.id}/model/how`
	},
	{
		page: 'atlas/[kind]/[id]/model/blueprint/+page@.svelte',
		load: 'atlas/[kind]/[id]/model/blueprint/+page.server.ts',
		entries: 'atlas/[kind]/[id]/model/blueprint/+page.server.ts',
		address: (p) => `/atlas/${p.kind}/${p.id}/model/blueprint`
	},
	{
		page: 'atlas/[kind]/[id]/model/sources/+page@.svelte',
		load: 'atlas/[kind]/[id]/model/sources/+page.server.ts',
		entries: 'atlas/[kind]/[id]/model/sources/+page.server.ts',
		address: (p) => `/atlas/${p.kind}/${p.id}/model/sources`
	},
	{
		page: 'atlas/[kind]/[id]/model/dive/+page@.svelte',
		load: 'atlas/[kind]/[id]/model/dive/+page.server.ts',
		entries: 'atlas/[kind]/[id]/model/dive/+page.server.ts',
		address: (p) => `/atlas/${p.kind}/${p.id}/model/dive`
	},
	{
		page: 'atlas/[kind]/[id]/model/tour/+page@.svelte',
		load: 'atlas/[kind]/[id]/model/tour/+page.server.ts',
		entries: 'atlas/[kind]/[id]/model/tour/+page.server.ts',
		address: (p) => `/atlas/${p.kind}/${p.id}/model/tour`
	},
	{
		page: 'atlas/[kind]/[id]/visit/+page@.svelte',
		load: 'atlas/[kind]/[id]/visit/+page.server.ts',
		entries: 'atlas/[kind]/[id]/visit/+page.server.ts',
		address: (p) => `/atlas/${p.kind}/${p.id}/visit`
	},
	{ page: 'atlas/event/+page.svelte', address: () => '/atlas/event' },
	{
		page: 'atlas/models/+page.svelte',
		load: 'atlas/models/+page.server.ts',
		address: () => '/atlas/models'
	},
	{
		page: 'atlas/articles/+page.svelte',
		load: 'atlas/articles/+page.server.ts',
		address: () => '/atlas/articles'
	},
	{ page: 'data/+page.svelte', address: () => '/data' },
	{ page: 'data/watch/+page.svelte', address: () => '/data/watch' },
	{
		page: 'data/watch/[id]/+page.svelte',
		load: 'data/watch/[id]/+page.server.ts',
		entries: 'data/watch/[id]/+page.server.ts',
		address: (p) => `/data/watch/${p.id}`
	},
	{ page: 'credits/+page.svelte', load: 'credits/+page.server.ts', address: () => '/credits' },
	{ page: 'colophon/+page.svelte', load: 'colophon/+page.server.ts', address: () => '/colophon' },
	{ page: 'library/+page.svelte', load: 'library/+page.server.ts', address: () => '/library' },
	{ page: 'about/+page.svelte', address: () => '/about' },
	{ page: 'privacy/+page.svelte', address: () => '/privacy' }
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

// Pages of the site that no pattern of the body's lens.json finds anything on, and entries whose panel
// holds no term, so that their only marks stand on the catalogue behind it, where the scrim keeps a
// reader from them. Both are facts of one body of content: its checks.json lists them.
const UNCOVERED = checks().lens_uncovered;
const BEHIND_ONLY = checks().lens_behind_only;

// Each credit of a picture as a page words it: who and the licence, or whose all rights are.
const credits = () =>
	Object.values(read<Record<string, Picture>>('pictures')).flatMap((record) => {
		const credit = creditOf(pictureOf(record));
		if (!credit) return [];
		const sign = credit.author.indexOf('©');
		return [
			`${credit.author} · ${credit.licence}`,
			...(sign < 0 ? [] : [credit.author.slice(sign)])
		];
	});

let marksInCredits: [string, string][];
let notes: LensNote[];
let found: Map<string, string[]>;
let panels: Map<string, string[]>;

const marked = (html: string) => findMarks(textOf(html), notes).map((hit) => notes[hit.note].id);

beforeAll(async () => {
	notes = (await import('./list.server')).lensNotes();
	const made = await pages();
	found = new Map([...made.pages].map(([address, html]) => [address, marked(html)]));
	panels = new Map([...made.panels].map(([address, html]) => [address, marked(html)]));
	const said = credits();
	marksInCredits = [...made.pages].flatMap(([address, html]) => {
		const runs = textOf(html).map((run) => run.replace(/\s+/g, ' '));
		return findMarks(runs, notes)
			.filter(({ run, start, end }) =>
				said.some((credit) => {
					const at = runs[run].indexOf(credit);
					return at >= 0 && start >= at && end <= at + credit.length;
				})
			)
			.map(({ run }): [string, string] => [address, runs[run].trim()]);
	});
}, 300_000);

const without = (from: Map<string, string[]>) =>
	[...from].filter(([, terms]) => !terms.length).map(([address]) => address);

describe('a picture’s credit', () => {
	it('holds a mark of the Lens on no page', () => {
		expect(marksInCredits).toEqual([]);
	});
});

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
