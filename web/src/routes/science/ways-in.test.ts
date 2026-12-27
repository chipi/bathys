// The way into Science: an introduction, a tree of sections and their articles on every page, and
// the glossary on a page of its own.
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRawSnippet, type Component } from 'svelte';
import { render } from 'svelte/server';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { termAddress } from '#lib/address.ts';
import { forwarded } from '#lib/components/science/former.ts';
import Landing from '#lib/components/science/Landing.svelte';
import { science as words } from '#lib/strings/science.ts';
import { all, CONTENT, first, read } from '../../../tests/body';

vi.mock('$app/env', () => ({ building: true }));
vi.mock('$app/state', () => ({
	page: { url: new URL('http://localhost/'), status: 200, state: {}, data: {}, params: {} }
}));
vi.mock('$app/navigation', () => ({
	afterNavigate: () => {},
	goto: () => {},
	preloadData: () => {}
}));

const pages = import.meta.glob<{ default: Component<Record<string, unknown>> }>(
	'./**/+page.svelte'
);
type Load = (event: { params: Record<string, string> }) => unknown;
const loads = import.meta.glob<{ load: Load; entries?: () => Promise<Record<string, string>[]> }>(
	'./**/+page.server.ts'
);

async function drawn(route: string, params: Record<string, string> = {}) {
	const data = await (await loads[`./${route}+page.server.ts`]()).load({ params });
	const children = createRawSnippet(() => ({ render: () => '<div></div>' }));
	const page = (await pages[`./${route}+page.svelte`]()).default;
	return render(page, { props: { data, children } }).body;
}

interface ArticleFile {
	id: string;
	section: string;
	title: string;
	state: 'full' | 'planned';
}
const articles = all<ArticleFile>('science-article');
const sections = all<{ id: string; name: string; opener?: string[]; articles: string[] }>(
	'science-section'
);
const terms = read<{ terms: { id: string }[] }>('glossary').terms;
const address = (a: ArticleFile) => `/science/${a.section}/${a.id}`;
const escaped = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const hrefs = (html: string) => [...html.matchAll(/<a[^>]*?\shref="([^"]*)"/g)].map((m) => m[1]);
const plain = (html: string) =>
	html
		.replace(/<!--.*?-->/g, '')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ');
const trees = (html: string) =>
	[...html.matchAll(/<nav[^>]*class="sci-tree[^>]*>[\s\S]*?<\/nav>/g)].map((m) => m[0]);
const current = (html: string) =>
	[...html.matchAll(/<a[^>]*aria-current="page"[^>]*>/g)].map((m) => hrefs(m[0])[0]);
const opened = (html: string) =>
	[...html.matchAll(/<details[^>]*\sopen(?:="")?[^>]*>\s*<summary[\s\S]*?<\/summary>/g)].map((m) =>
		plain(m[0]).trim()
	);

async function every() {
	const found: { at: string; html: string }[] = [
		{ at: '/science', html: await drawn('') },
		{ at: '/science/glossary', html: await drawn('glossary/') }
	];
	for (const [route, names] of [
		['[section]/', ['section']],
		['[section]/[article]/', ['section', 'article']]
	] as const) {
		for (const params of await (
			await loads[`./${route}+page.server.ts`]()
		).entries!()) {
			found.push({
				at: `/science/${names.map((n) => params[n]).join('/')}`,
				html: await drawn(route, params)
			});
		}
	}
	return found;
}

let cache: ReturnType<typeof every> | undefined;
const built = () => (cache ??= every());

describe('the glossary on its own page', () => {
	it('is where a term’s address leads', () => {
		expect(termAddress('gl-test')).toBe('/science/glossary#gl-test');
	});

	it('holds every term, under its own heading', async () => {
		const html = await drawn('glossary/');

		for (const { id } of terms) expect(html).toContain(`id="${id}"`);
		expect(html).toMatch(new RegExp(`<h1[^>]*>${words.glossary}</h1>`));
	}, 120_000);

	it('takes over every former glossary fragment of the landing', () => {
		const former = { light: '/science/light' };

		for (const hash of [`#${terms[0].id}`, '#gl-h', '#gl-A']) {
			expect(forwarded(hash, former)).toBe(`/science/glossary${hash}`);
		}
		expect(forwarded('#light', former)).toBe('/science/light');
		expect(forwarded('#sunlit', former)).toBeNull();
		expect(forwarded('', former)).toBeNull();
		expect(forwarded('#constructor', former)).toBeNull();
	});

	it('is not the address of a science section', () => {
		for (const { id } of sections) expect(['glossary', 'articles']).not.toContain(id);
	});
});

describe('the landing', () => {
	it('holds no glossary term and no section card', async () => {
		const html = await drawn('');

		for (const { id } of terms) expect(html).not.toContain(`id="${id}"`);
		expect(html).not.toContain('sci-card');
	}, 120_000);

	it('leads to the first lesson, the list, the glossary by letter and the instruments', async () => {
		const links = hrefs(await drawn(''));
		const tools = all<{ id: string; tool: string | null }>('science-section').filter(
			(one) => one.tool
		);
		const light = first('section with the light instrument', tools, (one) => one.tool === 'light');

		expect(links).toEqual(
			expect.arrayContaining([
				`/science/${light.id}`,
				'/science/articles',
				'/science/glossary',
				...tools.map((one) => `/science/${one.id}`)
			])
		);
		expect(links.filter((href) => href.startsWith('/science/glossary#gl-')).length).toBeGreaterThan(
			0
		);
	}, 120_000);

	it('shows an introduction when there is one, and today’s line until then', () => {
		const props = { letters: [], instruments: [], start: null };
		const without = render(Landing, { props: { ...props, intro: null } }).body;
		const made = render(Landing, {
			props: { ...props, intro: ['A made-up first paragraph.', 'A made-up second.'] }
		}).body;

		expect(without).toContain(words.line);
		expect(made).toContain('A made-up first paragraph.');
		expect(made).toContain('A made-up second.');
		expect(made).not.toContain(words.line);
	});
});

describe('the tree of Science', () => {
	it('lists every written article in each of its two renderings on every page', async () => {
		const full = articles.filter((a) => a.state === 'full').map(address);
		for (const { at, html } of await built()) {
			const both = trees(html);
			expect(both, at).toHaveLength(2);
			for (const tree of both) {
				expect(hrefs(tree), at).toEqual(expect.arrayContaining(full));
				expect(hrefs(tree), at).toContain('/science/articles');
				expect(hrefs(tree), at).toContain('/science/glossary');
				expect(tree, at).not.toMatch(/<summary[^>]*>(?:(?!<\/summary>)[\s\S])*<a[\s>]/);
			}
		}
	}, 300_000);

	it('marks the current page once, and opens its section alone', async () => {
		for (const { at, html } of await built()) {
			for (const tree of trees(html)) {
				expect(current(tree), at).toEqual([at]);
				const section = sections.find((s) => s.id === at.split('/')[2]);
				expect(opened(tree), at).toHaveLength(section ? 1 : 0);
				if (section) expect(opened(tree)[0], at).toContain(escaped(section.name));
			}
		}
	}, 300_000);

	it('calls a section’s own page its first lesson, or an overview where it has none', async () => {
		const [tree] = trees((await built())[0].html);
		for (const section of sections) {
			const link = tree.match(
				new RegExp(`<a[^>]*href="/science/${section.id}"[^>]*>([\\s\\S]*?)</a>`)
			)![1];
			expect(plain(link).trim()).toBe(section.opener ? words.tree.opener : words.tree.overview);
		}
	}, 300_000);

	it('names a planned article without linking it', async () => {
		const [tree] = trees((await built())[0].html);
		for (const one of articles.filter((a) => a.state === 'planned')) {
			expect(tree).toContain(escaped(one.title));
			expect(hrefs(tree)).not.toContain(address(one));
		}
	}, 300_000);

	it('says where the reader stands on the phone’s bar', async () => {
		const one = first('written article', articles, (a) => a.state === 'full');
		const section = sections.find((s) => s.id === one.section)!;
		const html = await drawn('[section]/[article]/', { section: one.section, article: one.id });
		const at = section.articles.indexOf(one.id) + 1;

		expect(plain(html)).toContain(
			`${words.tree.contents} · ${escaped(section.name)}, ${at} of ${section.articles.length}`
		);
		expect(html).toContain('href="#science-page"');
		expect(plain(html)).toContain(words.tree.skipArticle);
	}, 120_000);

	it('takes the place of the pill rail', async () => {
		for (const { at, html } of await built()) expect(html, at).not.toContain('sci-rail');
	}, 300_000);
});

describe('a release', () => {
	const root = mkdtempSync(join(tmpdir(), 'bathys-test-tree-'));
	afterAll(() => {
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
		rmSync(root, { recursive: true });
	});

	it('holds no planned title and no unreviewed article in the tree', async () => {
		cpSync(CONTENT, root, { recursive: true });
		const full = articles.filter((a) => a.state === 'full');
		const held = first('written article', full);
		const file = join(root, `science-article/${held.id}.json`);
		writeFileSync(
			file,
			JSON.stringify({ ...JSON.parse(readFileSync(file, 'utf8')), reviewed: false })
		);
		vi.stubEnv('BATHYS_CONTENT_DIR', root);
		vi.stubEnv('BATHYS_RELEASE', '1');
		vi.stubGlobal('__BATHYS_RELEASE__', true);
		vi.resetModules();
		const { scienceTree } = await import('./views.server');
		const listed = scienceTree().flatMap((section) => section.articles);
		const titles = listed.map((a) => a.title);

		expect(listed.every((a) => a.href)).toBe(true);
		expect(listed.map((a) => a.href)).not.toContain(address(held));
		for (const one of articles.filter((a) => a.state === 'planned')) {
			expect(titles).not.toContain(one.title);
		}
	}, 120_000);
});
