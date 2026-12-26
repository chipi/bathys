import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { render } from 'svelte/server';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { contentDir } from '#roots';
import BottomBar from '#lib/components/shell/BottomBar.svelte';
import SiteFooter from '#lib/components/shell/SiteFooter.svelte';
import SiteHeader from '#lib/components/shell/SiteHeader.svelte';
import { wholeWords } from '#lib/lens.ts';

const CONTENT = contentDir();

vi.mock('$app/env', () => ({ building: true }));

const REVIEW = { on: '2026-12-25', file: 'review.md' };
let root: string;

function change(path: string, changes: object) {
	const file = join(root, path);
	writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, 'utf8')), ...changes }));
}

beforeAll(() => {
	root = mkdtempSync(join(tmpdir(), 'lens-content-'));
	cpSync(CONTENT, root, { recursive: true });
	change('science-article/sst.json', { reviewed: REVIEW });
	change('science-article/heatwaves.json', { reviewed: false });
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

const content = (path: string) => JSON.parse(readFileSync(`${CONTENT}/${path}.json`, 'utf8'));
const sentences = (of: string) =>
	of
		.split(/(?<=[.!?])\s+/)
		.slice(0, 2)
		.join(' ');
const definition = (id: string) =>
	(content('glossary').terms as { id: string; d: string }[]).find((term) => term.id === id)!.d;

describe('the list of terms', () => {
	it('says the glossary’s sentences and leads to the piece', async () => {
		const notes = new Map((await served()).map((note) => [note.id, note]));

		expect(notes.get('gl-marine-heatwave')).toMatchObject({
			line: sentences(definition('gl-marine-heatwave')),
			href: '/science/temperature/heatwaves',
			link: 'Read the science article: Marine heatwaves'
		});
		expect(notes.get('gl-thermocline')).toMatchObject({
			line: sentences(definition('gl-thermocline')),
			href: '/science/temperature',
			link: 'Read the science section: Temperature'
		});
		expect(notes.get('gl-mpa')).toMatchObject({
			line: sentences(definition('gl-mpa')),
			href: '/science#gl-mpa',
			link: 'In the glossary'
		});
		// The definition has a third sentence, which the note leaves out.
		expect(notes.get('gl-argo-program')?.line).toBe(
			"About 4,000 robot floats drift through the world's ocean, measuring its temperature and saltiness. " +
				'Most dive to 2,000 m and come back up every 10 days to send their readings by satellite.'
		);
	}, 60_000);

	it('has patterns that are all readable', async () => {
		for (const note of await served()) {
			for (const pattern of note.match) expect(() => wholeWords(pattern)).not.toThrow();
		}
	}, 60_000);

	it('offers no term whose article is planned', async () => {
		const lens = content('lens');
		const planned = [
			{ term: 'gl-mpa', match: ['reserve'], target: { kind: 'science-article', id: 'vents' } }
		];

		expect(await served(false, planned)).toEqual([]);
		writeFileSync(join(root, 'lens.json'), JSON.stringify(lens));
	}, 60_000);

	it('leads to no page a release withholds', async () => {
		const open = (await served()).map((note) => note.href);
		const held = await served(true);
		const articles = held
			.map((note) => note.href.split('/'))
			.filter((path) => path.length === 4)
			.map((path) => path[3]);

		expect(open).toContain('/science/temperature/heatwaves');
		expect(held.map((note) => note.id)).not.toContain('gl-marine-heatwave');
		expect(held.map((note) => note.href)).toContain('/science/temperature/sst');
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
