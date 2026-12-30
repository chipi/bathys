// Jules's measures, in units of his total length: the snout at x = 0.5, the tips of the tail at -0.5,
// y up from the line through the snout and the eye. Taken from side photographs of great barracuda and
// checked against the counts and ratios in the literature. His record beside the sources says from what.
import { monotone, type Section } from './beast.ts';

const s = (x: number, top: number, bottom: number, half: number, n = 2.1, under = n): Section => ({
	x,
	top,
	bottom,
	half,
	n,
	under
});

// The body and the upper head, from the tail to the tip of the upper jaw. Ahead of the corner of the
// mouth its lower line is the upper lip.
export const BODY: Section[] = [
	s(-0.442, 0.0, -0.018, 0.001),
	s(-0.435, 0.014, -0.032, 0.005),
	s(-0.421, 0.025, -0.043, 0.008),
	s(-0.402, 0.029, -0.047, 0.01),
	s(-0.371, 0.033, -0.051, 0.013),
	s(-0.34, 0.037, -0.054, 0.016),
	s(-0.278, 0.044, -0.056, 0.023),
	s(-0.216, 0.058, -0.066, 0.032),
	s(-0.155, 0.0724, -0.074, 0.04, 2.2),
	s(-0.093, 0.074, -0.0724, 0.046, 2.2),
	s(-0.031, 0.075, -0.07, 0.049, 2.2),
	s(0.03, 0.077, -0.0685, 0.05, 2.2),
	s(0.092, 0.0775, -0.069, 0.05, 2.2),
	s(0.153, 0.0775, -0.0705, 0.05, 2.2),
	s(0.215, 0.0755, -0.069, 0.048, 2.3),
	s(0.252, 0.07, -0.0665, 0.046, 2.4),
	s(0.289, 0.061, -0.0587, 0.043, 2.5),
	s(0.32, 0.057, -0.0555, 0.04, 2.6, 2.4),
	s(0.343, 0.053, -0.048, 0.036, 2.6, 2.8),
	s(0.358, 0.05, -0.031, 0.032, 2.6, 3.2),
	s(0.375, 0.047, -0.0196, 0.029, 2.6, 3.6),
	s(0.4, 0.0417, -0.0082, 0.025, 2.6, 3.6),
	s(0.431, 0.0335, 0.0011, 0.019, 2.5, 3.6),
	s(0.462, 0.0241, 0.0077, 0.012, 2.4, 3.2),
	s(0.48, 0.017, 0.0093, 0.0072, 2.2, 2.6),
	s(0.491, 0.0125, 0.0105, 0.001)
];

// The lower jaw, which juts past the upper. Its back end lies inside the head.
export const JAW: Section[] = [
	s(0.277, -0.03, -0.052, 0.008, 2.2),
	s(0.314, -0.025, -0.054, 0.021, 4, 2.2),
	s(0.351, -0.022, -0.048, 0.027, 4, 2.2),
	s(0.366, -0.02, -0.044, 0.0285, 4, 2.2),
	s(0.4, -0.007, -0.037, 0.023, 4, 2.2),
	s(0.431, -0.0005, -0.029, 0.0175, 4, 2.2),
	s(0.462, 0.006, -0.0203, 0.0125, 3.4, 2.2),
	s(0.486, 0.0082, -0.0115, 0.0082, 2.8, 2.2),
	s(0.502, 0.0044, -0.0016, 0.001)
];

export function outline(sections: Section[]) {
	const xs = sections.map((one) => one.x);
	const of = (pick: (one: Section) => number) => monotone(xs, sections.map(pick));
	return {
		top: of((one) => one.top),
		bottom: of((one) => one.bottom),
		half: of((one) => one.half),
		n: of((one) => one.n ?? 2),
		under: of((one) => one.under ?? one.n ?? 2)
	};
}

export type Point = [number, number];

// The free edge of the gill cover, from the nape down to the throat.
export const GILL: Point[] = [
	[-0.062, 0.29],
	[-0.03, 0.253],
	[-0.006, 0.234],
	[0.019, 0.237],
	[0.049, 0.255],
	[0.08, 0.275]
];
export const gillAt = monotone(
	GILL.map(([y]) => y),
	GILL.map(([, x]) => x)
);

// The lateral line, which the bars do not cross.
export const lineAt = monotone([-0.43, -0.2, 0, 0.23, 0.29], [-0.009, -0.002, 0.008, 0.018, 0.024]);

export const EYE = { x: 0.364, y: 0.022, z: 0.0245, r: 0.0172 };
// The corner of the mouth, under the front of the eye, and where the jaw swings.
export const CORNER: Point = [0.362, -0.023];
export const HINGE: Point = [0.305, -0.042];

// Each fin: its root on the body and its free edge, as points [x, y], and its count of spines and
// rays. FishBase gives the counts.
export const FINS = {
	first: {
		root: [
			[0.117, 0.07],
			[0.042, 0.07]
		],
		edge: [
			[0.112, 0.08],
			[0.08, 0.125],
			[0.073, 0.123],
			[0.052, 0.098],
			[0.022, 0.078]
		],
		rays: 5
	},
	second: {
		root: [
			[-0.16, 0.063],
			[-0.265, 0.044]
		],
		edge: [
			[-0.163, 0.074],
			[-0.235, 0.12],
			[-0.246, 0.119],
			[-0.246, 0.098],
			[-0.258, 0.078],
			[-0.292, 0.062]
		],
		rays: 10
	},
	anal: {
		root: [
			[-0.165, -0.063],
			[-0.278, -0.044]
		],
		edge: [
			[-0.168, -0.074],
			[-0.236, -0.122],
			[-0.247, -0.12],
			[-0.25, -0.098],
			[-0.264, -0.078],
			[-0.298, -0.061]
		],
		rays: 10
	},
	tail: {
		root: [
			[-0.388, 0.028],
			[-0.388, -0.048]
		],
		edge: [
			[-0.5, 0.13],
			[-0.482, 0.096],
			[-0.463, 0.064],
			[-0.476, 0.052],
			[-0.483, 0.036],
			[-0.478, 0.019],
			[-0.457, -0.01],
			[-0.477, -0.037],
			[-0.483, -0.056],
			[-0.476, -0.072],
			[-0.463, -0.085],
			[-0.475, -0.115],
			[-0.49, -0.153]
		],
		rays: 19
	},
	pectoral: {
		root: [
			[0.237, -0.001],
			[0.229, -0.033]
		],
		edge: [
			[0.163, 0.012],
			[0.149, 0.004],
			[0.144, -0.009],
			[0.148, -0.023],
			[0.161, -0.035],
			[0.181, -0.044],
			[0.207, -0.045]
		],
		rays: 14
	},
	pelvic: {
		root: [
			[0.163, -0.06],
			[0.128, -0.062]
		],
		edge: [
			[0.14, -0.112],
			[0.127, -0.108],
			[0.112, -0.09],
			[0.106, -0.075]
		],
		rays: 6
	}
} satisfies Record<string, { root: Point[]; edge: Point[]; rays: number }>;

// The dark bars above the lateral line (the sources give 18 to 23) and the inky blotches low behind,
// each blotch as [x, y, half length, half height]. The two flanks are not alike.
export const BARS = { count: 20, from: 0.195, to: -0.37, lean: 0.45 };
export type Blotch = [number, number, number, number];
export const BLOTCHES: [Blotch[], Blotch[]] = [
	[
		[-0.155, -0.029, 0.01, 0.013],
		[-0.166, -0.042, 0.007, 0.005],
		[-0.262, -0.025, 0.009, 0.006],
		[-0.318, -0.012, 0.004, 0.006],
		[-0.381, -0.008, 0.005, 0.008]
	],
	[
		[-0.118, -0.033, 0.006, 0.006],
		[-0.218, -0.02, 0.008, 0.01],
		[-0.3, -0.031, 0.008, 0.006],
		[-0.372, -0.02, 0.005, 0.007]
	]
];
