import { readdirSync, readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import { served } from '#lib/components/atlas/routes.ts';
import { entries as entryParams } from '../atlas/[kind]/[id]/+page.server';
import * as storyRoute from './[id]/+page.server';
import * as indexRoute from './+page.server';
import StoryPage from './[id]/+page.svelte';
import IndexPage from './+page.svelte';
import { index } from './views.server';
import { checks, CONTENT } from '../../../tests/body';

const { entries, load } = storyRoute;

// Read the files once, as a build does; unbuilt, every loader call reads them all again.
vi.mock('$app/env', () => ({ building: true }));

interface File {
	id: string;
	title: string;
	question: string;
	published: string;
	evidence: Record<string, unknown>;
	chapters: {
		h: string;
		ps: string[];
		verdicts?: { idea: string; word: string }[];
		exhibit?: { type: string; rows?: unknown[][] };
	}[];
	sources: { label: string; url: string }[];
}

const json = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8'));

const files = readdirSync(`${CONTENT}/story`).map((name) => json<File>(`${CONTENT}/story/${name}`));
const order = json<{ lead_story: string; collections: { stories: string[] }[] }>(
	`${CONTENT}/order.json`
);

const text = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

type Data = Exclude<Awaited<ReturnType<typeof load>>, void>;

async function open(id: string) {
	const data = (await load({ params: { id } } as Parameters<typeof load>[0])) as Data;
	const html = render(StoryPage, { props: { data: data as never } }).body;
	return { data, html: html.replace(/<!--.*?-->/g, '') };
}

const count = (html: string, pattern: RegExp) => [...html.matchAll(pattern)].length;

describe('stories index', () => {
	it('lists every story once, the lead first, then the newest', () => {
		// Stories published on one day keep the order file's order.
		const listed = [...new Set(order.collections.flatMap((c) => c.stories))];
		const at = (id: string) => (listed.indexOf(id) + 1 || listed.length + 1) - 1;
		const expected = [
			order.lead_story,
			...files
				.filter((file) => file.id !== order.lead_story)
				.sort((a, b) => b.published.localeCompare(a.published) || at(a.id) - at(b.id))
				.map((file) => file.id)
		];
		const data = index();

		expect([data.lead, ...data.more].map((card) => card.id)).toEqual(expected);
		expect(expected).toHaveLength(files.length);
		const html = render(IndexPage, { props: { data: data as never } }).body;
		const linked = [...html.matchAll(/href="\/stories\/([a-z0-9-]+)"/g)].map((found) => found[1]);
		expect(linked).toEqual(expected);
		for (const card of [data.lead, ...data.more]) {
			expect(html).toContain(text(card.question));
			expect(html).toContain(text(card.dek));
		}
		const absent = checks().absent['/stories'];
		expect(absent.length).toBeGreaterThan(0);
		for (const words of absent) expect(html).not.toContain(words);
	});
});

describe('story pages', () => {
	// The adapter's fallback hides a route left out of the prerender: the build passes without its pages.
	it('are written to files at build time, the index too', () => {
		expect([indexRoute, storyRoute]).toEqual([
			expect.objectContaining({ prerender: true }),
			expect.objectContaining({ prerender: true })
		]);
	});

	it('are generated for every file and for no other id', async () => {
		expect((await entries()).map(({ id }) => id).sort()).toEqual(files.map((f) => f.id).sort());
		expect(() =>
			load({ params: { id: 'no-such-story' } } as Parameters<typeof load>[0])
		).toThrowError(expect.objectContaining({ status: 404 }));
	});

	it.each(files)('$id renders its question, chapters and sources', async (file) => {
		const { html } = await open(file.id);

		expect(html).toContain(text(file.question));
		for (const chapter of file.chapters) expect(html).toContain(`<h2>${text(chapter.h)}</h2>`);
		for (const source of file.sources) expect(html).toContain(text(source.label));
		expect(count(html, /<ol class="s-sources[^>]*>/g)).toBe(1);
		const list = html.split(/<ol class="s-sources[^>]*>/)[1].split('</ol>')[0];
		expect(count(list, /<li>/g)).toBe(file.sources.length);
	});

	it.each(files)('$id has a note for every marker and marks every note', async (file) => {
		const written = file.chapters.flatMap((c) =>
			c.ps.flatMap((p) => [...p.matchAll(/\{ev:([a-z0-9-]+)\}/g)].map((found) => found[1]))
		);
		const { html } = await open(file.id);
		const marks = [...html.matchAll(/href="#ev-([a-z0-9-]+)"/g)].map((found) => found[1]);
		const notes = [...html.matchAll(/id="ev-([a-z0-9-]+)"/g)].map((found) => found[1]);

		expect(marks).toEqual(written);
		expect(notes.sort()).toEqual(Object.keys(file.evidence).sort());
		expect([...new Set(written)].sort()).toEqual(notes);
		expect(html).not.toContain('{ev:');
		const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((found) => found[1]);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it('build each scorecard from the verdicts, in chapter order', async () => {
		const rows: Record<string, number> = {};
		for (const file of files) {
			const { html } = await open(file.id);
			if (!file.chapters.some((c) => c.exhibit?.type === 'scorecard')) {
				expect(html, file.id).not.toContain('s-score');
				continue;
			}
			const title = html.split('<figure class="s-chart s-score">').at(-1)!;
			const body = title.split('<tbody>')[1].split('</tbody>')[0];
			const ideas = [...body.matchAll(/<th scope="row">([^<]*)<\/th>/g)].map((found) => found[1]);
			expect(ideas, file.id).toEqual(
				file.chapters.flatMap((c) => (c.verdicts ?? []).map((v) => text(v.idea)))
			);
			rows[file.id] = ideas.length;
		}

		const written = files
			.filter((file) => file.chapters.some((c) => c.exhibit?.type === 'scorecard'))
			.map((file) => [file.id, file.chapters.flatMap((c) => c.verdicts ?? []).length]);
		expect(written.length).toBeGreaterThan(0);
		expect(rows).toEqual(Object.fromEntries(written));
	});

	it('give a chapter one verdict line that holds each of its verdicts', async () => {
		for (const file of files) {
			const { html } = await open(file.id);
			const judged = file.chapters.filter((c) => c.verdicts?.length);
			const lines = [...html.matchAll(/<p class="s-verdict">(.*?)<\/p>/gs)].map(
				(found) => found[1]
			);
			expect(lines, file.id).toHaveLength(judged.length);
			judged.forEach((chapter, k) => {
				for (const { word } of chapter.verdicts!) expect(lines[k]).toContain(`${word}.`);
			});
		}
	});

	it('draw one mark for each number of a chart', async () => {
		let charts = 0;
		for (const file of files) {
			const { html } = await open(file.id);
			const figures = [...html.matchAll(/<figure class="s-chart s-(bars|line)">.*?<\/figure>/gs)];
			const exhibits = file.chapters.flatMap((c) =>
				c.exhibit?.type === 'bars' || c.exhibit?.type === 'line' ? [c.exhibit] : []
			);
			expect(figures).toHaveLength(exhibits.length);
			exhibits.forEach((exhibit, k) => {
				const values = exhibit.rows!.map((row) => row[1]).filter((value) => value !== null);
				for (const value of values) expect(Number.isFinite(value), file.id).toBe(true);
				const [figure, type] = figures[k];
				const marks =
					type === 'bars'
						? count(figure, /<rect /g)
						: [...figure.matchAll(/<polyline[^>]* points="([^"]*)"/g)].flatMap((found) =>
								found[1].split(' ')
							).length;
				expect(marks, `${file.id} chart ${k}`).toBe(values.length);
				expect(figure).not.toContain('NaN');
				charts += 1;
			});
		}
		expect(charts).toBeGreaterThan(0);
	});

	it('link to no page that is not generated', async () => {
		const generated = new Set<string>([
			...files.map((f) => `/stories/${f.id}`),
			...(await entryParams()).map(({ kind, id }) => `/atlas/${kind}/${id}`)
		]);
		const planned = readdirSync(`${CONTENT}/science-article`)
			.map((name) =>
				json<{ id: string; section: string; state: string }>(`${CONTENT}/science-article/${name}`)
			)
			.filter((article) => article.state === 'planned')
			.map((article) => `/science/${article.section}/${article.id}`);
		for (const file of files) {
			const { html } = await open(file.id);
			const inside = [...html.matchAll(/href="(\/[^"#?]*)/g)].map((found) => found[1]);
			for (const address of inside) {
				// A chart's full-size link opens a picture the page shows, which is no page.
				if (address.startsWith('/media/')) {
					expect(html, file.id).toContain(`src="${address}"`);
					continue;
				}
				expect(served(address), `${file.id}: ${address}`).toBe(address);
				expect(planned, file.id).not.toContain(address);
				if (/^\/(stories|atlas)\/.+/.test(address)) expect(generated).toContain(address);
			}
		}
	});
});
