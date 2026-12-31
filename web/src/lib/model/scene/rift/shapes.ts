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

/** A lump of pillow lava, one unit in half length, half width and height. */
export function pillow(detail: number) {
	const ball = new T.IcosahedronGeometry(1, detail);
	ball.deleteAttribute('normal');
	ball.deleteAttribute('uv');
	const geometry = T.mergeVertices(ball);
	const p = geometry.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
		// Fuller than a ball at the sides, with slow lumps.
		const full = (v: number) => Math.sign(v) * Math.abs(v) ** 0.82;
		const k = 0.9 + T.noise(x * 1.7, y * 1.7, z * 1.7) * 0.22;
		p.setXYZ(i, full(x) * k, full(y) * k, full(z) * k);
	}
	geometry.computeVertexNormals();
	return T.tinted(geometry, '#232528');
}

/** A large white clam, one unit long: two cupped shells a little open, lying along x, lips up. */
export function clam() {
	const list: THREE.BufferGeometry[] = [];
	const colour = new T.Color();
	for (const side of [-1, 1]) {
		const shell = new T.SphereGeometry(0.5, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2);
		shell.rotateX((side * Math.PI) / 2).scale(1, 0.56, 0.32);
		const p = shell.attributes.position;
		for (let i = 0; i < p.count; i++) {
			// The hinge end fuller, the far end drawn out.
			p.setY(i, p.getY(i) * (1 - 0.35 * Math.max(0, p.getX(i))));
		}
		shell.translate(0, 0, side * 0.025).rotateX(-side * 0.07);
		shell.computeVertexNormals();
		const painted = T.tinted(shell, '#d9d6c8');
		const at = painted.attributes.position;
		const c = painted.attributes.tint;
		for (let i = 0; i < at.count; i++) {
			// Growth lines.
			const r = Math.hypot(at.getX(i) + 0.3, at.getY(i));
			colour.set('#c6c2b2').multiplyScalar(0.62 + 0.38 * Math.abs(Math.sin(r * 23)));
			c.setXYZ(i, colour.r, colour.g, colour.b);
		}
		list.push(painted);
	}
	// The dark of the gape.
	list.push(T.tinted(new T.CircleGeometry(0.46, 12).scale(1, 0.6, 1), '#6e3a30'));
	return T.mergeGeometries(list);
}

/** A brown mussel, one unit long, pointed at one end. */
export function mussel() {
	const geometry = new T.SphereGeometry(0.5, 8, 6);
	const p = geometry.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const x = p.getX(i);
		const taper = 0.55 + 0.45 * Math.min(1, (x + 0.5) * 1.5);
		p.setXYZ(i, x, p.getY(i) * 0.52 * taper, p.getZ(i) * 0.42 * taper);
	}
	geometry.computeVertexNormals();
	return T.tinted(geometry, '#8a6228');
}

// A thin leg of two joints.
function leg(a: V, b: V, c: V, thick: number, colour: string) {
	const list: V[] = [];
	for (const [from, to] of [
		[a, b],
		[b, c]
	]) {
		const up: V = [from[0], from[1] + thick, from[2]];
		const side: V = [from[0] + thick, from[1], from[2]];
		list.push(up, side, to, side, from, to, from, up, to);
	}
	return faces(list, colour);
}

/** A white crab: a carapace 10 cm across (an estimate), eight legs and two claws; it faces +x. */
export function crab() {
	const list: THREE.BufferGeometry[] = [];
	const body = new T.SphereGeometry(1, 10, 6).scale(0.038, 0.022, 0.05).translate(0, 0.038, 0);
	list.push(T.tinted(body, '#d8d4c6'));
	for (const s of [-1, 1]) {
		for (let k = 0; k < 4; k++) {
			const x = 0.02 - k * 0.017;
			const out = 0.085 - Math.abs(k - 1) * 0.006;
			list.push(
				leg(
					[x, 0.036, s * 0.035],
					[x - k * 0.006, 0.058, s * out],
					[x - k * 0.012, 0, s * (out + 0.03)],
					0.007,
					'#c9c4b4'
				)
			);
		}
		list.push(
			leg(
				[0.025, 0.034, s * 0.03],
				[0.055, 0.04, s * 0.055],
				[0.07, 0.022, s * 0.025],
				0.011,
				'#cfcabb'
			),
			T.tinted(
				new T.SphereGeometry(1, 6, 4).scale(0.017, 0.011, 0.012).translate(0.074, 0.022, s * 0.022),
				'#e3dfd2'
			),
			T.tinted(new T.SphereGeometry(0.006, 5, 4).translate(0.037, 0.05, s * 0.016), '#2a2420')
		);
	}
	return T.mergeGeometries(list);
}

/** One arm of the octopus, from its root along +x over the rock, curling at the tip. */
export function arm(curl: number) {
	const points = Array.from({ length: 9 }, (_, i) => {
		const t = i / 8;
		const turn = curl * t ** 3 * 4.2;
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
	return T.tinted(tube, '#62356f');
}

/** The octopus's mantle and head, facing +x, with its two eyes. */
export function mantle() {
	const list = [
		T.tinted(
			new T.SphereGeometry(1, 16, 12).scale(0.095, 0.075, 0.07).translate(-0.075, 0.115, 0),
			'#6b3a7c'
		),
		T.tinted(
			new T.SphereGeometry(1, 14, 10).scale(0.058, 0.055, 0.062).translate(0.01, 0.075, 0),
			'#62356f'
		)
	];
	for (const s of [-1, 1]) {
		list.push(
			T.tinted(new T.SphereGeometry(0.022, 8, 6).translate(0.028, 0.11, s * 0.04), '#7d5290'),
			T.tinted(new T.SphereGeometry(0.009, 6, 5).translate(0.046, 0.116, s * 0.048), '#120d10')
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
