// The bands of the view by depth: the depth where each ends, and how far down the figure it ends.
const BANDS = [
	[0, 0],
	[200, 12],
	[1000, 30],
	[4000, 62],
	[6000, 78],
	[10935, 100]
];

// The first depth that an entry's words give, in metres, or null where they give none. A range or two
// sources may cross a band's limit; the place stands by the first.
export function firstDepth(value: string): number | null {
	if (value === 'surface') return 0;
	const found = value.match(/(\d[\d,]*)(?:(?:–| to | ± )[\d,]+)? m\b/);
	return found ? Number(found[1].replaceAll(',', '')) : null;
}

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

// Which band of the view by depth a depth falls in, the shallowest first.
export function bandOf(depth: number): number {
	const next = BANDS.findIndex(([metres]) => depth <= metres);
	return next < 0 ? BANDS.length - 2 : Math.max(next - 1, 0);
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

// The bands of the assets' view by depth, each ending where the next begins.
const ASSET_BANDS = [0, 200, 1000, 4000, 11000];

// Every card with a depth, in its band, shallowest first; a band with none is left out.
export function depthBands<T extends { depth?: number; name: string }>(cards: T[]) {
	const found = cards
		.filter((card) => card.depth !== undefined)
		.sort((a, b) => a.depth! - b.depth! || a.name.localeCompare(b.name, 'en'));
	return ASSET_BANDS.slice(1).flatMap((to, i, ends) => {
		const from = ASSET_BANDS[i];
		const there = found.filter(
			(card) => (i === 0 || card.depth! > from) && (i === ends.length - 1 || card.depth! <= to)
		);
		return there.length ? { from, to, cards: there } : [];
	});
}
