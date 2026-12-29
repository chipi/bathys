import { describe, expect, it } from 'vitest';
import { carried, matching, options, readPicked, readView, writeAddress } from './filter.ts';
import { newestFirst } from './groups.ts';
import type { CardData } from './types.ts';

const card = (id: string, more: Partial<CardData> = {}): CardData => ({
	kind: 'mission',
	id,
	href: `/atlas/mission/${id}`,
	name: id,
	subkind: 'exp',
	figures: [],
	colour: '#000000',
	frame: null,
	...more
});

const cards = [
	card('Deep Dive', {
		status: 'historic',
		startYear: 1960,
		years: '1960',
		by: [{ key: 'navy', name: 'Navy', full: 'Sample Navy' }],
		places: ['Challenger Trench'],
		curio: 'Two people went down.'
	}),
	card('Reef Watch', {
		subkind: 'prog',
		status: 'running',
		startYear: 2004,
		by: [
			{ key: 'agency', name: 'AG', full: 'Ocean Agency' },
			{ key: 'navy', name: 'Navy', full: 'Sample Navy' }
		],
		curio: 'Congloué again.'
	}),
	card('Unrun', { status: 'running' })
];
const ids = (found: CardData[]) => found.map((one) => one.id);
const keys = (found: { key: string }[]) => found.map((one) => one.key);

describe('the search of a catalogue', () => {
	it.each([
		['deep', ['Deep Dive']],
		['trench', ['Deep Dive']],
		['ocean agen', ['Reef Watch']],
		['sample navy', ['Deep Dive', 'Reef Watch']],
		['196', ['Deep Dive']],
		['programme', ['Reef Watch']],
		['CONGLOUE', ['Reef Watch']],
		['went down', ['Deep Dive']],
		['eef', []]
	])('finds "%s" by the words its cards begin with', (q, found) => {
		expect(ids(matching(cards, { q }))).toEqual(found);
	});

	it('takes every choice at once, and any of the operators of a card', () => {
		expect(ids(matching(cards, { by: 'navy' }))).toEqual(['Deep Dive', 'Reef Watch']);
		expect(ids(matching(cards, { by: 'navy', status: 'running' }))).toEqual(['Reef Watch']);
		expect(ids(matching(cards, { decade: '1960' }))).toEqual(['Deep Dive']);
	});

	it('bands assets by their working depth', () => {
		const assets = [200, 201, 10935, undefined].map((depth, k) =>
			card(String(k), { kind: 'asset', subkind: 'hov', depth })
		);

		expect(keys(options(assets, {}, 'depth'))).toEqual(['0', '1', '4']);
		expect(ids(matching(assets, { depth: '0' }))).toEqual(['0']);
	});

	it('offers only what would leave a card, and keeps the choice made', () => {
		expect(keys(options(cards, {}, 'by'))).toEqual(['agency', 'navy']);
		expect(keys(options(cards, { by: 'navy' }, 'status'))).toEqual(['historic', 'running']);
		// The one card left has one status, so there is nothing to choose.
		expect(keys(options(cards, { decade: '1960' }, 'status'))).toEqual([]);
		expect(keys(options(cards, {}, 'decade'))).toEqual(['2000', '1960']);
		expect(keys(options(cards, { q: 'deep', status: 'running' }, 'status'))).toEqual([
			'historic',
			'running'
		]);
	});

	it('offers nothing where a field would narrow nothing', () => {
		expect(options(cards.slice(0, 1), {}, 'status')).toEqual([]);
		expect(options(cards, {}, 'depth')).toEqual([]);
	});

	it('is read from the address and written back, leaving what else it holds', () => {
		const picked = { q: 'deep sea', by: 'navy', decade: '1960' };
		const address = writeAddress(
			'https://x.test/atlas/mission?lens=on&status=running&view=list',
			'mission',
			picked
		);

		expect(address).toBe('/atlas/mission?lens=on&q=deep+sea&by=navy&decade=1960');
		expect(readPicked(address.slice(address.indexOf('?')))).toEqual(picked);
		expect(carried('mission', picked)).toBe('?q=deep+sea&by=navy&decade=1960');
		expect(carried('mission', {})).toBe('');
	});

	it.each([
		['mission', 'first', 'timeline'],
		['mission', 'list', 'list'],
		['asset', 'first', 'sheet'],
		['asset', 'depth', 'depth']
	] as const)('names the %s view %s "%s" in the address', (kind, view, name) => {
		expect(carried(kind, {}, view)).toBe(`?view=${name}`);
		expect(readView(kind, `?view=${name}`)).toBe(view);
	});

	it('names no view for the cards, and reads none it does not have', () => {
		expect(carried('asset', {}, 'grid')).toBe('');
		expect(readView('mission', '?view=depth')).toBeUndefined();
		expect(readView('asset', '?view=timeline')).toBeUndefined();
	});
});

describe('the order of mission cards', () => {
	it('is by start year, newest first, then by name, with no year last', () => {
		const dated = [
			card('Old', { startYear: 1960 }),
			card('Unknown'),
			card('Zed', { startYear: 2004 }),
			card('Ant', { startYear: 2004 })
		];

		expect(ids(newestFirst(dated))).toEqual(['Ant', 'Zed', 'Old', 'Unknown']);
	});
});
