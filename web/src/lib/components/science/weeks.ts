// Degree heating weeks by the rule of NOAA Coral Reef Watch, as the Science article on reef heat
// stress gives it, and the made-up twenty weeks its diagram draws.

// The sum looks back over 12 weeks.
export const WINDOW = 84;
// A HotSpot counts from here up, in °C.
export const COUNTS_FROM = 1;

export type Level = 'none' | 'watch' | 'warning' | 'one' | 'two' | 'three' | 'four' | 'five';

// Degree heating weeks from which each level holds, while the HotSpot counts.
export const ALERTS: [number, Level][] = [
	[20, 'five'],
	[16, 'four'],
	[12, 'three'],
	[8, 'two'],
	[4, 'one']
];

export function alertLevel(hotspot: number, dhw: number): Level {
	if (hotspot <= 0) return 'none';
	if (hotspot < COUNTS_FROM) return 'watch';
	return ALERTS.find(([from]) => dhw >= from)?.[1] ?? 'warning';
}

export interface Day {
	temperature: number;
	hotspot: number;
	dhw: number;
	level: Level;
}

// `temperatures` is one a day, `month` the maximum monthly mean. The sum is held in tenths of a
// degree, so that no rounding error moves a day across a threshold.
export function stress(temperatures: number[], month: number): Day[] {
	const tenths = temperatures.map((t) => Math.max(0, Math.round((t - month) * 10)));
	const counted = tenths.map((t) => (t >= COUNTS_FROM * 10 ? t : 0));
	let sum = 0;
	return temperatures.map((temperature, k) => {
		sum += counted[k] - (counted[k - WINDOW] ?? 0);
		const hotspot = tenths[k] / 10;
		const dhw = sum / 70;
		return { temperature, hotspot, dhw, level: alertLevel(hotspot, dhw) };
	});
}

export const days = (weeks: number[]): number[] => weeks.flatMap((t) => Array<number>(7).fill(t));

// The last day of each week.
export const weekEnds = (all: Day[]): Day[] => all.filter((_, k) => k % 7 === 6);

// Not measured anywhere: a made-up reef, one temperature a week.
export const EXAMPLE = {
	month: 28,
	weeks: [28.5, 29, 29.5, 29.5, 30, 30, 28.8, 29.5, ...Array<number>(12).fill(27.8)]
};
