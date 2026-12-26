import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import BottomBar from '#lib/components/shell/BottomBar.svelte';
import SiteFooter from '#lib/components/shell/SiteFooter.svelte';
import { documents } from '#lib/server/search-index.ts';
import * as strings from '#lib/strings/index.ts';
import * as privacyRoute from '../privacy/+page';
import * as aboutRoute from './+page';

vi.mock('$app/env', () => ({ building: true }));
vi.mock('$app/navigation', () => ({ afterNavigate: () => {} }));

const SOURCE = 'https://github.com/chipi/bathys';

// Imported by address, so that a page that is not there fails its own test.
const pages = import.meta.glob<{ default: Component<Record<string, unknown>> }>([
	'./+page.svelte',
	'../privacy/+page.svelte'
]);
const drawn = async (file: string) => render((await pages[file]()).default, { props: {} }).body;

const links = (html: string) =>
	[...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(([tag, href, words]) => ({
		tag,
		href,
		words: words.replace(/<!--.*?-->/g, '').trim()
	}));

const words = (html: string) =>
	html
		.replace(/<!--.*?-->/g, '')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ');

describe('the footer', () => {
	const html = render(SiteFooter, { props: { lensOn: false } }).body;

	it('holds seven links in two rows, in order', () => {
		const rows = [...html.matchAll(/<ul[\s\S]*?<\/ul>/g)].map(([row]) =>
			links(row).map(({ href, words }) => [words, href])
		);

		expect(rows).toEqual([
			[
				['Sources and credits', '/data'],
				['Credits', '/credits'],
				['Colophon', '/colophon'],
				['Library', '/library']
			],
			[
				['About this project', '/about'],
				['Privacy', '/privacy'],
				['Source code ↗', SOURCE]
			]
		]);
		expect(links(html)).toHaveLength(7);
	});

	it('marks the source code as a link that leaves', () => {
		const out = links(html).find((link) => link.href === SOURCE)!;

		expect(out.tag).toContain('rel="noopener external"');
		expect(out.tag).toContain('aria-label="Source code, leaves Bathys"');
	});
});

describe('what is said about photographs', () => {
	const own = (strings as unknown as { data: { ownPhotographs: string } }).data.ownPhotographs;

	it('About says they are all rights reserved, with the permission for Bathys only', async () => {
		const page = words(await drawn('./+page.svelte'));

		expect(own).toMatch(/^All rights reserved by the photographer\..*for Bathys only/);
		expect(page).toContain(own);
	});

	it('the footer does not put them under the licence of text and illustrations', () => {
		const html = words(render(SiteFooter, { props: { lensOn: false } }).body);

		expect(html).toContain('Text and illustrations CC BY 4.0 · photographs as credited');
	});
});

describe('the phone’s More sheet', () => {
	it('lists About and Privacy after Science and Sources and credits', () => {
		const html = render(BottomBar, { props: { path: '/about', lensOn: false } }).body;
		const sheet = html.slice(html.indexOf('class="more-sheet"'));

		expect(links(sheet).map((link) => link.href)).toEqual([
			'/science',
			'/data',
			'/about',
			'/privacy'
		]);
		expect(html).toMatch(/<button[^>]*aria-current="page"/);
	});
});

describe('About and Privacy', () => {
	it('are prerendered', () => {
		expect([aboutRoute.prerender, privacyRoute.prerender]).toEqual([true, true]);
	});

	it('are pages the search finds', () => {
		const listed = documents()
			.filter((document) => document.g === 'page')
			.map((document) => [document.h, document.t]);

		expect(listed).toContainEqual(['/about', 'About this project']);
		expect(listed).toContainEqual(['/privacy', 'Privacy']);
	}, 60_000);

	it('About links the source code, Credits, Colophon and Privacy', async () => {
		const found = links(await drawn('./+page.svelte')).map((link) => link.href);

		expect(found).toEqual(expect.arrayContaining([SOURCE, '/credits', '/colophon', '/privacy']));
	});

	it('Privacy names nothing that is not built, outside its sentence about a change', async () => {
		const page = words(await drawn('../privacy/+page.svelte'));
		const later = (strings as unknown as { privacy: { later: string } }).privacy.later;

		expect(page).toContain(later);
		expect(page.replace(later, '')).not.toMatch(/analytic|counter|error report/i);
	});
});
