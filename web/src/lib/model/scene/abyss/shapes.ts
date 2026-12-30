// The animals and the things on the floor, as plain shapes in metres with their own colours. No
// lettering but the marker's number, and nothing taken from a picture.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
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
		for (let i = 0; i < 4; i++) {
			const j = (i + 1) % 4;
			(i === 0 || i === 3 ? back : belly).push(a[i], b[i], b[j], a[i], b[j], a[j]);
		}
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
						[x + 0.004, -0.011, 0.01 * side],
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

// Base at the origin: a column, and a crown of tentacles about 11 cm across.
export function anemone() {
	const random = seeded(61);
	const column = [
		[0.026, 0],
		[0.02, 0.014],
		[0.017, 0.045],
		[0.021, 0.068]
	].map(([r, y]) => new THREE.Vector2(r, y));
	const list = [
		tinted(new THREE.LatheGeometry(column, 9), '#b98a74'),
		tinted(
			new THREE.CircleGeometry(0.021, 9).rotateX(-Math.PI / 2).translate(0, 0.068, 0),
			'#c9a491'
		)
	];
	for (let i = 0; i < 18; i++) {
		const a = (i / 18) * Math.PI * 2 + random() * 0.2;
		const long = 0.034 + random() * 0.022;
		const lift = 0.25 + (i % 2) * 0.6 + random() * 0.2;
		const out = (r: number, y: number, side: number): V => [
			Math.cos(a) * r - Math.sin(a) * side,
			y,
			Math.sin(a) * r + Math.cos(a) * side
		];
		const mid = 0.018 + long * 0.55;
		const high = 0.068 + long * lift * 0.6;
		const end = out(0.018 + long, high - long * (0.1 + 0.25 * random()), 0);
		list.push(
			flat(
				out(0.018, 0.068, 0.0038),
				out(mid, high, 0.0027),
				out(mid, high, -0.0027),
				out(0.018, 0.068, -0.0038),
				'#d9d7d0'
			),
			faces([out(mid, high, 0.0027), end, out(mid, high, -0.0027)], '#eceae4')
		);
	}
	return merged(list);
}

// A low turret, 15 mm long.
export function snail() {
	return merged([
		tinted(new THREE.ConeGeometry(0.0075, 0.006, 7, 1, true).translate(0, 0.003, 0), '#3b2c17'),
		tinted(
			new THREE.ConeGeometry(0.0045, 0.008, 6, 1, true).translate(-0.001, 0.0075, 0),
			'#6d4a1e'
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

// A squat lobster, about 11 cm with its claws out, its body standing just off the rock.
export function lobster() {
	const list = [
		tinted(new THREE.IcosahedronGeometry(0.022, 0).scale(1.3, 0.62, 1), '#e7e2d6'),
		tinted(new THREE.BoxGeometry(0.024, 0.008, 0.026).translate(-0.033, -0.006, 0), '#d9d3c5')
	];
	for (const s of [-1, 1]) {
		const elbow: V = [0.05, 0.012, 0.03 * s];
		list.push(
			bar([0.018, 0, 0.012 * s], elbow, 0.0045, '#ded8ca'),
			bar(elbow, [0.078, -0.01, 0.018 * s], 0.0048, '#e9e4d8'),
			bar([0.078, -0.01, 0.018 * s], [0.098, -0.014, 0.01 * s], 0.0028, '#f0ece2')
		);
		for (let k = 0; k < 3; k++) {
			const knee: V = [0.016 - k * 0.022, 0.018, (0.04 + k * 0.002) * s];
			list.push(
				bar([0.006 - k * 0.012, 0, 0.016 * s], knee, 0.0026, '#d6cfc0'),
				bar(knee, [knee[0] - 0.008, -0.022, 0.058 * s], 0.0022, '#cfc7b6')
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
		tinted(body, '#6d655b'),
		faces(
			[
				[0.1, 0.045, 0],
				[0.06, 0.095, 0],
				[0.04, 0.035, 0]
			],
			'#4f483f'
		),
		faces(
			[
				[0.05, -0.035, 0],
				[-0.24, -0.012, 0],
				[-0.02, -0.055, 0]
			],
			'#4f483f'
		),
		tinted(new THREE.SphereGeometry(0.012, 6, 4).translate(0.175, 0.014, 0.026), '#10131a'),
		tinted(new THREE.SphereGeometry(0.012, 6, 4).translate(0.175, 0.014, -0.026), '#10131a')
	]);
}

/** A fallen block: a rough stone, one unit across in each half. */
export function stone() {
	const geometry = new THREE.IcosahedronGeometry(1, 0);
	const p = geometry.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
		const k = 0.7 + noise(x * 2.3, y * 2.3, z * 2.3) * 0.6;
		p.setXYZ(i, x * k, y * k, z * k);
	}
	geometry.computeVertexNormals();
	return tinted(geometry, '#3a332b');
}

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

// Roughens a shape and dirties it: every point pushed a little, its colour mottled.
function weathered(geometry: THREE.BufferGeometry, colour: string, dirt: string, rough: number) {
	const out = tinted(geometry, colour);
	const p = out.attributes.position;
	const c = out.attributes.tint;
	const base = new THREE.Color(colour);
	const soil = new THREE.Color(dirt);
	const mixed = new THREE.Color();
	for (let i = 0; i < p.count; i++) {
		const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
		const k = (noise(x * 37, y * 37, z * 37) - 0.5) * rough;
		p.setXYZ(i, x + k, y + k * 0.7, z - k);
		mixed
			.copy(base)
			.lerp(soil, Math.min(1, Math.max(0, (noise(x * 21, y * 21, z * 21) - 0.42) * 4)));
		c.setXYZ(i, mixed.r, mixed.g, mixed.b);
	}
	out.computeVertexNormals();
	return out;
}

/** Whale vertebrae, hardly eaten: broad, slightly dished bodies with short broken processes, grey and
 * dirty, half sunk. */
export function bone() {
	const random = seeded(71);
	const list: THREE.BufferGeometry[] = [];
	const profile = [
		[0, -0.045],
		[0.09, -0.052],
		[0.15, -0.075],
		[0.172, -0.06],
		[0.15, -0.02],
		[0.148, 0.02],
		[0.172, 0.06],
		[0.15, 0.075],
		[0.09, 0.052],
		[0, 0.045]
	].map(([r, y]) => new THREE.Vector2(r, y));
	for (let k = 0; k < 3; k++) {
		const turn = (random() - 0.5) * 0.7;
		const lean = (random() - 0.5) * 0.45;
		// The first lies on its face, the others lean against the mud.
		const body = new THREE.LatheGeometry(profile, 26).rotateZ((k ? Math.PI / 2 : 0.25) + lean);
		const parts = [weathered(body, '#8a836f', '#423c30', 0.016)];
		// Broken off short and ragged.
		for (const [dy, dz, long] of [
			[0.17, 0, 0.14],
			[0.03, 0.2, 0.13],
			[0.02, -0.2, 0.08]
		]) {
			const stub = new THREE.CylinderGeometry(0.022, 0.042, long, 7, 3).scale(1.3, 1, 0.55);
			stub.rotateX(Math.atan2(dz, dy)).translate(0, dy * 0.9, dz * 0.9);
			parts.push(weathered(stub, '#827b68', '#3d382d', 0.026));
		}
		const one = mergeGeometries(parts);
		one
			.rotateY(turn)
			.translate((k - 1) * 0.24 + random() * 0.04, 0.11 + random() * 0.02, random() * 0.14 - 0.07);
		list.push(one);
	}
	return merged(list);
}

/** The sunk wood: sawn blocks and a length of log, brown-grey, grained and bored, four months down. */
export function wood() {
	const random = seeded(73);
	const list: THREE.BufferGeometry[] = [];
	const grained = (geometry: THREE.BufferGeometry, along: 'x', ends: number) => {
		const out = weathered(geometry, '#7a5b44', '#453a30', 0.007);
		const p = out.attributes.position;
		const c = out.attributes.tint;
		for (let i = 0; i < p.count; i++) {
			const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
			const sawn = Math.abs(x) > ends - 0.012;
			// Rings on the sawn ends, streaks along the length; dark holes here and there.
			const line = sawn
				? Math.sin(Math.hypot(y, z) * 420)
				: Math.sin((y + z) * 260 + noise(x * 6, y * 40, z * 40) * 7);
			const hole = noise(x * 70, y * 70, z * 70) > 0.77 ? 0.25 : 1;
			const k = (1 + 0.3 * line) * hole * (sawn ? 1.35 : 1);
			c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k);
		}
		return out;
	};
	for (const [x, y, z, turn] of [
		[0, 0.05, -0.1, 0.1],
		[0.05, 0.05, 0.09, -0.22]
	]) {
		const block = new THREE.BoxGeometry(0.62 + random() * 0.08, 0.15, 0.16, 48, 10, 10);
		list.push(
			grained(block, 'x', block.parameters.width / 2)
				.rotateY(turn)
				.translate(x, y, z)
		);
	}
	const log = new THREE.CylinderGeometry(0.1, 0.11, 0.74, 22, 48).rotateZ(Math.PI / 2);
	list.push(grained(log, 'x', 0.37).rotateY(0.45).translate(-0.02, 0.17, 0));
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
