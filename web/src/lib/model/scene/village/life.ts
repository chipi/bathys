// What lives round the village, the people as plain figures, and the bubbles. Which animals are named
// comes from the accounts; their shapes are simple and their places are ours.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Figure, Life, SiteData } from '#lib/site/types.ts';
import { seeded } from './noise.ts';

const plain = (list: THREE.BufferGeometry[]) =>
	mergeGeometries(
		list.map((g) => {
			const out = g.index ? g.toNonIndexed() : g;
			out.deleteAttribute('uv');
			return out;
		})
	);

// A limb or a trunk from `a` to `b` with round ends.
function capsule(
	a: [number, number, number],
	b: [number, number, number],
	radius: number,
	sides = 8
) {
	const from = new THREE.Vector3(...a);
	const way = new THREE.Vector3(...b).sub(from);
	const g = new THREE.CapsuleGeometry(radius, way.length(), sides > 4 ? 3 : 1, sides);
	g.applyQuaternion(
		new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.clone().normalize())
	);
	return g.translate(from.x + way.x / 2, from.y + way.y / 2, from.z + way.z / 2);
}

// Muted things of the time: skin, swimming trunks, a shirt, a dark wetsuit without a mark on it.
const SKIN = '#9a7862';
const TRUNKS = '#2d3a52';
const SHIRTS = ['#6f7468', '#8a7c68', '#5d6a7a'];
const SUITS = {
	// Indoors, as a warm and damp house is lived in.
	plain: { body: '', legs: TRUNKS, limbs: SKIN },
	// The oceanauts' silver-grey suits, and the black of those who dive down from the ships
	// (National Geographic); drawn dull.
	silver: { body: '#878d91', legs: '#7a8084', limbs: '#878d91' },
	black: { body: '#262d36', legs: '#20262e', limbs: '#262d36' }
};

function painted(geometry: THREE.BufferGeometry, colour: string) {
	const out = geometry.index ? geometry.toNonIndexed() : geometry;
	out.deleteAttribute('uv');
	const c = new THREE.Color(colour);
	const all = new Float32Array(out.attributes.position.count * 3);
	for (let i = 0; i < all.length; i += 3) c.toArray(all, i);
	out.setAttribute('color', new THREE.BufferAttribute(all, 3));
	return out;
}

// A limb that is thicker where it starts, rounded at both ends.
function tapered(
	a: [number, number, number],
	b: [number, number, number],
	wide: number,
	thin: number
) {
	const from = new THREE.Vector3(...a);
	const way = new THREE.Vector3(...b).sub(from);
	const length = way.length();
	const list = [
		new THREE.CylinderGeometry(thin, wide, length, 10, 1, true).translate(0, length / 2, 0),
		new THREE.SphereGeometry(wide, 10, 8),
		new THREE.SphereGeometry(thin, 10, 8).translate(0, length, 0)
	];
	const out = mergeGeometries(list.map((g) => g.toNonIndexed()));
	out.applyQuaternion(
		new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize())
	);
	return out.translate(...a);
}

type P = [number, number, number];

// A person as a plain figure without a face, looking along +x, standing on y = 0.
function figure(pose: Figure['pose'], suit: Figure['suit'], shirt: string) {
	const look = SUITS[suit];
	const body = look.body || shirt;
	const out: THREE.BufferGeometry[] = [];
	const add = (colour: string, g: THREE.BufferGeometry) => out.push(painted(g, colour));
	const limb = (colour: string, a: P, b: P, wide: number, thin: number) =>
		add(colour, tapered(a, b, wide, thin));
	// The trunk is broader than it is deep.
	const trunk = (colour: string, a: P, b: P) => {
		const g = tapered([a[0], a[1], 0], [b[0], b[1], 0], 0.125, 0.155);
		g.scale(1, 1, 1.28);
		add(colour, g);
	};
	const head = (x: number, y: number) => {
		add(SKIN, new THREE.SphereGeometry(0.105, 16, 12).scale(1, 1.15, 0.92).translate(x, y, 0));
		add(
			'#3b2f27',
			new THREE.SphereGeometry(0.108, 14, 8, 0, Math.PI * 2, 0, 1.25)
				.rotateZ(0.35)
				.translate(x - 0.008, y + 0.015, 0)
		);
	};
	for (const s of [-1, 1]) {
		if (pose === 'sit') {
			limb(look.legs, [0, 0.54, 0.09 * s], [0.22, 0.53, 0.11 * s], 0.088, 0.072);
			limb(look.limbs, [0.22, 0.53, 0.11 * s], [0.42, 0.52, 0.11 * s], 0.072, 0.056);
			limb(look.limbs, [0.42, 0.52, 0.11 * s], [0.44, 0.06, 0.11 * s], 0.058, 0.04);
			limb(look.limbs, [0.44, 0.04, 0.11 * s], [0.56, 0.035, 0.11 * s], 0.042, 0.035);
			limb(body, [0, 0.98, 0.2 * s], [0.08, 0.76, 0.25 * s], 0.06, 0.047);
			limb(look.limbs, [0.08, 0.76, 0.25 * s], [0.36, 0.76, 0.15 * s], 0.045, 0.032);
		} else if (pose === 'stand') {
			limb(look.legs, [0, 0.93, 0.095 * s], [0, 0.66, 0.11 * s], 0.09, 0.07);
			limb(look.limbs, [0, 0.66, 0.11 * s], [0.01, 0.5, 0.11 * s], 0.07, 0.056);
			limb(look.limbs, [0.01, 0.5, 0.11 * s], [0, 0.07, 0.12 * s], 0.058, 0.04);
			limb(look.limbs, [0, 0.04, 0.12 * s], [0.14, 0.035, 0.12 * s], 0.045, 0.036);
			limb(body, [0, 1.4, 0.21 * s], [-0.01, 1.11, 0.27 * s], 0.062, 0.048);
			limb(look.limbs, [-0.01, 1.11, 0.27 * s], [0.07, 0.86, 0.27 * s], 0.047, 0.032);
		} else {
			// Swimming: one leg kicks down as the other rises; one arm leads, one trails.
			const knee: P = [-0.4, 0.04 * s - 0.02, 0.13 * s];
			const foot: P = [-0.8, 0.16 * s - 0.06, 0.15 * s];
			limb(look.legs, [0.02, 0, 0.1 * s], knee, 0.092, 0.064);
			limb(look.legs, knee, foot, 0.062, 0.042);
			const fin = new THREE.CylinderGeometry(0.11, 0.045, 0.5, 8).scale(1, 1, 0.16);
			fin
				.rotateX(Math.PI / 2)
				.rotateZ(Math.PI / 2 - 0.2 * s)
				.translate(foot[0] - 0.24, foot[1] + 0.05 * s, foot[2]);
			add('#2c3a46', fin);
			const elbow: P = s > 0 ? [0.72, -0.1, 0.27] : [0.22, -0.13, -0.27];
			const hand: P = s > 0 ? [0.98, -0.08, 0.2] : [-0.02, -0.19, -0.22];
			limb(body, [0.46, 0, 0.21 * s], elbow, 0.062, 0.047);
			limb(look.limbs, elbow, hand, 0.045, 0.03);
		}
	}
	if (pose === 'sit') {
		trunk(look.legs, [0, 0.52, 0], [0, 0.66, 0]);
		trunk(body, [0, 0.66, 0], [0.01, 0.98, 0]);
		head(0.04, 1.23);
	} else if (pose === 'stand') {
		trunk(look.legs, [0, 0.93, 0], [0, 1.06, 0]);
		trunk(body, [0, 1.06, 0], [0, 1.38, 0]);
		head(0.01, 1.64);
	} else {
		trunk(look.legs, [0, 0, 0], [0.16, 0.005, 0]);
		trunk(body, [0.16, 0.005, 0], [0.46, 0.02, 0]);
		head(0.72, 0.08);
		for (const z of [-0.09, 0.09])
			add('#8d979b', tapered([0.0, 0.2, z], [0.46, 0.21, z], 0.078, 0.072));
		add('#1a1f24', tapered([0.46, 0.21, 0], [0.64, 0.1, 0.05], 0.014, 0.014));
		add('#4a5862', new THREE.BoxGeometry(0.05, 0.07, 0.15).translate(0.83, 0.1, 0));
	}
	return mergeGeometries(out);
}

export function figures(all: Figure[]) {
	const groups = new Map<string, THREE.Group>();
	const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
	all.forEach((one, i) => {
		const group = groups.get(one.group) ?? new THREE.Group();
		groups.set(one.group, group);
		const mesh = new THREE.Mesh(figure(one.pose, one.suit, SHIRTS[i % SHIRTS.length]), material);
		mesh.position.set(...one.at);
		mesh.rotation.y = -one.turn;
		if (one.pose === 'swim') mesh.rotation.z = (i % 2 ? 1 : -1) * 0.16;
		group.add(mesh);
	});
	return groups;
}

// --- animals ---------------------------------------------------------------------------------------

// A fish of length 1 looking along +x: a body drawn to the tail and a forked tail.
function fish(tall: number, wide: number) {
	const body = new THREE.SphereGeometry(0.5, 10, 7);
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
	const tail = new THREE.BufferGeometry();
	tail.setAttribute(
		'position',
		new THREE.Float32BufferAttribute(
			[
				-0.3,
				0,
				0,
				-0.5,
				tall * 0.42,
				0,
				-0.42,
				0,
				0,
				-0.3,
				0,
				0,
				-0.42,
				0,
				0,
				-0.5,
				-tall * 0.42,
				0
			],
			3
		)
	);
	tail.computeVertexNormals();
	const fin = new THREE.BufferGeometry();
	fin.setAttribute(
		'position',
		new THREE.Float32BufferAttribute(
			[0.2, tall * 0.4, 0, -0.18, tall * 0.68, 0, -0.22, tall * 0.28, 0],
			3
		)
	);
	fin.computeVertexNormals();
	return plain([body, tail, fin]);
}

function basketStar(random: () => number) {
	const out: THREE.BufferGeometry[] = [];
	const branch = (from: THREE.Vector3, way: THREE.Vector3, length: number, depth: number) => {
		const to = from.clone().addScaledVector(way, length);
		out.push(capsule(from.toArray(), to.toArray(), 0.004 + depth * 0.006, 3));
		if (!depth) return;
		for (const s of [-1, 1]) {
			const next = way
				.clone()
				.applyAxisAngle(new THREE.Vector3(0, 1, 0), s * (0.4 + random() * 0.4));
			next.y += (random() - 0.35) * 0.7;
			branch(to, next.normalize(), length * 0.75, depth - 1);
		}
	};
	for (let arm = 0; arm < 5; arm++) {
		const a = (arm / 5) * Math.PI * 2;
		branch(
			new THREE.Vector3(),
			new THREE.Vector3(Math.cos(a), 0.5, Math.sin(a)).normalize(),
			0.22,
			3
		);
	}
	return plain(out);
}

export function animals(all: Life[], small: boolean) {
	const random = seeded(91);
	const group = new THREE.Group();
	const dummy = new THREE.Object3D();
	const swimmers: {
		mesh: THREE.InstancedMesh;
		kind: Life;
		fish: { c: THREE.Vector3; r: number; w: number; p: number; s: number }[];
	}[] = [];
	for (const kind of all) {
		const material = new THREE.MeshStandardMaterial({
			color: kind.colour,
			roughness: 0.55,
			metalness: 0.15,
			side: THREE.DoubleSide,
			// A little of their own colour, so that they read in the evening water.
			emissive: kind.colour,
			emissiveIntensity: kind.kind === 'school' ? 0.14 : 0.04
		});
		const geometry =
			kind.kind === 'basketstar'
				? basketStar(random)
				: kind.kind === 'sleeper'
					? // A parrotfish with the bump on its forehead.
						plain([fish(0.42, 0.24), new THREE.SphereGeometry(0.13, 8, 6).translate(0.34, 0.1, 0)])
					: kind.kind === 'trigger'
						? fish(0.66, 0.2)
						: kind.kind === 'barracuda'
							? fish(0.13, 0.11)
							: kind.kind === 'grouper'
								? fish(0.38, 0.22)
								: fish(0.45, 0.14);
		const count = Math.max(1, Math.round(kind.count * (small && kind.kind === 'school' ? 0.6 : 1)));
		const mesh = new THREE.InstancedMesh(geometry, material, count);
		mesh.frustumCulled = false;
		const school = Array.from({ length: count }, () => ({
			c: new THREE.Vector3(...kind.at).add(
				new THREE.Vector3(
					(random() - 0.5) * kind.spread[0],
					(random() - 0.5) * kind.spread[1],
					(random() - 0.5) * kind.spread[2]
				)
			),
			r: kind.kind === 'school' ? 0.4 + random() * 1.4 : kind.kind === 'barracuda' ? 2.5 : 0,
			w: (kind.kind === 'school' ? 0.2 + random() * 0.35 : 0.12) * (kind.at[0] < 0 ? -1 : 1),
			p: random() * Math.PI * 2,
			s: kind.size * (0.75 + random() * 0.5)
		}));
		swimmers.push({ mesh, kind, fish: school });
		group.add(mesh);
	}
	function move(clock: number) {
		for (const { mesh, kind, fish: school } of swimmers) {
			school.forEach(({ c, r, w, p, s }, i) => {
				const a = p + clock * w;
				dummy.position.set(
					c.x + Math.cos(a) * r,
					c.y + Math.sin(clock * 0.6 + p) * (r ? 0.12 : 0.012),
					c.z + Math.sin(a) * r
				);
				const still =
					kind.kind === 'sleeper' || kind.kind === 'basketstar' || kind.kind === 'grouper';
				dummy.rotation.set(
					0,
					r
						? -a - (Math.sign(w) * Math.PI) / 2
						: still
							? p * 0.2 + Math.PI
							: Math.PI + Math.sin(clock * 0.4 + p) * 0.3,
					0
				);
				dummy.scale.setScalar(s);
				dummy.updateMatrix();
				mesh.setMatrixAt(i, dummy.matrix);
			});
			mesh.instanceMatrix.needsUpdate = true;
		}
	}
	move(0);
	return { group, move };
}

// --- bubbles ---------------------------------------------------------------------------------------

export function bubbles(sources: SiteData['bubbles']) {
	const random = seeded(17);
	const from: number[] = [];
	const seed: number[] = [];
	for (const { at, count, spread } of sources) {
		for (let i = 0; i < count; i++) {
			from.push(at[0] + (random() - 0.5) * spread, at[1], at[2] + (random() - 0.5) * spread);
			seed.push(random());
		}
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.Float32BufferAttribute(from, 3));
	geometry.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 1));
	const time = { value: 0 };
	const scale = { value: 600 };
	const material = new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		uniforms: { time, scale },
		vertexShader: `attribute float seed; uniform float time, scale; varying float vA;
      void main() {
        float rise = -position.y - 0.1;
        float t = fract(time * (0.55 + seed * 0.3) / rise + seed * 7.31);
        vec3 p = position;
        p.y += t * rise;
        p.x += sin(t * 37.0 + seed * 40.0) * 0.14 + (fract(seed * 13.0) - 0.5) * t * 1.3;
        p.z += cos(t * 29.0 + seed * 60.0) * 0.14 + (fract(seed * 29.0) - 0.5) * t * 1.3;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vA = (1.0 - t * 0.5) * smoothstep(0.5, 2.0, -mv.z) * exp(-max(-mv.z - 8.0, 0.0) * 0.035);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(scale * (0.02 + seed * seed * 0.07) * (1.0 + t) / -mv.z, 1.5, 22.0);
      }`,
		fragmentShader: `varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float ring = smoothstep(1.0, 0.82, d) * (0.22 + smoothstep(0.45, 0.85, d));
        ring += smoothstep(0.28, 0.0, length(gl_PointCoord - vec2(0.36, 0.34)));
        gl_FragColor = vec4(0.82, 0.93, 0.96, ring * vA * 0.75);
        #include <colorspace_fragment>
      }`
	});
	const points = new THREE.Points(geometry, material);
	points.frustumCulled = false;
	points.renderOrder = 5;
	return { points, time, scale };
}
