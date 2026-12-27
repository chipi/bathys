// The list of every feature article as a grid of picture cards, with a way to each of its parts.
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import Page from './+page.svelte';
import { load } from './+page.server';
import { all } from '../../../../tests/body';

vi.mock('$app/env', () => ({ building: true }));

const html = () =>
	render(Page, {
		props: { data: (load as () => object)() }
	} as unknown as Parameters<typeof render<typeof Page>>[1]).body.replace(/<!--.*?-->/g, '');

describe('the list of every feature article', () => {
	it('has a card with a title link for every article', () => {
		const cards = [...html().matchAll(/<article\b.*?<\/article>/gs)].map((found) => found[0]);
		const titled = cards.map((card) => card.match(/<h3[^>]*>\s*<a[^>]*href="([^"]*)"/)?.[1]);

		expect(titled.sort()).toEqual(
			all<{ id: string }>('feature-article')
				.map((one) => `/atlas/place/${one.id}/story`)
				.sort()
		);
	});

	it('leads to each of its parts from the top', () => {
		const page = html();
		const jumps = [
			...page.match(/<nav[^>]*class="jumps[^>]*>.*?<\/nav>/s)![0].matchAll(/href="#([^"]+)"/g)
		].map((found) => found[1]);
		const parts = [...page.matchAll(/<section[^>]* id="([^"]+)"/g)].map((found) => found[1]);

		expect(jumps.length).toBeGreaterThan(0);
		expect(jumps).toEqual(parts);
		expect(new Set(parts).size).toBe(parts.length);
	});

	it('draws no picture without a file', () => {
		for (const image of html().match(/<img\b[^>]*>/g) ?? []) {
			expect(image).toMatch(/ src="[^"]+"/);
		}
	});
});
