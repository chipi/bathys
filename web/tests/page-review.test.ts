// Faults the page-by-page review of the built site found, each held where a test can hold it.
import { readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import { contentDir } from '#roots';
import { viewAddress } from '#lib/address.ts';
import Shot from '#lib/components/atlas/Shot.svelte';
import Article from '#lib/components/feature/Article.svelte';
import LineExhibit from '#lib/components/stories/LineExhibit.svelte';
import { featureArticle } from '#lib/server/editorial.ts';
import { getEntry } from '#lib/server/catalogue.ts';
import { articleView, type FeaturePlace } from '../src/routes/atlas/[kind]/[id]/story/view.server';
import { load as credits } from '../src/routes/credits/+page.server';

const CONTENT = contentDir();

vi.mock('$app/env', () => ({ building: true }));

const css = (name: string) => readFileSync(`src/lib/styles/${name}.css`, 'utf8');

describe('a place with no picture', () => {
	it('keeps the class that sizes its icon in the panel', () => {
		const frame = { type: 'art' as const, icon: 'pin' as const, alt: 'No picture of it' };
		const panel = render(Shot, { props: { frame, class: 'cp-img', sizes: '480px' } }).body;

		expect(panel).toMatch(/class="cat-art cp-img[ "]/);
		const row = render(Shot, { props: { frame, class: 'cp-asset-art', sizes: '96px' } }).body;
		expect(row).not.toContain('cat-art');
	});
});

describe('links on the paper of a feature article', () => {
	const luminance = (hex: string) =>
		[0, 2, 4]
			.map((at) => parseInt(hex.slice(at + 1, at + 3), 16) / 255)
			.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
			.reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);

	it('take a link colour that reads at 4.5 to 1 or better', () => {
		const sheet = css('70-feature');
		const token = (name: string) => sheet.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6});`))![1];
		const paper = sheet.match(/\.ft-paper \{[^}]*\}/)![0];
		const used = paper.match(/--link:\s*var\((--[a-z-]+)\)/);

		expect(used, 'the paper sets no link colour of its own').not.toBeNull();
		expect(sheet).toMatch(/\.ft-paper a:hover \{\s*color: var\(--ink-p\);/);
		for (const ground of ['--paper', '--paper-2']) {
			const ratio = (luminance(token(ground)) + 0.05) / (luminance(token(used![1])) + 0.05);
			expect(ratio, ground).toBeGreaterThan(4.5);
		}
	});
});

describe('the opening picture of a feature article', () => {
	it('is cropped about the focal point its record names', () => {
		const article = featureArticle('dominica-sperm-whales')!;
		const view = articleView(article, getEntry('place', article.id) as FeaturePlace);
		const hero = { src: '/media/x.jpg', alt: 'x', credit: null };
		const focal: [number, number] = [0.25, 0.5];
		const page = render(Article, { props: { view: { ...view, hero: { ...hero, focal } } } }).body;

		expect(page).toMatch(/<header class="ft-open">.*?<img[^>]*object-position: ?25% 50%/s);
	});
});

describe('a line chart of a story', () => {
	const exhibit = {
		type: 'line' as const,
		title: 't',
		unit: 'u',
		caption: 'c',
		source: 's',
		rows: Array.from({ length: 47 }, (_, k) => [String(1979 + k), k] as [string, number])
	};

	it('is drawn at the width of its box, with no year printed over another', () => {
		for (const width of [358, 620]) {
			const body = render(LineExhibit, { props: { exhibit, width } }).body;
			expect(body).toContain(`viewBox="0 0 ${width} `);
			const foot = Number(body.match(/viewBox="0 0 \d+ (\d+)"/)![1]) - 8;
			const tick = /<text class="s-tick[^"]*" x="([\d.]+)" y="([\d.]+)" text-anchor="(\w+)"/g;
			// A year in 12px mono is 29px wide.
			const spans = [...body.matchAll(tick)]
				.filter((found) => Number(found[2]) === foot)
				.map(([, x, , anchor]) => Number(x) - (anchor === 'end' ? 29 : 14.5));
			expect(spans.length).toBeGreaterThan(2);
			for (let k = 1; k < spans.length; k++) expect(spans[k] - spans[k - 1]).toBeGreaterThan(34);
			expect(spans.at(-1)! + 29).toBeLessThanOrEqual(width);
		}
		expect(css('20-shared-layouts')).toMatch(/\.s-line \.s-tick \{\s*font: 12px/);
	});
});

describe('a link to heatwaves', () => {
	it('leads to the list on Pulse, since the Globe has no heatwave layer', () => {
		expect(viewAddress('pulse-heatwaves')).toBe('/pulse#ev-h');
		const views = JSON.parse(readFileSync(`${CONTENT}/data-views.json`, 'utf8')) as {
			id: string;
		}[];
		expect(views.map((view) => view.id)).not.toContain('globe-heatwaves');
	});
});

describe('Credits', () => {
	it('titles no picture with a raw file name', () => {
		const { sections } = credits({} as Parameters<typeof credits>[0]) as {
			sections: { items: { title: string; author: string }[] }[];
		};
		const items = sections.flatMap((section) => section.items);

		for (const { title } of items) expect(title).not.toMatch(/^File:|\.(jpe?g|png|tiff?)$/i);
		for (const { author } of items) expect(author).not.toContain('authorUnknown');
	});
});
