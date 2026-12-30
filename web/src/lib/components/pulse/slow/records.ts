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
		until: Math.floor(line[1][0]),
		first: line[0][1].toFixed(2),
		last: line[1][1].toFixed(2),
		fall: (line[1][1] - line[0][1]).toFixed(2).replace('-', '−'),
		voyages: voyages.length
	};
}

/** What a record's opened chart fetches. */
export interface HeatDetail {
	/** [year and fraction, heat] of each quarter, as `upper-700`. */
	quarters: [number, number][];
}

export interface SeaDetail {
	/** [year and fraction, mm] of each measurement, about ten days apart. */
	points: [number, number][];
}

/** All the energy supplied to people in 2025, in 10^21 joules: a little over 0.6 by one yearly
 * count (RFC-014), taken as 0.6 and said to one figure. */
export const WORLD_ENERGY = 0.6;

/** A gain of heat, in 10^21 joules, as years of the world's energy use, to one figure. */
export function energyYears(gain: number): number {
	const years = Math.abs(gain) / WORLD_ENERGY;
	if (years < 1) return 0;
	const unit = 10 ** Math.floor(Math.log10(years));
	return Math.round(years / unit) * unit;
}

/** The two ends of the loss of oxygen that are known well enough: the study's first and last
 * year, and per cent against the first. Nothing is read between them. */
export const OXYGEN: [number, number][] = [
	[1960, 0],
	[2010, -2]
];

/** The moments the sea level visibly answers to something, each as its source says it. */
export const SEA_MARKS = [
	{
		t: 2023.9,
		name: '2023',
		url: 'https://www.nasa.gov/missions/jason-cs-sentinel-6/sentinel-6/nasa-analysis-sees-spike-in-2023-global-sea-level-due-to-el-nino/'
	},
	{
		t: 2025.5,
		name: '2025',
		url: 'https://science.nasa.gov/photojournal/nasa-analysis-shows-la-nina-limited-sea-level-rise-in-2025/'
	}
];
