// How each kind's first view is laid out: by the fact a reader looks it up by (UXS-002).
import { VIEWS, type ViewId } from '#lib/globe/views.ts';
import { subkind, type CatalogueKind } from './kinds.ts';
import type { CardData } from './types.ts';
import { atlas } from '#lib/strings/index.ts';

const byName = (a: CardData, b: CardData) => a.name.localeCompare(b.name, 'en');

export const plateId = (gallery: string[] | undefined) =>
	gallery?.find((id) => id.startsWith('plate-'));

export function bySide(cards: CardData[]): { side: ViewId | 'none'; cards: CardData[] }[] {
	return [...VIEWS.map((view) => view.id), 'none' as const].flatMap((side) => {
		const there = cards.filter((card) => (card.side ?? 'none') === side).sort(byName);
		return there.length ? { side, cards: there } : [];
	});
}

export function byKind(kind: CatalogueKind, cards: CardData[]) {
	return Object.keys(atlas.kinds[kind].subkinds).flatMap((key) => {
		const there = cards.filter((card) => card.subkind === key).sort(byName);
		return there.length ? { key, name: subkind(kind, key).name, cards: there } : [];
	});
}

// Deepest first; no figure last.
export const byDepth = (cards: CardData[]) =>
	[...cards].sort((a, b) => (b.depth ?? -1) - (a.depth ?? -1));

// The order of missions, on their cards and on the timeline: by start year, no year last.
export const newestFirst = (cards: CardData[]) =>
	[...cards].sort(
		(a, b) => (b.startYear ?? -Infinity) - (a.startYear ?? -Infinity) || byName(a, b)
	);

export const byTitle = (cards: CardData[]) => [...cards].sort(byName);

export function byDecade(cards: CardData[]): { decade?: number; cards: CardData[] }[] {
	const decadeOf = (card: CardData) =>
		card.startYear === undefined ? undefined : Math.floor(card.startYear / 10) * 10;
	const newest = newestFirst(cards);
	return [...new Set(newest.map(decadeOf))].map((decade) => ({
		decade,
		cards: newest.filter((card) => decadeOf(card) === decade)
	}));
}
