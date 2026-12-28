// The made-up series of the three ways to choose what is usual: a steady rise and swings that stay
// the same size. No number here is a measurement.
const SWINGS = [
	[3, 7, 0, 9, 4, 1, 8, 2, 6, 5],
	[6, 1, 8, 3, 0, 5, 2, 9, 4, 7],
	[2, 5, 9, 1, 7, 3, 6, 0, 8, 4],
	[8, 4, 2, 6, 9, 0, 5, 7, 1, 3],
	[5, 9, 3, 0, 8, 6, 1, 4, 7, 2],
	[1, 6, 4, 8, 2, 9, 7, 3, 5, 0],
	[7, 2, 6, 4, 1, 8, 9, 5, 0, 3]
].flat();
// The largest swing is drawn well clear of the next, so that a value above a line looks above it.
const DRAWN_SWINGS = SWINGS.map((swing) => (swing === 9 ? 11 : swing));
export const RISE = 0.14;
export const CHOSEN = 30;
export const STEP = 10;
export const SERIES = DRAWN_SWINGS.map((swing, year) => swing + RISE * year);

// The line that the warmest tenth of some values lies above.
function tenth(values: number[]): number {
	const sorted = [...values].sort((a, b) => a - b);
	const first = sorted.length - Math.round(sorted.length / 10);
	return (sorted[first - 1] + sorted[first]) / 2;
}

const fixed = tenth(SERIES.slice(0, CHOSEN));
const swung = tenth(DRAWN_SWINGS.slice(0, CHOSEN));

export const LINES: number[][] = [
	// Years that stay put.
	SERIES.map(() => fixed),
	// Years that move on: every ten years, the 30 before them.
	SERIES.map((_, year) => {
		const from = Math.max(CHOSEN, year - (year % STEP));
		return tenth(SERIES.slice(from - CHOSEN, from));
	}),
	// The known warming taken out, and put under the line again for the drawing.
	SERIES.map((_, year) => swung + RISE * year)
];
