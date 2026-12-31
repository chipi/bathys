import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { served } from '#lib/components/atlas/routes.ts';
import { data as words } from '#lib/strings/index.ts';
import { entries as entryPages } from '../atlas/[kind]/[id]/+page.server';
import { entries as featurePages } from '../atlas/[kind]/[id]/story/+page.server';
import { entries as modelPages } from '../atlas/[kind]/[id]/model/+page.server';
import { entries as divePages } from '../atlas/[kind]/[id]/model/dive/+page.server';
import { entries as tourPages } from '../atlas/[kind]/[id]/model/tour/+page.server';
import { entries as visitPages } from '../atlas/[kind]/[id]/visit/+page.server';
import * as colophonRoute from '../colophon/+page.server';
import Colophon from '../colophon/+page.svelte';
import * as creditsRoute from '../credits/+page.server';
import Credits from '../credits/+page.svelte';
import * as dataRoute from '../data/+page.server';
import Sources from '../data/+page.svelte';
import * as libraryRoute from './+page.server';
import Library from './+page.svelte';
import { CONTENT } from '../../../tests/body';

const env = vi.hoisted(() => ({ building: true }));
vi.mock('$app/env', () => ({
	get building() {
		return env.building;
	}
}));

type Load = (event: never) => unknown;
const loaded = <T>(load: Load) => load(undefined as never) as T;

const credits = () => loaded<Parameters<typeof Credits>[1]['data']>(creditsRoute.load as Load);
const library = () => loaded<Parameters<typeof Library>[1]['data']>(libraryRoute.load as Load);
const colophon = () => loaded<Parameters<typeof Colophon>[1]['data']>(colophonRoute.load as Load);

function four() {
	const made = { credits: credits(), library: library(), colophon: colophon() };
	return {
		data: JSON.stringify(made),
		html: {
			sources: render(Sources).body,
			credits: render(Credits, { props: { data: made.credits } }).body,
			library: render(Library, { props: { data: made.library } }).body,
			colophon: render(Colophon, { props: { data: made.colophon } }).body
		}
	};
}

const graphics = () =>
	Object.values(
		JSON.parse(readFileSync(`${CONTENT}/graphics.json`, 'utf8')) as Record<string, { tool: string }>
	);

afterEach(() => {
	env.building = true;
	vi.unstubAllEnvs();
});

describe('the pages for sources and credits', () => {
	it('are generated', () => {
		for (const route of [creditsRoute, libraryRoute, colophonRoute, dataRoute]) {
			expect(route.prerender).toBe(true);
		}
	});

	it('type no dataset by hand', () => {
		const { sources } = four().html;
		expect(sources).toContain(words.sources.empty);
		expect(sources).not.toContain('<td');
	});

	it('link a citing page or a picture use only where a page is generated', async () => {
		const generated = new Set([
			...(await entryPages()).map(({ kind, id }) => `/atlas/${kind}/${id}`),
			...(await featurePages()).map(({ kind, id }) => `/atlas/${kind}/${id}/story`),
			...(await modelPages()).map(({ kind, id }) => `/atlas/${kind}/${id}/model`),
			...(await divePages()).map(({ kind, id }) => `/atlas/${kind}/${id}/model/dive`),
			...(await tourPages()).map(({ kind, id }) => `/atlas/${kind}/${id}/model/tour`),
			...(await visitPages()).map(({ kind, id }) => `/atlas/${kind}/${id}/visit`)
		]);
		const { html } = four();
		for (const [name, body] of Object.entries(html)) {
			for (const [, address] of body.matchAll(/href="(\/[^"#?]*)/g)) {
				expect(served(address), `${name}: ${address}`).toBe(address);
				if (/^\/atlas\/[^/]+\/.+/.test(address)) expect(generated).toContain(address);
			}
		}
	});

	it('give a contents pill to every section and a section to every pill', () => {
		const { html } = four();
		for (const body of [html.credits, html.library, html.colophon]) {
			const pills = [...body.matchAll(/<a href="#([^"]+)"/g)].map((found) => found[1]);
			const sections = [...body.matchAll(/<section class="pv-src" id="([^"]+)"/g)].map(
				(found) => found[1]
			);
			expect(pills).toEqual(sections);
			expect(new Set(sections).size).toBe(sections.length);
		}
	});

	it('list each typeface the stylesheet declares', () => {
		const fonts = colophon().sections.find((section) => section.id === 'fonts');
		expect(fonts?.items.map((font) => font.name)).toContain('Figtree');
	});

	it('name no model or product and print no brief', () => {
		const root = mkdtempSync(join(tmpdir(), 'bathys-content-'));
		cpSync(CONTENT, root, { recursive: true });
		const file = join(root, 'graphics.json');
		const records = JSON.parse(readFileSync(file, 'utf8')) as Record<string, object>;
		for (const record of Object.values(records)) {
			Object.assign(record, { tool: 'Planted-Model-9', look: 'planted brief' });
		}
		writeFileSync(file, JSON.stringify(records));
		vi.stubEnv('BATHYS_CONTENT_DIR', root);
		env.building = false;
		try {
			const { data, html } = four();
			for (const text of [data, ...Object.values(html)]) {
				expect(text).not.toContain('Planted-Model-9');
				expect(text).not.toContain('planted brief');
			}
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	}, 120_000);

	it('show a tool only in the general words', () => {
		const { html } = four();
		const named = graphics()
			.map((record) => record.tool)
			.filter((tool) => tool !== 'image model');
		for (const body of Object.values(html)) {
			for (const tool of named) expect(body).not.toContain(tool);
		}
		expect(html.colophon.split('image model')).toHaveLength(2);
		expect(html.credits).not.toContain('image model');
	});

	it('say on Credits how far the texts are checked against their sources, and no further', () => {
		const { html } = four();
		expect(html.credits).toContain(words.credits.wording.heading);
		expect(words.credits.wording.line).toContain('not every page of every source');
		expect(words.credits.wording.line).not.toMatch(/plagiari|\bclean\b|\boriginal\b|\d/i);
		expect(html.credits).toContain('not every page of every source');
	});

	it('count on the Colophon the illustrations Credits lists', () => {
		const listed = credits().sections.find((section) => section.id === 'bathys-illustrations');
		const [set] = colophon().sections.find((s) => s.id === 'generated-illustrations')!.items;
		expect(set.name).toBe(words.colophon.illustrations.name(listed!.items.length));
	});

	it('mark a picture whose licence forbids money or changes, whatever its name says', () => {
		const root = mkdtempSync(join(tmpdir(), 'bathys-content-'));
		cpSync(CONTENT, root, { recursive: true });
		const file = join(root, 'pictures.json');
		const records = JSON.parse(readFileSync(file, 'utf8'));
		// A picture by others that the Credits page shows.
		const shown = credits()
			.sections.flatMap((section) => section.items)
			.find((found) => found.key.startsWith('pictures-') && !records[found.key.slice(9)].own)!;
		const picture = records[shown.key.slice(9)];
		Object.assign(picture, { licence: 'Operator terms', licence_id: 'CC-BY-NC-ND-4.0' });
		delete picture.licence_url;
		writeFileSync(file, JSON.stringify(records));
		vi.stubEnv('BATHYS_CONTENT_DIR', root);
		env.building = false;
		try {
			const item = credits()
				.sections.flatMap((section) => section.items)
				.find((found) => found.key === shown.key);
			expect(item?.licence).toBe('Operator terms, non-commercial, no derivatives');
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	}, 120_000);

	it('list a render of ours that shows others’ data apart from our drawings', () => {
		const root = mkdtempSync(join(tmpdir(), 'bathys-content-'));
		cpSync(CONTENT, root, { recursive: true });
		const file = join(root, 'pictures.json');
		const records = JSON.parse(readFileSync(file, 'utf8'));
		const shown = credits()
			.sections.flatMap((section) => section.items)
			.find((found) => found.key.startsWith('pictures-') && !records[found.key.slice(9)].own)!;
		const picture = records[shown.key.slice(9)];
		const terms = 'Shown with its providers’ credits';
		Object.assign(picture, {
			own: true,
			licence: terms,
			licence_id: 'providers-terms',
			source_page_url: ''
		});
		delete picture.licence_url;
		writeFileSync(file, JSON.stringify(records));
		vi.stubEnv('BATHYS_CONTENT_DIR', root);
		env.building = false;
		try {
			const group = credits().sections.find((section) => section.id === 'bathys-renders');
			expect(group?.items.map((item) => [item.key, item.licence])).toContainEqual([
				shown.key,
				terms
			]);
			const made = colophon().sections.find((section) => section.id === 'renders');
			expect(made?.items[0].on.length).toBeGreaterThan(0);
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	}, 120_000);

	it('show our own photographs as all rights reserved, apart from the openly licensed', () => {
		const terms = 'All rights reserved, shown with the photographer’s permission';
		const own = Object.entries(
			JSON.parse(readFileSync(`${CONTENT}/pictures.json`, 'utf8')) as Record<
				string,
				{ own?: boolean; author_or_credit: string }
			>
		)
			.filter(([, record]) => record.own && record.author_or_credit.startsWith('Photo ©'))
			.map(([id]) => `pictures-${id}`);
		const { sections } = credits();
		const section = sections.find((found) => found.id === 'our-photographs')!;
		const elsewhere = sections.filter((found) => found !== section).flatMap((found) => found.items);

		expect(section.items.length).toBeGreaterThan(0);
		for (const item of section.items) {
			expect(own).toContain(item.key);
			expect(item.licence).toBe(terms);
			expect(item.licenceUrl).toBeUndefined();
		}
		for (const item of elsewhere) expect(own).not.toContain(item.key);
		expect(section.licences).toBe(words.credits.perFile(terms));

		const { html } = four();
		expect(html.credits).toContain(words.ownPhotographs);
		expect(html.colophon).toContain(words.ownPhotographs);
	});
});
