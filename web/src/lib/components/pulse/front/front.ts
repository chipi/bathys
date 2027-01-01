// What the Pulse page reads from its bundle and the rules that turn numbers into words.
import { front as words } from '#lib/strings/pulse-front.ts';

// How wide the map's ground is shown, said alike to the picture and to what asks for it early.
export const RELIEF_SIZES = '(max-width: 899px) 200vw, (max-width: 1439px) 1440px, 100vw';

export interface PulseEvent {
	id: string;
	name: string | null;
	lon: number;
	lat: number;
	severity: number;
	days: number;
	since: string;
	area: number;
	series: [string, number][];
}

export interface PulseData {
	// There while the cut along the Equator is served.
	'sea-under'?: boolean;
	last: string;
	shown: string;
	preliminary: string[];
	'el-nino': { 'under-way': boolean; mean: number };
	// The first day of the year each sea passed 2 °C above usual.
	'first-warm': { peru: string | null; nino34: string | null };
	share: { all: number; '1': number; '2': number; '3': number; '4': number };
	yearly: [number, number, number][];
	seasons: Record<string, [number, number][]>;
	zonal: [number, number][];
	oceans: { key: string; all: number; strong: number }[];
	seas: { days: string[] } & Record<string, number[] | string[]>;
	peru: { first: number; points: [string, number][] }[];
	years: Record<string, [number, number][]>;
	stripes: [number, number][];
	pacific: {
		west: number;
		east: number;
		columns: number;
		days: string[];
		values: (number | null)[];
	};
	today: { sst: number; anom: number; 'same-day': [number, number][] };
	events: PulseEvent[];
	map: {
		west: number;
		north: number;
		south: number;
		columns: number;
		rows: number;
	};
}

const at = (day: string) => new Date(`${day}T00:00:00Z`);
const format = (options: Intl.DateTimeFormatOptions) =>
	new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options });
export const longDay = (day: string) =>
	format({ day: 'numeric', month: 'long', year: 'numeric' }).format(at(day));
export const shortDay = (day: string) => format({ day: 'numeric', month: 'long' }).format(at(day));
export const month = (m: number, style: 'short' | 'long' = 'short') =>
	format({ month: style }).format(new Date(Date.UTC(2001, m, 1)));
// The name of a day of the year, 1 to 366, in no year in particular.
export const dayOfAnyYear = (day: number) =>
	shortDay(new Date(Date.UTC(2001, 0, day)).toISOString().slice(0, 10));
export const dayOfYear = (day: string) =>
	Math.round((at(day).getTime() - Date.UTC(at(day).getUTCFullYear(), 0, 1)) / 86_400_000) + 1;
export const daysBetween = (from: string, to: string) =>
	Math.round((at(to).getTime() - at(from).getTime()) / 86_400_000);
// A day written beside another: with its year only where that is another year.
export const dayBeside = (day: string, other: string) =>
	day.slice(0, 4) === other.slice(0, 4) ? shortDay(day) : longDay(day);

// The months that begin from one day to another. The year is named under the first and under each
// January; a `thin` month is left out where a screen has no room for all.
export function monthsFrom(first: string, last: string) {
	const start = at(first);
	const found: { day: string; m: number; year: string | null }[] = [];
	for (let k = start.getUTCDate() > 1 ? 1 : 0; ; k++) {
		const date = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + k, 1));
		const day = date.toISOString().slice(0, 10);
		if (day > last) break;
		const m = date.getUTCMonth();
		found.push({ day, m, year: !found.length || m === 0 ? day.slice(0, 4) : null });
	}
	return found.map((one, k) => ({
		...one,
		thin: !one.year && (k % 2 === 1 || !!found[k + 1]?.year || !!found[k - 1]?.year)
	}));
}

// A year with fewer days than this is too short to be read as a line.
export const ENOUGH_DAYS = 30;
// Of years in order, the one a drawing of them all names: the newest, or the one before it while
// the newest has not reached enough days.
export function leading<T>(years: T[], reached: (one: T) => number): T {
	const newest = years.at(-1)!;
	return years.length > 1 && reached(newest) < ENOUGH_DAYS ? years.at(-2)! : newest;
}

export const signed = (value: number, places = 1) =>
	`${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(places)}`;
export const million = (km2: number) => words.million((km2 / 1e6).toFixed(1));
export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
// One name for an area everywhere on the page: "Tropical Pacific, east".
export const areaName = (name: string) => capital(name).replace(' Ocean', '');

// The named fraction nearest a share between 0 and 1.
export function nearest(share: number): [number, string] {
	return words.fractions.reduce((best, one) =>
		Math.abs(one[0] - share) < Math.abs(best[0] - share) ? one : best
	);
}

// "Nearly half", "About a third of": within a point and a half is "about", up to five short is
// "nearly", and past that it is "more than" the fraction below.
export function shareWords(percent: number): string {
	const share = percent / 100;
	const f = words.fraction;
	if (share < 0.025) return f.none;
	if (share > 0.95) return f.all;
	const [value, name] = nearest(share);
	const of = (text: string, fraction: string) => (fraction === 'half' ? text : f.ofThe(text));
	if (Math.abs(share - value) <= 0.015) return of(f.about(name), name);
	if (share < value && value - share <= 0.05) return of(f.nearly(name), name);
	const below = words.fractions.filter(([v]) => v < share).at(-1) ?? words.fractions[0];
	return of(f.more(below[1]), below[1]);
}

export function countWords(n: number): string {
	if (n < 20) return words.units[n];
	if (n > 99) return String(n);
	const unit = n % 10;
	return words.tens[Math.floor(n / 10) - 2] + (unit ? `-${words.units[unit]}` : '');
}

// The sentence on where this El Niño showed first: said only of a year in which one is under way
// and the sea off Peru passed two degrees before the sea at the Equator did.
export function peruFirst(data: PulseData): { peru: string; equator: string } | null {
	const { peru, nino34: equator } = data['first-warm'];
	return data['el-nino']['under-way'] && peru && equator && peru < equator
		? { peru, equator }
		: null;
}

export const opening = (data: PulseData) => (data['el-nino']['under-way'] ? 'nino' : 'strength');

// A day's data is late when more than eleven days have passed since its last: a week between two runs, and up to
// four for a file to come.
export const late = (last: string, now: number) => now - at(last).getTime() > 11 * 86_400_000;
