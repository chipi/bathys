// The Model view, on the made-up sample whatever content the run works on: the real content may hold
// no model, and a release must be seen to refuse an unreviewed one.
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { render } from 'svelte/server';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { REPO } from '#roots';
import EntryPanel from '#lib/components/atlas/EntryPanel.svelte';
import type { ModelFile } from '#lib/model/types.ts';
import { entryView } from '../../../views.server.ts';
import { entries, load } from './+page.server';
import Page from './+page@.svelte';
import * as dive from './dive/+page.server';
import Dive from './dive/+page@.svelte';
import * as sources from './sources/+page.server';
import Sources from './sources/+page@.svelte';

const SAMPLE = join(REPO, 'sample', 'content');
const models: ModelFile[] = readdirSync(join(SAMPLE, 'model')).map((file) =>
	JSON.parse(readFileSync(join(SAMPLE, 'model', file), 'utf8'))
);

const text = (value: string) =>
	value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

type Data = Exclude<Awaited<ReturnType<typeof load>>, void>;

const loaded = async (id: string, kind = 'asset') =>
	(await load({ params: { kind, id } } as Parameters<typeof load>[0])) as Data;

const panel = (id: string) => {
	const { entry, links, pictures } = entryView('asset', id);
	return render(EntryPanel, { props: { entry, links, pictures, closeHref: '/atlas' } }).body;
};

beforeAll(() => vi.stubEnv('BATHYS_CONTENT_DIR', SAMPLE));
afterAll(() => vi.unstubAllEnvs());

describe('the Model tab', () => {
	it('stands on an asset with a model, and leads to its page', () => {
		for (const model of models) {
			const html = panel(model.id);

			expect(html).toContain('id="tab-model"');
			expect(html).toContain(`href="/atlas/asset/${model.id}/model"`);
			expect(html).toContain(text(model.line));
			expect(html).toContain(text(model.disclosure.note));
		}
	});

	it('is absent from an asset with none', () => {
		const without = readdirSync(join(SAMPLE, 'asset'))
			.map((file) => file.replace(/\.json$/, ''))
			.find((id) => !models.some((model) => model.id === id))!;

		expect(panel(without)).not.toContain('tab-model');
	});
});

describe('the model page', () => {
	it('is generated for every model and for no other entry', async () => {
		expect((await entries()).map(({ id }) => id).sort()).toEqual(models.map((m) => m.id).sort());
		await expect(loaded('no-such-asset')).rejects.toMatchObject({ status: 404 });
		await expect(loaded(models[0].id, 'place')).rejects.toMatchObject({ status: 404 });
	});

	it('holds the still, the disclosure, the main parts and a line to the sources without a script, and no list of either', async () => {
		for (const model of models) {
			const data = await loaded(model.id);
			const html = render(Page, { props: { data } as never }).body;

			expect(html).toContain('data-state="still"');
			expect(html).toContain(text(model.disclosure.note));
			expect(html).toContain(text(model.disclosure.about_title));
			// One quiet line where the list was.
			const to = `/atlas/asset/${model.id}/model/sources`;
			expect(html).toContain(`href="${to}"`);
			expect(html).toContain(`Sources (${model.sources.length})`);
			for (const source of model.sources) expect(html).not.toContain(`href="${source.url}"`);
			expect(html).not.toMatch(/\{(modelled|measured|seen|drawn|unknown|maker)\}/);
			// The working matter stands with the sources, not here.
			expect(html).not.toContain('Colours and finishes');
			expect(html).not.toContain('modelled parts');
			expect(html).not.toContain('mv-parts');
			expect(html).not.toContain('id="part-');
			expect(html).not.toContain('Show on the model');
			// The main parts are named in words, and no other.
			for (const part of model.parts) {
				const main = model.principal.includes(part.id);
				const term = new RegExp(`<dt[^>]*>${text(part.name)}</dt>`);
				expect(term.test(html), part.id).toBe(main);
				if (main) expect(html).toContain(text(part.does));
			}
		}
	});
});

describe('the sources page', () => {
	it('lists every source under its own anchor, leads back to the model and is made for no other', async () => {
		expect((await sources.entries()).map(({ id }) => id).sort()).toEqual(
			models.map((m) => m.id).sort()
		);
		for (const model of models) {
			const data = await sources.load({
				params: { kind: 'asset', id: model.id }
			} as Parameters<typeof sources.load>[0]);
			const html = render(Sources, { props: { data } as never }).body;

			expect(html).toContain(`href="/atlas/asset/${model.id}/model"`);
			for (const source of model.sources) {
				expect(html).toContain(`id="src-${source.id}"`);
				expect(html).toContain(`href="${source.url}"`);
				expect(html).toContain(text(source.label));
			}
			expect(html).toContain('Colours and finishes');
			for (const finish of Object.values(model.finishes))
				expect(html).toContain(text(finish.label));
			expect(html).toContain('modelled parts');
			expect(html).not.toMatch(/\{(modelled|measured|seen|drawn|unknown|maker)\}/);
		}
		expect(() =>
			sources.load({ params: { kind: 'asset', id: 'no-such' } } as Parameters<
				typeof sources.load
			>[0])
		).toThrowError(expect.objectContaining({ status: 404 }));
	});
});

describe('the dive page', () => {
	const diving = models.filter((model) => model.scene);
	const page = async (id: string) =>
		(await dive.load({ params: { kind: 'asset', id } } as Parameters<
			typeof dive.load
		>[0])) as Exclude<Awaited<ReturnType<typeof dive.load>>, void>;

	it('is generated for a model with a scene and for no other', async () => {
		expect(diving.length).toBeGreaterThan(0);
		expect((await dive.entries()).map(({ id }) => id)).toEqual(diving.map((m) => m.id));
		await expect(async () => page('no-such-asset')).rejects.toMatchObject({ status: 404 });
	});

	it('tells the whole day in words without a script: every stop, its text and its quotation', async () => {
		for (const model of diving) {
			const figure = model.scene!.stops
				? { stops: model.scene!.stops }
				: JSON.parse(
						readFileSync(join(SAMPLE, 'interactive', `${model.scene!.figure}.json`), 'utf8')
					);
			const html = render(Dive, { props: { data: await page(model.id) } as never }).body;

			expect(html).toContain('data-state="still"');
			expect(html).toContain(text(model.scene!.note));
			expect(html).toContain(`href="/atlas/asset/${model.id}/model"`);
			for (const stop of figure.stops) {
				expect(html).toContain(text(stop.title));
				expect(html).toContain(text(stop.text));
				if (stop.quote) expect(html).toContain(text(stop.quote.text));
			}
		}
	});

	it('is led to from the model page, the Model tab and the mission', () => {
		for (const model of diving) {
			const to = `href="/atlas/asset/${model.id}/model/dive"`;

			expect(panel(model.id)).toContain(to);
			for (const mission of model.scene!.missions) {
				const { entry, links, pictures } = entryView('mission', mission);
				expect(
					render(EntryPanel, { props: { entry, links, pictures, closeHref: '/atlas' } }).body
				).toContain(to);
			}
		}
	});

	it('is absent from a model with no scene: no page and no link', async () => {
		const copy = mkdtempSync(join(tmpdir(), 'bathys-dive-'));
		cpSync(SAMPLE, copy, { recursive: true });
		const [held] = diving;
		writeFileSync(
			join(copy, 'model', `${held.id}.json`),
			JSON.stringify({ ...held, scene: undefined })
		);
		vi.stubEnv('BATHYS_CONTENT_DIR', copy);
		vi.resetModules();
		try {
			const route = await import('./dive/+page.server');
			const server = await import('#lib/server/models.ts');

			expect((await route.entries()).map(({ id }) => id)).not.toContain(held.id);
			expect(server.panelModel(held.id)).not.toHaveProperty('dive');
		} finally {
			rmSync(copy, { recursive: true, force: true });
			vi.stubEnv('BATHYS_CONTENT_DIR', SAMPLE);
			vi.resetModules();
		}
	});
});

describe('a release and a scene with no review', () => {
	it('has no page of the dive and no link to it', async () => {
		const copy = mkdtempSync(join(tmpdir(), 'bathys-scene-'));
		cpSync(SAMPLE, copy, { recursive: true });
		const [held] = models.filter((model) => model.scene?.reviewed);
		writeFileSync(
			join(copy, 'model', `${held.id}.json`),
			JSON.stringify({ ...held, scene: { ...held.scene, reviewed: false } })
		);
		vi.stubEnv('BATHYS_CONTENT_DIR', copy);
		vi.stubEnv('BATHYS_RELEASE', '1');
		vi.resetModules();
		try {
			const route = await import('./dive/+page.server');
			const server = await import('#lib/server/models.ts');

			expect((await route.entries()).map(({ id }) => id)).not.toContain(held.id);
			expect(server.panelModel(held.id)).not.toHaveProperty('dive');
		} finally {
			rmSync(copy, { recursive: true, force: true });
			vi.stubEnv('BATHYS_RELEASE', '');
			vi.stubEnv('BATHYS_CONTENT_DIR', SAMPLE);
			vi.resetModules();
		}
	});
});

describe('the data file', () => {
	it('carries the geometry and none of the page’s text', async () => {
		const { GET } = await import('../../../../model/[id].json/+server');
		for (const model of models) {
			const response = await GET({ params: { id: model.id } } as Parameters<typeof GET>[0]);
			const body = await response.text();

			expect(JSON.parse(body).parts).toHaveLength(model.parts.length);
			for (const part of model.parts) expect(body).not.toContain(part.does);
			for (const source of model.sources) expect(body).not.toContain(source.url);
			// A review record names a research file, the model's and the scene's alike.
			for (const record of [model.reviewed, model.scene?.reviewed]) {
				if (record) expect(body).not.toContain(record.file);
			}
		}
	});
});

describe('a release', () => {
	let copy: string;

	afterEach(() => {
		rmSync(copy, { recursive: true, force: true });
		vi.stubEnv('BATHYS_RELEASE', '');
		vi.stubEnv('BATHYS_CONTENT_DIR', SAMPLE);
		vi.resetModules();
	});

	it('has no page, tab, data file or credit for an unreviewed model', async () => {
		copy = mkdtempSync(join(tmpdir(), 'bathys-model-'));
		cpSync(SAMPLE, copy, { recursive: true });
		const [held, ...others] = models;
		writeFileSync(
			join(copy, 'model', `${held.id}.json`),
			JSON.stringify({ ...held, reviewed: false })
		);
		vi.stubEnv('BATHYS_CONTENT_DIR', copy);
		vi.stubEnv('BATHYS_RELEASE', '1');
		vi.resetModules();

		const route = await import('./+page.server');
		const data = await import('../../../../model/[id].json/+server');
		const server = await import('#lib/server/models.ts');
		const listed = await import('./sources/+page.server');
		const { manifests } = await import('#lib/server/manifests.ts');
		const ids = others.map((model) => model.id);

		expect((await route.entries()).map(({ id }) => id)).toEqual(ids);
		expect((await data.entries()).map(({ id }) => id)).toEqual(ids);
		expect((await listed.entries()).map(({ id }) => id)).toEqual(ids);
		expect(server.panelModel(held.id)).toBeUndefined();
		expect(() =>
			route.load({ params: { kind: 'asset', id: held.id } } as Parameters<typeof load>[0])
		).toThrowError(expect.objectContaining({ status: 404 }));
		const { shown, sources } = manifests();
		expect(shown.map((one) => one.id)).not.toContain(held.still);
		const cited = sources.map((source) => source.url);
		for (const source of held.sources) expect(cited).not.toContain(source.url);
	});
});
