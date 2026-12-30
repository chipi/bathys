// What lives round the village. Which animals the accounts name and which are our choice the page says; the
// shapes are simplified and the places are ours. Sizes are each kind's own, in metres.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Life } from '#lib/site/types.ts';
import { nearest, underwater, type Ground } from './reef.ts';
import { noise, seeded } from './noise.ts';

type V = THREE.Vector3;
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// Colours each point of a shape by where it stands on the animal.
function paint(
	geometry: THREE.BufferGeometry,
	colour: (x: number, y: number, z: number) => string
) {
	const out = geometry.index ? geometry.toNonIndexed() : geometry;
	out.deleteAttribute('uv');
	const P = out.attributes.position;
	const all = new Float32Array(P.count * 3);
	const c = new THREE.Color();
	for (let i = 0; i < P.count; i++) {
		c.set(colour(P.getX(i), P.getY(i), P.getZ(i))).toArray(all, i * 3);
	}
	out.setAttribute('color', new THREE.BufferAttribute(all, 3));
	return out;
}

function flat(points: number[]) {
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
	g.computeVertexNormals();
	return g;
}

interface Body {
	tall: number;
	wide: number;
	// How many points round and along the body.
	round?: number;
	// The tail's fork: how far its tips reach above and below, and how deep it is cut.
	tail?: number;
	fin?: number;
}

// A fish of length 1 looking along +x: a body drawn to the tail, a forked tail, a fin above and one below.
function fish({ tall, wide, round = 10, tail = 0.42, fin = 0.68 }: Body) {
	const body = new THREE.SphereGeometry(0.5, round, Math.max(5, Math.round(round * 0.7)));
	const P = body.attributes.position;
	for (let i = 0; i < P.count; i++) {
		const x = P.getX(i);
		const taper = x < 0 ? 1 + x * 1.5 : 1;
		P.setXYZ(
			i,
			x * 0.84 + 0.08,
			P.getY(i) * tall * Math.max(0.18, taper),
			P.getZ(i) * wide * Math.max(0.12, taper)
		);
	}
	body.computeVertexNormals();
	const t = tall * tail;
	const parts = [
		body,
		flat([-0.3, 0, 0, -0.5, t, 0, -0.42, 0, 0, -0.3, 0, 0, -0.42, 0, 0, -0.5, -t, 0]),
		flat([0.2, tall * 0.4, 0, -0.18, tall * fin, 0, -0.24, tall * 0.24, 0]),
		flat([0.06, -tall * 0.42, 0, -0.22, -tall * 0.24, 0, -0.16, -tall * fin * 0.9, 0])
	];
	return mergeGeometries(
		parts.map((g) => {
			const out = g.index ? g.toNonIndexed() : g;
			out.deleteAttribute('uv');
			return out;
		})
	);
}

// Two eyes, a little proud of the head.
function eyes(x: number, y: number, z: number, r: number) {
	return [-1, 1].map((s) => new THREE.OctahedronGeometry(r, 1).translate(x, y, z * s));
}

function joined(list: THREE.BufferGeometry[]) {
	return mergeGeometries(
		list.map((g) => {
			const out = g.index ? g.toNonIndexed() : g;
			out.deleteAttribute('uv');
			return out;
		})
	);
}

const dark = '#0c1014';

// Colours each face as a whole, so that bars and blotches have clean edges.
function paintFaces(
	geometry: THREE.BufferGeometry,
	colour: (x: number, y: number, z: number, face: number) => string
) {
	const out = geometry.index ? geometry.toNonIndexed() : geometry;
	out.deleteAttribute('uv');
	const P = out.attributes.position;
	const all = new Float32Array(P.count * 3);
	const c = new THREE.Color();
	for (let i = 0; i < P.count; i += 3) {
		const [x, y, z] = [0, 1, 2].map(
			(k) => (P.getComponent(i, k) + P.getComponent(i + 1, k) + P.getComponent(i + 2, k)) / 3
		);
		c.set(colour(x, y, z, i / 3));
		for (let k = 0; k < 3; k++) c.toArray(all, (i + k) * 3);
	}
	out.setAttribute('color', new THREE.BufferAttribute(all, 3));
	return out;
}

// A round body drawn through rings: `rings` give x, the half height and the middle's height, and `wide`
// the share of the height it is across. A lean slants each ring, and with it the bars painted along them.
function loft(rings: [number, number, number][], wide: number, around: number, lean = 0) {
	const points: number[] = [];
	const index: number[] = [];
	for (const [x, h, y] of rings) {
		for (let j = 0; j <= around; j++) {
			const a = (j / around) * Math.PI * 2;
			points.push(x + lean * Math.sin(a) * h, y + Math.sin(a) * h, Math.cos(a) * h * wide);
		}
	}
	for (let i = 0; i < rings.length - 1; i++) {
		for (let j = 0; j < around; j++) {
			const a = i * (around + 1) + j;
			const b = a + around + 1;
			index.push(a, b, a + 1, a + 1, b, b + 1);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
	g.setIndex(index);
	g.computeVertexNormals();
	return g;
}

// The rings of a body between its given sections, `count` of them evenly from the first to the last.
function rings(sections: [number, number, number][], count: number): [number, number, number][] {
	const [from, to] = [sections[0][0], sections[sections.length - 1][0]];
	return Array.from({ length: count + 1 }, (_, i) => {
		const x = from + ((to - from) * i) / count;
		let k = 1;
		while (k < sections.length - 1 && sections[k][0] < x) k++;
		const [a, b] = [sections[k - 1], sections[k]];
		const share = THREE.MathUtils.clamp((x - a[0]) / (b[0] - a[0]), 0, 1);
		return [x, a[1] + (b[1] - a[1]) * share, a[2] + (b[2] - a[2]) * share];
	});
}

// A great barracuda: the long pointed head with the lower jaw jutting, two back fins far apart, a
// large eye, dark bars aslant on the upper half and a black forked tail with white tips.
function barracuda() {
	const around = 14;
	const body = loft(
		rings(
			[
				[-0.4, 0.022, 0],
				[-0.3, 0.033, 0],
				[-0.14, 0.062, 0],
				[0.04, 0.072, 0],
				[0.18, 0.068, 0],
				[0.28, 0.056, 0.002],
				[0.34, 0.043, 0.005],
				[0.43, 0.022, 0.006],
				[0.5, 0.003, 0.006]
			],
			48
		),
		0.62,
		around,
		0.55
	);
	const silver = paintFaces(body, (x, y, z, face) => {
		const column = Math.floor(face / (around * 2));
		const barred = x > -0.34 && x < 0.2 && y > 0.002 && column % 3 === 0;
		if (barred) return '#1f2a33';
		return y > 0.038 ? '#4f6675' : y > 0.008 ? '#8fa2ad' : '#d5dee2';
	});
	const jaw = loft(
		[
			[0.27, 0.022, -0.04],
			[0.38, 0.02, -0.028],
			[0.47, 0.012, -0.018],
			[0.545, 0.002, -0.008]
		],
		0.7,
		8
	);
	const fins = [
		flat([0.11, 0.062, 0, 0.05, 0.145, 0, 0.01, 0.068, 0]),
		flat([-0.17, 0.052, 0, -0.23, 0.11, 0, -0.27, 0.036, 0]),
		flat([-0.19, -0.05, 0, -0.27, -0.034, 0, -0.25, -0.102, 0]),
		flat([0.21, -0.02, 0.043, 0.13, -0.035, 0.066, 0.15, -0.01, 0.046]),
		flat([0.21, -0.02, -0.043, 0.15, -0.01, -0.046, 0.13, -0.035, -0.066])
	];
	const tail: THREE.BufferGeometry[] = [];
	for (const s of [1, -1]) {
		const [a, b, c] = [v(-0.39, 0.022 * s, 0), v(-0.53, 0.135 * s, 0), v(-0.45, 0, 0)];
		const p = a.clone().lerp(b, 0.68);
		const q = c.clone().lerp(b, 0.68);
		const tri = (...list: V[]) => flat(list.flatMap((u) => u.toArray()));
		tail.push(
			paint(joined([tri(a, p, q), tri(a, q, c)]), () => '#11161c'),
			paint(tri(p, b, q), () => '#f2f5f4')
		);
	}
	tail.push(paint(flat([-0.39, 0.022, 0, -0.45, 0, 0, -0.39, -0.022, 0]), () => '#11161c'));
	const eye = [-1, 1].flatMap((s) => [
		paint(
			new THREE.OctahedronGeometry(0.017, 1).translate(0.355, 0.016, 0.02 * s),
			() => '#e8e2b8'
		),
		paint(new THREE.OctahedronGeometry(0.009, 1).translate(0.36, 0.016, 0.034 * s), () => dark)
	]);
	// The mouth, a dark line from the jaw's hinge to its tip.
	const mouth = [-1, 1].map((s) =>
		paint(
			flat([0.3, -0.022, 0.03 * s, 0.49, -0.004, 0.006 * s, 0.33, -0.009, 0.029 * s]),
			() => '#232a30'
		)
	);
	return joined([
		silver,
		paint(jaw, (x, y) => (y > -0.016 ? '#6d7f8a' : '#cbd6da')),
		...fins.map((g) => paint(g, () => '#59707c')),
		...tail,
		...eye,
		...mouth
	]);
}

// A camouflage grouper (Epinephelus polyphekadion): a heavy head and wide mouth, a rounded tail, pale
// brown with small dark spots, irregular blotches and a black saddle before the tail.
function grouper() {
	const body = loft(
		rings(
			[
				[-0.36, 0.072, 0],
				[-0.24, 0.1, 0],
				[-0.05, 0.172, 0.004],
				[0.14, 0.19, 0],
				[0.28, 0.165, -0.004],
				[0.39, 0.112, -0.012],
				[0.46, 0.062, -0.018],
				[0.485, 0.012, -0.02]
			],
			34
		),
		0.56,
		20
	);
	const coat = (x: number, y: number, z: number) => {
		if (x > -0.35 && x < -0.24 && y > 0.015) return '#16100a';
		if (noise(x * 41, y * 41, z * 41) > 0.66) return '#4a3322';
		return noise(x * 9 + 7, y * 9, z * 9) > 0.62 ? '#8a6e4e' : '#cdb78e';
	};
	const lip = loft(
		[
			[0.33, 0.052, -0.085],
			[0.43, 0.036, -0.064],
			[0.515, 0.008, -0.044]
		],
		1,
		10
	);
	const tail: number[] = [];
	for (let i = 0; i < 10; i++) {
		const at = (k: number) => {
			const a = -1.15 + (k / 10) * 2.3;
			return [-0.33 - Math.cos(a) * 0.19, Math.sin(a) * 0.14, 0];
		};
		tail.push(-0.33, 0, 0, ...at(i), ...at(i + 1));
	}
	const back: number[] = [];
	for (let i = 0; i < 9; i++) {
		const x = 0.2 - i * 0.055;
		const top = i < 6 ? 0.245 - (i % 2) * 0.022 : 0.235 - (i - 6) * 0.03;
		back.push(x, 0.165, 0, x - 0.035, top - Math.max(0, i - 5) * 0.012, 0, x - 0.055, 0.155, 0);
	}
	const fins = [
		flat(tail),
		flat(back),
		flat([-0.12, -0.14, 0, -0.27, -0.09, 0, -0.24, -0.2, 0]),
		...[-1, 1].map((s) => flat([0.2, -0.05, 0.1 * s, 0.05, -0.02, 0.17 * s, 0.07, -0.13, 0.15 * s]))
	];
	const mouth = [-1, 1].map((s) =>
		paint(
			flat([0.3, -0.062, 0.085 * s, 0.49, -0.03, 0.012 * s, 0.34, -0.038, 0.086 * s]),
			() => '#2a1b12'
		)
	);
	return joined([
		paintFaces(body, coat),
		paintFaces(lip, (x, y) => (y > -0.055 ? '#8d7456' : '#a98f6c')),
		...fins.map((g) => paintFaces(g, coat)),
		...mouth,
		...[-1, 1].flatMap((s) => [
			paint(
				new THREE.OctahedronGeometry(0.036, 1).translate(0.33, 0.07, 0.072 * s),
				() => '#d8c48c'
			),
			paint(new THREE.OctahedronGeometry(0.02, 1).translate(0.34, 0.07, 0.096 * s), () => dark)
		])
	]);
}

// A giant moray's fore part, out of its hole: it leaves the rock along +x and turns towards +z, so that
// whoever looks at the wall sees its head from the side, the mouth open as it breathes.
function moray() {
	const path = new THREE.CatmullRomCurve3([
		v(-0.25, -0.02, -0.04),
		v(0.07, 0, 0),
		v(0.2, 0.07, 0.07),
		v(0.23, 0.15, 0.22),
		v(0.23, 0.175, 0.46)
	]);
	const thick: [number, number][] = [
		[0, 0.066],
		[0.55, 0.07],
		[0.75, 0.094],
		[0.85, 0.084],
		[0.93, 0.055],
		[1, 0.022]
	];
	const radius = (t: number) => {
		let k = 1;
		while (k < thick.length - 1 && thick[k][0] < t) k++;
		const [a, b] = [thick[k - 1], thick[k]];
		return a[1] + (b[1] - a[1]) * ((t - a[0]) / (b[0] - a[0]));
	};
	const tube = (curve: THREE.Curve<V>, long: number, wide: (t: number) => number) => {
		const g = new THREE.TubeGeometry(curve, long, 1, 12);
		const P = g.attributes.position;
		const p = v(0, 0, 0);
		for (let i = 0; i < P.count; i++) {
			const t = Math.floor(i / 13) / long;
			const c = curve.getPointAt(t);
			p.fromBufferAttribute(P, i).sub(c).multiplyScalar(wide(t)).add(c);
			P.setXYZ(i, p.x, p.y, p.z);
		}
		g.computeVertexNormals();
		return g;
	};
	const skin = (x: number, y: number, z: number) => {
		const n = noise(x * 30, y * 30, z * 30);
		return n > 0.6 ? '#2b2615' : n > 0.42 ? '#8a7c3f' : '#a3955a';
	};
	// The lower jaw hangs open under the head.
	const jaw = new THREE.CatmullRomCurve3([
		v(0.222, 0.105, 0.22),
		v(0.225, 0.075, 0.33),
		v(0.228, 0.06, 0.44)
	]);
	// The dark inside of the mouth, between the two jaws.
	const inside = [-1, 1].map((s) =>
		paint(
			flat([0.23 + 0.032 * s, 0.128, 0.24, 0.23 + 0.012 * s, 0.162, 0.45, 0.228, 0.08, 0.43]),
			() => '#571c1c'
		)
	);
	const crest: number[] = [];
	for (let i = 0; i < 9; i++) {
		const t = 0.2 + i * 0.065;
		const [a, b] = [path.getPointAt(t), path.getPointAt(t + 0.065)];
		crest.push(a.x, a.y + radius(t) * 0.9, a.z, b.x, b.y + radius(t + 0.065) * 0.9, b.z);
		crest.push(b.x, b.y + radius(t + 0.065) + 0.028, b.z);
	}
	const head = path.getPointAt(0.84);
	return joined([
		paintFaces(tube(path, 36, radius), skin),
		paintFaces(
			tube(jaw, 8, (t) => 0.042 - t * 0.026),
			skin
		),
		...inside,
		paintFaces(flat(crest), skin),
		// The hole it lives in.
		paint(
			new THREE.CircleGeometry(0.135, 14).rotateY(Math.PI / 2).translate(0.035, 0, 0),
			() => '#060808'
		),
		...[-1, 1].flatMap((s) => [
			paint(
				new THREE.OctahedronGeometry(0.026, 1).translate(
					head.x + 0.068 * s,
					head.y + 0.035,
					head.z
				),
				() => '#f0dc7a'
			),
			paint(
				new THREE.OctahedronGeometry(0.012, 1).translate(head.x + 0.09 * s, head.y + 0.036, head.z),
				() => dark
			)
		])
	]);
}

// Clusters of eggs, like small bunches of grapes, in a shallow hollow dug in the sand.
function eggs(random: () => number) {
	// A shallow bowl in the sand itself: the sand's own colour, a little shaded within, with no lip.
	const dish = new THREE.LatheGeometry(
		[0.001, 0.07, 0.12, 0.17, 0.22, 0.27, 0.32].map(
			(r) => new THREE.Vector2(r, r > 0.3 ? 0.002 : 0.006)
		),
		26
	);
	const out = [
		paint(dish, (x, y, z) => {
			// Deepest in the middle, by its shade alone.
			const r = Math.hypot(x, z);
			return r < 0.09 ? '#77705a' : r < 0.14 ? '#857d64' : r < 0.2 ? '#938a6e' : '#a29a7c';
		})
	];
	for (let i = 0; i < 6; i++) {
		const a = (i / 6) * Math.PI * 2 + random() * 0.7;
		const r = i ? 0.075 + random() * 0.045 : 0;
		const tint = i % 2 ? '#a4636b' : '#b9807d';
		for (let k = 0; k < 13; k++) {
			const up = random();
			const wide = 0.027 * (1 - up * 0.6) * Math.sqrt(random());
			const round = random() * Math.PI * 2;
			out.push(
				paint(
					new THREE.IcosahedronGeometry(0.0105, 0).translate(
						Math.cos(a) * r + Math.cos(round) * wide,
						0.014 + up * 0.028,
						Math.sin(a) * r + Math.sin(round) * wide
					),
					() => tint
				)
			);
		}
	}
	return joined(out);
}

// Each kind's shape and paint, for every one of its school.
function make(kind: Life['kind'], random: () => number): THREE.BufferGeometry {
	const eyed = (
		body: THREE.BufferGeometry,
		at: [number, number, number, number],
		colour: (x: number, y: number, z: number) => string,
		eye = dark
	) => joined([paint(body, colour), ...eyes(...at).map((g) => paint(g, () => eye))]);
	switch (kind) {
		// Silver-blue with black tips to the tail: the Suez fusilier.
		case 'fusilier':
			return eyed(
				fish({ tall: 0.26, wide: 0.12, round: 7, tail: 0.6, fin: 0.56 }),
				[0.34, 0.02, 0.045, 0.028],
				(x, y) => (x < -0.4 ? dark : y > 0.05 ? '#3f79b8' : '#b8cbd8')
			);
		// Sea goldies: orange females, and here and there a purple-pink male.
		case 'goldie':
			return eyed(
				fish({ tall: 0.36, wide: 0.15, round: 7, tail: 0.55 }),
				[0.32, 0.05, 0.06, 0.035],
				(x, y) => (y < -0.06 ? '#f4b96a' : '#e8742c')
			);
		case 'butterflyfish':
			// Yellow, deep-bodied, with a blue-grey patch round the eye: the masked butterflyfish.
			return eyed(
				fish({ tall: 0.66, wide: 0.13, round: 12, tail: 0.3, fin: 0.62 }),
				[0.33, 0.06, 0.055, 0.03],
				(x, y) =>
					x > 0.2 && x < 0.42 && y > -0.06 && y < 0.2 ? '#4d6485' : x > 0.45 ? '#e9d37a' : '#f2c21c'
			);
		// Red with a big eye: a soldierfish.
		case 'soldierfish':
			return eyed(fish({ tall: 0.44, wide: 0.17, round: 9 }), [0.3, 0.05, 0.072, 0.075], (x, y) =>
				y < -0.1 ? '#d87468' : Math.abs(((y * 40) % 2) - 1) > 0.7 ? '#8e2620' : '#c23c30'
			);
		case 'sardine':
			return eyed(
				fish({ tall: 0.2, wide: 0.1, round: 6, fin: 0.5 }),
				[0.36, 0.02, 0.04, 0.025],
				(x, y) => (y > 0.035 ? '#5f7f95' : '#cfdbe0')
			);
		// A parrotfish with the bump on its forehead, dark grey-green, its beak pale.
		case 'sleeper': {
			const bump = new THREE.SphereGeometry(0.14, 10, 8).translate(0.33, 0.11, 0);
			const body = joined([fish({ tall: 0.42, wide: 0.24, round: 12, tail: 0.5 }), bump]);
			return eyed(body, [0.36, 0.06, 0.1, 0.022], (x, y, z) =>
				x > 0.44 && y < 0.02
					? '#a9bcae'
					: noise(x * 22, y * 22, z * 22) > 0.6
						? '#4f6b5c'
						: '#38503f'
			);
		}
		case 'trigger':
			return eyed(
				fish({ tall: 0.58, wide: 0.19, round: 14, tail: 0.3 }),
				[0.24, 0.13, 0.085, 0.032],
				(x, y, z) => {
					if (x > 0.36 && Math.abs(y) < 0.05) return '#d8b36a';
					const bar = x > 0.12 && x < 0.34 && y > -0.04 - x * 0.2;
					return bar ? '#33493a' : noise(x * 30, y * 30, z * 30) > 0.62 ? '#8a9a5c' : '#5f7750';
				}
			);
		case 'barracuda':
			return barracuda();
		case 'grouper':
			return grouper();
		// Banded red and white, with long fins spread like a fan: Pterois miles.
		case 'lionfish': {
			const spines: THREE.BufferGeometry[] = [];
			for (let i = 0; i < 13; i++) {
				const a = (i / 12) * Math.PI;
				const x = 0.3 - (i / 12) * 0.55;
				spines.push(flat([x, 0.12, 0, x - 0.12, 0.3 + Math.sin(a) * 0.32, 0, x - 0.05, 0.12, 0]));
			}
			for (const s of [-1, 1]) {
				for (let i = 0; i < 8; i++) {
					const a = -1.1 + (i / 7) * 2;
					spines.push(
						flat([
							0.18,
							-0.02,
							0.1 * s,
							-0.12,
							Math.sin(a) * 0.55,
							(0.24 + Math.cos(a) * 0.38) * s,
							0.1,
							-0.04,
							0.1 * s
						])
					);
				}
			}
			const body = joined([fish({ tall: 0.36, wide: 0.2, round: 10, tail: 0.5 }), ...spines]);
			return paint(body, (x, y, z) =>
				Math.sin(x * 46 + y * 12 + Math.abs(z) * 9) > 0 ? '#8a3026' : '#d9c4ae'
			);
		}
		// A grey reef shark's shape: a back fin, long side fins, the upper lobe of the tail the longer.
		case 'shark': {
			const body = new THREE.SphereGeometry(0.5, 16, 10);
			const P = body.attributes.position;
			for (let i = 0; i < P.count; i++) {
				const x = P.getX(i);
				const taper = x < 0 ? Math.max(0.1, 1 + x * 1.75) : 1 - smoothTip(x);
				P.setXYZ(i, x * 0.86 + 0.06, P.getY(i) * 0.2 * taper, P.getZ(i) * 0.16 * taper);
			}
			body.computeVertexNormals();
			const whole = joined([
				body,
				flat([0.14, 0.085, 0, -0.04, 0.22, 0, -0.09, 0.075, 0]),
				flat([0.16, -0.05, 0.06, -0.08, -0.12, 0.24, 0, -0.06, 0.06]),
				flat([0.16, -0.05, -0.06, 0, -0.06, -0.06, -0.08, -0.12, -0.24]),
				flat([-0.34, 0, 0, -0.5, 0.17, 0, -0.42, 0, 0]),
				flat([-0.34, 0, 0, -0.42, 0, 0, -0.46, -0.08, 0])
			]);
			return joined([
				paint(whole, (x, y) => (y < -0.015 ? '#c9ced0' : x < -0.45 ? '#2b3034' : '#66727a')),
				// Their eyes show bright in a torch's light, as Kientzy saw them.
				...eyes(0.36, 0.02, 0.055, 0.012).map((g) => paint(g, () => '#f4ffd8'))
			]);
		}
		case 'moray':
			return moray();
		// Arms that fork and fork again, raised from the top of a coral head.
		case 'basketstar': {
			const out: THREE.BufferGeometry[] = [new THREE.SphereGeometry(0.07, 8, 5).scale(1, 0.5, 1)];
			const arm = (from: V, way: V, length: number, depth: number) => {
				const to = from.clone().addScaledVector(way, length);
				const g = new THREE.CylinderGeometry(
					0.003 + depth * 0.006,
					0.006 + depth * 0.007,
					length,
					3,
					1,
					true
				);
				g.translate(0, length / 2, 0);
				g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), way));
				out.push(g.translate(from.x, from.y, from.z));
				if (!depth) return;
				for (const s of [-1, 1]) {
					const next = way.clone().applyAxisAngle(v(0, 1, 0), s * (0.4 + random() * 0.4));
					next.y += 0.25 + (random() - 0.25) * 0.7;
					// Half folded: each fork turns back in towards the middle.
					next.x -= to.x * 0.55;
					next.z -= to.z * 0.55;
					arm(to, next.normalize(), length * 0.74, depth - 1);
				}
			};
			for (let k = 0; k < 5; k++) {
				const a = (k / 5) * Math.PI * 2;
				arm(v(0, 0, 0), v(Math.cos(a), 1.05, Math.sin(a)).normalize(), 0.2, 4);
			}
			return paint(joined(out), (x, y) => (y > 0.3 ? '#77506a' : '#4a2f45'));
		}
		// A quiet bird on a perch: the accounts name no species, so none is drawn.
		case 'parrot': {
			const bit = (g: THREE.BufferGeometry, colour: string) => paint(g, () => colour);
			return joined([
				bit(
					new THREE.SphereGeometry(0.19, 12, 10)
						.scale(0.85, 1.15, 0.8)
						.rotateZ(-0.45)
						.translate(0, 0.24, 0),
					'#8b9297'
				),
				bit(new THREE.SphereGeometry(0.12, 12, 10).translate(0.15, 0.47, 0), '#a5acb0'),
				bit(
					new THREE.ConeGeometry(0.055, 0.14, 8).rotateZ(-2.3).translate(0.27, 0.43, 0),
					'#20242a'
				),
				bit(
					new THREE.BoxGeometry(0.34, 0.035, 0.09).rotateZ(0.85).translate(-0.2, 0.02, 0),
					'#9a3a30'
				),
				...eyes(0.21, 0.5, 0.1, 0.022).map((g) => bit(g, dark)),
				bit(
					new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8)
						.rotateX(Math.PI / 2)
						.translate(0, 0.03, 0),
					'#7c5f3e'
				),
				bit(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 6).translate(0.02, 0.07, 0.05), '#4a4e52'),
				bit(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 6).translate(0.02, 0.07, -0.05), '#4a4e52'),
				bit(new THREE.CylinderGeometry(0.03, 0.05, 2.2, 8).translate(0, -1.07, 0.42), '#7c5f3e')
			]);
		}
		case 'eggs':
			return eggs(random);
	}
}

const smoothTip = (x: number) => THREE.MathUtils.smoothstep(x, 0.28, 0.5) * 0.65;

// How a kind moves: `drift` metres the whole school swings, `pace` of that swing, `beat` of the tail.
const WAYS: Record<Life['kind'], { drift: number; pace: number; beat: number; still?: boolean }> = {
	fusilier: { drift: 1.6, pace: 0.11, beat: 9 },
	goldie: { drift: 0.12, pace: 0.4, beat: 11 },
	butterflyfish: { drift: 0.3, pace: 0.16, beat: 5 },
	soldierfish: { drift: 0.1, pace: 0.2, beat: 3 },
	sardine: { drift: 0.4, pace: 0.19, beat: 12 },
	sleeper: { drift: 0, pace: 0, beat: 0, still: true },
	trigger: { drift: 0.04, pace: 0.5, beat: 6 },
	barracuda: { drift: 0.7, pace: 0.07, beat: 2.5 },
	grouper: { drift: 0.15, pace: 0.09, beat: 2 },
	lionfish: { drift: 0.12, pace: 0.08, beat: 1.5 },
	shark: { drift: 1.3, pace: 0.16, beat: 3 },
	moray: { drift: 0, pace: 0, beat: 0, still: true },
	basketstar: { drift: 0, pace: 0, beat: 0, still: true },
	parrot: { drift: 0, pace: 0, beat: 0, still: true },
	eggs: { drift: 0, pace: 0, beat: 0, still: true }
};

// The tail beats in the shader, and each keeps a little of its own colour in the dusk.
function skin(beat: number, time: { value: number }) {
	const material = new THREE.MeshStandardMaterial({
		vertexColors: true,
		roughness: 0.6,
		metalness: 0.1,
		side: THREE.DoubleSide
	});
	material.customProgramCacheKey = () => (beat ? 'fish' : 'still');
	const own = { value: beat };
	material.onBeforeCompile = (shader) => {
		shader.uniforms.uTime = time;
		shader.uniforms.uBeat = own;
		if (beat) {
			shader.vertexShader = shader.vertexShader
				.replace('#include <common>', '#include <common>\nuniform float uTime, uBeat;')
				.replace(
					'#include <begin_vertex>',
					`#include <begin_vertex>
        {
          float back = max(0.0, 0.2 - transformed.x);
          transformed.z += sin(uTime * uBeat + transformed.x * 5.0 + float(gl_InstanceID) * 2.4) * back * back * 0.22;
        }`
				);
		}
		shader.fragmentShader = shader.fragmentShader.replace(
			'#include <emissivemap_fragment>',
			'#include <emissivemap_fragment>\ntotalEmissiveRadiance = vColor.rgb * 0.04;'
		);
	};
	return material;
}

// How far a fish may head from its school's way, and the small loop each swims of its own, in metres.
const LOOSE: Partial<Record<Life['kind'], { turn: number; loop: number }>> = {
	sardine: { turn: 1, loop: 0.3 },
	goldie: { turn: 2, loop: 0.07 },
	fusilier: { turn: 0.6, loop: 0.18 },
	butterflyfish: { turn: 1, loop: 0 }
};

// Small drifting life drawn to the lamps outside the lit windows: points, no triangles.
function specks(lamps: { at: [number, number, number]; intensity: number }[], small: boolean) {
	const random = seeded(17);
	const bright = lamps.filter((lamp) => lamp.intensity >= 14);
	const each = small ? 45 : 90;
	const home = new Float32Array(bright.length * each * 3);
	bright.forEach(({ at }, l) => {
		for (let i = 0; i < each; i++) {
			const r = 0.15 + random() ** 1.6 * 1.3;
			const way = v(random() - 0.5, random() - 0.5, random() - 0.5).setLength(r);
			way.add(v(...at)).toArray(home, (l * each + i) * 3);
		}
	});
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.BufferAttribute(home.slice(), 3));
	const points = new THREE.Points(
		geometry,
		new THREE.PointsMaterial({
			color: '#d6e6d2',
			size: 0.022,
			transparent: true,
			opacity: 0.75,
			depthWrite: false
		})
	);
	points.name = 'specks';
	points.frustumCulled = false;
	const move = (clock: number) => {
		const P = geometry.attributes.position;
		for (let i = 0; i < P.count; i++) {
			const p = i * 2.4;
			P.setXYZ(
				i,
				home[i * 3] + Math.sin(clock * 0.7 + p) * 0.07 + Math.sin(clock * 2.3 + p * 3) * 0.015,
				home[i * 3 + 1] + Math.sin(clock * 0.5 + p * 2) * 0.05,
				home[i * 3 + 2] + Math.cos(clock * 0.6 + p) * 0.07
			);
		}
		P.needsUpdate = true;
	};
	return { points, move };
}

// How high the ledge stands at a place, by the face of it that lies there.
function heightAt({ position, index }: Ground, x: number, z: number, near: number) {
	let found = near;
	let off = Infinity;
	for (let i = 0; i < index.length; i += 3) {
		const [a, b, c] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3];
		const [ax, az] = [position[a], position[a + 2]];
		if (Math.abs(ax - x) > 3 || Math.abs(az - z) > 3 || position[a + 1] < -14) continue;
		const [bx, bz] = [position[b] - ax, position[b + 2] - az];
		const [cx, cz] = [position[c] - ax, position[c + 2] - az];
		const area = bx * cz - cx * bz;
		if (!area) continue;
		const u = ((x - ax) * cz - cx * (z - az)) / area;
		const w = (bx * (z - az) - (x - ax) * bz) / area;
		if (u < 0 || w < 0 || u + w > 1) continue;
		const y = position[a + 1] * (1 - u - w) + position[b + 1] * u + position[c + 1] * w;
		if (Math.abs(y - near) < off) [found, off] = [y, Math.abs(y - near)];
	}
	return found;
}

// Lays a flat thing onto the ledge, each of its points by the ground under it.
function drape(geometry: THREE.BufferGeometry, ground: Ground, centre: V, size: number) {
	const P = geometry.attributes.position;
	for (let i = 0; i < P.count; i++) {
		const x = centre.x + P.getX(i) * size;
		const z = centre.z + P.getZ(i) * size;
		P.setY(i, P.getY(i) + (heightAt(ground, x, z, centre.y) - centre.y) / size);
	}
	geometry.computeVertexNormals();
}

export function animals(
	all: Life[],
	small: boolean,
	ground?: Ground,
	// Puts a material under the water's rule of colour.
	wetten: (material: THREE.MeshStandardMaterial) => void = () => {},
	lamps: { at: [number, number, number]; intensity: number }[] = []
) {
	const random = seeded(91);
	// Its own run of numbers, so that who swims where does not shift with how each moves.
	const gait = seeded(5);
	const group = new THREE.Group();
	const time = { value: 0 };
	const dummy = new THREE.Object3D();
	const swimmers = all.map((kind) => {
		const way = WAYS[kind.kind];
		const crowd = kind.count > 8;
		const count = Math.max(1, Math.round(kind.count * (small && crowd ? 0.6 : 1)));
		const material = skin(way.beat, time);
		// The parrot is in the dry, and shows in the dry's colours.
		if (kind.kind !== 'parrot' && kind.kind !== 'eggs') wetten(material);
		const mesh = new THREE.InstancedMesh(make(kind.kind, random), material, count);
		mesh.frustumCulled = false;
		mesh.name = kind.kind;
		let centre = new THREE.Vector3(...kind.at);
		let face: THREE.Quaternion | null = null;
		if (kind.kind === 'basketstar' && ground) {
			// On top of the coral head, which stands on the ledge here.
			centre.y = nearest(ground, [centre.x, -12, centre.z]).at.y + 0.62;
		}
		if (kind.kind === 'moray' && ground) {
			const found = nearest(ground, kind.at);
			const out = found.normal;
			const up = v(0, 1, 0).addScaledVector(out, -out.y).normalize();
			const side = out.clone().cross(up);
			centre = found.at.addScaledVector(out, 0.04);
			face = new THREE.Quaternion().setFromRotationMatrix(
				new THREE.Matrix4().makeBasis(out, up, side)
			);
		}
		if (kind.kind === 'eggs' && ground) {
			// The hollow follows the sand that is there, and takes its grain from it.
			centre.y = nearest(ground, [centre.x, -12, centre.z]).at.y;
			drape(mesh.geometry, ground, centre, kind.size);
			// Not turned: it was laid on the ground as it lies.
			face = new THREE.Quaternion();
			underwater(material, lamps, 0.07);
		}
		const loose = LOOSE[kind.kind];
		const spot = (next: () => number) =>
			v(next() - 0.5, next() - 0.5, next() - 0.5).multiply(v(...kind.spread));
		// Goldies hang in clumps, each over its own head of coral.
		const clumps = kind.kind === 'goldie' ? Array.from({ length: 4 }, () => spot(gait)) : null;
		const each = Array.from({ length: count }, (_, i) => ({
			off: clumps
				? spot(random)
						.multiplyScalar(0.3)
						.add(clumps[i % 4])
				: spot(random),
			phase: random() * Math.PI * 2,
			// A few sardines cross the others' way.
			turn:
				(random() - 0.5) * (loose?.turn ?? 0.35) * (kind.kind === 'sardine' && !(i % 9) ? 3 : 1),
			speed: 0.7 + gait() * 0.8,
			size: kind.size_to ? kind.size + random() * (kind.size_to - kind.size) : kind.size
		}));
		group.add(mesh);
		return { kind, way, mesh, centre, face, each, loose };
	});
	const drifting = specks(lamps, small);
	swimmers[0]?.mesh.add(drifting.points);
	function move(clock: number) {
		time.value = clock;
		drifting.move(clock);
		for (const { kind, way, mesh, centre, face, each, loose } of swimmers) {
			// The school swings as one along a long loop, and all of it heads the way it is going.
			const a = clock * way.pace + kind.at[0];
			const along = v(
				Math.cos(a) * way.drift,
				Math.sin(a * 2) * way.drift * 0.08,
				Math.sin(a) * way.drift * 0.7
			);
			const heading =
				way.drift > 0.5 ? Math.atan2(-Math.cos(a) * 0.7, -Math.sin(a)) : (kind.heading ?? 0);
			each.forEach(({ off, phase, turn, speed, size }, i) => {
				dummy.position.copy(centre).add(off).add(along);
				if (!way.still) {
					dummy.position.y += Math.sin(clock * 0.9 + phase) * size * 0.12;
					dummy.position.x += Math.sin(clock * 0.45 + phase * 2) * size * 0.25;
				}
				let veer = 0;
				if (loose?.loop) {
					const round = clock * speed + phase;
					dummy.position.x += Math.cos(round) * loose.loop;
					dummy.position.z += Math.sin(round) * loose.loop;
					veer = Math.sin(round) * 0.3;
					// Now and then a goldie dips down among the branches.
					if (kind.kind === 'goldie' && !(i % 4)) {
						dummy.position.y -= Math.max(0, Math.sin(clock * 0.6 + phase)) * 0.22;
					}
				}
				dummy.rotation.set(
					0,
					heading + (way.still ? turn * 2 : turn + veer),
					((kind.tilt ?? 0) * Math.PI) / 180,
					'YZX'
				);
				if (face) dummy.quaternion.copy(face);
				dummy.scale.setScalar(size);
				dummy.updateMatrix();
				mesh.setMatrixAt(i, dummy.matrix);
			});
			mesh.instanceMatrix.needsUpdate = true;
		}
	}
	move(0);
	return { group, move };
}
