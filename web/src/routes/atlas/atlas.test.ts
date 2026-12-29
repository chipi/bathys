import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import { bandPosition, metresOf, spread } from '#lib/components/atlas/depth.ts';
import EntryPanel from '#lib/components/atlas/EntryPanel.svelte';
import { KINDS } from '#lib/components/atlas/kinds.ts';
import { served } from '#lib/components/atlas/routes.ts';
import { entries, load } from './[kind]/[id]/+page.server';
import { assetFigures, catalogueCards, tilesOf, type FullEntry } from './views.server';
import { all, CONTENT, first, read } from '../../../tests/body';

// Read the files once, as a build does; unbuilt, every loader call reads them all again.
vi.mock('$app/env', () => ({ building: true }));

interface File {
	id: string;
	name: string;
	curio: string;
	facts: { value: string }[];
	relations: { to_kind: string; to_id: string }[];
	no_operator?: string;
	end_year_unknown?: { reason: string };
	no_position?: string;
}

const files = new Map<string, File>(
	KINDS.flatMap(({ folder }) =>
		readdirSync(`${CONTENT}/${folder}`)
			.filter((name) => name.endsWith('.json'))
			.map((name) => {
				const file: File = JSON.parse(readFileSync(`${CONTENT}/${folder}/${name}`, 'utf8'));
				return [`${folder}/${file.id}`, file] as const;
			})
	)
);

const text = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

type Data = Exclude<Awaited<ReturnType<typeof load>>, void>;

const pages = new Map<string, string>();

async function page(address: string): Promise<string> {
	let html = pages.get(address);
	if (html === undefined) {
		const [kind, id] = address.split('/');
		const data = (await load({ params: { kind, id } } as Parameters<typeof load>[0])) as Data;
		html = render(EntryPanel, {
			props: { entry: data.entry, links: data.links, pictures: data.pictures, closeHref: '/atlas' }
		}).body;
		pages.set(address, html);
	}
	return html;
}

describe('catalogues', () => {
	it.each(KINDS)('$url lists exactly the entries of its folder', ({ url, folder }) => {
		const inFolder = [...files.keys()]
			.filter((key) => key.startsWith(`${folder}/`))
			.map((key) => key.split('/')[1]);
		const cards = catalogueCards(url);

		expect(cards.map((card) => card.id).sort()).toEqual(inFolder.sort());
		const [all, ...kinds] = tilesOf(url);
		expect(all.count).toBe(inFolder.length);
		expect(kinds.reduce((sum, tile) => sum + tile.count, 0)).toBe(inFolder.length);
	});
});

describe('the figures of an asset card', () => {
	const of = (depth: number | undefined, ...facts: [string, string][]) =>
		assetFigures(
			{ facts: facts.map(([label, value]) => ({ key: label, label, value })) } as FullEntry,
			depth
		);

	it('give a depth once, in the words that say more, and then the next fact', () => {
		expect(of(19, ['Depth', '19 m'], ['In water', '1987'], ['Run by', 'FIU'])).toEqual([
			['Depth', '19 m'],
			['In water', '1987'],
			['Run by', 'FIU']
		]);
		expect(of(6500, ['Crew', '3'], ['Rated', '6,500 m'], ['In service', '1964'])).toEqual([
			['Rated', '6,500 m'],
			['Crew', '3'],
			['In service', '1964']
		]);
		expect(of(10911, ['Deepest', '10,911.4 m, 1995'], ['Dives', '296'])).toEqual([
			['Deepest', '10,911.4 m, 1995'],
			['Dives', '296']
		]);
		// A range under the same name is the same figure, told more fully.
		expect(of(27, ['Depth', '25–30 m'], ['Crew', '2'])).toEqual([
			['Depth', '25–30 m'],
			['Crew', '2']
		]);
	});

	it('keep the depth and two facts where neither says it', () => {
		expect(of(1000, ['Rated', '11,000 m'], ['Crew', '3'], ['Built', '1990'])).toEqual([
			['Depth', '1,000 m'],
			['Rated', '11,000 m'],
			['Crew', '3']
		]);
		expect(of(undefined, ['Length', '84 m'])).toEqual([['Length', '84 m']]);
	});
});

describe('pictures', () => {
	it('lead an asset with its own picture and not with one of its gallery', () => {
		const records = read<Record<string, { file: string }>>('pictures');
		const asset = first(
			'asset with a picture of its own and another in its gallery',
			all<{ id: string; gallery?: string[] }>('asset'),
			(one) => records[one.id] && one.gallery?.some((id) => id !== one.id && records[id])
		);
		const other = asset.gallery!.find((id) => id !== asset.id && records[id])!;
		const media = mkdtempSync(join(tmpdir(), 'bathys-media-'));
		for (const id of [asset.id, other]) {
			mkdirSync(dirname(join(media, records[id].file)), { recursive: true });
			writeFileSync(join(media, records[id].file), '');
		}
		vi.stubEnv('BATHYS_MEDIA_DIR', media);
		try {
			const card = catalogueCards('asset').find((found) => found.id === asset.id);

			expect(card?.frame).toMatchObject({ src: `/media/${records[asset.id].file}` });
		} finally {
			vi.unstubAllEnvs();
			rmSync(media, { recursive: true, force: true });
		}
	});
});

describe('entry pages', () => {
	it('are generated for every file and for no other id', async () => {
		const generated = (await entries()).map(({ kind, id }) => `${kind}/${id}`);

		expect(generated.sort()).toEqual([...files.keys()].sort());
		expect(() =>
			load({ params: { kind: 'asset', id: 'no-such-asset' } } as Parameters<typeof load>[0])
		).toThrowError(expect.objectContaining({ status: 404 }));
	});

	it('render the name, the curio and each fact', async () => {
		for (const [address, file] of files) {
			const html = await page(address);

			expect(html, address).toMatch(/<h1[^>]*>/);
			expect(html.split(/<\/h1>/)[0], address).toContain(text(file.name));
			expect(html, address).toContain(`<p class="cp-curio">${text(file.curio)}</p>`);
			for (const { value } of file.facts) expect(html, address).toContain(text(value));
		}
		// Renders every page once; the tests below reuse them.
	}, 60_000);

	it('say why a mission has no operator', async () => {
		const missions = [...files].filter(([, file]) => file.no_operator);

		expect(missions.length).toBeGreaterThan(0);
		for (const [address, file] of missions) {
			expect(await page(address)).toContain(text(file.no_operator!));
		}
	});

	it('say why an end year or a position is not given', async () => {
		for (const reasonOf of [
			(file: File) => file.end_year_unknown?.reason,
			(file: File) => file.no_position
		]) {
			const stated = [...files].filter(([, file]) => reasonOf(file));

			expect(stated.length).toBeGreaterThan(0);
			for (const [address, file] of stated) {
				expect(await page(address), address).toContain(text(reasonOf(file)!));
			}
		}
	});

	it('link related entries in both directions', async () => {
		let pairs = 0;
		for (const [address, file] of files) {
			for (const { to_kind, to_id } of file.relations) {
				const target = `${to_kind}/${to_id}`;
				if (!files.has(target)) continue;
				pairs += 1;
				expect(await page(address), address).toContain(`href="/atlas/${target}"`);
				expect(await page(target), `${target} from ${address}`).toContain(
					`href="/atlas/${address}"`
				);
			}
		}
		expect(pairs).toBeGreaterThan(0);
	});
});

describe('the view by depth', () => {
	it('reads a depth as an entry words it, and no other words', () => {
		const worded = ['surface', '0–100 m', '10,935 m', 'about 1,700 m', '32 to 45 m', 'shallow'];

		expect(worded.map(metresOf)).toEqual([0, 50, 10935, 1700, 38.5, null]);
	});

	it('places a depth on the stretched scale and keeps names apart', () => {
		expect([0, 200, 1000, 10935].map(bandPosition)).toEqual([0, 12, 30, 100]);
		expect(spread([0, 1, 97, 100])).toEqual([2, 6, 94, 98]);
	});
});

describe('links', () => {
	it('are given only to addresses that a route serves', () => {
		const address = `/atlas/asset/${first('asset', all<{ id: string }>('asset')).id}`;
		expect(served(address)).toBe(address);
		expect(served('/globe?lens=on')).toBe('/globe?lens=on');
		expect(served('/no-such-page')).toBeNull();
		expect(served(null)).toBeNull();
	});
});
