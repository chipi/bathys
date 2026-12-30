// What the Ice view reads from its bundle and the rules that turn its numbers into words. Each
// sentence is said only where its condition holds; ice.test.ts holds them to it.
import { ice as words } from '#lib/strings/pulse-ice.ts';

export type Pole = 'N' | 'S';
export const POLES: Pole[] = ['N', 'S'];

export interface Rank {
	of: number;
	'from-least': number;
	'from-most': number;
	tied: boolean;
	least: [number, number][];
}

export interface SeaYear {
	// The first day drawn; `days` counts from it.
	first: string;
	days: number[];
	now: number[];
	usual: number[];
	'largest-usual': number;
}

export interface PoleData {
	extent: number;
	usual: number;
	// Ice where there is usually none.
	beyond: number;
	rank: Rank;
	history: { falling: boolean; 'under-since': number | null; 'under-years': number };
	minima: [number, number][];
	'lowest-summer': number | null;
	years: { days: number[]; lines: Record<string, (number | null)[]>; end: [number, number] };
	// `[day, mean, 10th, 90th]`
	'usual-line': [number, number, number, number][];
	seas: Record<string, SeaYear>;
}

export interface GridData {
	columns: number;
	rows: number;
	x0: number;
	y0: number;
	cell: number;
}

export interface IceData {
	shown: string;
	baseline: [number, number];
	poles: Record<Pole, PoleData>;
	map: Record<Pole, GridData>;
}

// Until the new year has thirty days, the year before is drawn and named beside it.
export const keepsYearBefore = (shown: string): boolean =>
	shown.slice(5, 7) === '01' && Number(shown.slice(8)) < 30;

// Whether the year whose summer is drawn as the smallest is so of every year drawn, or only of
// those before the newest.
export function lowestIsOfAll(data: PoleData, newest: number): boolean {
	const of = (year: number | null) => data.minima.find(([y]) => y === year)?.[1];
	const now = of(newest);
	return now === undefined || now >= of(data['lowest-summer'])!;
}

export const signed = (value: number, places = 2) =>
	`${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(places)}`;

// The named fraction of a share: itself within `near`, "nearly" up to five points short, and
// "more than" the fraction below otherwise.
export function fractionWords(share: number, near: number): string {
	const all = words.fractions;
	const [value, name] = all.reduce((best, one) =>
		Math.abs(one[0] - share) < Math.abs(best[0] - share) ? one : best
	);
	if (Math.abs(share - value) <= near) return name;
	if (share < value && value - share <= 0.05) return words.nearly(name);
	const below = all.filter(([v]) => v < share).at(-1) ?? all[0];
	return words.moreThan(below[1]);
}

// How far from its usual the ice is still called close to it, as a share of the usual.
export const CLOSE = 0.05;

export function headline(pole: Pole, data: PoleData, day: string): string {
	const name = words.poles[pole];
	const { rank } = data;
	const h = words.headline;
	if (rank['from-least'] === 1) return (rank.tied ? h.leastTied : h.least)(name, day);
	if (rank['from-most'] === 1) return (rank.tied ? h.mostTied : h.most)(name, day);
	const share = data.extent / data.usual;
	const ordinal = words.ordinals[rank['from-least']];
	if (ordinal && share < 1) return h.nextLeast(ordinal, name, day);
	if (share <= 1 - CLOSE) return h.missing(words.around[pole], fractionWords(1 - share, 0.015));
	if (share >= 1 + CLOSE) return h.extra(words.has[pole], fractionWords(share - 1, 0.015));
	return h.usual(name, day);
}

// The heading over the years. Antarctica had no steady decline before 2016, so it is never told
// decade by decade, whatever its means say.
export function yearsTitle(pole: Pole, data: PoleData): string {
	const { falling, 'under-since': since, 'under-years': years } = data.history;
	if (pole === 'N' && falling) return words.years.falling;
	// Said of whole years, and only while the day shown bears it out.
	if (since !== null && years >= 5 && data.extent < data.usual) return words.years.since(since);
	return words.years.plain;
}

// A sea's ice beside its usual, in words.
export function seaWords(key: string, share: number): string {
	const { whose } = words.seas[key];
	const s = words.sea;
	if (share < 0.03) return s.none(whose);
	if (share > 1.03) return s.more(Math.round((share - 1) * 100), whose);
	if (share >= 0.97) return s.usual(whose);
	return s.of(fractionWords(share, 0.02), whose);
}

// A usual smaller than this, in millions of km², is too little for a share of it to say anything.
export const LEAST_USUAL = 0.02;
// And smaller than this too little for a sea to be named on the map.
export const NAMED_FROM = 0.15;

export function shareOfUsual(sea: SeaYear): number | null {
	const usual = sea.usual.at(-1)!;
	return usual < LEAST_USUAL ? null : sea.now.at(-1)! / usual;
}

// The two seas of a pole whose ice is furthest from its usual today, by area.
export function calledOut(data: PoleData): { key: string; share: number }[] {
	return Object.entries(data.seas)
		.filter(([, sea]) => sea.usual.at(-1)! >= NAMED_FROM)
		.sort(([, a], [, b]) => gap(b) - gap(a))
		.slice(0, 2)
		.map(([key, sea]) => ({ key, share: shareOfUsual(sea)! }));
}
const gap = (sea: SeaYear) => Math.abs(sea.usual.at(-1)! - sea.now.at(-1)!);

export function largerThan(area: number): string {
	const held = words.countries.filter(([size]) => size < area).at(-1);
	return held ? words.strip.larger(held[1]) : '';
}

// The one title of the seas that says ice is missing is said only where some was.
export const anyMissing = (data: IceData) =>
	POLES.some((pole) =>
		Object.values(data.poles[pole].seas).some((sea) =>
			sea.now.some((now, i) => sea.usual[i] - now > 0.02)
		)
	);
