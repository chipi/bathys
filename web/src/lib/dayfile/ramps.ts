// The colour scales, as data for the map and its legend alike.
//
// Temperature: the "thermal" colormap of cmocean (https://github.com/matplotlib/cmocean), by
// Kristen Thyng, MIT licence, as twelve even samples spread over the range.
// Difference: blues and reds of ColorBrewer (https://colorbrewer2.org), by Cynthia Brewer and
// others, Apache-style licence, around a light grey. It keeps small differences further apart for
// colour-blind readers than cmocean "balance" does.
export type Variable = 'sst' | 'anom';

export type Stop = readonly [value: number, hex: string];

export interface Scale {
	variable: Variable;
	title: string;
	unit: string;
	range: readonly [number, number];
	stops: readonly Stop[];
	ticks: readonly { at: number; label: string }[];
	colourCredit: string;
}

const THERMAL = [
	'#032333',
	'#0d3064',
	'#35329b',
	'#5d3e99',
	'#7e4d8f',
	'#9e5987',
	'#c16479',
	'#e17161',
	'#f68b45',
	'#fbad3c',
	'#f6d346',
	'#e7fa5a'
];

function spread([min, max]: readonly [number, number], colours: string[]): Stop[] {
	return colours.map((hex, i) => [min + ((max - min) * i) / (colours.length - 1), hex]);
}

export const SCALES: Record<Variable, Scale> = {
	sst: {
		variable: 'sst',
		title: 'Sea surface temperature',
		unit: '°C',
		range: [-2, 32],
		stops: spread([-2, 32], THERMAL),
		ticks: [
			{ at: -2, label: '-2 or less' },
			{ at: 15, label: '15' },
			{ at: 32, label: '32 or more' }
		],
		colourCredit: 'Colours: cmocean thermal (MIT)'
	},
	anom: {
		variable: 'anom',
		title: 'Difference from normal (1971-2000)',
		unit: '°C',
		range: [-5, 5],
		stops: [
			[-5, '#08306b'],
			[-3, '#2171b5'],
			[-1.5, '#6baed6'],
			[0, '#f2f2f2'],
			[1.5, '#fc9272'],
			[3, '#cb181d'],
			[5, '#67000d']
		],
		ticks: [
			{ at: -5, label: '-5 or less' },
			{ at: 0, label: '0' },
			{ at: 5, label: '+5 or more' }
		],
		colourCredit: 'Colours: ColorBrewer'
	}
};

const channels = (hex: string) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));

// Red, green and blue of a value, clipped to the scale's ends.
export function colourAt({ stops }: Scale, value: number): [number, number, number] {
	let next = 1;
	while (next < stops.length - 1 && value > stops[next][0]) next++;
	const [below, from] = stops[next - 1];
	const [above, to] = stops[next];
	const t = Math.min(1, Math.max(0, (value - below) / (above - below)));
	const end = channels(to);
	const [r, g, b] = channels(from).map((c, i) => Math.round(c + (end[i] - c) * t));
	return [r, g, b];
}

// The legend's bar, from the same stops.
export function gradient({ range: [min, max], stops }: Scale): string {
	const parts = stops.map(
		([value, hex]) => `${hex} ${(((value - min) / (max - min)) * 100).toFixed(2)}%`
	);
	return `linear-gradient(to right, ${parts.join(', ')})`;
}
