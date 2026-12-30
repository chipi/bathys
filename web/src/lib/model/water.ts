// What the water looks like at a depth: its colour and how much of the day's light reaches it.
import type { ShippedScene } from './types.ts';

export interface Water {
	colour: string;
	day: number;
}

const channel = (colour: string, at: number) => parseInt(colour.slice(at, at + 2), 16);

export function mix(a: string, b: string, k: number): string {
	const one = (at: number) =>
		Math.round(channel(a, at) + (channel(b, at) - channel(a, at)) * k)
			.toString(16)
			.padStart(2, '0');
	return `#${one(1)}${one(3)}${one(5)}`;
}

export function waterAt(stops: ShippedScene['water'], feet: number): Water {
	for (let i = 1; i < stops.length; i++) {
		const [deeper, colour, day] = stops[i];
		if (feet > deeper) continue;
		const [from, before, light] = stops[i - 1];
		const k = deeper === from ? 1 : Math.max(0, (feet - from) / (deeper - from));
		return { colour: mix(before, colour, k), day: light + (day - light) * k };
	}
	const [, colour, day] = stops[stops.length - 1];
	return { colour, day };
}

/** The value of a line of [minute, feet] points at a minute. */
export function feetAt(timeline: [number, number][], minute: number): number {
	for (let i = 1; i < timeline.length; i++) {
		const [to, low] = timeline[i];
		if (minute > to) continue;
		const [from, high] = timeline[i - 1];
		return to === from
			? low
			: high + ((Math.max(minute, from) - from) / (to - from)) * (low - high);
	}
	return timeline.at(-1)?.[1] ?? 0;
}
