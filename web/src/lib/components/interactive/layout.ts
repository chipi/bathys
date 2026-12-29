// Where each label of the depth column stands, worked out at build: the page needs no script to lay
// itself out and nothing moves once it is shown. Heights are estimates that err on the tall side.
import type { Layout, Placed, Stage } from './types.ts';

// Points of screen to a metre, down to each depth.
export const SCALE: [to: number | null, pxPerMetre: number][] = [
	[50, 14],
	[200, 6],
	[1000, 2.5],
	[4000, 1],
	[8300, 0.5],
	[null, 0.2]
];

// The water, dark enough below 1,700 m that pale ink reads on it.
export const TINTS: [depth: number, colour: string][] = [
	[0, '#e9f0ee'],
	[200, '#dbe8ea'],
	[1000, '#bcd2de'],
	[1700, '#9dbbcf'],
	[2000, '#44709a'],
	[4000, '#3f678e'],
	[6000, '#3b6188'],
	[10935, '#365a81']
];

// `text` is the narrowest a label gets, on a screen 320 px wide, and `art` the widest a drawing gets:
// each height is taken where it is tallest.
export const SIZES: Record<
	Layout,
	{ text: number; art: number; gap: number; scale: number; name: number; line: number }
> = {
	narrow: { text: 100, art: 125, gap: 22, scale: 1, name: 15, line: 12 },
	wide: { text: 250, art: 250, gap: 34, scale: 1.45, name: 17, line: 13 }
};

// The width of an average letter, in ems, of the two faces; generous.
const LETTER = 0.56;

export function lines(text: string, size: number, width: number): number {
	const fits = Math.max(1, Math.floor(width / (size * LETTER)));
	let count = 1;
	let at = 0;
	for (const word of text.split(' ')) {
		const length = [...word].length;
		if (at && at + 1 + length > fits) {
			count++;
			at = length;
		} else {
			at += (at ? 1 : 0) + length;
		}
		// A word longer than a line breaks.
		while (at > fits) {
			count++;
			at -= fits;
		}
	}
	return count;
}

export interface Label {
	name: string;
	line: string;
	placed?: string;
	drawing?: { width: number; aspect: number; note?: string };
}

export function drawingHeight(
	drawing: { width: number; aspect: number; note?: string },
	layout: Layout,
	room: number,
	text = room
): number {
	const { scale } = SIZES[layout];
	const width = Math.min(room, drawing.width * scale);
	const note = drawing.note ? lines(drawing.note, 11, text) * 15 : 0;
	return Math.ceil(width / drawing.aspect) + 6 + note;
}

export function labelHeight(label: Label, layout: Layout): number {
	const size = SIZES[layout];
	return (
		lines(label.name, size.name, size.text) * Math.ceil(size.name * 1.25) +
		lines(label.line, size.line, size.text) * Math.ceil(size.line * 1.35) +
		(label.placed ? lines(label.placed, 11, size.text) * 15 : 0) +
		(label.drawing ? drawingHeight(label.drawing, layout, size.art, size.text) : 0) +
		4
	);
}

export interface BandInput {
	type: 'zone' | 'fact' | 'scale';
	depth: number;
	text: string;
	note?: string;
	tighter?: string;
	drawing?: { width: number; aspect: number; note?: string };
}

export function bandHeight(band: BandInput, layout: Layout): number {
	const width = layout === 'narrow' ? 250 : 560;
	const size = band.type === 'scale' ? 12 : layout === 'narrow' ? 15 : 17;
	return (
		lines(band.text, size, width) * Math.ceil(size * 1.45) +
		(band.note ? lines(band.note, 12, width) * 17 : 0) +
		(band.tighter ? lines(band.tighter, 12, width) * 17 : 0) +
		(band.drawing ? drawingHeight(band.drawing, layout, width) : 0) +
		16
	);
}

function channels(colour: string): number[] {
	return [1, 3, 5].map((at) => parseInt(colour.slice(at, at + 2), 16));
}

export function tintAt(depth: number): number[] {
	let k = 0;
	while (k < TINTS.length - 2 && depth > TINTS[k + 1][0]) k++;
	const [from, a] = TINTS[k];
	const [to, b] = TINTS[k + 1];
	const along = Math.max(0, Math.min(1, (depth - from) / (to - from)));
	const other = channels(b);
	return channels(a).map((value, i) => Math.round(value + (other[i] - value) * along));
}

function luminance(colour: number[]): number {
	const [r, g, b] = colour.map((value) => {
		const v = value / 255;
		return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Where the water is darker than this, pale ink reads better than dark.
export const isPale = (depth: number): boolean => luminance(tintAt(depth)) < 0.21;

const rgb = (depth: number) => `rgb(${tintAt(depth).join(' ')})`;

// The position of a depth on the scale, with the room each band of a zone takes set apart.
function scaleY(depth: number, factor: number, pauses: [number, number][]): number {
	let y = 0;
	let from = 0;
	for (const [to, px] of SCALE) {
		const end = to ?? Infinity;
		y += (Math.min(depth, end) - from) * (to === null ? px * factor : px);
		if (depth <= end) break;
		from = end;
	}
	return pauses.reduce((sum, [at, room]) => (depth > at ? sum + room : sum), y);
}

export function depthAt(y: number, points: [depth: number, y: number][]): number {
	if (y <= points[0][1]) return points[0][0];
	for (let k = 1; k < points.length; k++) {
		const [depth, to] = points[k];
		const [before, from] = points[k - 1];
		if (y <= to)
			return to === from ? depth : before + ((y - from) / (to - from)) * (depth - before);
	}
	return points[points.length - 1][0];
}

export function positionOf(depth: number, points: [depth: number, y: number][]): number {
	for (let k = 1; k < points.length; k++) {
		const [to, y] = points[k];
		const [from, before] = points[k - 1];
		if (depth <= to)
			return to === from ? y : before + ((depth - from) / (to - from)) * (y - before);
	}
	return points[points.length - 1][1];
}

export interface Laid {
	stage: Stage;
	// In the order given.
	items: Placed[];
	bands: { top: number; height: number; pale: boolean; ground: string }[];
}

interface Element {
	depth: number;
	height: number;
	item?: number;
	band?: number;
	side: 1 | -1;
	top: number;
}

// The luminance the water has at most under pale ink, and at least under dark ink, for 4.5 to 1.
const UNDER_PALE = 0.17;
const UNDER_DARK = 0.26;

/** What the column is placed from: a depth and a height for each label and band. */
export interface Boxes {
	items: { depth: number; height: number }[];
	bands: { type: BandInput['type']; depth: number; height: number }[];
}

export function boxes(
	items: (Label & { depth: number })[],
	bands: BandInput[],
	layout: Layout
): Boxes {
	return {
		items: items.map((item) => ({ depth: item.depth, height: labelHeight(item, layout) })),
		bands: bands.map((band) => ({
			type: band.type,
			depth: band.depth,
			height: bandHeight(band, layout)
		}))
	};
}

/**
 * Places the labels and bands of a column whose floor is at `floor` metres: at build from estimated
 * heights, and again in the browser where a reader's settings make a label taller than its estimate.
 */
export function place({ items, bands }: Boxes, floor: number): Laid {
	const heights = bands.map((band) => band.height);
	// Where a zone begins or the scale tightens, the scale pauses, so that the words cover no water.
	const pauses: [number, number][] = bands.flatMap((band, k) =>
		band.type === 'fact' ? [] : [[band.depth, heights[k] + 26] as [number, number]]
	);

	const elements: Element[] = [
		...items.map((item, k) => ({
			depth: item.depth,
			height: item.height,
			item: k,
			side: 1 as 1 | -1,
			top: 0
		})),
		...bands.map((band, k) => ({
			depth: band.depth,
			height: heights[k],
			band: k,
			side: 1 as 1 | -1,
			top: 0
		}))
	];
	elements.sort(
		(a, b) =>
			a.depth - b.depth ||
			Number(b.band !== undefined) - Number(a.band !== undefined) ||
			(a.item ?? 0) - (b.item ?? 0)
	);
	let n = 0;
	for (const one of elements) if (one.item !== undefined) one.side = n++ % 2 ? -1 : 1;

	// Labels only ever move down from their depth. Where the lowest ones would pass the floor, the
	// lowest stretch is drawn looser until they fit.
	let factor = 1;
	let height: number;
	for (;;) {
		const bottom = { '1': 0, '-1': 0 };
		let last = -99;
		let wall = 8;
		let lowest = 0;
		for (const one of elements) {
			const y = scaleY(one.depth, factor, pauses);
			if (one.band !== undefined) {
				const band = bands[one.band];
				const taken = items.some((item) => item.depth === band.depth);
				const at = band.type === 'zone' ? y + 12 : taken ? y - one.height - 16 : y - one.height / 2;
				one.top = Math.max(at, bottom['1'] + 10, bottom['-1'] + 10, wall);
				wall = one.top + one.height + 12;
				bottom['1'] = bottom['-1'] = one.top + one.height;
			} else {
				one.top = Math.max(y - 11, bottom[`${one.side}`] + 10, last + 24, wall);
				bottom[`${one.side}`] = one.top + one.height;
			}
			last = one.top;
			lowest = Math.max(lowest, one.top + one.height);
		}
		// Where the labels above pushed a band down over the mark of something deeper, the pause grows.
		let grew = false;
		for (const one of elements) {
			if (one.band === undefined || bands[one.band].type === 'fact') continue;
			const band = bands[one.band];
			const next = Math.min(...items.map((i) => i.depth).filter((d) => d > band.depth));
			if (!Number.isFinite(next)) continue;
			const over = one.top + one.height + 6 - scaleY(next, factor, pauses);
			if (over > 0) {
				pauses.find(([at]) => at === band.depth)![1] += Math.ceil(over);
				grew = true;
				break;
			}
		}
		if (grew) continue;
		height = Math.ceil(scaleY(floor, factor, pauses));
		if (lowest + 14 <= height) break;
		if (floor <= (SCALE.at(-2)![0] as number) || factor > 40) {
			height = Math.ceil(lowest + 14);
			break;
		}
		factor *= 1.25;
	}

	const changes = [0, ...SCALE.flatMap(([to]) => (to !== null && to < floor ? [to] : []))];
	const points: [number, number][] = [
		...changes.map((depth): [number, number] => [depth, scaleY(depth, factor, pauses)]),
		...pauses
			.filter(([at]) => at < floor)
			.flatMap(([at, room]): [number, number][] => [
				[at, scaleY(at, factor, pauses)],
				[at, scaleY(at, factor, pauses) + room]
			])
	];
	// The floor stands at the foot of the column, whatever room the labels above it took.
	points.push([floor, height]);
	points.sort((a, b) => a[1] - b[1]);

	const lineDepths: number[] = [];
	for (let d = 100; d < floor; d += d < 1000 ? 100 : d < 4000 ? 500 : 1000) lineDepths.push(d);
	const y = (depth: number) => Math.round(positionOf(depth, points));

	const placed: Placed[] = new Array(items.length);
	const bandsAt: Laid['bands'] = new Array(bands.length);
	for (const one of elements) {
		const middle = depthAt(one.top + one.height / 2, points);
		if (one.item !== undefined) {
			// A label over water that is neither dark nor light enough for its ink gets its own ground.
			const pale = isPale(middle);
			const ground = pale
				? luminance(tintAt(depthAt(one.top, points))) > UNDER_PALE
				: luminance(tintAt(depthAt(one.top + one.height, points))) < UNDER_DARK;
			placed[one.item] = {
				y: y(one.depth),
				top: Math.round(one.top),
				height: one.height,
				side: one.side,
				pale: pale || ground,
				...(ground && { ground })
			};
		} else {
			bandsAt[one.band!] = {
				top: Math.round(one.top),
				height: one.height,
				pale: isPale(middle),
				ground: rgb(middle)
			};
		}
	}

	const covered = (at: number) =>
		elements.some(
			(one) => one.band !== undefined && at > one.top - 10 && at < one.top + one.height + 10
		) || items.some((item) => Math.abs(y(item.depth) - at) < 14);
	const grades = [];
	for (let d = 1000; d < floor; d += 1000) {
		if (!covered(y(d))) grades.push({ y: y(d), depth: d, pale: isPale(d), ground: rgb(d) });
	}

	const stops = [...TINTS.filter(([d]) => d < floor).map(([d]) => d), floor];
	return {
		stage: {
			height,
			points: points.map(([d, at]) => [d, Math.round(at)]),
			lines: lineDepths.map((d) => ({
				y: y(d),
				pale: isPale(d),
				firm: d % 1000 === 0 || d === 200
			})),
			grades,
			ground: `linear-gradient(to bottom, ${stops.map((d) => `${rgb(d)} ${y(d)}px`).join(', ')})`
		},
		items: placed,
		bands: bandsAt
	};
}
