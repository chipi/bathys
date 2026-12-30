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

// A shrimp lies along x, head forward, its back up; one unit is a metre, and it is 4 cm long.
export function shrimp() {
	const head: V = [0.022, 0, 0];
	const tail: V = [-0.019, -0.002, 0];
	const ring = (x: number, r: number): V[] => [
		[x, r, 0],
		[x, 0, r * 0.75],
		[x, -r * 0.7, 0],
		[x, 0, -r * 0.75]
	];
	const front = ring(0.008, 0.008);
	const back = ring(-0.007, 0.0052);
	const body: V[] = [];
	const rear: V[] = [];
	for (let i = 0; i < 4; i++) {
		const j = (i + 1) % 4;
		body.push(head, front[i], front[j], front[i], back[i], back[j], front[i], back[j], front[j]);
		rear.push(back[i], tail, back[j]);
	}
	return merged([
		faces(body, '#cdc7b8'),
		faces(rear, '#bfb3a2'),
		// The pale patch on the back that senses light.
		flat(
			[0.011, 0.0085, 0],
			[0.003, 0.0083, 0.004],
			[-0.004, 0.0066, 0],
			[0.003, 0.0083, -0.004],
			'#f7f3e4'
		),
		// The dark of the gut, seen through.
		faces(
			[
				[0.006, 0.0075, 0.0022],
				[-0.005, 0.0055, 0],
				[0.006, 0.0075, -0.0022]
			],
			'#8e6f58'
		),
		flat(tail, [-0.027, -0.003, 0.006], [-0.025, -0.003, 0], [-0.027, -0.003, -0.006], '#d8d0c0'),
		faces(
			[
				[0.02, 0.002, 0.0015],
				[0.038, 0.007, 0.012],
				[0.022, 0.0015, 0.0022]
			],
			'#d9d3c4'
		),
		faces(
			[
				[0.02, 0.002, -0.0015],
				[0.038, 0.007, -0.012],
				[0.022, 0.0015, -0.0022]
			],
			'#d9d3c4'
		),
		...[-1, 1].flatMap((side) =>
			[0.008, 0, -0.007].map((x) =>
				faces(
					[
						[x, -0.003, 0.004 * side],
						[x + 0.003, -0.011, 0.012 * side],
						[x - 0.003, -0.003, 0.004 * side]
					],
					'#c6bca9'
				)
			)
		)
	]);
}

/** Two crossed flat shapes, for the swarm on the walls further off. */
export function shrimpFar() {
	const at = (u: V, colour: string) =>
		flat([0.021, 0, 0], u, [-0.022, 0, 0], [-u[0], -u[1], -u[2]], colour);
	return merged([at([0, 0.0085, 0], '#cbc5b6'), at([0, 0, 0.008], '#e6e1d2')]);
}

// Base at the origin, a crown about 9 cm across.
export function anemone() {
	const random = seeded(61);
	const list = [
		tinted(
			new THREE.CylinderGeometry(0.019, 0.024, 0.045, 10, 1, true).translate(0, 0.0225, 0),
			'#c99c86'
		),
		tinted(
			new THREE.CircleGeometry(0.019, 10).rotateX(-Math.PI / 2).translate(0, 0.045, 0),
			'#d8b7a2'
		)
	];
	for (let i = 0; i < 18; i++) {
		const a = (i / 18) * Math.PI * 2 + random() * 0.2;
		const long = 0.028 + random() * 0.02;
		const lift = 0.35 + (i % 2) * 0.55 + random() * 0.2;
		const out = (r: number, y: number, side: number): V => [
			Math.cos(a) * r - Math.sin(a) * side,
			y,
			Math.sin(a) * r + Math.cos(a) * side
		];
		const mid = 0.016 + long * 0.55;
		const high = 0.045 + long * lift * 0.6;
		const end = out(0.016 + long, high - long * 0.12 * random(), 0);
		list.push(
			flat(
				out(0.016, 0.045, 0.0028),
				out(mid, high, 0.0018),
				out(mid, high, -0.0018),
				out(0.016, 0.045, -0.0028),
				'#e9e7e0'
			),
			faces([out(mid, high, 0.0018), end, out(mid, high, -0.0018)], '#f0eee8')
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

/** Whale vertebrae, barely eaten. */
export function bone() {
	const random = seeded(71);
	const list: THREE.BufferGeometry[] = [];
	for (let k = 0; k < 3; k++) {
		const x = (k - 1) * 0.19 + random() * 0.03;
		const z = random() * 0.06;
		list.push(
			tinted(
				new THREE.CylinderGeometry(0.105, 0.115, 0.13, 14)
					.rotateZ(Math.PI / 2)
					.translate(x, 0.11, z),
				'#cabf9f'
			)
		);
		for (const s of [-1, 1]) {
			list.push(bar([x, 0.11, z], [x + 0.02, 0.06, z + 0.23 * s], 0.028, '#c3b795'));
		}
		list.push(bar([x, 0.18, z], [x - 0.03, 0.32, z], 0.026, '#beb291'));
	}
	return merged(list);
}

/** The sunk wood: a few short timbers, four months down and whole. */
export function wood() {
	const random = seeded(73);
	const list = [0, 1, 2, 3].map((k) =>
		tinted(
			new THREE.BoxGeometry(0.62, 0.09, 0.11)
				.rotateY((random() - 0.5) * 0.25)
				.translate(random() * 0.05, 0.045 + Math.floor(k / 2) * 0.092, ((k % 2) - 0.5) * 0.13),
			k % 2 ? '#6e4d2d' : '#5d4026'
		)
	);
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
