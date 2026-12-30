// The arithmetic of a dive drawn on a section: the clock, the depth at a minute and where a point
// stands on the drawing.
import type { Layout } from './types.ts';

export const FOOT = 0.3048;

export const clockOf = (start: number, minute: number): string => {
	const at = start + Math.round(minute);
	return `${String(Math.floor(at / 60)).padStart(2, '0')}:${String(at % 60).padStart(2, '0')}`;
};

export interface Pressure {
	metresPerBar: number;
	// How much the deep water's own weight adds, told at one depth.
	deepest?: { m: number; bar: number };
}

// The content check holds every stop's `bar` to this same rule (scripts/content_check.py).
export const barAt = (rule: Pressure, feet: number): number => barUnder(rule, feet * FOOT);

/** The pressure under so many metres of sea, rounded to 5 from 100. */
export function barUnder(rule: Pressure, metres: number): number {
	let value = 1 + metres / rule.metresPerBar;
	if (rule.deepest) {
		const straight = rule.deepest.m / rule.metresPerBar;
		const share = (rule.deepest.bar - 1 - straight) / straight;
		value += ((metres / rule.metresPerBar) * share * metres) / rule.deepest.m;
	}
	return value < 100 ? Math.round(value) : 5 * Math.round(value / 5);
}

/** The value of a line of [minute, value] points at a minute. */
export function valueAt(points: [number, number][], minute: number): number {
	for (let k = 1; k < points.length; k++) {
		const [to, high] = points[k];
		const [from, low] = points[k - 1];
		if (minute <= to)
			return to === from ? high : low + ((minute - from) / (to - from)) * (high - low);
	}
	return points[points.length - 1][1];
}

// A depth in feet as metres, rounded as coarsely as the accounts warrant.
export function metresOf(feet: number): number {
	const metres = feet * FOOT;
	const step = metres < 1000 ? 10 : 50;
	return Math.round(metres / step) * step;
}

// The depth a gauge shows, both units from one figure. A day of a scene's own keeps a stop's own
// number whole, so that the gauge and the stop's words say the same.
export function depthOf(
	day: { stops: { feet?: number; workedDepth: boolean }[]; exact?: boolean },
	feet: number
): { metres: number; feet: number } {
	const own =
		day.exact &&
		day.stops.some(
			(stop) => !stop.workedDepth && stop.feet !== undefined && Math.abs(stop.feet - feet) < 0.5
		);
	return own
		? { metres: Math.round(feet * FOOT), feet: Math.round(feet) }
		: { metres: metresOf(feet), feet: Math.round(feet / 100) * 100 };
}

/** The last stop at or before a minute. */
export function stopAt(minutes: number[], minute: number): number {
	let found = 0;
	while (found < minutes.length - 1 && minutes[found + 1] <= minute + 1e-6) found++;
	return found;
}

// The water from the surface down: light goes out of it as the depth grows.
export const WATER: [depth: number, colour: string][] = [
	[0, '#e9f0ee'],
	[200, '#d5e5e8'],
	[1000, '#aec9d8'],
	[2000, '#8fb0c8'],
	[4000, '#6a90b0'],
	[6000, '#4f789c'],
	[8000, '#3b6188'],
	[11500, '#24405f']
];

export const BOTTOM = 11500;

export interface Frame {
	width: number;
	left: number;
	right: number;
	top: number;
	depth: number;
	craft: number;
	plan: number;
}

export const FRAMES: Record<Layout, Frame> = {
	narrow: { width: 360, left: 34, right: 6, top: 14, depth: 396, craft: 64, plan: 92 },
	wide: { width: 700, left: 52, right: 8, top: 16, depth: 470, craft: 96, plan: 150 }
};

export const xOf = (frame: Frame, km: number, total: number): number =>
	frame.left + (km / total) * (frame.width - frame.left - frame.right);

export const yOf = (frame: Frame, depth: number): number =>
	frame.top + (depth / BOTTOM) * frame.depth;

/** How many times heights are stretched against lengths on a frame. */
export const stretch = (frame: Frame, total: number): number =>
	Math.round(frame.depth / BOTTOM / ((frame.width - frame.left - frame.right) / (total * 1000)));
