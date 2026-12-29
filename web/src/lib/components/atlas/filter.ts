// The search and filters over a catalogue of cards, and how the address holds them (UXS-002).
import { fold, words } from '#lib/search/text.ts';
import { atlas } from '#lib/strings/index.ts';
import { subkind, type CatalogueKind } from './kinds.ts';
import type { CardData } from './types.ts';

// The catalogues that have the section.
export const filtered = (kind: CatalogueKind) => kind === 'mission' || kind === 'asset';

export const FIELDS = ['kind', 'by', 'status', 'decade', 'depth'] as const;
export type Field = (typeof FIELDS)[number];
export type Picked = Partial<Record<Field | 'q', string>>;

const DEPTHS = [200, 1000, 4000, 6000, Infinity];

interface Option {
	key: string;
	name: string;
}

// What one card answers to in one field: none, or as many as its record holds.
function answers(field: Field, card: CardData): Option[] {
	if (field === 'kind') {
		return [{ key: card.subkind, name: subkind(card.kind, card.subkind).name }];
	}
	if (field === 'by') return (card.by ?? []).map(({ key, name }) => ({ key, name }));
	if (field === 'status') {
		return card.status ? [{ key: card.status, name: atlas.status[card.status] }] : [];
	}
	if (field === 'decade') {
		if (card.startYear === undefined) return [];
		const decade = Math.floor(card.startYear / 10) * 10;
		return [{ key: String(decade), name: atlas.decade(decade) }];
	}
	if (card.depth === undefined) return [];
	const band = DEPTHS.findIndex((floor) => card.depth! <= floor);
	return [{ key: String(band), name: atlas.bands[band] }];
}

// Every word typed begins a word of what the card says of itself.
function says(card: CardData, query: string): boolean {
	const asked = words(query);
	if (!asked.length) return true;
	const held = words(
		[
			card.name,
			...(card.by ?? []).flatMap((one) => [one.name, one.full]),
			...(card.places ?? []),
			subkind(card.kind, card.subkind).one,
			card.type,
			card.years,
			card.startYear,
			card.curio
		]
			.filter(Boolean)
			.join(' ')
	);
	return asked.every((word) => held.some((found) => found.startsWith(fold(word))));
}

const passes = (card: CardData, picked: Picked, except?: Field) =>
	says(card, picked.q ?? '') &&
	FIELDS.every(
		(field) =>
			field === except ||
			!picked[field] ||
			answers(field, card).some((one) => one.key === picked[field])
	);

export const matching = (cards: CardData[], picked: Picked) =>
	cards.filter((card) => passes(card, picked));

// The cards a field chooses among: those that pass everything else.
export const open = (cards: CardData[], picked: Picked, field: Field) =>
	cards.filter((card) => passes(card, picked, field));

// Only choices that would leave a card, and the one already made. A field that narrows nothing has none.
export function options(cards: CardData[], picked: Picked, field: Field): Option[] {
	const among = open(cards, picked, field);
	const found = new Map(among.flatMap((card) => answers(field, card)).map((one) => [one.key, one]));
	const chosen = picked[field];
	if (chosen && !found.has(chosen)) {
		const one = cards.flatMap((card) => answers(field, card)).find((other) => other.key === chosen);
		found.set(chosen, one ?? { key: chosen, name: chosen });
	}
	const narrows =
		found.size > 1 || among.some((card) => answers(field, card).length === 0) || !!chosen;
	if (!narrows) return [];
	const order = (a: Option, b: Option) =>
		field === 'decade'
			? Number(b.key) - Number(a.key)
			: field === 'depth'
				? Number(a.key) - Number(b.key)
				: a.name.localeCompare(b.name, 'en');
	return [...found.values()].sort(order);
}

// The name a chosen value goes by, for its chip.
export function nameOf(cards: CardData[], field: Field, key: string): string {
	const found = cards.flatMap((card) => answers(field, card)).find((one) => one.key === key);
	return found?.name ?? key;
}

export function readPicked(search: string): Picked {
	const params = new URLSearchParams(search);
	const picked: Picked = {};
	for (const field of ['q', ...FIELDS] as const) {
		const value = params.get(field);
		if (value) picked[field] = value;
	}
	return picked;
}

// The views a searched catalogue can be read in, as its address names them. The cards are the
// default and are not named.
export type View = 'first' | 'grid' | 'list' | 'depth';

function named(kind: CatalogueKind): Partial<Record<View, string>> {
	const own = kind === 'mission' ? 'timeline' : 'sheet';
	return { first: own, list: 'list', ...(kind === 'asset' && { depth: 'depth' }) };
}

export function readView(kind: CatalogueKind, search: string): View | undefined {
	const asked = new URLSearchParams(search).get('view');
	return (Object.entries(named(kind)) as [View, string][]).find(([, name]) => name === asked)?.[0];
}

// The address with these choices and this view in it; what else it holds, the Lens among it, stays.
export function writeAddress(
	address: string,
	kind: CatalogueKind,
	picked: Picked,
	view?: View
): string {
	const url = new URL(address);
	const values = { ...picked, view: view && named(kind)[view] };
	for (const field of ['q', ...FIELDS, 'view'] as const) {
		const value = values[field];
		if (value) url.searchParams.set(field, value);
		else url.searchParams.delete(field);
	}
	return url.pathname + url.search;
}

// What a card's link carries, so that the list behind the panel stays as it was left.
export const carried = (kind: CatalogueKind, picked: Picked, view?: View) =>
	writeAddress('http://x/', kind, picked, view).slice(1);
