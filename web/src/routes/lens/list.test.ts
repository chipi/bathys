import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { render } from 'svelte/server';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import BottomBar from '#lib/components/shell/BottomBar.svelte';
import SiteFooter from '#lib/components/shell/SiteFooter.svelte';
import SiteHeader from '#lib/components/shell/SiteHeader.svelte';
import { wholeWords } from '#lib/lens.ts';
import { all, checks, CONTENT, first, read } from '../../../tests/body';

vi.mock('$app/env', () => ({ building: true }));

const REVIEW = { on: '2026-12-25', file: 'review.md' };
let root: string;

type Article = { id: string; section: string; title: string; state: string };
type Lensed = { term: string; target?: { kind: string; id: string } };
const articles = all<Article>('science-article');
const lens = read<Lensed[]>('lens');
const to = (kind: string) =>
	lens.filter((one) => one.target?.kind === kind).map((one) => ({ ...one, id: one.target!.id }));
// Two terms that lead to full articles: one article is read by a reviewer, the other is not.
const [open, shut] = to('science-article').filter(
	(one) => articles.find((article) => article.id === one.id)?.state === 'full'
);
const article = (id: string) => articles.find((one) => one.id === id)!;
const address = (id: string) => `/science/${article(id).section}/${id}`;

function change(path: string, changes: object) {
	const file = join(root, path);
	writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, 'utf8')), ...changes }));
}

beforeAll(() => {
	root = mkdtempSync(join(tmpdir(), 'lens-content-'));
	cpSync(CONTENT, root, { recursive: true });
	change(`science-article/${open.id}.json`, { reviewed: REVIEW });
	change(`science-article/${shut.id}.json`, { reviewed: false });
});

afterAll(() => {
	vi.unstubAllEnvs();
	rmSync(root, { recursive: true });
});

async function served(release = false, lens?: object[]) {
	if (lens) writeFileSync(join(root, 'lens.json'), JSON.stringify(lens));
	vi.stubEnv('BATHYS_CONTENT_DIR', root);
	vi.stubEnv('BATHYS_RELEASE', release ? '1' : '');
	vi.resetModules();
	const route = await import('./terms.json/+server.ts');
	const answer = await route.GET({} as Parameters<typeof route.GET>[0]);
	expect(route.prerender).toBe(true);
	return (await answer.json()) as import('#lib/lens.ts').LensNote[];
}

const sentences = (of: string) =>
	of
		.split(/(?<=[.!?])\s+/)
		.slice(0, 2)
		.join(' ');
const definition = (id: string) =>
	read<{ terms: { id: string; d: string }[] }>('glossary').terms.find((term) => term.id === id)!.d;

describe('the list of terms', () => {
	it('says the glossary’s sentences and leads to the piece', async () => {
		const notes = new Map((await served()).map((note) => [note.id, note]));
		const section = first('term that leads to a section', to('science-section'));
		const alone = first(
			'term that leads to the glossary',
			lens,
			(one) => !one.target || one.target.kind === 'term'
		);
		const name = read<{ name: string }>(`science-section/${section.id}`).name;

		expect(notes.get(shut.term)).toMatchObject({
			line: sentences(definition(shut.term)),
			href: address(shut.id),
			link: `Read the science article: ${article(shut.id).title}`
		});
		expect(notes.get(section.term)).toMatchObject({
			line: sentences(definition(section.term)),
			href: `/science/${section.id}`,
			link: `Read the science section: ${name}`
		});
		expect(notes.get(alone.term)).toMatchObject({
			line: sentences(definition(alone.term)),
			href: `/science/glossary#${alone.term}`,
			link: 'In the glossary'
		});
		// Definitions written out: the third sentence is left out, and "2,000 m." ends none.
		const written = Object.entries(checks().lens_lines);
		expect(written.length).toBeGreaterThan(0);
		for (const [term, line] of written) {
			expect(notes.get(term)?.line).toBe(line);
			expect(definition(term).length).toBeGreaterThan(line.length);
		}
	}, 60_000);

	it('has patterns that are all readable', async () => {
		for (const note of await served()) {
			for (const pattern of note.match) expect(() => wholeWords(pattern)).not.toThrow();
		}
	}, 60_000);

	it('offers no term whose article is planned', async () => {
		// A body may have finished its plan: the copy then gets a planned article of its own, made from
		// a full one for this test only. Not from "baselines", which the code links to by name.
		const drafted = articles.find((one) => one.state === 'planned');
		const still =
			drafted ??
			first(
				'full article beside another, to plan',
				articles,
				(one) =>
					one.state === 'full' &&
					![open.id, shut.id, 'baselines'].includes(one.id) &&
					articles.some(
						(other) =>
							other.id !== one.id && other.section === one.section && other.state === 'full'
					)
			);
		const file = join(root, `science-article/${still.id}.json`);
		const before = readFileSync(file, 'utf8');
		if (!drafted) {
			const { id, section, title } = still;
			writeFileSync(file, JSON.stringify({ id, section, title, state: 'planned' }));
		}
		const planned = [
			{
				term: open.term,
				match: ['reserve'],
				target: { kind: 'science-article', id: still.id }
			}
		];

		expect(await served(false, planned)).toEqual([]);
		writeFileSync(join(root, 'lens.json'), JSON.stringify(lens));
		writeFileSync(file, before);
	}, 60_000);

	it('leads to no page a release withholds', async () => {
		const before = (await served()).map((note) => note.href);
		const held = await served(true);
		const articles = held
			.map((note) => note.href.split('/'))
			.filter((path) => path.length === 4)
			.map((path) => path[3]);

		expect(before).toContain(address(shut.id));
		expect(held.map((note) => note.id)).not.toContain(shut.term);
		expect(held.map((note) => note.href)).toContain(address(open.id));
		for (const id of articles) {
			const file = join(root, `science-article/${id}.json`);
			expect(JSON.parse(readFileSync(file, 'utf8')).reviewed, id).toBeTruthy();
		}
	}, 60_000);
});

describe('the Lens stays on', () => {
	const hrefs = (html: string) => [...html.matchAll(/href="(\/[^"]*)"/g)].map((match) => match[1]);

	it.each([
		['top bar', () => render(SiteHeader, { props: { ...shellProps(), path: '/atlas' } })],
		['phone bar', () => render(BottomBar, { props: { path: '/atlas', lensOn: true } })],
		['footer', () => render(SiteFooter, { props: { lensOn: true } })]
	])('in every address the %s writes', (_, draw) => {
		const found = hrefs(draw().body);

		expect(found.length).toBeGreaterThan(0);
		expect(found.filter((href) => !href.endsWith('?lens=on'))).toEqual([]);
	});
});

function shellProps() {
	return { lensOn: true, onLens: () => {}, onSearch: () => {} };
}
