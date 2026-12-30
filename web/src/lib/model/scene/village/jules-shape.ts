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
	s(-0.446, -0.006, -0.011, 0.001),
	s(-0.432, 0.006, -0.023, 0.005),
	s(-0.402, 0.022, -0.041, 0.009),
	s(-0.371, 0.026, -0.044, 0.011),
	s(-0.34, 0.032, -0.048, 0.014),
	s(-0.278, 0.044, -0.056, 0.023),
	s(-0.216, 0.058, -0.066, 0.032),
	s(-0.155, 0.0724, -0.074, 0.04, 2.2),
	s(-0.093, 0.074, -0.0724, 0.046, 2.2),
	s(-0.031, 0.075, -0.07, 0.049, 2.2),
	s(0.03, 0.077, -0.0685, 0.05, 2.2),
	s(0.092, 0.0775, -0.069, 0.05, 2.2),
	s(0.153, 0.0746, -0.067, 0.05, 2.2),
	s(0.215, 0.0696, -0.064, 0.048, 2.3),
	s(0.252, 0.0653, -0.062, 0.046, 2.4),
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
	s(0.314, -0.024, -0.055, 0.025, 4, 2.2),
	s(0.351, -0.022, -0.048, 0.029, 4, 2.2),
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

export const EYE = { x: 0.364, y: 0.022, z: 0.0228, r: 0.0176 };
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
		rays: 6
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
			[-0.4, 0.021],
			[-0.4, -0.04]
		],
		edge: [
			[-0.5, 0.128],
			[-0.482, 0.1],
			[-0.456, 0.064],
			[-0.448, 0.032],
			[-0.46, 0.008],
			[-0.462, -0.012],
			[-0.447, -0.044],
			[-0.452, -0.08],
			[-0.464, -0.116],
			[-0.486, -0.15]
		],
		rays: 19
	},
	pectoral: {
		root: [
			[0.236, -0.004],
			[0.229, -0.03]
		],
		edge: [
			[0.148, 0.004],
			[0.151, -0.008],
			[0.162, -0.021],
			[0.18, -0.033],
			[0.205, -0.041]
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
// each blotch as [x, y, half length, half height].
export const BARS = { count: 20, from: 0.195, to: -0.37, lean: 0.45 };
export const BLOTCHES: [number, number, number, number][] = [
	[-0.152, -0.026, 0.012, 0.017],
	[-0.163, -0.04, 0.012, 0.009],
	[-0.14, -0.02, 0.006, 0.006],
	[-0.087, -0.031, 0.005, 0.005],
	[-0.205, -0.014, 0.007, 0.01],
	[-0.219, -0.034, 0.008, 0.006],
	[-0.268, -0.024, 0.014, 0.008],
	[-0.279, -0.037, 0.005, 0.005],
	[-0.318, -0.01, 0.005, 0.007],
	[-0.357, -0.025, 0.011, 0.009],
	[-0.047, -0.042, 0.003, 0.003],
	[-0.384, -0.006, 0.006, 0.01]
];
