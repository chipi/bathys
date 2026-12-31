// A made-up bundle of the cut along the Equator, for its tests: a warm patch that rises and
// moves east through twelve months, and an edge of the warm water that levels out.

const LON = Array.from({ length: 150 }, (_, k) => 130.5 + k);
const DEPTH = [2.5, 50, 100, 150, 200, 300, 400];

/** @param {number} west @param {number} east the edge's depth at the two ends */
const line = (west, east) =>
	/** @type {[number, number][]} */ (
		LON.map((lon) => [lon, Math.round(west + ((east - west) * (lon - 130.5)) / 149)])
	);

export function underBundle() {
	const months = Array.from({ length: 12 }, (_, k) => ({
		month: `${k ? 1984 : 1983}-${String(k || 12).padStart(2, '0')}`,
		now: line(180 - k, 40 + k * 12),
		usual: line(175, 30),
		peak: /** @type {[number, number, number]} */ ([170.5 + k * 7, 150 - k * 3, 3 + k * 0.8]),
		cool: /** @type {[number, number, number]} */ ([160.5, 100, -1]),
		middle: 0.3 * k
	}));
	return { baseline: [1971, 1980], grid: { lon: LON, depth: DEPTH }, months };
}

export function underFrames() {
	const cells = LON.length * DEPTH.length;
	const out = new Uint8Array(12 * cells);
	underBundle().months.forEach(({ peak: [lon, depth, value] }, m) => {
		DEPTH.forEach((z, row) => {
			LON.forEach((x, column) => {
				const far = ((x - lon) / 30) ** 2 + ((z - depth) / 60) ** 2;
				out[m * cells + row * LON.length + column] = 128 + Math.round(8 * value * Math.exp(-far));
			});
		});
	});
	return out;
}
