// The slow records' shapes and what is said of each.
export interface HeatData {
	id: string;
	/** [year, heat] in 10^22 joules against the provider's long-term average. */
	'upper-700': [number, number][];
	'upper-2000': [number, number][];
}

export interface SeaData {
	id: string;
	release: string;
	/** [year, mean level] in mm, each year reaching its December. */
	years: [number, number][];
	/** The last day measured. */
	to: string;
}

export interface AcidData {
	id: string;
	/** [year and fraction, pH] of each voyage. */
	voyages: [number, number][];
	line: [[number, number], [number, number]];
}

/** The last year against the first, and whether it is the most of all. */
export function heatOf(rows: [number, number][]) {
	const [first, last] = [rows[0], rows.at(-1)!];
	const most = rows.reduce((a, b) => (b[1] > a[1] ? b : a));
	return {
		first: first[0],
		last: last[0],
		count: rows.length,
		most: most[0],
		// 10^22 J is ten thousand billion billion.
		more: Math.round((last[1] - first[1]) * 10)
	};
}

/** The rise of the newest whole year over the first, in cm. */
export function riseOf({ years }: SeaData) {
	const [first, last] = [years[0], years.at(-1)!];
	return { first: first[0], last: last[0], cm: (last[1] - first[1]) / 10 };
}

/** The fitted line's ends, and the first voyage's year. */
export function acidOf({ line, voyages }: AcidData) {
	return {
		since: Math.floor(line[0][0]),
		first: line[0][1].toFixed(2),
		last: line[1][1].toFixed(2),
		fall: (line[1][1] - line[0][1]).toFixed(2).replace('-', '−'),
		voyages: voyages.length
	};
}
