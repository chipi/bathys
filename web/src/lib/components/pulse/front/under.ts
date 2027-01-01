// What "Under the surface" reads from its bundle and the rules that turn its lines into words.
import { under as words } from '#lib/strings/pulse-under.ts';
import { month as monthName } from './front.ts';

// `[longitude, depth in metres]`, longitude in degrees east from 0 to 360.
export type Line = [number, number][];

export interface UnderMonth {
	// `YYYY-MM`
	month: string;
	// Where the sea cools to 20 °C, this month and in its usual.
	now: Line;
	usual: Line;
	// The warmest and the coolest point: longitude, depth, degrees from usual.
	peak: [number, number, number];
	cool: [number, number, number];
	// The mean of 0 to 300 m from 180° to 100° W, degrees from usual.
	middle: number;
}

export interface UnderData {
	baseline: [number, number];
	// The cells of a frame: one row for each depth, one column for each longitude.
	grid: { lon: number[]; depth: number[] };
	// Oldest first, twelve at most.
	months: UnderMonth[];
}

export const WEST = 131;
export const EAST = 280;
export const DEEPEST = 400;
// The depth axis gives the upper water a little more room.
export const STRETCH = 0.8;

export const across = (lon: number) => ((lon - WEST) / (EAST - WEST)) * 100;
export const down = (depth: number) => (depth / DEEPEST) ** STRETCH * 100;

// The two stretches the slope of the edge is measured between.
const WESTERN = [140, 180];
const EASTERN = [230, 270];

function meanDepth(line: Line, [from, to]: number[]): number {
	const held = line.filter(([lon]) => lon >= from && lon <= to);
	return held.reduce((sum, [, depth]) => sum + depth, 0) / held.length;
}

// How much deeper the edge lies in the west than in the east, in metres.
export const slope = (line: Line) => meanDepth(line, WESTERN) - meanDepth(line, EASTERN);

const slopeShare = (one: UnderMonth) => slope(one.now) / slope(one.usual);

export const monthOf = (month: string) => monthName(Number(month.slice(5)) - 1, 'long');
export const dated = (month: string) => `${monthOf(month)} ${month.slice(0, 4)}`;

// What the newest month's edge does beside its usual one.
export function slopeWords(months: UnderMonth[]): string {
	const last = months.at(-1)!;
	const share = slopeShare(last);
	const name = monthOf(last.month);
	const s = words.slope;
	if (!(slope(last.usual) > 0) || !Number.isFinite(share)) return '';
	if (share < -0.25) return s.reversed(name);
	if (share <= 0.25) {
		return months.slice(0, -1).some((one) => slopeShare(one) >= 0.75)
			? s.gone(name)
			: s.level(name);
	}
	if (share < 0.75) return s.flatter(name);
	return share <= 1.25 ? s.usual(name) : s.steeper(name);
}

// Said only where the newest month holds water far warmer than usual below the surface, well
// east of where an earlier month held it.
export function movedEast(months: UnderMonth[]): boolean {
	const [lon, depth, value] = months.at(-1)!.peak;
	return (
		value >= 6 &&
		depth >= 50 &&
		months.slice(0, -1).some(({ peak }) => peak[2] >= 4 && peak[1] >= 50 && peak[0] <= lon - 40)
	);
}

// A fall from one month to the next of this many degrees in the mean of the middle is said.
export const EASED_BY = 0.3;

// The month before the newest, where the warmth has since eased in the middle of the ocean.
export function easedSince(months: UnderMonth[]): string | null {
	const [before, last] = months.slice(-2);
	if (!last || !(before.middle > 0)) return null;
	// The means are given to two places; their difference is compared as they read.
	return Math.round((before.middle - last.middle) * 100) / 100 >= EASED_BY ? before.month : null;
}

export function lead({ months, baseline }: Pick<UnderData, 'months' | 'baseline'>): string {
	const moved = movedEast(months);
	// "It" is the warmth of the sentence before, so the second is said only after the first.
	const eased = moved ? easedSince(months) : null;
	return [
		words.lead(...baseline),
		moved ? words.moved : '',
		eased ? words.eased(monthOf(eased)) : '',
		words.lines,
		slopeWords(months)
	]
		.filter(Boolean)
		.join(' ');
}

// The month after the newest held appears about ten days after it ends; the feed runs once a
// week, so it is late from the nineteenth day.
export function late(newest: string, now: number): boolean {
	const [year, number] = newest.split('-').map(Number);
	return now > Date.UTC(year, number + 1, 0) + 19 * 86_400_000;
}

// A small picture says its year where it is the first held, and at each January.
export function shortMonth(months: UnderMonth[], k: number): string {
	const { month } = months[k];
	const name = monthOf(month).slice(0, 3);
	return k === 0 || month.endsWith('-01') ? `${name} ${month.slice(0, 4)}` : name;
}

export const metres = (depth: number) =>
	words.depth(depth.toFixed(0), (Math.round((depth * 3.28084) / 10) * 10).toLocaleString('en-GB'));

// Below this a month holds no warm water worth a point.
export const WARM_FROM = 0.5;

// The point a month names: its coolest where that lies further from usual than its warmest.
export function named({ peak, cool }: UnderMonth): { point: UnderMonth['peak']; said: string } {
	const colder = -cool[2] > peak[2];
	const point = colder ? cool : peak;
	const [, depth, value] = point;
	const size = Math.abs(value);
	if (size < WARM_FROM) return { point, said: words.none(String(WARM_FROM)) };
	return { point, said: (colder ? words.coolest : words.warmest)(size.toFixed(1), metres(depth)) };
}

export function longitude(lon: number): string {
	const east = ((lon % 360) + 360) % 360;
	if (east === 180) return '180°';
	const value = east < 180 ? east : 360 - east;
	return `${Number.isInteger(value) ? value : value.toFixed(1)}° ${east < 180 ? 'E' : 'W'}`;
}
