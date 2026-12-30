// The animals and the things on the floor, as plain shapes in metres with their own colours. No
// lettering but the marker's number, and nothing taken from a picture.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { noise, seeded } from './noise.ts';

type V = [number, number, number];

/** A shape with one colour, ready to be merged with others. */
export function tinted(geometry: THREE.BufferGeometry, colour: string) {
	const out = geometry.index ? geometry.toNonIndexed() : geometry;
	out.deleteAttribute('uv');
	out.deleteAttribute('uv1');
	if (!out.attributes.normal) out.computeVertexNormals();
	const c = new THREE.Color(colour);
	const all = new Float32Array(out.attributes.position.count * 3);
	for (let i = 0; i < all.length; i += 3) c.toArray(all, i);
	out.setAttribute('tint', new THREE.BufferAttribute(all, 3));
	return out;
}

const merged = (list: THREE.BufferGeometry[]) => mergeGeometries(list);

function faces(points: V[], colour: string) {
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
	geometry.computeVertexNormals();
	return tinted(geometry, colour);
}

const flat = (a: V, b: V, c: V, d: V, colour: string) => faces([a, b, c, a, c, d], colour);

// A shrimp lies along x, head forward, its back up; 4 cm from head to tail fan, its body curved.
export function shrimp() {
	// Along the curved back: where, how high, how thick.
	const spine = [
		[0.022, -0.001, 0.001],
		[0.013, 0.003, 0.0075],
		[0.002, 0.0045, 0.0062],
		[-0.008, 0.0025, 0.0046],
		[-0.015, -0.0025, 0.0032],
		[-0.019, -0.009, 0.0018]
	];
	const ring = ([x, y, r]: number[]): V[] => [
		[x, y + r, 0],
		[x, y, r * 0.72],
		[x, y - r * 0.7, 0],
		[x, y, -r * 0.72]
	];
	const back: V[] = [];
	const belly: V[] = [];
	for (let k = 0; k + 1 < spine.length; k++) {
		const a = ring(spine[k]);
		const b = ring(spine[k + 1]);
		for (const [i, j] of [
			[0, 1],
			[3, 0]
		]) {
			back.push(a[i], b[i], b[j], a[i], b[j], a[j]);
		}
	}
	// The belly lies against the rock: a few faces close it.
	for (const [from, to] of [
		[0, 2],
		[2, 4],
		[4, 5]
	]) {
		const [a, b] = [ring(spine[from]), ring(spine[to])];
		belly.push(a[1], b[1], b[3], a[1], b[3], a[3]);
	}
	return merged([
		faces(back, '#a39585'),
		faces(belly, '#80685a'),
		// The pale patch on the back that senses light.
		flat(
			[0.012, 0.0112, 0],
			[0.006, 0.0105, 0.0035],
			[0.001, 0.011, 0],
			[0.006, 0.0105, -0.0035],
			'#e8e1cd'
		),
		flat(
			[-0.019, -0.009, 0],
			[-0.022, -0.017, 0.006],
			[-0.021, -0.015, 0],
			[-0.022, -0.017, -0.006],
			'#a89c8c'
		),
		faces(
			[
				[0.02, 0, 0.0012],
				[0.034, 0.008, 0.01],
				[0.022, 0, 0.0022]
			],
			'#a59a89'
		),
		faces(
			[
				[0.02, 0, -0.0012],
				[0.034, 0.008, -0.01],
				[0.022, 0, -0.0022]
			],
			'#a59a89'
		),
		...[-1, 1].flatMap((side) =>
			[0.01, 0.003, -0.004].map((x) =>
				faces(
					[
						[x + 0.0015, -0.001, 0.0035 * side],
						[x + 0.004, -0.0065, 0.01 * side],
						[x - 0.0015, -0.001, 0.0035 * side]
					],
					'#8f8172'
				)
			)
		)
	]);
}

/** Two crossed flat shapes, for the swarm on the walls further off. */
export function shrimpFar() {
	const at = (u: V, colour: string) =>
		flat([0.021, 0, 0], u, [-0.022, 0, 0], [-u[0], -u[1], -u[2]], colour);
	return merged([at([0, 0.0085, 0], '#a49a8b'), at([0, 0, 0.008], '#c2baaa')]);
}

// Base at the origin: a short thick column, and a crown of long tentacles that droop at their tips,
// about 12 cm across.
export function anemone(column = '#cdb3a0') {
	const random = seeded(61);
	const profile = [
		[0.033, 0],
		[0.028, 0.012],
		[0.025, 0.032],
		[0.029, 0.046]
	].map(([r, y]) => new THREE.Vector2(r, y));
	const list = [
		tinted(new THREE.LatheGeometry(profile, 9), column),
		tinted(
			new THREE.CircleGeometry(0.029, 9).rotateX(-Math.PI / 2).translate(0, 0.046, 0),
			'#d8c3b4'
		)
	];
	for (let i = 0; i < 18; i++) {
		const a = (i / 18) * Math.PI * 2 + random() * 0.2;
		const long = 0.046 + random() * 0.03;
		const lift = 0.3 + (i % 2) * 0.55 + random() * 0.2;
		const out = (r: number, y: number, side: number): V => [
			Math.cos(a) * r - Math.sin(a) * side,
			y,
			Math.sin(a) * r + Math.cos(a) * side
		];
		const mid = 0.024 + long * 0.55;
		const high = 0.046 + long * lift * 0.55;
		const end = out(0.024 + long * 0.95, high - long * (0.3 + 0.3 * random()), 0);
		list.push(
			flat(
				out(0.024, 0.046, 0.0042),
				out(mid, high, 0.003),
				out(mid, high, -0.003),
				out(0.024, 0.046, -0.0042),
				'#e2e0d9'
			),
			faces([out(mid, high, 0.003), end, out(mid, high, -0.003)], '#efede7')
		);
	}
	return merged(list);
}

// A low turret, 15 mm long.
export function snail() {
	return merged([
		tinted(new THREE.ConeGeometry(0.0075, 0.006, 7, 1, true).translate(0, 0.003, 0), '#6b4d1f'),
		tinted(
			new THREE.ConeGeometry(0.0045, 0.008, 6, 1, true).translate(-0.001, 0.0075, 0),
			'#a8772c'
		)
	]);
}

// A brittle star, 4 cm from tip to tip.
export function star() {
	const list: THREE.BufferGeometry[] = [];
	for (let arm = 0; arm < 5; arm++) {
		let a = (arm / 5) * Math.PI * 2;
		let x = 0;
		let z = 0;
		for (let k = 0; k < 3; k++) {
			const w = 0.0026 - k * 0.0007;
			const nx = x + Math.cos(a) * 0.0075;
			const nz = z + Math.sin(a) * 0.0075;
			const side = (px: number, pz: number, wide: number, s: number): V => [
				px - Math.sin(a) * wide * s,
				0.002 - k * 0.0005,
				pz + Math.cos(a) * wide * s
			];
			list.push(
				flat(
					side(x, z, w, 1),
					side(nx, nz, w - 0.0007, 1),
					side(nx, nz, w - 0.0007, -1),
					side(x, z, w, -1),
					'#d8c2bd'
				)
			);
			x = nx;
			z = nz;
			a += arm % 2 ? 0.45 : -0.35;
		}
	}
	return merged(list);
}

function bar(a: V, b: V, thick: number, colour: string) {
	const from = new THREE.Vector3(...a);
	const way = new THREE.Vector3(...b).sub(from);
	const g = new THREE.CylinderGeometry(thick * 0.75, thick, way.length(), 4, 1, true);
	g.translate(0, way.length() / 2, 0);
	g.applyQuaternion(
		new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize())
	);
	return tinted(g.translate(...a), colour);
}

// A squat lobster, about 12 cm with its claws out: a flat oval back, the tail tucked under, long thick
// claws folded at the elbow, three short walking legs a side. Its feet are 2.2 cm under its middle.
export function lobster() {
	const list = [
		tinted(new THREE.IcosahedronGeometry(0.024, 0).scale(1.35, 0.5, 1), '#e9e4d8'),
		tinted(new THREE.BoxGeometry(0.022, 0.007, 0.024).translate(-0.03, -0.008, 0), '#cfc8b8'),
		tinted(
			new THREE.ConeGeometry(0.006, 0.02, 5).rotateZ(-Math.PI / 2).translate(0.04, 0.002, 0),
			'#ddd7ca'
		)
	];
	for (const s of [-1, 1]) {
		const elbow: V = [0.058, 0.006, 0.036 * s];
		const wrist: V = [0.096, -0.006, 0.022 * s];
		list.push(
			bar([0.022, 0, 0.014 * s], elbow, 0.0075, '#e2dccf'),
			bar(elbow, wrist, 0.008, '#ece7dc'),
			bar(wrist, [0.122, -0.014, 0.012 * s], 0.0085, '#f1ede4'),
			bar([0.108, -0.008, 0.021 * s], [0.124, -0.014, 0.02 * s], 0.003, '#d9d2c2')
		);
		for (let k = 0; k < 3; k++) {
			const knee: V = [0.012 - k * 0.018, 0.008, (0.034 + k * 0.001) * s];
			list.push(
				bar([0.01 - k * 0.012, -0.002, 0.018 * s], knee, 0.0036, '#d6cfc0'),
				bar(knee, [knee[0] - 0.006, -0.022, 0.044 * s], 0.0032, '#c9c1b0')
			);
		}
	}
	return merged(list);
}

// A rattail: a big head and a long tail that tapers to nothing, half a metre in all.
export function rattail() {
	const profile = [
		[0.001, -0.27],
		[0.008, -0.17],
		[0.018, -0.07],
		[0.03, 0.02],
		[0.043, 0.1],
		[0.046, 0.15],
		[0.034, 0.2],
		[0.006, 0.235]
	].map(([r, y]) => new THREE.Vector2(r, y));
	const body = new THREE.LatheGeometry(profile, 10).rotateZ(-Math.PI / 2).scale(1, 1.15, 0.75);
	return merged([
		tinted(body, '#a89e8e'),
		faces(
			[
				[0.1, 0.045, 0],
				[0.06, 0.095, 0],
				[0.04, 0.035, 0]
			],
			'#847a6c'
		),
		faces(
			[
				[0.05, -0.035, 0],
				[-0.24, -0.012, 0],
				[-0.02, -0.055, 0]
			],
			'#847a6c'
		),
		tinted(new THREE.SphereGeometry(0.012, 6, 4).translate(0.175, 0.014, 0.026), '#10131a'),
		tinted(new THREE.SphereGeometry(0.012, 6, 4).translate(0.175, 0.014, -0.026), '#10131a')
	]);
}

// A ball whose faces share their corners, pushed out of round: it takes the light softly.
function lumpy(detail: number, rough: number, colour: string) {
	const ball = new THREE.IcosahedronGeometry(1, detail);
	ball.deleteAttribute('normal');
	ball.deleteAttribute('uv');
	const geometry = mergeVertices(ball);
	const p = geometry.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
		const k = 1 - rough / 2 + noise(x * 2.3, y * 2.3, z * 2.3) * rough;
		p.setXYZ(i, x * k, y * k, z * k);
	}
	geometry.computeVertexNormals();
	return tinted(geometry, colour);
}

/** A fallen block, one unit across in each half. */
export const stone = () => lumpy(1, 0.7, '#3a332b');

/** A pillow of lava, one unit in radius and height before it is scaled. */
export const pillow = () => lumpy(2, 0.14, '#2a2622');

/** The rusted colonisation experiment: a small round cage, its rods and rings. */
export function experiment() {
	const list: THREE.BufferGeometry[] = [];
	for (const y of [-0.15, -0.02, 0.13]) {
		list.push(
			tinted(
				new THREE.TorusGeometry(0.11, 0.012, 5, 16).rotateX(Math.PI / 2).translate(0, y, 0),
				'#8a4420'
			)
		);
	}
	for (let i = 0; i < 6; i++) {
		const a = (i / 6) * Math.PI * 2;
		list.push(
			bar(
				[Math.cos(a) * 0.11, -0.16, Math.sin(a) * 0.11],
				[Math.cos(a) * 0.11, 0.14, Math.sin(a) * 0.11],
				0.009,
				'#713617'
			)
		);
	}
	list.push(tinted(new THREE.TorusGeometry(0.06, 0.01, 5, 12).translate(0, 0.19, 0), '#9a5126'));
	return merged(list);
}

// A shape whose colour and surface vary a little from point to point; `paint` says how much lighter or
// darker each point is.
function worked(
	geometry: THREE.BufferGeometry,
	colour: string,
	rough: number,
	paint: (x: number, y: number, z: number) => number
) {
	const out = tinted(geometry, colour);
	const p = out.attributes.position;
	const c = out.attributes.tint;
	for (let i = 0; i < p.count; i++) {
		const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
		const k = (noise(x * 23, y * 23, z * 23) - 0.5) * rough;
		p.setXYZ(i, x + k, y + k * 0.7, z - k);
		const shade = paint(x, y, z);
		c.setXYZ(i, c.getX(i) * shade, c.getY(i) * shade, c.getZ(i) * shade);
	}
	return out;
}

/** Whale vertebrae, hardly eaten: broad, slightly dished bodies with short broken processes, pale, the
 * spongy bone showing only on their ends, half sunk. */
export function bone() {
	const random = seeded(71);
	const list: THREE.BufferGeometry[] = [];
	// The broad face of the vertebra that lies on it, and the way out of that face.
	const seat = { at: new THREE.Vector3(), normal: new THREE.Vector3(0, 1, 0) };
	// One end from the middle out to its rim, finely stepped so that its pits show.
	const face: [number, number][] = Array.from({ length: 11 }, (_, i) => [
		0.001 + i * 0.012,
		0.045 + Math.max(0, i - 4) ** 2 * 0.0006
	]);
	face.push([0.15, 0.078], [0.17, 0.068]);
	const profile = [
		...face.map(([r, y]) => [r, -y]),
		[0.155, -0.045],
		[0.145, 0],
		[0.155, 0.045],
		...[...face].reverse()
	].map(([r, y]) => new THREE.Vector2(r, y));
	for (let k = 0; k < 3; k++) {
		const turn = (random() - 0.5) * 0.7;
		const lean = (random() - 0.5) * 0.4;
		const lathe = new THREE.LatheGeometry(profile, 56);
		// Pitted within the rim of each end, smooth elsewhere.
		const body = worked(lathe, '#7a715c', 0.003, (x, y, z) =>
			Math.hypot(x, z) < 0.135 && noise(x * 75, y * 75, z * 75) > 0.55
				? 0.55
				: 0.95 + 0.1 * noise(x * 9, y * 9, z * 9)
		);
		const tip = (k ? Math.PI / 2 : 0.3) + lean;
		body.rotateZ(tip);
		const parts = [body];
		// Broken off short and ragged.
		for (const [dy, dz, long] of [
			[0.17, 0, 0.14],
			[0.03, 0.19, 0.12],
			[0.02, -0.19, 0.08]
		]) {
			const stub = new THREE.CylinderGeometry(0.022, 0.045, long, 9, 4).scale(1.3, 1, 0.55);
			const out = worked(stub, '#6f6651', 0.016, (x, y) => (y > long / 2 - 0.006 ? 0.55 : 1));
			out.rotateX(Math.atan2(dz, dy)).translate(0, dy * 0.9, dz * 0.9);
			// The processes of the one on its face lie round it, not up out of it.
			if (!k) out.rotateZ(tip - Math.PI / 2);
			parts.push(out);
		}
		const one = mergeGeometries(parts);
		// No two alike: the second smaller, the third with its rim broken away on one side.
		const size = [1.08, 0.84, 0.97][k];
		one.scale(size, size, size);
		if (k === 2) {
			const p = one.attributes.position;
			for (let i = 0; i < p.count; i++) {
				const y = p.getY(i);
				const z = p.getZ(i);
				const lost = Math.max(0, y * 0.6 + z - 0.07);
				p.setXYZ(i, p.getX(i), y - lost * 0.5, z - lost * 0.85);
			}
			one.computeVertexNormals();
		}
		const to = new THREE.Vector3(
			(k - 1) * 0.24 + random() * 0.04,
			0.11 + random() * 0.02,
			random() * 0.14 - 0.07
		);
		one.rotateY(turn).translate(to.x, to.y, to.z);
		if (!k) {
			const up = new THREE.Vector3(0, 1, 0);
			seat.normal
				.set(0, 1, 0)
				.applyAxisAngle(new THREE.Vector3(0, 0, 1), tip)
				.applyAxisAngle(up, turn);
			// The middle of its face, 4.6 cm out from the middle of the bone.
			seat.at
				.copy(seat.normal)
				.multiplyScalar(0.046 * size)
				.add(to);
		}
		stain(one);
		list.push(one);
	}
	const whole = merged(list);
	whole.userData.seat = seat;
	return whole;
}

/** Old bone is not clean: brown-grey stains, and a dusting of mud on its lower half. */
function stain(geometry: THREE.BufferGeometry) {
	const p = geometry.attributes.position;
	const c = geometry.attributes.tint;
	const colour = new THREE.Color();
	const grime = new THREE.Color('#4a3f30');
	const mud = new THREE.Color('#3f3a31');
	for (let i = 0; i < p.count; i++) {
		const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
		const patch = noise(x * 14, y * 14, z * 14) * 0.65 + noise(x * 41, y * 41, z * 41) * 0.35;
		colour.setRGB(c.getX(i), c.getY(i), c.getZ(i));
		colour.lerp(grime, Math.min(0.85, Math.max(0, (patch - 0.4) * 3.2)));
		colour.lerp(mud, Math.min(0.9, Math.max(0, (0.13 - y) * 11)));
		c.setXYZ(i, colour.r, colour.g, colour.b);
	}
}

/** The sunk wood: sawn blocks and a length of log, brown, with long grain, pale sawn ends and the round
 * holes of what bores into it. */
export function wood() {
	const random = seeded(73);
	const list: THREE.BufferGeometry[] = [];
	// Streaks along the length, rings on the ends; `half` is where the saw went through.
	const grained = (geometry: THREE.BufferGeometry, colour: string, half: number, rough: number) =>
		worked(geometry, colour, rough, (x, y, z) => {
			if (Math.abs(x) > half - 0.004) return 1.5 + 0.45 * Math.sin(Math.hypot(y, z) * 330);
			return (
				1 +
				0.55 * (noise(x * 4, y * 75, z * 75) - 0.5) +
				0.25 * Math.sin((y - z) * 210 + noise(x * 3, y * 9, z * 9) * 6)
			);
		});
	for (const [x, y, z, turn] of [
		[0, 0.05, -0.11, 0.1],
		[0.05, 0.05, 0.1, -0.22]
	]) {
		const long = 0.62 + random() * 0.08;
		const block = grained(
			new THREE.BoxGeometry(long, 0.15, 0.16, 56, 12, 12),
			'#8c5432',
			long / 2,
			0.004
		);
		list.push(block.rotateY(turn).translate(x, y, z));
	}
	const log = grained(
		new THREE.CylinderGeometry(0.1, 0.11, 0.74, 28, 56).rotateZ(Math.PI / 2),
		'#774426',
		0.37,
		0.012
	);
	list.push(log.rotateY(0.45).translate(-0.02, 0.18, 0));
	return merged(list);
}

/** The steel plates she drops to rise. */
export function plates() {
	const list: THREE.BufferGeometry[] = [];
	for (const s of [-1, 1]) {
		for (let k = 0; k < 4; k++) {
			list.push(
				tinted(
					new THREE.BoxGeometry(0.42, 0.045, 0.3)
						.rotateY(k * 0.09 * s)
						.translate(k * 0.012, 0.025 + k * 0.047, s * 0.55),
					k % 2 ? '#4a3a31' : '#3c332e'
				)
			);
		}
	}
	return merged(list);
}

/** The stake and weight the marker's plate stands on. */
export function stake() {
	return merged([
		tinted(new THREE.BoxGeometry(0.12, 0.05, 0.12).translate(0, 0.025, 0), '#55514a'),
		bar([0, 0, 0], [0, 0.34, 0], 0.01, '#8d8d88')
	]);
}

/** A lidded box of the kind samples go into. */
export function box() {
	return merged([
		tinted(new THREE.BoxGeometry(0.44, 0.24, 0.3), '#9a9d96'),
		tinted(new THREE.BoxGeometry(0.47, 0.035, 0.33).translate(0, 0.137, 0), '#c4c6bd')
	]);
}

/** Points on what faces up in a shape: where something small sits on it, not in it or over it. */
export function onTop(geometry: THREE.BufferGeometry, count: number, seed: number): V[] {
	const random = seeded(seed);
	const p = geometry.attributes.position;
	const triangle = new THREE.Triangle();
	const normal = new THREE.Vector3();
	const up: number[] = [];
	const areas: number[] = [];
	let all = 0;
	for (let i = 0; i + 2 < p.count; i += 3) {
		triangle.a.fromBufferAttribute(p, i);
		triangle.b.fromBufferAttribute(p, i + 1);
		triangle.c.fromBufferAttribute(p, i + 2);
		if (triangle.getNormal(normal).y < 0.4) continue;
		all += triangle.getArea();
		up.push(i);
		areas.push(all);
	}
	const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
	return Array.from({ length: count }, () => {
		const at = random() * all;
		const i = up[areas.findIndex((sum) => sum >= at)];
		let [u, v] = [random(), random()];
		if (u + v > 1) [u, v] = [1 - u, 1 - v];
		a.fromBufferAttribute(p, i);
		b.fromBufferAttribute(p, i + 1).sub(a);
		c.fromBufferAttribute(p, i + 2).sub(a);
		a.addScaledVector(b, u).addScaledVector(c, v);
		return [a.x, a.y, a.z];
	});
}

/** A small white amphipod: a curled grain some 7 mm long. */
export const amphipod = () =>
	tinted(new THREE.OctahedronGeometry(1, 0).scale(0.0038, 0.0026, 0.0026), '#e8e6dc');
