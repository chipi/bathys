// What the charts of What we watch are cut into: a range of a daily history, its unbroken runs of
// firm and preliminary days, and the few figures said of it.
import type { Point } from '#lib/components/pulse/chart/series.ts';
import type { Series } from './types.ts';

const DAY = 86_400_000;
const at = (day: string) => Date.parse(`${day}T00:00:00Z`);
const yearStart = (year: number) => Date.UTC(year, 0, 1);

// A series of one value a day, as a chart is cut from it: the days it holds.
export interface DailyHistory {
	days: string[];
	values: number[];
	preliminary: boolean[];
	usual?: (number | null)[];
	error?: (number | null)[];
}

export function dailyOf(series: Series, preliminary: string[]): DailyHistory {
	const open = new Set(preliminary);
	const from = at(series.first);
	const held = series.values.flatMap((value, i) =>
		value === null ? [] : [{ i, value, day: new Date(from + i * DAY).toISOString().slice(0, 10) }]
	);
	return {
		days: held.map((one) => one.day),
		values: held.map((one) => one.value),
		preliminary: held.map((one) => open.has(one.day)),
		usual: series.usual ? held.map((one) => series.usual![one.i]) : undefined,
		error: series.error ? held.map((one) => series.error![one.i]) : undefined
	};
}

// A day as a year with its fraction, as the chart's time is.
export function timeOf(day: string): number {
	const year = Number(day.slice(0, 4));
	return year + (at(day) - yearStart(year)) / (yearStart(year + 1) - yearStart(year));
}

// The same day of a leap year, as a fraction of it, so that every year lies over the others.
export const calendarOf = (day: string): number => timeOf(`2024${day.slice(4)}`) - 2024;

export type Range = 'all' | '365' | '90';

export const cut = (history: DailyHistory, range: Range): DailyHistory => {
	if (range === 'all') return history;
	const from = -Number(range);
	return {
		days: history.days.slice(from),
		values: history.values.slice(from),
		preliminary: history.preliminary.slice(from),
		usual: history.usual?.slice(from),
		error: history.error?.slice(from)
	};
};

export const points = (days: string[], values: (number | null)[]): Point[] =>
	days.flatMap((day, i) => (values[i] === null ? [] : [[timeOf(day), values[i]!] as Point]));

// The runs of days that are all firm or all preliminary. A preliminary run begins at the last firm
// day before it, so that the two lines meet.
export function runs(
	days: string[],
	values: number[],
	preliminary: boolean[]
): { preliminary: boolean; points: Point[] }[] {
	const out: { preliminary: boolean; points: Point[] }[] = [];
	days.forEach((day, i) => {
		const point: Point = [timeOf(day), values[i]];
		const last = out.at(-1);
		if (last && last.preliminary === preliminary[i]) return last.points.push(point);
		const joined = last ? [last.points.at(-1)!, point] : [point];
		out.push({ preliminary: preliminary[i], points: joined });
	});
	return out;
}

export interface Mark {
	value: number;
	day: string;
}

export function highest(days: string[], values: (number | null)[]): Mark | null {
	let best: Mark | null = null;
	values.forEach((value, i) => {
		if (value !== null && (!best || value > best.value)) best = { value, day: days[i] };
	});
	return best;
}
export function lowest(days: string[], values: (number | null)[]): Mark | null {
	const found = highest(
		days,
		values.map((v) => (v === null ? null : -v))
	);
	return found && { value: -found.value, day: found.day };
}

// The same day a year before; 29 February has 28 February.
export function yearBefore(days: string[], values: (number | null)[], day: string): Mark | null {
	const before = `${Number(day.slice(0, 4)) - 1}${day.slice(4).replace('-02-29', '-02-28')}`;
	const value = values[days.indexOf(before)];
	return value === null || value === undefined ? null : { value, day: before };
}

// The warmest of this day of the year before the newest one held.
export function sameDayBefore(days: string[], values: (number | null)[], day: string): Mark | null {
	const earlier = days.map((d) => d.slice(4) === day.slice(4) && d < day);
	return highest(
		days,
		values.map((v, i) => (earlier[i] ? v : null))
	);
}

// The moments under which a chart names its time: each new year, or each new month of a short range.
export function axis(days: string[], range: Range): { t: number; day: string }[] {
	const wanted = range === 'all' ? '-01-01' : '-01';
	return days.filter((day) => day.endsWith(wanted)).map((day) => ({ t: timeOf(day), day }));
}

export const nearestDay = (days: string[], t: number): number => {
	let best = 0;
	days.forEach((day, i) => {
		if (Math.abs(timeOf(day) - t) < Math.abs(timeOf(days[best]) - t)) best = i;
	});
	return best;
};

export const daysAgo = (day: string, now: number) => Math.floor((now - at(day)) / DAY);
