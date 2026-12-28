// Faults a look at the pages found, each held here where markup alone can show it.
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import DepthView from '#lib/components/atlas/DepthView.svelte';
import type { CardData } from '#lib/components/atlas/types.ts';
import Glossary from '#lib/components/science/Glossary.svelte';
import * as storyRoute from './stories/[id]/+page.server';
import StoryPage from './stories/[id]/+page.svelte';
import { tiles } from '../../scripts/look.mjs';

vi.mock('$app/env', () => ({ building: true }));
vi.mock('$app/navigation', () => ({ afterNavigate: () => {} }));

// The text a reader gets, with the markup gone.
const text = (html: string) =>
	html
		.replace(/<!--.*?-->/gs, '')
		.replace(/<[^>]+>/g, '')
		.replace(/\s+/g, ' ');

describe('a screenshot of a very tall page', () => {
	it('is taken in tiles that cover the page once, the last one as short as what is left', () => {
		expect(tiles(900)).toEqual([{ y: 0, height: 900 }]);
		expect(tiles(17000)).toEqual([
			{ y: 0, height: 8000 },
			{ y: 8000, height: 8000 },
			{ y: 16000, height: 1000 }
		]);
	});
});

describe('a glossary term', () => {
	it('puts a space between its definition and "See also"', () => {
		const term = {
			id: 'made-up',
			t: 'Made-up',
			d: 'A word.',
			see: ['Other'],
			seeIds: ['other'],
			sources: [],
			article: null
		};
		const html = render(Glossary, {
			props: { letters: [{ letter: 'M', terms: [term] }] }
		}).body;

		expect(text(html)).toContain('A word. See also');
	});
});

describe('the opening picture of a story', () => {
	it('parts the caption from the link after it with a space on each side', async () => {
		const [{ id }] = (await storyRoute.entries()) as { id: string }[];
		const data = (await storyRoute.load({ params: { id } } as never)) as Record<string, unknown>;
		const picture = {
			src: '/made-up.webp',
			alt: 'Made-up',
			caption: 'A made-up caption.',
			page: 'https://example.org/a'
		};
		const story = { ...(data.story as object), picture };
		const html = render(StoryPage, { props: { data: { ...data, story } as never } }).body;

		expect(text(html)).toContain('A made-up caption. · example.org/a');
	});
});

describe('the assets by depth', () => {
	const card = (id: string, depth: number) =>
		({ id, name: id, href: `/atlas/asset/${id}`, depth, colour: '#fff', figures: [] }) as unknown;

	it('lists every asset in the flow of its depth band, so that no name covers another', () => {
		const cards = [card('deep', 6000), card('twin', 6000), card('shallow', 10)] as CardData[];
		const html = render(DepthView, { props: { cards } }).body;

		// A name placed by its depth alone lands on the names that share that depth.
		expect(html).not.toContain('--y');
		const names = [...html.matchAll(/data-id="([^"]+)"/g)].map((found) => found[1]);
		expect(names).toEqual(['shallow', 'deep', 'twin']);
		expect(text(html)).toContain('6,000 m');
	});
});
