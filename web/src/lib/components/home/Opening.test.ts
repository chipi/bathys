import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { globe } from '#lib/strings/globe.ts';
import { home as words } from '#lib/strings/home.ts';
import Opening from './Opening.svelte';

const still = {
	src: '/media/img/globe/globe.webp',
	caption: 'Sea surface temperature, 2 May 2001'
};
const html = (props: Partial<Parameters<typeof Opening>[1]>) =>
	render(Opening, { props: { suggestions: [], ...props } }).body;

describe("Home's opening", () => {
	it('holds the still picture of the Globe as a way to it', () => {
		const page = html({ still });
		const link = page.match(/<a class="h-globe[^>]*href="\/globe"[^>]*>.*?<\/a>/s)![0];

		expect(link).toContain(`src="${still.src}"`);
		expect(link).toContain(`alt="${words.stillAlt}"`);
		expect(link).toContain('fetchpriority="high"');
	});

	it('credits it with the names the Globe gives, and its day', () => {
		const credit = html({ still }).match(/<p class="h-credit[^>]*>.*?<\/p>/s)![0];

		for (const name of [...Object.values(globe.credits.names), globe.layers.source]) {
			expect(credit).toContain(name);
		}
		expect(credit).toContain(globe.credits.render);
		expect(credit).toContain(still.caption);
		expect(credit).toContain('href="https://www.openstreetmap.org/copyright"');
	});

	it('is the words alone where no picture is held', () => {
		const page = html({});

		expect(page).not.toContain('<img');
		expect(page).not.toContain('h-globe');
		expect(page).not.toContain('h-credit');
		expect(page).toContain('h-hero alone');
	});

	it('links the dataset’s name to its citation, where the Sources page has one', () => {
		const link = (cited: boolean) =>
			html({ still, cited }).match(
				new RegExp(`<a href="([^"]*)"[^>]*>(<!--[^>]*-->)*${globe.layers.source}<`)
			)![1];

		expect(link(true)).toBe('/data#cite');
		expect(link(false)).toBe('/data');
	});
});
