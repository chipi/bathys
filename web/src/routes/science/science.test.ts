import { readdirSync, readFileSync } from 'node:fs';
import type { ComponentProps } from 'svelte';
import { render } from 'svelte/server';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { storyAddress } from '#lib/address.ts';
import { served } from '#lib/components/atlas/routes.ts';
import Article from '#lib/components/science/Article.svelte';
import Glossary from '#lib/components/science/Glossary.svelte';
import ScienceTree from '#lib/components/science/ScienceTree.svelte';
import { echoTime, pressureAt } from '#lib/components/science/instruments.ts';
import Landing from '#lib/components/science/Landing.svelte';
import Part from '#lib/components/science/Part.svelte';
import Section from '#lib/components/science/Section.svelte';
import { entries as articleEntries, load as articleLoad } from './[section]/[article]/+page.server';
import { entries as sectionEntries, load as sectionLoad } from './[section]/+page.server';
import { load as landingLoad } from './+page.server';
import { entries as figurePages } from './figures/[id]/+page.server';
import { checks, CONTENT } from '../../../tests/body';

vi.mock('$app/env', () => ({ building: true }));

const figureAddresses = (await figurePages()).map(({ id }) => `/science/figures/${id}`);

interface ArticleFile {
	id: string;
	section: string;
	title: string;
	state: 'full' | 'planned';
	parts?: { h: string }[];
	sources?: { url: string }[];
	terms?: string[];
	more?: string[];
	relations?: { to_kind: string; to_id: string }[];
}

const read = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8'));
const folder = <T>(name: string) =>
	new Map(
		readdirSync(`${CONTENT}/${name}`)
			.filter((file) => file.endsWith('.json'))
			.map((file) => [file.slice(0, -5), read<T>(`${CONTENT}/${name}/${file}`)])
	);

const articles = folder<ArticleFile>('science-article');
const sections = folder<{ name: string; articles: string[] }>('science-section');
const order = read<{ sections: string[] }>(`${CONTENT}/order.json`).sections;
const full = [...articles.values()].filter((a) => a.state === 'full');
const planned = [...articles.values()].filter((a) => a.state === 'planned');

const escaped = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const hrefs = (html: string) => [...html.matchAll(/<a[^>]*?\shref="([^"]*)"/g)].map((m) => m[1]);

let landing: string;
let tree: string;
let glossary: string;
const sectionPages = new Map<string, string>();
const articlePages = new Map<string, string>();

beforeAll(async () => {
	const data = (await landingLoad({} as Parameters<typeof landingLoad>[0])) as ComponentProps<
		typeof Landing
	> &
		ComponentProps<typeof ScienceTree>;
	landing = render(Landing, {
		props: data
	}).body;
	tree = render(ScienceTree, { props: { tree: data.tree, here: '/science' } }).body;
	const { glossaryLetters } = await import('./views.server');
	glossary = render(Glossary, { props: { letters: glossaryLetters() } }).body;
	for (const params of await sectionEntries()) {
		const found = (await sectionLoad({ params } as Parameters<
			typeof sectionLoad
		>[0])) as ComponentProps<typeof Section>;
		sectionPages.set(params.section, render(Section, { props: found }).body);
	}
	for (const params of await articleEntries()) {
		const found = (await articleLoad({ params } as Parameters<
			typeof articleLoad
		>[0])) as ComponentProps<typeof Article>;
		articlePages.set(params.article, render(Article, { props: found }).body);
	}
}, 120_000);

describe('the landing', () => {
	it('lists the sections of its tree in the order of order.json', () => {
		const listed = [...tree.matchAll(/<\/summary>[\s\S]*?href="\/science\/([^"/]+)"/g)].map(
			(m) => m[1]
		);

		expect(listed).toEqual(order);
	});

	it('has a glossary page that anchors every term', () => {
		const { terms } = read<{ terms: { id: string }[] }>(`${CONTENT}/glossary.json`);

		for (const { id } of terms) expect(glossary).toContain(`id="${id}"`);
	});
});

describe('section pages', () => {
	it('list exactly their articles, in order, and link only the full ones', () => {
		expect([...sectionPages.keys()].sort()).toEqual([...sections.keys()].sort());
		for (const [id, section] of sections) {
			const html = sectionPages.get(id)!;
			const titles = [...html.matchAll(/<span class="sci-row-t[^"]*"><b[^>]*>([^<]*)<\/b>/g)];

			expect(
				titles.map((m) => m[1]),
				id
			).toEqual(section.articles.map((a) => escaped(articles.get(a)!.title)));
			expect(
				hrefs(html).filter((href) => href.startsWith(`/science/${id}/`)),
				id
			).toEqual(
				section.articles
					.filter((a) => articles.get(a)!.state === 'full')
					.map((a) => `/science/${id}/${a}`)
			);
		}
	});
});

describe('article pages', () => {
	it('exist for every full article and for no planned one', () => {
		expect([...articlePages.keys()].sort()).toEqual(full.map((a) => a.id).sort());
		// A body may have finished its plan, so its checks.json says how many are left; a body that
		// does not say still has to have one, as before.
		const declared = checks().planned_articles;
		if (declared === undefined) expect(planned.length).toBeGreaterThan(0);
		else expect(planned.length).toBe(declared);
		for (const { section, id } of planned) {
			expect(() =>
				articleLoad({ params: { section, article: id } } as Parameters<typeof articleLoad>[0])
			).toThrowError(expect.objectContaining({ status: 404 }));
		}
	});

	it('render the title, each part heading and each source', () => {
		for (const file of full) {
			const html = articlePages.get(file.id)!;

			expect(html).toContain(`>${escaped(file.title)}</h1>`);
			for (const { h } of file.parts!) expect(html, file.id).toContain(`>${escaped(h)}</h2>`);
			for (const { url } of file.sources!) {
				expect(hrefs(html), file.id).toContain(url.replaceAll('&', '&amp;'));
			}
			expect(html).not.toContain('-review.md');
		}
	});

	it('show no value under "See it now"', () => {
		let rows = 0;
		for (const [id, html] of articlePages) {
			for (const [, value] of html.matchAll(/<dd[^>]*>(.*?)<\/dd>/gs)) {
				rows += 1;
				// A row Bathys measures nothing for also says what has to be done.
				expect(value.replace(/<[^>]*>/g, ''), id).toMatch(
					/^unavailable( TODO · data: measure this and show it here)?$/
				);
			}
		}
		expect(rows).toBeGreaterThan(0);
		const absent = Object.entries(checks().absent).filter(([path]) => path.startsWith('/science/'));
		expect(absent.length).toBeGreaterThan(0);
		for (const [path, words] of absent) {
			const html = articlePages.get(path.split('/').at(-1)!)!;
			for (const one of words) expect(html, path).not.toContain(one);
		}
	});

	it('lead to the list of every science article', () => {
		// A section page has the link in its tree.
		for (const html of [landing, tree, ...articlePages.values()])
			expect(html).toContain('href="/science/articles"');
	});

	it('link only to pages and anchors that are generated', () => {
		const pages = new Set([
			'/science',
			'/science/articles',
			'/science/glossary',
			'/science/reading-list',
			'/science/watch-list',
			...[...sectionPages.keys()].map((id) => `/science/${id}`),
			...full.map((a) => `/science/${a.section}/${a.id}`),
			...figureAddresses
		]);
		let checked = 0;
		const all = [landing, tree, glossary, ...sectionPages.values(), ...articlePages.values()];
		for (const html of all) {
			for (const href of hrefs(html)) {
				if (!href.startsWith('/science')) continue;
				const [path, anchor] = href.split('#');
				expect(pages, href).toContain(path);
				const target = path === '/science/glossary' ? glossary : landing;
				if (anchor) expect(target, href).toContain(`id="${anchor}"`);
				checked += 1;
			}
		}
		expect(checked).toBeGreaterThan(0);
		for (const file of full) {
			const links = hrefs(articlePages.get(file.id)!);
			for (const term of file.terms ?? []) expect(links).toContain(`/science/glossary#${term}`);
			for (const other of file.more ?? []) {
				const target = articles.get(other)!;
				const address = `/science/${target.section}/${other}`;
				if (target.state === 'full') expect(links).toContain(address);
				else expect(links).not.toContain(address);
			}
			for (const { to_kind, to_id } of file.relations ?? []) {
				expect(readdirSync(`${CONTENT}/${to_kind}`)).toContain(`${to_id}.json`);
				// A story has its own address, outside the Atlas's catalogue.
				expect(links).toContain(
					to_kind === 'story' ? storyAddress(to_id) : `/atlas/${to_kind}/${to_id}`
				);
			}
		}
	});

	it('show the keys and caption of an explainer without a picture, and no picture', () => {
		const html = render(Part, {
			props: {
				part: {
					h: 'A part',
					ps: [],
					quote: null,
					quoteAfter: null,
					list: null,
					table: null,
					figure: {
						type: 'explainer',
						src: null,
						alt: 'What it would show',
						marks: [[10, 10]],
						keys: [['A key.', 'What it names.']],
						caption: 'The caption.'
					}
				}
			}
		}).body;

		expect(html).toContain('The caption.');
		expect(html).toContain('A key.');
		expect(html).not.toContain('<img');
		expect(html).not.toContain('sa-mk');
	});
});

describe('the week-by-week diagram', () => {
	it('stands where a part names it, with no key list under it', () => {
		const named = full.filter((a) =>
			(a.parts as { h: string; fig?: string }[]).some((part) => part.fig === 'weeks')
		);
		for (const { id } of named) {
			expect(articlePages.get(id), id).toContain('A made-up reef, not a measurement');
			expect(articlePages.get(id), id).toContain('Degree heating weeks at the end of weeks');
		}
		expect(named.length).toBeGreaterThan(0);
	});
});

describe('captions', () => {
	it('name the illustration once', () => {
		for (const [id, html] of articlePages) {
			for (const [caption] of html.matchAll(/<figcaption[^>]*>.*?<\/figcaption>/gs)) {
				expect(caption.split('Bathys illustration').length, id).toBeLessThanOrEqual(2);
			}
		}
	});
});

describe('the instruments', () => {
	it('answer as the mock-up does', () => {
		expect([pressureAt(10), pressureAt(10935)]).toEqual(['2 bar', '1,128 bar']);
		expect([echoTime(1000), echoTime(100)]).toEqual(['1.3 s', '0.13 s']);
	});
});

describe('links from the Atlas', () => {
	it('reach sections and full articles only', () => {
		const [a] = full;
		const [b] = planned;

		const section = `/science/${[...sections.keys()][0]}`;
		expect(served(section)).toBe(section);
		expect(served(`/science/${a.section}/${a.id}`)).toBe(`/science/${a.section}/${a.id}`);
		// A body may have finished its plan: there is then no planned address to refuse.
		if (b) expect(served(`/science/${b.section}/${b.id}`)).toBeNull();
	});
});

describe('a glossary term’s “see also”', () => {
	it('names each term as the glossary writes it, capitals and all', async () => {
		const { glossaryLetters } = await import('./views.server');
		const { terms } = read<{ terms: { id: string; t: string; short?: string; see?: string[] }[] }>(
			`${CONTENT}/glossary.json`
		);
		const name = new Map(terms.map((t) => [t.id, t.short ?? t.t]));
		const shown = new Map(
			glossaryLetters()
				.flatMap((letter) => letter.terms)
				.map((t) => [t.id, t.see])
		);
		let checked = 0;
		for (const term of terms) {
			for (const id of term.see ?? []) {
				expect(shown.get(term.id), term.id).toContain(name.get(id)!);
				checked += 1;
			}
		}
		expect(checked).toBeGreaterThan(0);
	});
});
