// The line a player draws: time across and depth downward, in a box 1000 wide and 100 high that is
// then stretched to the room there is.

/** [time, depth] points, in order of time. */
export type Profile = [number, number][];

export const fraction = (time: number, length: number): number =>
	length > 0 ? Math.min(1, Math.max(0, time / length)) : 0;

/** The depth of the line at a time, between its points. */
export function depthAt(profile: Profile, time: number): number {
	for (let i = 1; i < profile.length; i++) {
		const [from, high] = profile[i - 1];
		const [to, low] = profile[i];
		if (time <= to)
			return to === from
				? low
				: high + ((Math.max(time, from) - from) / (to - from)) * (low - high);
	}
	return profile.at(-1)?.[1] ?? 0;
}

/**
 * How far down the box a time stands, 0 to 1: the surface at the top, the deepest point at the foot.
 * A figure with no depth to draw has a level line, half way.
 */
export function downAt(profile: Profile | undefined, time: number): number {
	const deepest = Math.max(0, ...(profile ?? []).map(([, depth]) => depth));
	return profile && deepest > 0 ? depthAt(profile, time) / deepest : 0.5;
}

/** The line from the start up to `until`, as the path of an SVG. */
export function path(profile: Profile | undefined, length: number, until: number): string {
	const end = Math.min(length, Math.max(0, until));
	const times = [0, ...(profile ?? []).map(([time]) => time).filter((t) => t > 0 && t < end), end];
	const point = (time: number) =>
		`${(fraction(time, length) * 1000).toFixed(1)} ${(downAt(profile, time) * 100).toFixed(2)}`;
	return `M${times.map(point).join(' L')}`;
}

/** Which stop is nearest a place along the line, 0 to 1. */
export function nearest(stops: number[], length: number, at: number): number {
	let found = 0;
	for (let i = 1; i < stops.length; i++) {
		if (Math.abs(fraction(stops[i], length) - at) < Math.abs(fraction(stops[found], length) - at))
			found = i;
	}
	return found;
}
