// A series over the years: the time a reader chooses, the value at a moment, and the few figures
// said of a stretch of it. Times are years with their fraction.

export type Point = [number, number];
export type RangeName = 'all' | '1993' | '20' | '10';
export const RANGES: RangeName[] = ['all', '1993', '20', '10'];

/** The stretch of time chosen: from its start to the newest moment any series holds. */
export function windowOf(range: RangeName, first: number, end: number): [number, number] {
	const from = { all: first, '1993': 1993, '20': end - 20, '10': end - 10 }[range];
	return [from, end];
}

export const within = (points: Point[], [from, to]: [number, number]) =>
	points.filter(([t]) => t >= from - 1e-6 && t <= to + 1e-6);

/** The point nearest a moment, or null where the series holds none within `reach` years. */
export function nearest(points: Point[], t: number, reach: number): Point | null {
	let best: Point | null = null;
	for (const point of points) {
		if (!best || Math.abs(point[0] - t) < Math.abs(best[0] - t)) best = point;
	}
	return best && Math.abs(best[0] - t) <= reach ? best : null;
}

/** The straight line that fits the points best: its change in a year, and its value at a time. */
export function fit(points: Point[]): { slope: number; at: (t: number) => number } {
	const n = points.length;
	const mt = points.reduce((a, p) => a + p[0], 0) / n;
	const mv = points.reduce((a, p) => a + p[1], 0) / n;
	const spread = points.reduce((a, p) => a + (p[0] - mt) ** 2, 0);
	const slope = spread ? points.reduce((a, p) => a + (p[0] - mt) * (p[1] - mv), 0) / spread : 0;
	return { slope, at: (t) => mv + slope * (t - mt) };
}

export interface Figures {
	first: Point;
	last: Point;
	/** The change of the fitted line over ten years. */
	decade: number;
	high: Point;
	low: Point;
	/** The ten years of the greatest change the way the whole goes, from year averages, where
	 * the stretch is long enough to choose among. */
	fastest: { from: number; to: number; change: number } | null;
}

export function figuresOf(points: Point[], years = yearMeans(points)): Figures | null {
	if (points.length < 2) return null;
	const first = points[0];
	const last = points.at(-1)!;
	const slope = fit(points).slope;
	const way = slope < 0 ? -1 : 1;
	let fastest: Figures['fastest'] = null;
	if (years.length && years.at(-1)![0] - years[0][0] >= 15) {
		for (const [t, v] of years) {
			const later = nearest(years, t + 10, 0.2);
			if (later && (!fastest || way * (later[1] - v) > way * fastest.change)) {
				fastest = { from: t, to: later[0], change: later[1] - v };
			}
		}
	}
	return {
		first,
		last,
		decade: slope * 10,
		high: points.reduce((a, p) => (p[1] > a[1] ? p : a)),
		low: points.reduce((a, p) => (p[1] < a[1] ? p : a)),
		fastest
	};
}

/** The average of each year's points, at the middle of the year. */
export function yearMeans(points: Point[]): Point[] {
	const by = new Map<number, number[]>();
	for (const [t, v] of points) {
		const year = Math.floor(t + 1e-6);
		by.set(year, [...(by.get(year) ?? []), v]);
	}
	return [...by].map(([year, list]) => [year + 0.5, list.reduce((a, b) => a + b, 0) / list.length]);
}

/** About `count` round values between the two, with the decimals they need. */
export function ticks(low: number, high: number, count = 4): { value: number; digits: number }[] {
	const rough = (high - low) / count;
	if (!(rough > 0)) return [];
	const power = 10 ** Math.floor(Math.log10(rough));
	const step = power * ([1, 2, 5, 10].find((m) => m * power >= rough) ?? 10);
	const digits = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
	const out = [];
	for (let n = Math.ceil(low / step - 1e-9); n * step <= high + 1e-9; n++) {
		out.push({ value: n * step + 0, digits });
	}
	return out;
}

/** The moment a key leads to from `t`: the next point either way, ten years, or an end. */
export function keyTime(points: Point[], t: number, key: string): number | null {
	if (!points.length) return null;
	const times = points.map((p) => p[0]);
	const before = times.filter((one) => one < t - 1e-6);
	const after = times.filter((one) => one > t + 1e-6);
	const to: Record<string, number | undefined> = {
		ArrowLeft: before.at(-1) ?? times[0],
		ArrowDown: before.at(-1) ?? times[0],
		ArrowRight: after[0] ?? times.at(-1),
		ArrowUp: after[0] ?? times.at(-1),
		PageDown: nearest(points, t - 10, Infinity)![0],
		PageUp: nearest(points, t + 10, Infinity)![0],
		Home: times[0],
		End: times.at(-1)
	};
	return to[key] ?? null;
}

const MONTHS = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' });

/** A moment as its source knows it: a year, a quarter, a month or a day. */
export function dateSaid(t: number, kind: 'year' | 'quarter' | 'month' | 'day'): string {
	const year = Math.floor(t + 1e-6);
	const day = new Date(Date.UTC(year, 0, 1) + Math.max(0, t - year) * 365.25 * 86_400_000);
	if (kind === 'year') return String(year);
	if (kind === 'quarter') {
		const first = Math.min(3, Math.floor((t - year) * 4)) * 3;
		const name = (m: number) => MONTHS.format(new Date(Date.UTC(2001, m, 1)));
		return `${name(first)} to ${name(first + 2)} ${year}`;
	}
	const month = `${MONTHS.format(day)} ${day.getUTCFullYear()}`;
	return kind === 'month' ? month : `${day.getUTCDate()} ${month}`;
}
