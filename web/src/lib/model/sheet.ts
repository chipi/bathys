// Where the drawing's views stand on the sheet, and what is written over them.
import type { BlueprintScene, Point, SheetView, ViewKey } from './types.ts';

export type Shown = 'sheet' | ViewKey;

export interface Rect {
	x: number;
	y: number;
	w: number;
	h: number;
}

// Under this width the three views stand one under another.
export const NARROW = 700;

const span = ([a, b]: [number, number]) => b - a;

type Views = Record<ViewKey, SheetView>;

/** The metres the picture holds across. */
function across(views: Views, shown: Shown, width: number): number {
	if (shown !== 'sheet') return span(views[shown].u);
	return width < NARROW ? span(views.side.u) : span(views.side.u) + span(views.front.u);
}

/** The picture's height for its width: no more than the views need. */
export function shape(views: Views, shown: Shown, width: number): number {
	const { side, front, top } = views;
	const stacked = shown === 'sheet' && width < NARROW;
	const down =
		shown !== 'sheet'
			? span(views[shown].v)
			: span(side.v) + span(top.v) + (stacked ? span(front.v) : 0);
	return down / across(views, shown, width);
}

/** Each view's place in a picture of this size, all at one scale in pixels to the metre. */
export function layout(
	views: Views,
	shown: Shown,
	width: number,
	height: number
): { scale: number; rects: Partial<Record<ViewKey, Rect>> } {
	const { side, front, top } = views;
	const wide = across(views, shown, width);
	const scale = Math.min(width, height / shape(views, shown, width)) / wide;
	const sized = (key: ViewKey, x: number, y: number): Rect => ({
		x,
		y,
		w: span(views[key].u) * scale,
		h: span(views[key].v) * scale
	});
	const left = (width - wide * scale) / 2;
	if (shown !== 'sheet') return { scale, rects: { [shown]: sized(shown, left, 0) } };
	const first = sized('side', left, 0);
	const below = sized('top', left, span(side.v) * scale);
	if (width < NARROW) {
		const middle = left + (first.w - span(front.u) * scale) / 2;
		const last = sized('front', middle, first.h + span(top.v) * scale);
		return { scale, rects: { side: first, top: below, front: last } };
	}
	const beside = sized('front', left + span(side.u) * scale, 0);
	return { scale, rects: { side: first, front: beside, top: below } };
}

export interface Mark {
	lines: { x1: number; y1: number; x2: number; y2: number; thin: boolean }[];
	heads: string[];
	dots: [number, number][];
	words: { x: number; y: number; turned: boolean; text: string; ref?: number }[];
	titles: { x: number; y: number; text: string }[];
	// The names behind the numbers on a drawing too small to carry them.
	rooms: string[];
}

// Under this many pixels to the metre the drawing is small.
const SMALL = 30;
// A cut view seen alone writes the names of its rooms down to this many.
const ROOMS = 18;
// The width one letter of a figure takes, how far words may run past the drawing's edge, and how far
// across a view's own name reaches, all in pixels.
const LETTER = 4.5;
const SLACK = 12;
const NAME = 90;

/** The dimensions, leaders and view names, in pixels. `at` puts a point of a view on the picture. */
export function marks(
	plan: BlueprintScene,
	shown: Shown,
	cut: boolean,
	scale: number,
	rects: Partial<Record<ViewKey, Rect>>,
	at: (view: ViewKey, point: Point) => [number, number]
): Mark {
	const out: Mark = { lines: [], heads: [], dots: [], words: [], titles: [], rooms: [] };
	const small = scale < SMALL;
	const line = ([x1, y1]: number[], [x2, y2]: number[], thin: boolean) =>
		out.lines.push({ x1, y1, x2, y2, thin });
	const foot = Math.max(...Object.values(rects).map((rect) => rect.y + rect.h));
	for (const key of Object.keys(rects) as ViewKey[]) {
		const rect = rects[key]!;
		if (shown === 'sheet') {
			out.titles.push({ x: rect.x + 8, y: rect.y + 14, text: plan.views[key].title });
		}
		for (const d of plan.dimensions) {
			// On a small sheet a dimension that another view also gives is left to that view.
			if (d.view !== key || (small && d.drop_when_small)) continue;
			const [a, b] = [at(key, d.a), at(key, d.b)];
			const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
			const [ux, uy] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
			const turned = Math.abs(uy) > Math.abs(ux);
			// Words stood on end that the drawing would cut off, or lay over a view's name, are left to the
			// list under the drawing.
			const half = (d.text.length * LETTER) / 2;
			const [x, middle] = [(a[0] + b[0]) / 2 - 5, (a[1] + b[1]) / 2];
			const [top, end] = [middle - half, middle + half];
			const lost =
				top < -SLACK ||
				end > foot + SLACK ||
				(shown === 'sheet' &&
					Object.values(rects).some(
						(one) => x > one.x && x < one.x + NAME && top < one.y + 18 && end > one.y + 4
					));
			if (turned && lost) continue;
			const head = ([x, y]: number[], s: number) =>
				`M${x} ${y}L${x + s * ux * 8 - uy * 2.6} ${y + s * uy * 8 + ux * 2.6}L${x + s * ux * 8 + uy * 2.6} ${y + s * uy * 8 - ux * 2.6}Z`;
			line(at(key, d.from), a, true);
			line(at(key, d.to), b, true);
			line(a, b, false);
			out.heads.push(head(a, 1), head(b, -1));
			out.words.push({
				x: (a[0] + b[0]) / 2 - (turned ? 5 : 0),
				y: (a[1] + b[1]) / 2 - (turned ? 0 : 5),
				turned,
				text: d.text,
				ref: d.ref
			});
		}
		for (const note of plan.notes) {
			if (note.view !== key || (note.cut_only && !cut)) continue;
			// Small, the leaders' words would lie over one another: they are read below the drawing.
			// The rooms of a long hull, cut and seen alone, still have the room to be named.
			if (small && !(note.cut_only && shown !== 'sheet' && scale >= ROOMS)) {
				// Smaller still, the cut side seen alone numbers its places.
				if (!note.cut_only || shown === 'sheet') continue;
				const [x, y] = at(key, note.from);
				out.dots.push([x, y]);
				out.words.push({
					x: x + 6,
					y: y - 3,
					turned: false,
					text: String(out.rooms.push(note.text))
				});
				continue;
			}
			const [a, b] = [at(key, note.from), at(key, note.to)];
			line(a, b, true);
			out.dots.push(a);
			out.words.push({ x: b[0], y: b[1] + 12, turned: false, text: note.text, ref: note.ref });
		}
	}
	return out;
}
