// Jules's colours, painted in code: our own small pictures, free of anyone's rights. The body is
// painted by where each point stands seen from the side, after the marks the sources give: dark
// blue-green back, silver flank, white belly, bars above the lateral line, inky blotches low behind.
import * as THREE from './lent.ts';
import { paintTexture } from './beast.ts';
import { noise } from './noise.ts';
import { BARS, BLOTCHES, BODY, CORNER, FINS, gillAt, lineAt, outline } from './jules-shape.ts';

type Paint = [number, number, number, number];
type Rgb = [number, number, number];

// A colour is asked for at every point of a skin: each is read from its letters once.
const read = new Map<string, Rgb>();
const rgb = (hex: string): Rgb => {
	let found = read.get(hex);
	if (!found) {
		found = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;
		read.set(hex, found);
	}
	return found;
};
// Spelt out, not mapped: these run for every point of every picture.
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
	a[0] + (b[0] - a[0]) * t,
	a[1] + (b[1] - a[1]) * t,
	a[2] + (b[2] - a[2]) * t
];
const lit = (c: Rgb, by: number): Rgb => [c[0] * by, c[1] * by, c[2] * by];
// Asked of the engine at each use: it is handed over only as a visit opens.
const clamp = (v: number, low: number, high: number) => THREE.MathUtils.clamp(v, low, high);
const smoothstep = (v: number, low: number, high: number) =>
	THREE.MathUtils.smoothstep(v, low, high);
const speck = (x: number, y: number) => noise(x, y, 0.37);
const soft = (d: number, edge: number) => 1 - smoothstep(d, -edge, edge);

// From the belly (0) to the middle of the back (1): colour and how much it mirrors.
const SHADES: [number, Rgb, number][] = [
	[0, rgb('#f6f6f2'), 0.25],
	[0.16, rgb('#f2f4f2'), 0.35],
	[0.36, rgb('#c6d6da'), 0.9],
	[0.56, rgb('#9fbbc4'), 0.88],
	[0.7, rgb('#56808e'), 0.55],
	[0.83, rgb('#264a55'), 0.18],
	[1, rgb('#15303a'), 0.08]
];

function shade(t: number): [Rgb, number] {
	let i = 1;
	while (i < SHADES.length - 1 && SHADES[i][0] < t) i++;
	const [a, b] = [SHADES[i - 1], SHADES[i]];
	const k = clamp((t - a[0]) / (b[0] - a[0]), 0, 1);
	return [mix(a[1], b[1], k), a[2] + (b[2] - a[2]) * k];
}

const body = outline(BODY);
const PREGILL: [number, number][] = [
	[0.3, 0.052],
	[0.292, 0.01],
	[0.296, -0.026],
	[0.33, -0.042]
];
const MAXILLA: [number, number][] = [
	[0.353, -0.031],
	[0.364, -0.012],
	[0.4, 0.002],
	[0.437, 0.011]
];

function toLine(x: number, y: number, line: [number, number][]) {
	let best = Infinity;
	for (let i = 1; i < line.length; i++) {
		const [ax, ay] = line[i - 1];
		const [bx, by] = line[i];
		const [dx, dy] = [bx - ax, by - ay];
		const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
		best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t));
	}
	return best;
}

// The outline at x, worked out once for each column of the picture.
const columns = new Map<number, number[]>();
function column(x: number) {
	let found = columns.get(x);
	if (!found) {
		found = [body.top(x), body.bottom(x), body.n(x), body.under(x), lineAt(x)];
		columns.set(x, found);
	}
	return found;
}

// The body's picture at (u, v) of the lofted shape.
// v runs from the back (0) to the belly (1) of one flank; `side` says which.
export function bodyColour(u: number, v: number, side = 0): Paint {
	const x = u - 0.5;
	const [top, bottom, n, under, line] = column(x);
	const turn = Math.cos(v * Math.PI);
	const power = turn < 0 ? under : n;
	const y =
		(top + bottom) / 2 + ((top - bottom) / 2) * Math.sign(turn) * Math.abs(turn) ** (2 / power);
	// Seen as the side view sees it, but for the rounding of the back, which v carries better.
	const t = 1 - v;
	let [colour, mirror] = shade(t + (noise(x * 40, y * 60, 3.1) - 0.5) * 0.09);
	const gill = gillAt(y);
	const head = x > gill;

	if (!head) {
		// Scales, small and close: a lattice aslant, each a little lighter or darker than its neighbours.
		const a = (x + y * 1.15) / 0.0058;
		const b = (x - y * 1.15) / 0.0058;
		const each = noise(Math.floor(a) * 7.3, Math.floor(b) * 5.9, 1.7) - 0.5;
		const rim = Math.min(a - Math.floor(a), b - Math.floor(b));
		const light = 1 + each * 0.1 - 0.028 * (1 - smoothstep(rim, 0.05, 0.4));
		colour = lit(colour, light);
		mirror *= 1 + each * 0.5;

		// The bars, aslant, only above the lateral line, broader at the back than at the line.
		const gap = (BARS.from - BARS.to) / (BARS.count - 1);
		const slid = x + (y - line) * BARS.lean + (speck(x * 260, y * 260) - 0.5) * 0.007;
		const k = Math.round((BARS.from - slid) / gap);
		if (k >= 0 && k < BARS.count && y > line) {
			const mid = BARS.from - k * gap + (noise(k * 3.7, 0.4, 0.9) - 0.5) * 0.017;
			const high = clamp((y - line) / Math.max(0.01, top - line), 0, 1);
			const wide = 0.0042 + high * 0.0045 + (noise(k * 1.9, 2.2, 0.2) - 0.5) * 0.007;
			const dark =
				soft(Math.abs(slid - mid) - wide, 0.0046) *
				smoothstep(y - line - noise(k * 2.3, 7.1, 0.5) * 0.016, 0.001, 0.01) *
				// Weaker on the shoulder, and here and there broken.
				(1 - 0.55 * smoothstep(x, 0.04, 0.2)) *
				(1 - 0.45 * smoothstep(noise(x * 70, y * 95, k * 0.7), 0.64, 0.8)) *
				0.8 *
				(0.3 + noise(k * 5.1, 1.1, 2.3) * 0.62) *
				(0.55 + 0.45 * high);
			colour = mix(colour, rgb('#13272f'), dark);
			mirror *= 1 - dark * 0.75;
		}

		// The blotches: ragged, inky, a few small ones about them.
		// All of them lie low behind.
		if (x < -0.02 && y < line + 0.012) {
			const px = x + (noise(x * 130, y * 130, 4.4) - 0.5) * 0.011;
			const py = y + (noise(x * 130, y * 130, 9.2) - 0.5) * 0.011;
			for (const [bx, by, rx, ry] of BLOTCHES[side]) {
				const d = Math.hypot((px - bx) / rx, (py - by) / ry);
				if (d > 2) continue;
				const ragged = d + (noise(x * 300, y * 300, bx * 31) - 0.5) * 0.75;
				const ink = soft(ragged - 1, 0.55);
				colour = mix(colour, rgb('#1d2a31'), ink * 0.86);
				mirror *= 1 - ink * 0.95;
			}

			const smudge =
				smoothstep(noise(x * 75, y * 90, side * 5 + 2.7), 0.68, 0.84) *
				smoothstep(line - y, 0.004, 0.012) *
				smoothstep(-x, 0.03, 0.14) *
				smoothstep(y - bottom, 0.012, 0.03);
			colour = mix(colour, rgb('#3c5059'), smudge * 0.5);
		}

		const stern = smoothstep(-x + (noise(x * 120, y * 120, 6.1) - 0.5) * 0.02, 0.37, 0.41);
		colour = mix(colour, rgb('#4f646d'), stern * 0.85);
		mirror *= 1 - stern * 0.75;

		// The lateral line: a pale thread with a dot on each of its scales.
		if (Math.abs(y - line) < 0.0017) {
			const dot = (x / 0.0062) % 1;
			colour = mix(colour, rgb(Math.abs(dot) < 0.45 ? '#5a767e' : '#a9bbbf'), 0.18);
		}
	} else {
		// The head is smooth plate, with small scales on the cheek only.
		const cheek = x < 0.33 && y > -0.03 && y < 0.035;
		const grain =
			noise(x * 170, y * 170, 5.3) * 0.6 + noise((x + y) * 290, (y - x) * 290, 2.1) * 0.4 - 0.5;
		colour = lit(colour, 1 + grain * (cheek ? 0.12 : 0.05));
		// Fine ridges fan back over the gill cover.
		if (x < 0.29) {
			const ray = Math.atan2(y - 0.01, x - 0.3) * 34;
			colour = lit(colour, 1 + Math.sin(ray) * 0.035);
		}
		// The skull's flat top stays dark down to the eye.
		colour = mix(colour, rgb('#1d3a43'), smoothstep(y, top - 0.02, top - 0.004) * 0.8);
		const fold = soft(toLine(x, y, PREGILL) - 0.0009, 0.0009);
		colour = mix(colour, rgb('#5c7680'), fold * 0.22 * smoothstep(y, -0.04, 0.0));
		// The bone over the mouth: a lighter blade with a dark upper seam.
		const blade = soft(toLine(x, y, MAXILLA) - 0.0055, 0.0015);
		colour = mix(colour, rgb('#cbd8da'), blade * 0.75);
		// Its round hind end, and the small bone that rides on it.
		const end = soft(Math.abs(Math.hypot(x - 0.361, (y + 0.022) * 1.15) - 0.0085) - 0.0009, 0.0008);
		colour = mix(colour, rgb('#2c454f'), end * smoothstep(-y, 0.014, 0.024) * 0.8);
		const lip = soft(
			toLine(
				x,
				y,
				MAXILLA.map(([mx, my]) => [mx + 0.004, my - 0.0064])
			) - 0.0008,
			0.0007
		);
		colour = mix(colour, rgb('#22363e'), lip * 0.75);
		const seam = soft(
			toLine(
				x,
				y,
				MAXILLA.map(([mx, my]) => [mx - 0.002, my + 0.0066])
			) - 0.0009,
			0.0008
		);
		colour = mix(colour, rgb('#233841'), seam * 0.8);
		for (const nx of [0.4, 0.417]) {
			const hole = soft(Math.hypot(x - nx, y - (nx > 0.41 ? 0.026 : 0.031)) - 0.0024, 0.001);
			colour = mix(colour, rgb('#101c22'), hole);
		}
		// The tip of the snout is dark.
		colour = mix(colour, rgb('#24343a'), smoothstep(x, 0.47, 0.49) * 0.6);
		// Underneath, ahead of the corner of the mouth, is the roof of the mouth and the lip's edge.
		if (x > CORNER[0] - 0.004) {
			const lip = smoothstep(v, 0.8, 0.86);
			const roof = smoothstep(v, 0.9, 0.94);
			colour = mix(mix(colour, rgb('#2a3a40'), lip), rgb('#5a3438'), roof);
			mirror *= 1 - lip;
		}
	}
	// The dark slit behind the gill cover, and the light edge of the cover before it.
	const from = x - gill;
	const slit = soft(Math.abs(from + 0.0025) - 0.0022, 0.0015) * smoothstep(top - y, 0.004, 0.016);
	// The gill's line is dark high up and only a fold under the throat.
	const deep = 0.22 + 0.42 * smoothstep(y, -0.045, -0.005);
	colour = mix(colour, rgb('#0d171b'), slit * deep);
	const rim = soft(Math.abs(from - 0.0026) - 0.0018, 0.0012) * smoothstep(top - y, 0.01, 0.025);
	colour = mix(colour, rgb('#cdd9da'), rim * 0.5);
	return [...colour, clamp(mirror * (1 - slit), 0, 1)];
}

// The lower jaw: its top is the floor of the mouth, its lip is dark, the chin white, with a row of
// small dark spots along it.
export function jawColour(u: number, v: number): Paint {
	const x = u - 0.5;
	let [colour, mirror] = shade(0.34 - smoothstep(v, 0.45, 0.9) * 0.32);
	const grain = noise(x * 420, v * 60, 7.7) - 0.5;
	colour = lit(colour, 1 + grain * 0.08);
	// Its hind end takes the head's own colour there, so that no edge shows.
	const rear = 1 - smoothstep(x, 0.33, 0.39);
	const [r, g, b, m] = bodyColour(u, 0.8);
	colour = mix(colour, [r, g, b], rear);
	mirror += (m - mirror) * rear;
	const floor = (1 - smoothstep(v, 0.13, 0.19)) * (1 - rear);
	const lip = (1 - smoothstep(v, 0.25, 0.31)) * (1 - rear);
	colour = mix(mix(colour, rgb('#33474f'), lip), rgb('#553036'), floor);
	mirror *= 1 - lip;
	for (const [sx, at, size] of [
		[0.472, 0.46, 0.0017],
		[0.457, 0.5, 0.0022],
		[0.441, 0.45, 0.0015],
		[0.418, 0.49, 0.0012]
	]) {
		const spot = soft(Math.hypot(x - sx, (v - at) * 0.085) - size, 0.0009);
		colour = mix(colour, rgb('#0c1215'), spot * 0.85);
	}
	colour = mix(colour, rgb('#2c3f46'), smoothstep(x, 0.485, 0.5) * 0.7);
	return [...colour, mirror];
}

export type Fin = keyof typeof FINS;

// How each fin is coloured: its web, its pale edge or tips, and how much of it is there.
export function finColour(fin: Fin): (u: number, v: number) => Paint {
	const rays = FINS[fin].rays;
	return (u, v) => {
		const at = u * (rays - 1);
		const ray = soft(Math.abs(at - Math.round(at)) - 0.09 - (1 - v) * 0.06, 0.06);
		const torn = fin === 'tail' ? 0.35 : 1;
		const fray =
			(noise(u * rays * 2.3, 0.3, rays) * 0.07 + noise(u * rays * 9, 4.2, 1.3) * 0.05) * torn;
		// The web tears back between the rays; the rays stand a little further.
		const reach = 1 - fray - (1 - ray) * (fin === 'first' ? 0.14 : 0.035);
		const there = soft(v - reach, 0.012);
		let colour: Rgb;
		let cover: number;
		const mottle = noise(u * 17, v * 23, 8.8) - 0.5;
		if (fin === 'tail') {
			// Two dark lobes, pale at their tips, and a clearer middle.
			const lobe = Math.abs(u - 0.5) * 2;
			const dark =
				smoothstep(v + mottle * 0.3, 0.04, 0.34) *
				(0.4 + 0.6 * smoothstep(lobe + mottle * 0.25, 0.08, 0.45));
			colour = mix(rgb('#566c75'), rgb('#10171b'), dark);
			const tip = smoothstep(lobe, 0.7, 0.92) * smoothstep(v, 0.68, 0.86);
			const rim = smoothstep(v, 0.9, 0.97) * 0.7;
			colour = mix(colour, rgb('#e8eeee'), Math.max(tip, rim * (1 - lobe * 0.3)));
			cover = 0.75 + dark * 0.23;
		} else if (fin === 'second' || fin === 'anal') {
			colour = mix(rgb('#1c2730'), rgb('#0e151a'), v);
			colour = mix(
				colour,
				rgb('#dfe7e9'),
				smoothstep(v, 0.72, 0.9) * (1 - smoothstep(u, 0.4, 0.7))
			);
			if (fin === 'anal') colour = mix(colour, rgb('#aebfc4'), smoothstep(0.55 - v, 0, 0.4) * 0.6);
			cover = 0.9 - (1 - ray) * 0.12;
		} else if (fin === 'first') {
			colour = mix(rgb('#36505a'), rgb('#14222a'), v);
			cover = 0.62 + ray * 0.33;
		} else {
			colour = mix(rgb('#566a72'), rgb('#8da0a6'), v);
			cover = 0.66 + ray * 0.3;
		}
		colour = lit(colour, 1 + mottle * 0.18 - ray * 0.12);
		return [...colour, cover * there];
	};
}

// The eye, seen along its axis: pale ring, silver-gold iris, black pupil and one point of light up and
// forward. u goes round the axis, v from the back of the ball (0) to its front (1).
export function eyeColour(u: number, v: number): Paint {
	const off = (1 - v) * Math.PI;
	const round = u * Math.PI * 2;
	const way = [-Math.cos(round) * Math.sin(off), -Math.sin(round) * Math.sin(off), Math.cos(off)];
	const glint = Math.acos(clamp(way[0] * 0.3 + way[1] * 0.34 + way[2] * 0.89, -1, 1));
	let colour = mix(rgb('#b9c4c4'), rgb('#8d9999'), noise(u * 60, v * 30, 2.6));
	colour = mix(colour, rgb('#cdd8da'), smoothstep(off, 0.82, 0.9));
	colour = mix(rgb('#04070a'), colour, smoothstep(off, 0.62, 0.68));
	colour = mix(colour, rgb('#2a3c44'), smoothstep(off, 0.93, 1.02));
	colour = mix(colour, rgb('#ffffff'), 1 - smoothstep(glint, 0.1, 0.17));
	return [...colour, glint < 0.15 ? 1 : 0.15];
}

export function skins(small: boolean) {
	const fins = Object.fromEntries(
		(Object.keys(FINS) as Fin[]).map((fin) => [fin, paintTexture(256, 128, finColour(fin))])
	) as Record<Fin, THREE.DataTexture>;
	return {
		// Each flank has its half: from the back at v = 0.5 down to the belly at 0 and at 1.
		body: paintTexture(small ? 1024 : 1536, small ? 256 : 384, (u, v) =>
			bodyColour(u, Math.abs(1 - 2 * v), v < 0.5 ? 0 : 1)
		),
		jaw: paintTexture(512, 96, jawColour),
		eye: paintTexture(128, 96, eyeColour),
		fins
	};
}
