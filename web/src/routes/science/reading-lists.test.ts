// The reading list and the watch list, drawn from the content the site is built from.
import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import { listAddress } from '#lib/address.ts';
import { manifests } from '#lib/server/manifests.ts';
import { searchIndex } from '#lib/server/search-index.ts';
import { listView, type Lists } from '#lib/server/lists.ts';
import { data as site, lists as words } from '#lib/strings/index.ts';
import { read } from '../../../tests/body';
import Landing from '#lib/components/science/Landing.svelte';
import Reading from './reading-list/+page.svelte';
import * as readingRoute from './reading-list/+page.server';
import Watching from './watch-list/+page.svelte';
import * as watchingRoute from './watch-list/+page.server';
import * as creditsRoute from '../credits/+page.server';

vi.mock('$app/env', () => ({ building: true }));
vi.mock('$app/state', () => ({
	page: { url: new URL('http://localhost/'), status: 200, state: {}, data: {}, params: {} }
}));

const found = read<Lists>('lists');
const hrefs = (html: string) => [...html.matchAll(/<a[^>]*?\shref="([^"]*)"/g)].map((m) => m[1]);
const draw = (page: unknown, load: unknown) =>
	render(page as Component<{ data: unknown }>, {
		props: { data: (load as () => unknown)() }
	}).body;

const PAGES = [
	['reading', 'watching', Reading, readingRoute.load],
	['watching', 'reading', Watching, watchingRoute.load]
] as const;

describe.each(PAGES)('the %s list', (name, other, page, load) => {
	const html = draw(page, load);
	const entries = found[name].flatMap((section) => section.entries);

	it('links every entry to the page it names, in the order of the file', () => {
		const out = hrefs(html).filter((href) => href.startsWith('https://'));
		const named = entries.flatMap((entry) => [entry.url, ...(entry.also ? [entry.also.url] : [])]);

		expect(out).toEqual(named.map((url) => url.replace(/&/g, '&amp;')));
	});

	it('leads to the other list and to the Library', () => {
		expect(hrefs(html)).toEqual(expect.arrayContaining([listAddress(other), '/library']));
	});

	it('stands every work on a shelf, with a cover or a plain binding, and its text under an address', () => {
		for (const entry of entries) {
			expect(html).toContain(`href="#${entry.id}"`);
			expect(html).toContain(`id="${entry.id}-text"`);
		}
		const stands = html.match(/<img[^>]*alt=""|data-binding="\d"/g) ?? [];

		expect(stands).toHaveLength(entries.length);
		expect(html).not.toMatch(/<img[^>]*src="https?:/);
	});

	it('gives no two bindings side by side the same colour', () => {
		for (const section of listView(name).sections) {
			section.entries.forEach((entry, k) => {
				const next = section.entries[k + 1];
				if (entry.cloth !== null && next) expect(next.cloth).not.toBe(entry.cloth);
			});
		}
	});

	it('says nothing about how it was drafted or reviewed', () => {
		expect(html).not.toMatch(/language model|drafted|reviewed by|reviewer|a draft/i);
		expect(html).not.toMatch(/checked \d/i);
	});

	it('is in the search and its sources are in the Library', () => {
		const { records } = JSON.parse(searchIndex().names) as { records: { h: string }[] };
		const cited = new Set(manifests().sources.map((source) => source.url));

		expect(records.map((record) => record.h)).toContain(listAddress(name));
		for (const entry of entries) {
			for (const source of entry.sources) expect(cited).toContain(source.url);
		}
	});
});

it('has a way in from the first page of Science', () => {
	const props = { letters: [], instruments: [], start: null, intro: null };
	const html = render(Landing, { props }).body;

	expect(hrefs(html)).toEqual(
		expect.arrayContaining([listAddress('reading'), listAddress('watching')])
	);
	expect(html).toContain(words.reading.name);
});

it('sets the covers apart on Credits, under no free licence', () => {
	const { sections } = (creditsRoute.load as () => unknown)() as {
		sections: {
			id: string;
			note?: string;
			items: { licence: string; usedOn: { href: string }[] }[];
		}[];
	};
	const covers = sections.find((section) => section.id === 'covers')!;

	expect(covers.note).toBe(site.credits.coversNote);
	for (const { licence, usedOn } of covers.items) {
		expect(licence).not.toMatch(/CC|public domain/i);
		expect(usedOn.map((on) => on.href)).toEqual(
			expect.arrayContaining([expect.stringMatching(/^\/science\/(reading|watch)-list$/)])
		);
	}
});

describe('the line of a translated work', () => {
	it('dates the book by its first language and the English by this translation alone', () => {
		const said = words.translated(1869, { language: 'French', year: 1999, by: 'A. Translator' });

		expect(said).toBe(
			'First published in French in 1869; this English translation 1999, by A. Translator'
		);
	});
});
