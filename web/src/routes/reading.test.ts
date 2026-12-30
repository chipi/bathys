// What a reader of Science, Credits, the Colophon, the Library and a cited page is given.
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Component, ComponentProps } from 'svelte';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Glossary from '#lib/components/science/Glossary.svelte';
import { contactOf } from '#lib/contact.ts';
import { data as words, globe, science, shell } from '#lib/strings/index.ts';
import * as articleRoute from './science/[section]/[article]/+page.server';
import * as indexRoute from './science/articles/+page.server';
import * as colophonRoute from './colophon/+page.server';
import Colophon from './colophon/+page.svelte';
import * as creditsRoute from './credits/+page.server';
import Credits from './credits/+page.svelte';
import * as entryRoute from './atlas/[kind]/[id]/+page.server';
import * as featureRoute from './atlas/[kind]/[id]/story/+page.server';
import * as storyRoute from './stories/[id]/+page.server';
import { glossaryLetters } from './science/views.server';
import { CONTENT } from '../../tests/body';

const env = vi.hoisted(() => ({ building: true }));
vi.mock('$app/env', () => ({
	get building() {
		return env.building;
	}
}));
vi.mock('$app/state', () => ({
	page: { url: new URL('http://localhost/'), status: 404, state: {}, data: {}, params: {} }
}));
vi.mock('$app/navigation', () => ({
	afterNavigate: () => {},
	goto: () => {},
	preloadData: () => {}
}));

const pages = import.meta.glob<{ default: Component<Record<string, unknown>> }>([
	'./**/+page.svelte',
	'./**/+page@.svelte',
	'./+error.svelte'
]);

const drawn = async (file: string, data?: unknown) =>
	render((await pages[file]()).default, { props: data ? { data } : {} }).body;

type Load = (event: { params: Record<string, string> }) => unknown;
const load = <T>(route: { load: unknown }, params: Record<string, string> = {}) =>
	(route.load as Load)({ params }) as T;
const first = async (route: { entries: unknown }) =>
	(await (route.entries as () => Promise<Record<string, string>[]>)())[0];

const plain = (html: string) =>
	html
		.replace(/<!--.*?-->/g, '')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ');
const hrefs = (html: string) => [...html.matchAll(/<a[^>]*?\shref="([^"]*)"/g)].map((m) => m[1]);
const json = <T>(path: string): T => JSON.parse(readFileSync(`${CONTENT}/${path}`, 'utf8'));

afterEach(() => {
	env.building = true;
	vi.unstubAllEnvs();
});

function changed(file: string, change: (document: never) => void, read: () => void) {
	const root = mkdtempSync(join(tmpdir(), 'bathys-reading-'));
	cpSync(CONTENT, root, { recursive: true });
	const document = JSON.parse(readFileSync(join(root, file), 'utf8'));
	change(document as never);
	writeFileSync(join(root, file), JSON.stringify(document));
	vi.stubEnv('BATHYS_CONTENT_DIR', root);
	env.building = false;
	try {
		read();
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
}

type ColophonData = ComponentProps<typeof Colophon>['data'];
type CreditsData = ComponentProps<typeof Credits>['data'];

describe('the Colophon', () => {
	it('says once that Bathys is made with AI, and nothing of a review', () => {
		const data = load<ColophonData>(colophonRoute);
		const said = plain(render(Colophon, { props: { data } }).body);

		expect(said.split(words.colophon.ai)).toHaveLength(2);
		expect(said).not.toMatch(/language model|reviewed|independent review/i);
	});

	it('lists no stand-in face as a typeface', () => {
		const fonts = load<ColophonData>(colophonRoute).sections.find((s) => s.id === 'fonts')!;

		expect(fonts.items.length).toBeGreaterThan(0);
		for (const { name } of fonts.items) expect(name).not.toMatch(/fallback/i);
	});

	it('says that a contact address is coming while none is set, and invents none', () => {
		const data = load<ColophonData>(colophonRoute);
		const html = render(Colophon, { props: { data } }).body;
		const contact = html.slice(html.indexOf('id="contact"'));

		expect(plain(contact)).toContain(words.colophon.contact.coming);
		expect(contact).not.toContain('mailto:');
	});

	it('counts an illustration only where Credits counts it', () => {
		const listed = () =>
			load<CreditsData>(creditsRoute).sections.find((s) => s.id === 'bathys-illustrations')!;
		const counted = () =>
			load<ColophonData>(colophonRoute).sections.find((s) => s.id === 'generated-illustrations')!
				.items[0].name;
		// A drawing whose file a picture record with a source page also holds: Credits lists that
		// record under its source, not among the illustrations.
		const files = new Set(
			Object.values(json<Record<string, { file: string }>>('graphics.json')).map((r) => r.file)
		);
		const pictureIds = load<CreditsData>(creditsRoute)
			.sections.flatMap((s) => s.items)
			.filter((item) => item.key.startsWith('pictures-'))
			.map((item) => item.key.slice('pictures-'.length));

		changed(
			'pictures.json',
			(records: Record<string, { file: string; own?: boolean; source_page_url: string }>) => {
				const id = pictureIds.find((key) => !records[key].own && records[key].source_page_url)!;
				records[id].file = [...files][0];
			},
			() => expect(counted()).toBe(words.colophon.illustrations.name(listed().items.length))
		);
	}, 120_000);
});

describe('a contact address', () => {
	it('is an email address or a web address, or nothing', () => {
		expect(contactOf('')).toBeNull();
		expect(contactOf('someone@example.org')).toEqual({
			label: 'someone@example.org',
			href: 'mailto:someone@example.org'
		});
		expect(contactOf('https://example.org/contact')).toEqual({
			label: 'example.org/contact',
			href: 'https://example.org/contact'
		});
		expect(() => contactOf('call me')).toThrow(/PUBLIC_BATHYS_CONTACT/);
		expect(() => contactOf('javascript:alert(1)')).toThrow(/PUBLIC_BATHYS_CONTACT/);
	});
});

describe('the glossary', () => {
	interface Terms {
		sources: { id: string; label: string; url: string }[];
		terms: { id: string; see?: string[]; sources?: string[] }[];
	}
	const found = () =>
		glossaryLetters().flatMap((letter) => letter.terms) as ComponentProps<
			typeof Glossary
		>['letters'][number]['terms'];
	const html = () => render(Glossary, { props: { letters: glossaryLetters() } }).body;

	it('shows under a term the sources its record names, with their links', () => {
		changed(
			'glossary.json',
			(glossary: Terms) => {
				glossary.terms[0].sources = [glossary.sources[0].id];
				delete glossary.terms[1].sources;
			},
			() => {
				const { sources, terms } = json<Terms>('glossary.json');
				const one = found().find((t) => t.id === terms[0].id)!;
				const none = found().find((t) => t.id === terms[1].id)!;

				expect(one.sources).toEqual([{ label: sources[0].label, url: sources[0].url }]);
				expect(none.sources).toEqual([]);
				expect(hrefs(html())).toContain(sources[0].url.replaceAll('&', '&amp;'));
			}
		);
	}, 120_000);

	it('refuses a term that names a source the glossary does not hold', () => {
		changed(
			'glossary.json',
			(glossary: Terms) => {
				glossary.terms[0].sources = ['no-such-source'];
			},
			() => expect(() => glossaryLetters()).toThrow(/no-such-source/)
		);
	}, 120_000);

	it('makes each “see also” a link to its term', () => {
		const rendered = hrefs(html());
		const { terms } = json<Terms>('glossary.json');
		let checked = 0;
		for (const id of terms.flatMap((term) => term.see ?? [])) {
			expect(rendered).toContain(`#${id}`);
			checked += 1;
		}
		expect(checked).toBeGreaterThan(0);
	});

	it('leads from a term to the written article the Lens record names', () => {
		const lens = json<{ term: string; target?: { kind: string; id: string } }[]>('lens.json');
		const rendered = hrefs(html());
		let checked = 0;
		for (const { term, target } of lens) {
			if (target?.kind !== 'science-article') continue;
			const article = json<{ state: string; section: string }>(`science-article/${target.id}.json`);
			const shown = found().find((t) => t.id === term)!;
			if (article.state !== 'full') continue;
			expect(shown.article, term).not.toBeNull();
			expect(rendered).toContain(shown.article!.href);
			checked += 1;
		}
		expect(checked).toBeGreaterThan(0);
	});
});

describe('the Library', () => {
	it('names the groups of books, textbooks and the press in the plural, once each', () => {
		const { names } = words.library;

		expect([names.book, names.textbook]).toEqual(['Books and textbooks', 'Books and textbooks']);
		expect([names.press, names.news, names.media]).toEqual(Array(3).fill('News and media'));
	});
});

describe('the thanks on Credits', () => {
	it('names who the listed pictures are credited to, and the Globe’s software', () => {
		const data = load<CreditsData>(creditsRoute);
		const html = plain(render(Credits, { props: { data } }).body);
		const records =
			json<Record<string, { author_or_credit: string; own?: boolean }>>('pictures.json');

		expect(data.thanks.pictures.length).toBeGreaterThan(0);
		const credited = Object.values(records)
			.filter((record) => !record.own)
			.map((record) => record.author_or_credit);
		for (const name of data.thanks.pictures) {
			expect(
				credited.some((credit) => credit.includes(name)),
				name
			).toBe(true);
			expect(name).not.toMatch(/^(unknown|unidentified|unlisted)/i);
		}
		expect(new Set(data.thanks.pictures).size).toBe(data.thanks.pictures.length);
		expect(data.thanks.data).toContain(globe.credits.names.gebco);
		expect(html).toContain(words.credits.thanks.heading);
		expect(html).toContain('CesiumJS');
		const { license } = JSON.parse(
			readFileSync('node_modules/@cesium/engine/package.json', 'utf8')
		) as { license: string };
		expect(license).toBe('Apache-2.0');
		expect(html).toContain('Apache License 2.0');
	});
});

describe('cite this page', () => {
	const cited = (html: string) => plain(html.slice(html.indexOf('class="cite')));

	it('stands on a science article with its title, address and the day it was checked', async () => {
		const params = await first(articleRoute);
		const data = load<{ article: { title: string; reviewed: string | null } }>(
			articleRoute,
			params
		);
		const said = cited(await drawn('./science/[section]/[article]/+page.svelte', data));

		expect(said).toContain(shell.cite.name);
		expect(said).toContain(`/science/${params.section}/${params.article}`);
		expect(said).toContain('Bathys');
		if (data.article.reviewed) expect(said).toContain(data.article.reviewed);
	});

	it('stands on a story', async () => {
		const params = await first(storyRoute);
		const data = load<object>(storyRoute, params);

		expect(cited(await drawn('./stories/[id]/+page.svelte', data))).toContain(
			`/stories/${params.id}`
		);
	});

	it('stands on a feature article', async () => {
		const params = await first(featureRoute);
		const data = load<object>(featureRoute, params);

		expect(cited(await drawn('./atlas/[kind]/[id]/story/+page@.svelte', data))).toContain(
			`/atlas/${params.kind}/${params.id}/story`
		);
	});

	it('stands on an Atlas entry, with a date only where its record holds one', async () => {
		const params = await first(entryRoute);
		const data = load<{ entry: { checked?: string } }>(entryRoute, params);
		const said = cited(await drawn('./atlas/[kind]/[id]/+page.svelte', data));

		expect(said).toContain(`/atlas/${params.kind}/${params.id}`);
		if (data.entry.checked) expect(said).toContain(data.entry.checked);
		else expect(said).not.toMatch(/checked/i);
	});
});

describe('a printed page', () => {
	const css = () => readFileSync('src/lib/styles/80-print.css', 'utf8');

	it('has a print stylesheet that the site loads', () => {
		expect(readFileSync('src/app.css', 'utf8')).toContain("'./lib/styles/80-print.css'");
		expect(css()).toMatch(/@media print/);
	});

	it('leaves out the bars, the footer and the search, and opens every section of an entry', () => {
		for (const hidden of ['.site-header', '.site-footer', '.bottom-bar', '.cat-scrim']) {
			expect(css()).toContain(hidden);
		}
		expect(css()).toMatch(/\.cat-panel section\[hidden\]/);
	});
});

describe('the page of every science article', () => {
	it('lists each written article once, as a link, under its section', async () => {
		const html = await drawn('./science/articles/+page.svelte', load(indexRoute));
		const full = readdirSync(`${CONTENT}/science-article`)
			.map((file) =>
				json<{ id: string; section: string; state: string }>(`science-article/${file}`)
			)
			.filter((article) => article.state === 'full')
			.map((article) => `/science/${article.section}/${article.id}`);
		const listed = hrefs(html).filter((href) => /^\/science\/[^/]+\/[^/]+$/.test(href));

		expect(indexRoute.prerender).toBe(true);
		expect(listed.sort()).toEqual(full.sort());
		expect(plain(html)).toContain(science.index.title);
	});
});

describe('the not-found page', () => {
	it('offers the search, the main sections and the list of articles', async () => {
		const html = await drawn('./+error.svelte');

		expect(hrefs(html)).toEqual(
			expect.arrayContaining([
				'/',
				'/globe',
				'/pulse',
				'/stories',
				'/atlas',
				'/science',
				'/data',
				'/science/articles'
			])
		);
		expect(html).toMatch(/<button[^>]*>/);
		expect(plain(html)).toContain(shell.search.name);
	});
});
