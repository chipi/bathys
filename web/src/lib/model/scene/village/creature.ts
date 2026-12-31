// What the moray, the triggerfish, the sardines and the parrot share beside `beast.ts`: a skin painted
// by place on the animal, eyes in their sockets, and fins that ripple from a still root.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { hide, monotone, paintTexture, sheet, type Section, type Swim } from './beast.ts';

export type Rgb = readonly [number, number, number];
// A colour is asked for at every point of a skin: each is read from its letters once.
const read = new Map<string, Rgb>();
export const rgb = (hex: string): Rgb => {
	let found = read.get(hex);
	if (!found) {
		found = [
			parseInt(hex.slice(1, 3), 16) / 255,
			parseInt(hex.slice(3, 5), 16) / 255,
			parseInt(hex.slice(5, 7), 16) / 255
		];
		read.set(hex, found);
	}
	return found;
};
export const mix = (a: Rgb, b: Rgb, t: number): Rgb => {
	const k = THREE.MathUtils.clamp(t, 0, 1);
	return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
};
/** 0 below `from`, 1 above `to`, smooth between. */
export const step = (v: number, from: number, to: number) =>
	THREE.MathUtils.smoothstep(v, from, to);

/** The outline of a body at any x: back, belly, half width and the power of its cross section. */
export function outline(sections: Section[]) {
	const xs = sections.map((s) => s.x);
	const of = (pick: (s: Section) => number) => monotone(xs, sections.map(pick));
	const top = of((s) => s.top);
	const bottom = of((s) => s.bottom);
	const half = of((s) => s.half);
	const power = of((s) => s.n ?? 2);
	return {
		top,
		bottom,
		half,
		power,
		/** The point on the flank at (x, y), on the side `side` (1 or -1), and the way out of it. */
		flank(x: number, y: number, side: number) {
			const at = (px: number, py: number) => {
				const mid = (top(px) + bottom(px)) / 2;
				const h = Math.min(
					0.985,
					Math.abs((py - mid) / Math.max(1e-6, (top(px) - bottom(px)) / 2))
				);
				return half(px) * (1 - h ** power(px)) ** (1 / power(px));
			};
			const e = 0.006;
			const out = new THREE.Vector3(
				-(at(x + e, y) - at(x - e, y)) / (2 * e),
				-(at(x, y + e) - at(x, y - e)) / (2 * e),
				side
			);
			return { at: new THREE.Vector3(x, y, at(x, y) * side), out: out.normalize() };
		}
	};
}

/**
 * The skin of a lofted body, painted by where each point is on the animal: `x` along it, `y` up it in the
 * same units, `h` from 1 at the back to -1 at the belly.
 */
export function skinOf(
	sections: Section[],
	width: number,
	height: number,
	colour: (x: number, y: number, h: number) => readonly [number, number, number, number]
) {
	const line = outline(sections);
	return paintTexture(width, height, (u, v) => {
		const x = u - 0.5;
		const c = Math.cos(v * Math.PI);
		const h = Math.sign(c) * Math.abs(c) ** (2 / line.power(x));
		const [a, b] = [line.top(x), line.bottom(x)];
		return colour(x, (a + b) / 2 + ((a - b) / 2) * h, h);
	});
}

/** Every point of the shape swings with the jaw by `amount`. */
export function gaped(g: THREE.BufferGeometry, amount: number) {
	const all = new Float32Array(g.attributes.position.count).fill(amount);
	g.setAttribute('gape', new THREE.BufferAttribute(all, 1));
	return g;
}

/** Joins shapes of one material. Those without a jaw keep still. */
export function joined(list: THREE.BufferGeometry[]) {
	for (const g of list) if (!g.attributes.gape) gaped(g, 0);
	const out = mergeGeometries(list);
	if (!out) throw new Error('shapes of different kinds');
	return out;
}

// From the middle of the pupil out to where the lid sinks into the head, in eye radii: how far out and
// how proud of the skin.
const EYE: [number, number][] = [
	[0.001, 0.62],
	[0.34, 0.58],
	[0.46, 0.54],
	[0.74, 0.4],
	[0.9, 0.2],
	[1.08, 0.34],
	[1.34, 0.2],
	[1.6, -0.3]
];

/** The eye's own picture: pupil, iris, the dark rim and the lid, and a white row for the highlight. */
export function eyeTexture(iris: Rgb, rim: Rgb, lid: Rgb) {
	const black: Rgb = [0.02, 0.025, 0.03];
	const by = [black, black, iris, iris, rim, lid, lid, lid];
	return paintTexture(8, 64, (_u, v) => {
		if (v > 0.9) return [1, 1, 1, 0];
		const at = (v / 0.85) * (EYE.length - 1);
		const k = Math.min(EYE.length - 2, Math.floor(at));
		const t = step(at - k, 0.35, 0.65);
		return [...mix(by[k], by[k + 1], t), 0];
	});
}

/**
 * An eye of radius `r` set at `at`, looking along `out`, with a highlight up and towards `front`.
 */
export function eyeShape(
	at: THREE.Vector3,
	out: THREE.Vector3,
	r: number,
	front = new THREE.Vector3(1, 0, 0),
	around = 18,
	shine = true
) {
	const g = new THREE.LatheGeometry(
		[...EYE].reverse().map(([a, b]) => new THREE.Vector2(a * r, b * r)),
		around
	);
	const uv = g.attributes.uv;
	for (let i = 0; i < uv.count; i++) uv.setY(i, (1 - uv.getY(i)) * 0.85);
	const to = out.clone().normalize();
	g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to));
	g.translate(at.x, at.y, at.z);
	if (!shine) return joined([g]);
	const up = new THREE.Vector3(0, 1, 0).addScaledVector(to, -to.y).normalize();
	const ahead = front.clone().addScaledVector(to, -front.dot(to)).normalize();
	const glint = new THREE.SphereGeometry(r * 0.09, 6, 4);
	const spot = at
		.clone()
		.addScaledVector(to, r * 0.6)
		.addScaledVector(up, r * 0.2)
		.addScaledVector(ahead, r * 0.16);
	glint.translate(spot.x, spot.y, spot.z);
	const gu = glint.attributes.uv;
	for (let i = 0; i < gu.count; i++) gu.setXY(i, 0.5, 0.96);
	return joined([g, glint]);
}

export const eyeSkin = (map: THREE.Texture, swim: Swim) =>
	hide({ map, swim, rough: 0.12, metal: 0, glow: 0.07 });

/** A fin that ripples from its root: the further out a point, the further it swings. */
export function rippling(
	root: THREE.Vector3[],
	edge: THREE.Vector3[],
	along: number,
	rows: number
) {
	// Through more points on a curve, so that a rounded fin stays rounded.
	const curved = (points: THREE.Vector3[]) =>
		points.length < 3
			? points
			: new THREE.CatmullRomCurve3(points, false, 'centripetal').getPoints(32);
	const g = sheet(curved(root), curved(edge), along, rows);
	const still = Float32Array.from(g.attributes.position.array);
	return {
		geometry: g,
		move(time: number, reach: number, rate: number, waves: number) {
			const P = g.attributes.position;
			const uv = g.attributes.uv;
			for (let i = 0; i < P.count; i++) {
				const v = uv.getY(i);
				P.setZ(i, still[i * 3 + 2] + reach * v * Math.sin(time * rate - uv.getX(i) * waves));
			}
			P.needsUpdate = true;
			g.computeVertexNormals();
		}
	};
}

/** A fin's picture: `rays` of them from root to edge, a darker margin, and the colour at the root. */
export function finTexture(
	rays: number,
	root: Rgb,
	body: Rgb,
	edge: Rgb,
	{ margin = 0.82, width = 128, height = 64 } = {}
) {
	return paintTexture(width, height, (u, v) => {
		const ray = Math.abs(((u * rays) % 1) - 0.5) * 2;
		let c = mix(root, body, step(v, 0.05, 0.4));
		c = mix(c, edge, step(v, margin - 0.04, margin + 0.04));
		const line = step(ray, 0.55, 0.95) * 0.35;
		return [c[0] * (1 - line), c[1] * (1 - line), c[2] * (1 - line), 0.1];
	});
}
