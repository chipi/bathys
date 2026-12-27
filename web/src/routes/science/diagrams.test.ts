import { readdirSync, readFileSync } from 'node:fs';
import type { ComponentProps } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import Article from '#lib/components/science/Article.svelte';
import { entries, load } from './[section]/[article]/+page.server';
import { CONTENT } from '../../../tests/body';

vi.mock('$app/env', () => ({ building: true }));

const NAMES = ['window', 'curves', 'lamps', 'layers', 'columns'];

interface ArticleFile {
	figs?: Record<string, unknown>;
	parts?: { fig?: string }[];
}

const articles = (folder: string) =>
	new Map(
		readdirSync(folder)
			.filter((file) => file.endsWith('.json'))
			.map((file) => [
				file.slice(0, -5),
				JSON.parse(readFileSync(`${folder}/${file}`, 'utf8')) as ArticleFile
			])
	);

const named = (a: ArticleFile) =>
	(a.parts ?? []).flatMap((p) =>
		p.fig && NAMES.includes(p.fig) && a.figs?.[p.fig] ? [p.fig] : []
	);

describe('the diagrams drawn by code', () => {
	it('stand on each article’s page where a part names them, and nowhere else', async () => {
		const found = articles(`${CONTENT}/science-article`);
		for (const params of await entries()) {
			const data = (await load({ params } as Parameters<typeof load>[0])) as ComponentProps<
				typeof Article
			>;
			const html = render(Article, { props: data }).body;
			const drawn = [...html.matchAll(/data-diagram="(\w+)"/g)].map((m) => m[1]);

			expect(
				drawn.filter((name) => NAMES.includes(name)),
				params.article
			).toEqual(named(found.get(params.article)!));
		}
	});

	it('each have a made-up article that names them', () => {
		const sample = [...articles('../sample/content/science-article').values()];

		expect(sample.flatMap(named).sort()).toEqual([...NAMES].sort());
	});
});
