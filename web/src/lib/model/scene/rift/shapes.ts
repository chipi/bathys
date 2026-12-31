// The animals the crew of the dive reported, as plain shapes in metres with their own colours. Our drawing:
// nothing is traced from a picture.
import type * as THREE from 'three';
import { T } from './held.ts';

type V = [number, number, number];

function faces(points: V[], colour: string) {
	const geometry = new T.BufferGeometry();
	geometry.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3));
	geometry.computeVertexNormals();
	return T.tinted(geometry, colour);
}

/** A lump of pillow lava, one unit in half length, half width and height; a few shapes of it. */
export function pillow(detail: number, shape: number) {
	const ball = new T.IcosahedronGeometry(1, detail);
	ball.deleteAttribute('normal');
	ball.deleteAttribute('uv');
	const geometry = T.mergeVertices(ball);
	const p = geometry.attributes.position;
	// Full-sided, flat-topped, or humped towards one end.
	const sides = [0.82, 0.68, 0.9][shape];
	for (let i = 0; i < p.count; i++) {
		const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
		const full = (v: number) => Math.sign(v) * Math.abs(v) ** sides;
		const k = 0.86 + T.noise(x * 1.7 + shape * 7, y * 1.7, z * 1.7) * 0.3;
		const hump = shape === 2 ? 1 + 0.3 * x : 1;
		const top = shape === 1 && y > 0 ? 0.8 : 1;
		p.setXYZ(i, full(x) * k, full(y) * k * hump * top, full(z) * k * hump);
	}
	geometry.computeVertexNormals();
	return T.tinted(geometry, '#232528');
}

/** The top of a drawn lump, read from its own triangles, so that what lies on it lies on what is seen. */
export function topsOf(geometry: THREE.BufferGeometry) {
	const p = geometry.attributes.position;
	const BINS = 16;
	const HALF = 1.6;
	const bin = (v: number) =>
		Math.max(0, Math.min(BINS - 1, Math.floor(((v + HALF) / (2 * HALF)) * BINS)));
	const held: number[][] = Array.from({ length: BINS * BINS }, () => []);
	for (let t = 0; t + 2 < p.count; t += 3) {
		const us = [p.getX(t), p.getX(t + 1), p.getX(t + 2)];
		const vs = [p.getZ(t), p.getZ(t + 1), p.getZ(t + 2)];
		for (let i = bin(Math.min(...us)); i <= bin(Math.max(...us)); i++) {
			for (let j = bin(Math.min(...vs)); j <= bin(Math.max(...vs)); j++) held[i * BINS + j].push(t);
		}
	}
	return (u: number, v: number) => {
		if (Math.abs(u) > HALF || Math.abs(v) > HALF) return null;
		let top: number | null = null;
		for (const t of held[bin(u) * BINS + bin(v)]) {
			const [ax, az] = [p.getX(t), p.getZ(t)];
			const [bx, bz] = [p.getX(t + 1) - ax, p.getZ(t + 1) - az];
			const [cx, cz] = [p.getX(t + 2) - ax, p.getZ(t + 2) - az];
			const d = bx * cz - cx * bz;
			if (Math.abs(d) < 1e-9) continue;
			const s = ((u - ax) * cz - cx * (v - az)) / d;
			const w = (bx * (v - az) - (u - ax) * bz) / d;
			if (s < -1e-6 || w < -1e-6 || s + w > 1 + 1e-6) continue;
			const y = p.getY(t) * (1 - s - w) + p.getY(t + 1) * s + p.getY(t + 2) * w;
			if (top === null || y > top) top = y;
		}
		return top;
	};
}

// Paints a shape point by point.
function paint(
	geometry: THREE.BufferGeometry,
	colour: (x: number, y: number, z: number, out: THREE.Color) => void
) {
	const at = geometry.attributes.position;
	const c = geometry.attributes.tint;
	const out = new T.Color();
	for (let i = 0; i < at.count; i++) {
		colour(at.getX(i), at.getY(i), at.getZ(i), out);
		c.setXYZ(i, out.r, out.g, out.b);
	}
	return geometry;
}

/** A large white clam, one unit long: two cupped shells a little open, lying along x, lips up. Each
 * `white` is a shell's own; the lower part is stained brown. */
export function clam(white: string) {
	const list: THREE.BufferGeometry[] = [];
	const stain = new T.Color('#57391f');
	for (const side of [-1, 1]) {
		const shell = new T.SphereGeometry(0.5, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
		shell.rotateX((side * Math.PI) / 2).scale(1, 0.58, 0.3);
		const p = shell.attributes.position;
		for (let i = 0; i < p.count; i++) {
			// The hinge end fuller, the far end drawn out.
			p.setY(i, p.getY(i) * (1 - 0.35 * Math.max(0, p.getX(i))));
		}
		shell.translate(0, 0, side * 0.012).rotateX(-side * 0.07);
		shell.computeVertexNormals();
		list.push(
			paint(T.tinted(shell, white), (x, y, z, out) => {
				// Growth lines, blotches, and the stain from below.
				const r = Math.hypot(x + 0.3, y);
				out.set(white).multiplyScalar(0.92 + 0.08 * Math.abs(Math.sin(r * 23)));
				out.multiplyScalar(0.8 + 0.4 * T.noise(x * 6, y * 9, z * 11));
				out.lerp(stain, T.MathUtils.clamp((-0.02 - y) * 7, 0, 0.85));
			})
		);
	}
	// The dull red of the flesh in the gape.
	list.push(T.tinted(new T.CircleGeometry(0.4, 12).scale(1, 0.45, 1), '#3f342c'));
	return T.mergeGeometries(list);
}

/** A dark brown mussel, one unit long, pointed at one end, paler along its seam. */
export function mussel() {
	const geometry = new T.SphereGeometry(0.5, 8, 6);
	const p = geometry.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const x = p.getX(i);
		const taper = 0.55 + 0.45 * Math.min(1, (x + 0.5) * 1.5);
		p.setXYZ(i, x, p.getY(i) * 0.52 * taper, p.getZ(i) * 0.42 * taper);
	}
	geometry.computeVertexNormals();
	return paint(T.tinted(geometry, '#3b2a1a'), (_, y, z, out) =>
		out.set(Math.abs(z) < 0.04 && y > 0 ? '#5c462e' : '#322216')
	);
}

// A leg of two joints, three-sided.
function leg(a: V, b: V, c: V, thick: number, colour: string) {
	const list: V[] = [];
	for (const [from, to, end] of [
		[a, b, 0.8],
		[b, c, 0.25]
	] as [V, V, number][]) {
		const t = thick / 2;
		const up: V = [from[0], from[1] + t, from[2]];
		const fore: V = [from[0] + t, from[1] - t * 0.6, from[2]];
		const aft: V = [from[0] - t, from[1] - t * 0.6, from[2]];
		const small = (v: V): V => [
			to[0] + (v[0] - from[0]) * end,
			to[1] + (v[1] - from[1]) * end,
			to[2] + (v[2] - from[2]) * end
		];
		const [u1, f1, a1] = [small(up), small(fore), small(aft)];
		list.push(up, fore, f1, up, f1, u1, fore, aft, a1, fore, a1, f1, aft, up, u1, aft, u1, a1);
	}
	return faces(list, colour);
}

/** A white crab: a wide, flat carapace some 10 cm across (an estimate), eight stout legs and two
 * claws, no more than 20 cm from tip to tip; it faces +x. */
export function crab() {
	const list: THREE.BufferGeometry[] = [];
	const body = new T.SphereGeometry(1, 12, 6).scale(0.038, 0.017, 0.054).translate(0, 0.027, 0);
	list.push(T.tinted(body, '#cbc6b6'));
	for (const s of [-1, 1]) {
		for (let k = 0; k < 4; k++) {
			const x = 0.016 - k * 0.015;
			const out = 0.078 - Math.abs(k - 1) * 0.005;
			list.push(
				leg(
					[x, 0.024, s * 0.045],
					[x - k * 0.005, 0.032, s * out],
					[x - k * 0.009, 0, s * (out + 0.015)],
					0.015,
					'#b4ad9b'
				)
			);
		}
		list.push(
			leg(
				[0.024, 0.024, s * 0.038],
				[0.052, 0.027, s * 0.054],
				[0.066, 0.014, s * 0.028],
				0.017,
				'#bfb9a8'
			),
			T.tinted(
				new T.SphereGeometry(1, 6, 4).scale(0.018, 0.012, 0.013).translate(0.062, 0.016, s * 0.031),
				'#d2cdbd'
			),
			T.tinted(new T.SphereGeometry(0.005, 5, 4).translate(0.037, 0.035, s * 0.015), '#2a2420')
		);
	}
	return T.mergeGeometries(list);
}

// Greyed purple, blotched.
const mottle = (geometry: THREE.BufferGeometry) =>
	paint(geometry, (x, y, z, out) => {
		const blot = T.noise(x * 55, y * 55, z * 55);
		out.set('#72627a').lerp(new T.Color('#a39aa0'), T.MathUtils.smoothstep(blot, 0.45, 0.75));
		out.multiplyScalar(0.55 + 0.45 * T.noise(x * 23 + 4, y * 23, z * 23));
	});

/** One arm of the octopus, from its root along +x over the rock, curling at the tip. */
export function arm(curl: number) {
	const points = Array.from({ length: 9 }, (_, i) => {
		const t = i / 8;
		const turn = curl * t ** 3 * 2.2;
		const r = 0.29 * t - 0.08 * t ** 3;
		return new T.Vector3(
			Math.cos(turn * 0.45) * r + 0.02,
			0.045 * (1 - t) ** 2 + 0.012 + Math.sin(t * Math.PI) * 0.028,
			Math.sin(turn * 0.45) * r
		);
	});
	const path = new T.CatmullRomCurve3(points);
	const tube = new T.TubeGeometry(path, 24, 1, 7);
	const p = tube.attributes.position;
	const centre = new T.Vector3();
	for (let i = 0; i <= 24; i++) {
		path.getPointAt(i / 24, centre);
		const thick = 0.03 * (1 - i / 24) + 0.004;
		for (let j = 0; j <= 7; j++) {
			const k = i * 8 + j;
			p.setXYZ(
				k,
				centre.x + (p.getX(k) - centre.x) * thick,
				centre.y + (p.getY(k) - centre.y) * thick,
				centre.z + (p.getZ(k) - centre.z) * thick
			);
		}
	}
	tube.computeVertexNormals();
	return mottle(T.tinted(tube, '#72627a'));
}

/** The octopus's mantle and head, facing +x: a rounded sack held well up behind, two dark eyes on
 * pale mounds before it. */
export function mantle() {
	const skin = (rx: number, ry: number, rz: number, x: number, y: number, z = 0) =>
		mottle(
			T.tinted(new T.SphereGeometry(1, 16, 12).scale(rx, ry, rz).translate(x, y, z), '#72627a')
		);
	const list = [skin(0.092, 0.078, 0.08, -0.07, 0.14), skin(0.055, 0.052, 0.058, 0.005, 0.08)];
	for (const s of [-1, 1]) {
		// Each eye on a mound of its own skin: dark, and half closed by it.
		list.push(
			skin(0.021, 0.021, 0.021, 0.032, 0.116, s * 0.036),
			T.tinted(
				new T.SphereGeometry(0.0115, 8, 6).scale(1, 0.65, 1).translate(0.05, 0.12, s * 0.042),
				'#0b080c'
			)
		);
	}
	return T.mergeGeometries(list);
}

/** A "puffball": a small orange ball like a dandelion head, 7 cm across (an estimate), its middle
 * at the origin. */
export function puffball() {
	const random = T.seeded(17);
	const list: THREE.BufferGeometry[] = [T.tinted(new T.IcosahedronGeometry(0.014, 1), '#e8862c')];
	for (let i = 0; i < 70; i++) {
		const y = 1 - (2 * (i + 0.5)) / 70;
		const r = Math.sqrt(1 - y * y);
		const a = i * 2.39996;
		const long = 0.03 + random() * 0.008;
		const end: V = [Math.cos(a) * r * long, y * long, Math.sin(a) * r * long];
		list.push(
			faces([[0.0016, 0, 0], [-0.0016, 0, 0.0012], end], '#f29a3a'),
			T.tinted(new T.OctahedronGeometry(0.003, 0).translate(...end), '#ffb45c')
		);
	}
	return T.mergeGeometries(list);
}

/** A fine thread from a puffball down and out to the rock: from the origin to `end`. */
export function thread(end: V) {
	const w = 0.0011;
	return faces([[-w, 0, 0], [w, 0, 0], end, [0, 0, -w], [0, 0, w], end], '#a89a86');
}
