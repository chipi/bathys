// The bands of the view by depth: the depth where each ends, and how far down the figure it ends.
const BANDS = [
	[0, 0],
	[200, 12],
	[1000, 30],
	[4000, 62],
	[6000, 78],
	[10935, 100]
];

export const BAND_HEIGHTS = [12, 18, 32, 16, 22];

// The middle of the depth as an entry words it ("surface", "0–100 m", "about 1,700 m", "32 to 45 m"),
// or null for other words.
export function metresOf(value: string): number | null {
	if (value === 'surface') return 0;
	const found = value.match(/^(?:about )?([\d,]+)(?:(?:–| to )([\d,]+))? m$/);
	if (!found) return null;
	const [from, to] = [found[1], found[2] ?? found[1]].map((n) => Number(n.replaceAll(',', '')));
	return (from + to) / 2;
}

export function bandPosition(depth: number): number {
	const next = BANDS.findIndex(([metres]) => depth <= metres);
	if (next < 0) return 100;
	if (next === 0) return 0;
	const [[from, top], [to, bottom]] = [BANDS[next - 1], BANDS[next]];
	return top + ((depth - from) / (to - from)) * (bottom - top);
}

// Keeps names on one line each: a place too close under another moves down, and the last ones move back up.
export function spread(positions: number[], gap = 4, low = 2, high = 98): number[] {
	const placed: number[] = [];
	for (const at of positions) placed.push(Math.max(at, placed.length ? placed.at(-1)! + gap : low));
	for (let i = placed.length - 1, limit = high; i >= 0; i--, limit = placed[i + 1] - gap) {
		placed[i] = Math.min(placed[i], limit);
	}
	return placed;
}
