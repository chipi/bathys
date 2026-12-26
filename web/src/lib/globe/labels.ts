// The geometry of the places over the globe: which names show, what a press means, and where the
// card goes. Canvas coordinates unless said otherwise; the canvas is the square box of the globe.
import type { Point } from './engine.ts';
import { VIEWS, type ViewId } from './views.ts';

export interface PlacePoint extends Point {
	kindName: string;
	href: string;
}

export interface Spot {
	x: number;
	y: number;
}

export interface Named extends Spot {
	id: string;
	/** The width of the name in pixels. */
	width: number;
}

export type Side = 'left' | 'right';

/** The disc's radius as a share of the box, as the canvas is clipped. */
export const DISC = 0.444;

const DOT = 6;
const GAP = 9;
const LINE = 8;
// Past this share of the width a name stands to the left of its dot (UXS-004).
const TURN = 0.62;

export const onDisc = ({ x, y }: Spot, size: number) =>
	Math.hypot(x - size / 2, y - size / 2) <= DISC * size;

type Box = [left: number, top: number, right: number, bottom: number];

const cross = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/**
 * The names that show, with their side. The chosen point goes first and always has its name; the
 * others follow from the middle of the disc outwards, and a name is hidden where it would cover a
 * name already placed or another dot, or reach outside the globe's box. Dots are never hidden here.
 */
export function fitNames(
	dots: Named[],
	{
		size,
		chosen = null,
		onlyChosen = false
	}: { size: number; chosen?: string | null; onlyChosen?: boolean }
): Map<string, Side> {
	const off = ({ x, y }: Spot) => Math.hypot(x - size / 2, y - size / 2);
	const order = [...dots].sort(
		(a, b) => Number(b.id === chosen) - Number(a.id === chosen) || off(a) - off(b)
	);
	const taken: Box[] = [];
	const shown = new Map<string, Side>();
	for (const { id, x, y, width } of order) {
		if (onlyChosen && id !== chosen) continue;
		const side: Side = x > TURN * size ? 'left' : 'right';
		const left = side === 'right' ? x + GAP : x - GAP - width;
		const box: Box = [left, y - LINE, left + width, y + LINE];
		if (id !== chosen) {
			if (box[0] < 0 || box[2] > size) continue;
			if (taken.some((other) => cross(box, other))) continue;
			if (dots.some((d) => d.id !== id && cross(box, [d.x - DOT, d.y - DOT, d.x + DOT, d.y + DOT])))
				continue;
		}
		taken.push(box);
		shown.set(id, side);
	}
	return shown;
}

/** The dot a press means: the nearest within reach; dots in one place take turns. */
export function pressed(
	dots: (Spot & { id: string })[],
	at: Spot,
	open: string | null,
	reach = 22
): string | null {
	const near = dots
		.map((d) => ({ id: d.id, far: Math.hypot(d.x - at.x, d.y - at.y) }))
		.filter((d) => d.far <= reach);
	const least = Math.min(...near.map((d) => d.far));
	const tied = near.filter((d) => d.far <= least + 2).map((d) => d.id);
	return tied[(tied.indexOf(open!) + 1) % tied.length] ?? null;
}

export function nearestView(lon: number, lat: number): ViewId {
	const rad = Math.PI / 180;
	const closeness = (v: { lon: number; lat: number }) =>
		Math.sin(lat * rad) * Math.sin(v.lat * rad) +
		Math.cos(lat * rad) * Math.cos(v.lat * rad) * Math.cos((lon - v.lon) * rad);
	return VIEWS.reduce((best, v) => (closeness(v) > closeness(best) ? v : best)).id;
}

/** The place named by `?hero={id}` (RFC-010), when the globe holds it. */
export function heroFrom(search: string, points: { id: string }[]): string | null {
	const id = new URLSearchParams(search).get('hero');
	return points.some((p) => p.id === id) ? id : null;
}

export interface Area {
	left: number;
	top: number;
	width: number;
	height: number;
}

export interface Corner {
	left: number;
	top: number;
}

/**
 * A corner that leaves the point uncovered, from the first area that has one. In an area: the one
 * the card is in already, else the bottom of the start side (UXS-004), the top, then the end side.
 */
export function placeCard(
	point: Spot | null,
	card: { width: number; height: number },
	areas: Area | Area[],
	previous?: Corner | null
): Corner {
	const clear = 8;
	const corners = (area: Area): Corner[] => {
		const gap = area.width < 700 ? 8 : 16;
		const start = area.left + gap;
		const end = area.left + area.width - card.width - gap;
		const top = area.top + gap;
		const bottom = area.top + area.height - card.height - gap;
		return [
			{ left: start, top: bottom },
			{ left: start, top },
			{ left: end, top },
			{ left: end, top: bottom }
		];
	};
	const free = ({ left, top }: Corner) =>
		!point ||
		point.x < left - clear ||
		point.x > left + card.width + clear ||
		point.y < top - clear ||
		point.y > top + card.height + clear;
	const all = [areas].flat();
	for (const area of all) {
		const held = corners(area);
		const kept = held.find((c) => c.left === previous?.left && c.top === previous.top);
		const found = kept && free(kept) ? kept : held.find(free);
		if (found) return found;
	}
	return corners(all[0])[0];
}

// The colour of a dot and of the kind's mark on its card (UXS-004); the kind is also in words.
export const KIND_COLOURS: Record<string, string> = {
	wreck: '#ffb86b',
	reef: '#8fd17a',
	seamount: '#4da3ff',
	migration: '#c792ea',
	range: '#c792ea',
	vent: '#ff6b81',
	deep: '#9db3ff',
	sea: '#f7d154',
	water: '#f7d154',
	now: '#ff9f7a',
	instrument: '#7ee08a',
	ashore: '#f2b84b'
};
