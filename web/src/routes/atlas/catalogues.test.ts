import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { createRawSnippet, type Component } from 'svelte';
import { render } from 'svelte/server';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import AssetSheet from '#lib/components/atlas/AssetSheet.svelte';
import { byDecade, byDepth, bySide, plateId } from '#lib/components/atlas/groups.ts';
import { KINDS, type CatalogueKind } from '#lib/components/atlas/kinds.ts';
import MissionTimeline from '#lib/components/atlas/MissionTimeline.svelte';
import OrgRegister from '#lib/components/atlas/OrgRegister.svelte';
import PlaceRegions from '#lib/components/atlas/PlaceRegions.svelte';
import SpeciesPlates from '#lib/components/atlas/SpeciesPlates.svelte';
import type { CardData } from '#lib/components/atlas/types.ts';
import { nearestView } from '#lib/globe/labels.ts';
import { atlas, globe } from '#lib/strings/index.ts';
import { catalogueCards, tilesOf } from './views.server';
import Catalogue from './[kind]/+layout.svelte';
import { all, read } from '../../../tests/body';

vi.mock('$app/env', () => ({ building: true }));
const state = vi.hoisted(() => ({
	page: { params: {}, data: {} as Record<string, unknown>, state: {} }
}));
vi.mock('$app/state', () => state);
vi.mock('$app/navigation', () => ({
	afterNavigate: () => {},
	goto: () => Promise.resolve()
}));

const VIEW: Record<CatalogueKind, Component<{ cards: CardData[] }>> = {
	place: PlaceRegions,
	species: SpeciesPlates,
	asset: AssetSheet,
	mission: MissionTimeline,
	organization: OrgRegister
};

interface File {
	id: string;
	name: string;
	position?: { lon: number; lat: number };
	scientific_name?: { value: string };
	start_year?: { year: number };
	depth?: number | null;
	gallery?: string[];
}

const text = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const html = (kind: CatalogueKind, cards = catalogueCards(kind)) =>
	render(VIEW[kind], { props: { cards } }).body.replace(/<!--.*?-->/g, '');
const linked = (body: string) =>
	[...body.matchAll(/<a\b[^>]*data-id="([^"]+)"/g)].map((found) => found[1]);
// The text of each group heading with what stands between it and the next.
const groups = (body: string) =>
	body
		.split(/<h2\b[^>]*>/)
		.slice(1)
		.map((part) => {
			const [heading, ...rest] = part.split('</h2>');
			return { heading: heading.trim(), ids: linked(rest.join('</h2>')) };
		});

let media: string;

beforeAll(() => {
	media = mkdtempSync(join(tmpdir(), 'bathys-media-'));
	for (const name of ['pictures', 'graphics']) {
		for (const { file } of Object.values(read<Record<string, { file: string }>>(name))) {
			mkdirSync(dirname(join(media, file)), { recursive: true });
			writeFileSync(join(media, file), '');
		}
	}
	vi.stubEnv('BATHYS_MEDIA_DIR', media);
});

afterAll(() => {
	vi.unstubAllEnvs();
	rmSync(media, { recursive: true, force: true });
});

// The catalogue's page as it is prerendered: the list it opens on, under its head.
function catalogue(kind: CatalogueKind): string {
	state.page.data = { cards: catalogueCards(kind) };
	const props = {
		data: { kind, tiles: tilesOf(kind) },
		children: createRawSnippet(() => ({ render: () => '<div></div>' }))
	};
	return render(Catalogue, { props: props as never }).body.replace(/<!--.*?-->/g, '');
}

describe('the first view of a catalogue', () => {
	it.each(KINDS)('$url links every entry once, at its own address', ({ url, folder }) => {
		const ids = all<File>(folder).map((one) => one.id);
		const body = catalogue(url);

		expect(linked(body).sort()).toEqual(ids.sort());
		for (const id of ids) expect(body).toContain(`href="/atlas/${url}/${id}"`);
	});

	it.each(KINDS)('$url opens on its own view, missions and assets on cards', ({ url }) => {
		const searched = url === 'mission' || url === 'asset';
		const body = catalogue(url);

		expect(body.includes('class="cat-grid"')).toBe(searched);
		expect(body.includes('<search')).toBe(searched);
		const pressed = body.match(/aria-pressed="true"[^>]*>\s*([^<]*?)\s*<\/button>/g)!.join();
		expect(pressed).toContain(searched ? atlas.cards : atlas.first[url]);
	});
});

describe('the cards of a searched catalogue', () => {
	const shown = (kind: CatalogueKind) => linked(catalogue(kind));

	it('run newest first for missions, as the timeline does', () => {
		expect(shown('mission')).toEqual(linked(html('mission')));
	});

	it.each(['mission', 'asset'] as const)(
		'show a %s tile a photograph where there is one',
		(kind) => {
			const cards = catalogueCards(kind);
			const photo = (card: CardData) => card.frame?.type === 'picture' && !card.frame.drawn;
			for (const tile of tilesOf(kind).slice(1)) {
				const there = cards.filter((card) => card.subkind === tile.key);
				if (there.some(photo)) {
					expect(tile.frame?.type === 'picture' && !tile.frame.drawn, tile.key).toBe(true);
				}
			}
		}
	);

	it('run by name for research assets', () => {
		const names = new Map(all<File>('asset').map((file) => [file.id, file.name]));
		const found = shown('asset').map((id) => names.get(id)!);

		expect(found).toEqual([...found].sort((a, b) => a.localeCompare(b, 'en')));
	});

	it('never print the depth of an asset twice', () => {
		for (const card of catalogueCards('asset')) {
			if (card.depth === undefined) continue;
			const metres = atlas.metres(card.depth);
			const said = card.figures.filter(([, value]) => value.includes(metres));

			expect(said.length, card.id).toBeLessThanOrEqual(1);
			expect(card.figures.filter(([label]) => label === atlas.columns.depth).length).toBeLessThan(
				2
			);
		}
	});
});

describe.each(['asset', 'mission'] as const)('the %s views behind the cards', (kind) => {
	it('link every entry once', () => {
		const ids = all<File>(kind).map((one) => one.id);

		expect(linked(html(kind)).sort()).toEqual(ids.sort());
	});
});

describe('places', () => {
	const side = (file: File) =>
		file.position
			? globe.views[nearestView(file.position.lon, file.position.lat)]
			: atlas.noSinglePoint;

	it('are grouped by the side of the globe, with no single point last', () => {
		const files = all<File>('place');
		const found = groups(html('place'));

		for (const { heading, ids } of found) {
			const there = files.filter((file) => side(file) === heading);
			expect([...ids].sort(), heading).toEqual(there.map((file) => file.id).sort());
			const names = ids.map((id) => files.find((file) => file.id === id)!.name);
			expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
		}
		expect(found.flatMap((group) => group.ids)).toHaveLength(files.length);
		if (files.some((file) => !file.position)) {
			expect(found.at(-1)!.heading).toBe(atlas.noSinglePoint);
		}
	});

	it('jump to each group and show no coordinate', () => {
		const body = html('place');

		expect([...body.matchAll(/href="#side-/g)]).toHaveLength(groups(body).length);
		for (const { position } of all<File>('place')) {
			for (const value of position ? [position.lon, position.lat] : []) {
				if (!Number.isInteger(value)) expect(body).not.toContain(String(value));
			}
		}
	});

	it('name no side that holds nothing', () => {
		expect(bySide([])).toEqual([]);
	});
});

describe('species', () => {
	it('carry the scientific name in italic', () => {
		const body = html('species');

		for (const file of all<File>('species')) {
			if (file.scientific_name) {
				expect(body).toContain(`>${text(file.scientific_name.value)}</i>`);
			}
		}
	});

	it('open on the plate where the gallery has one', () => {
		expect(plateId(['a-photo', 'plate-a'])).toBe('plate-a');
		expect(plateId(['a-photo'])).toBeUndefined();
		expect(plateId(undefined)).toBeUndefined();

		const records = read<Record<string, { file: string }>>('graphics');
		const cards = catalogueCards('species');
		for (const file of all<File>('species')) {
			const plate = plateId(file.gallery);
			if (!plate || !records[plate]) continue;
			const card = cards.find((one) => one.id === file.id)!;
			expect(card.plate, file.id).toMatchObject({ src: `/media/${records[plate].file}` });
			expect(html('species', [card])).toContain(`/media/${records[plate].file}`);
		}
	});

	it('give a width, in the record’s words, where there is no length', () => {
		type Facts = File & { facts: { key: string; label: string; value: string }[] };
		const cards = catalogueCards('species');

		for (const file of all<Facts>('species')) {
			const fact = (key: string) => file.facts.find((one) => one.key === key);
			const size = fact('length') ?? fact('width');
			expect(cards.find((card) => card.id === file.id)!.length, file.id).toEqual(
				size && [size.label, size.value]
			);
		}
	});

	it('mark Critically Endangered in its words', () => {
		const card: CardData = { ...catalogueCards('species')[0], id: 'made-up' };
		const at = (value: string) => html('species', [{ ...card, standing: ['IUCN', value] }]);

		expect(at('Critically Endangered (assessed 2020)')).toMatch(
			/class="[^"]*iucn[^"]*"[^>]*>.*Critically Endangered/s
		);
		expect(at('Vulnerable')).not.toMatch(/class="[^"]*iucn/);
	});
});

describe('research assets', () => {
	it('list those with no figure by name, after the rest', () => {
		const card: CardData = { ...catalogueCards('asset')[0], depth: undefined };
		const named = ['Zed', 'Ant'].map((name) => ({ ...card, id: name, name }));
		const deep = { ...card, id: 'deep', name: 'Mid', depth: 10 };

		expect(linked(html('asset', [...named, deep]))).toEqual(['deep', 'Ant', 'Zed']);
	});

	it('descend in depth inside a kind, with no figure last', () => {
		const files = all<File>('asset');
		const depth = (id: string) => files.find((file) => file.id === id)!.depth ?? -1;

		for (const { heading, ids } of groups(html('asset'))) {
			const depths = ids.map(depth);
			expect(depths, heading).toEqual([...depths].sort((a, b) => b - a));
		}
	});

	it('keep an asset with no depth, and leave no empty column for it', () => {
		const card: CardData = { ...catalogueCards('asset')[0], id: 'made-up', depth: undefined };
		const deep = { ...card, id: 'deep', depth: 4000 };

		expect(byDepth([card, deep]).map((one) => one.id)).toEqual(['deep', 'made-up']);
		expect(html('asset', [card])).not.toMatch(/sheet-bar|class="(depth|scale)[ "]/);
		expect(html('asset', [deep])).toContain('sheet-bar');
	});
});

describe('missions', () => {
	it('run by decade, newest first', () => {
		const files = all<File>('mission');
		const found = groups(html('mission'));

		for (const { heading, ids } of found) {
			for (const id of ids) {
				const year = files.find((file) => file.id === id)!.start_year?.year;
				const decade = year ? atlas.decade(Math.floor(year / 10) * 10) : atlas.noYear;
				expect(decade, id).toBe(heading);
			}
		}
		const decades = found.map((group) => Number.parseInt(group.heading)).filter(Boolean);
		expect(decades).toEqual([...decades].sort((a, b) => b - a));
	});

	it('keep a mission with no year in a group of its own, last', () => {
		const card = { ...catalogueCards('mission')[0], startYear: undefined };
		const dated = { ...card, id: 'dated', startYear: 1963 };

		expect(byDecade([card, dated]).map((group) => group.decade)).toEqual([1960, undefined]);
		expect(groups(html('mission', [card, dated])).map((group) => group.heading)).toEqual([
			atlas.decade(1960),
			atlas.noYear
		]);
	});
});

describe('organizations', () => {
	it('are a register by kind, A to Z, with no picture', () => {
		const files = all<File>('organization');
		const body = html('organization');

		expect(body).not.toContain('<img');
		expect(body).toContain('<table');
		for (const { heading, ids } of groups(body)) {
			const names = ids.map((id) => files.find((file) => file.id === id)!.name);
			expect(names, heading).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
		}
	});
});
