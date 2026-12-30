// What the Reefs view reads from its bundle and the rules that turn its numbers into words. Each
// sentence is said only where its condition holds; reefs.test.ts holds them to it.
import { reefs as words } from '#lib/strings/pulse-reefs.ts';
import { countWords, month } from '../front/front.ts';

export type Ocean = 'pacific' | 'indian' | 'atlantic';

export interface Reef {
	id: string;
	name: string;
	short: string;
	lon: number;
	lat: number;
	sea: string;
	ocean: Ocean;
	// Degree heating weeks and the alert level of the day shown.
	now: number;
	alert: number;
	// The month, 1 to 12, of the newest year's most.
	'peak-month': number;
	// The most of each year from the first; the last is the newest year so far.
	years: number[];
}

export interface ReefData {
	shown: string;
	first: number;
	// Per cent of the tropical sea with at least four heat weeks.
	share: number;
	events: [number, number][];
	map: { columns: number; rows: number; north: number; cell: number; scale: number };
	reefs: Reef[];
}

// The levels, in degree heating weeks. From the alert level WARM_NOW up, the water has been at
// least 1 °C above the warmest usual month in the last seven days; under it, it has not.
export const BLEACHING = 4;
export const DYING = 8;
export const WARM_NOW = 2;

export const yearOf = (data: ReefData) => Number(data.shown.slice(0, 4));
export const byHeat = (a: Reef, b: Reef) =>
	b.now - a.now || b.years.at(-1)! - a.years.at(-1)! || a.id.localeCompare(b.id);

// In January the newest year holds too little to be set beside today, so "the most" of a reef's
// year is that of the year before; from February it is the newest year's, so far.
export const january = (data: ReefData) => data.shown.slice(5, 7) === '01';
export const mostYear = (data: ReefData) => yearOf(data) - (january(data) ? 1 : 0);
export const lately = (data: ReefData, reef: Reef) => reef.years[mostYear(data) - data.first];

// The newest year's name under a drawing: in January it says that the year has only begun.
export const lastLabel = (data: ReefData) =>
	january(data) ? words.soFar(yearOf(data)) : String(yearOf(data));
// The year of a reading by its place in a reef's years.
export const yearSaid = (data: ReefData, i: number) =>
	data.first + i === yearOf(data) ? lastLabel(data) : String(data.first + i);
export const atLeast = (list: Reef[], level: number) => list.filter((r) => r.now >= level);

// The most a reef has had, and its year: the first year that reached it.
export function record(data: ReefData, reef: Reef): { value: number; year: number } {
	const value = Math.max(...reef.years);
	return { value, year: data.first + reef.years.indexOf(value) };
}

// How many reefs spent eight heat weeks or more in each year; the newest year counts so far.
export const perYear = (list: Reef[]): number[] =>
	(list[0]?.years ?? []).map((_, i) => list.filter((r) => r.years[i] >= DYING).length);

// The times a reef reached eight heat weeks in each whole block of ten years from the first. The
// newest year is not over, so no block holds it.
export function decades(data: ReefData): { first: number; last: number; count: number }[] {
	const counts = perYear(data.reefs).slice(0, -1);
	return Array.from({ length: Math.floor(counts.length / 10) }, (_, k) => ({
		first: data.first + k * 10,
		last: data.first + k * 10 + 9,
		count: counts.slice(k * 10, k * 10 + 10).reduce((a, b) => a + b, 0)
	}));
}

// The year in which the most reefs reached eight heat weeks, the newest such, and whether another
// year had as many.
export function worstYear(data: ReefData): { year: number; count: number; tied: boolean } {
	const counts = perYear(data.reefs);
	const count = Math.max(...counts);
	return {
		year: data.first + counts.lastIndexOf(count),
		count,
		tied: counts.filter((c) => c === count).length > 1
	};
}

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

// Where an arrow, Home or End takes the focus among `n` things; undefined for any other key.
export function step(key: string, k: number, n: number): number | undefined {
	return {
		ArrowRight: (k + 1) % n,
		ArrowDown: (k + 1) % n,
		ArrowLeft: (k + n - 1) % n,
		ArrowUp: (k + n - 1) % n,
		Home: 0,
		End: n - 1
	}[key];
}

// The reefs round the world from west to east, as the anemone and the map are walked.
export const westToEast = (list: Reef[]) =>
	[...list].sort((a, b) => ((a.lon + 330) % 360) - ((b.lon + 330) % 360));

// A reef in one line: its heat on the day and the most of its year.
export const told = (data: ReefData, reef: Reef, day: string) =>
	words.reef(reef.short, reef.now.toFixed(1), day, lately(data, reef).toFixed(1), mostYear(data));

// A reef's name as it stands inside a sentence.
export const inSentence = (reef: Reef) => words.named[reef.id] ?? reef.short;

// Heat that stands at the bleaching level over water no longer warm enough to add to it.
export const cooled = (reef: Reef) => reef.now >= BLEACHING && reef.alert < WARM_NOW;

function who(list: Reef[]): string {
	const h = words.headline;
	if (list.length === 1) return inSentence(list[0]);
	if (list.length === 2) return h.both(inSentence(list[0]), inSentence(list[1]));
	return h.many(countWords(list.length));
}

export function headline(data: ReefData, day: string): string {
	const h = words.headline;
	const list = [...data.reefs].sort(byHeat);
	const dying = atLeast(list, DYING);
	if (dying.length) {
		// "Too hot" is of the day itself; heat that only stands from the weeks before is not.
		const hot = dying.every((r) => r.alert >= WARM_NOW);
		return (hot ? h.hot : h.built)(who(dying));
	}
	const bleaching = atLeast(list, BLEACHING);
	return bleaching.length ? h.bleaching(who(bleaching)) : h.none(day);
}

// Heat weeks in words: the whole number itself within a sixth, else "more than" or "nearly".
export function weekWords(value: number): string {
	const near = Math.round(value);
	const w = words.heat;
	if (Math.abs(value - near) <= 0.15) return w.exact(countWords(near));
	return value > near ? w.more(countWords(near)) : w.nearly(countWords(near));
}

// Under a reef's name on the map. Where the year's most was at eight or more and twice today's,
// the fall is said too: after the month of it, or in January after the year before.
export function calloutWords(data: ReefData, reef: Reef): string {
	const peak = lately(data, reef);
	let text = words.heat.weeks(weekWords(reef.now));
	if (peak >= DYING && peak >= 2 * reef.now) {
		const when = january(data) ? String(mostYear(data)) : month(reef['peak-month'] - 1, 'long');
		text = words.heat.after(text, countWords(Math.round(peak)), when);
	}
	return cooled(reef) ? words.heat.cooled(text) : text;
}

// The reefs named on the map: those at eight heat weeks or more, the five highest at most, and,
// while fewer than three are named, the highest of those at the bleaching level.
export function named(data: ReefData): Reef[] {
	const list = [...data.reefs].sort(byHeat);
	const dying = atLeast(list, DYING).slice(0, 5);
	return atLeast(list, BLEACHING).slice(0, Math.max(3, dying.length));
}

// What the list says of the reefs it does not show: how much heat the hottest of them has.
export function restWords(data: ReefData, shown: number): string {
	const list = [...data.reefs].sort(byHeat);
	if (list.length <= shown) return '';
	return words.list.rest(
		countWords(shown),
		countWords(list.length - shown),
		list[shown].now.toFixed(1)
	);
}

export function standing(reef: Reef): string {
	const l = words.list;
	if (cooled(reef)) return l.cooled;
	if (reef.now >= DYING) return l.dying;
	if (reef.now >= BLEACHING) return l.bleaching;
	return reef.now > 0 ? l.warm : l.calm;
}

export function figures(data: ReefData, day: string): { value: string; label: string }[] {
	const s = words.strip;
	const all = data.reefs.length;
	const worst = worstYear(data);
	const most = worst.count
		? {
				value: s.of(worst.count, all),
				label: (worst.tied ? s.tied : s.most)(worst.count, worst.year, data.first)
			}
		: { value: sentence(s.none), label: s.never(data.first) };
	const today = atLeast(data.reefs, DYING).length;
	return [
		{ value: s.of(today, all), label: s.now(today, day) },
		most,
		{ value: s.share(Math.round(data.share)), label: s.sea }
	];
}

export const title = (data: ReefData) =>
	words.threads.title(
		sentence(countWords(data.reefs[0].years.length - 1)),
		countWords(data.reefs.length)
	);
