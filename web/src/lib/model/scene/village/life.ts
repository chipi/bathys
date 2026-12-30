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

// A person as a plain figure without a face, looking along +x, standing on y = 0.
function figure(pose: Figure['pose']) {
	const head = (x: number, y: number) => new THREE.SphereGeometry(0.11, 12, 10).translate(x, y, 0);
	const both = (make: (z: number) => THREE.BufferGeometry[]) => [...make(-1), ...make(1)];
	if (pose === 'sit')
		return plain([
			head(0.02, 1.21),
			capsule([0, 0.58, 0], [0, 0.98, 0], 0.14),
			...both((s) => [
				capsule([0.02, 0.5, 0.1 * s], [0.4, 0.5, 0.11 * s], 0.075),
				capsule([0.42, 0.48, 0.11 * s], [0.44, 0.06, 0.11 * s], 0.058),
				capsule([0, 0.94, 0.19 * s], [0.14, 0.7, 0.23 * s], 0.047),
				capsule([0.14, 0.7, 0.23 * s], [0.38, 0.75, 0.14 * s], 0.042)
			])
		]);
	if (pose === 'stand')
		return plain([
			head(0, 1.62),
			capsule([0, 0.98, 0], [0, 1.38, 0], 0.15),
			...both((s) => [
				capsule([0, 0.9, 0.1 * s], [0, 0.1, 0.11 * s], 0.075),
				capsule([0, 1.38, 0.21 * s], [0.04, 0.85, 0.24 * s], 0.047)
			])
		]);
	// Swimming: lying along x, with fins and a bottle on the back.
	return plain([
		head(0.72, 0.07),
		capsule([0.05, 0, 0], [0.45, 0.02, 0], 0.15),
		capsule([0.05, 0.19, 0], [0.45, 0.2, 0], 0.085),
		...both((s) => [
			capsule([-0.05, 0, 0.1 * s], [-0.8, 0.05 * s, 0.14 * s], 0.068),
			new THREE.BoxGeometry(0.46, 0.025, 0.17).translate(-1.05, 0.05 * s, 0.14 * s),
			capsule([0.45, 0, 0.2 * s], [0.12, -0.1, 0.27 * s], 0.047)
		])
	]);
}

const SUITS = {
	plain: { color: '#8d9aa5', roughness: 0.9, metalness: 0 },
	// The oceanauts' silver suits, and the black of those who dive down from the ships (National Geographic).
	silver: { color: '#c9d0d4', roughness: 0.35, metalness: 0.65 },
	black: { color: '#181b1e', roughness: 0.6, metalness: 0.1 }
};

export function figures(all: Figure[]) {
	const groups = new Map<string, THREE.Group>();
	const materials = Object.fromEntries(
		Object.entries(SUITS).map(([name, look]) => [name, new THREE.MeshStandardMaterial(look)])
	);
	for (const one of all) {
		const group = groups.get(one.group) ?? new THREE.Group();
		groups.set(one.group, group);
		const mesh = new THREE.Mesh(figure(one.pose), materials[one.suit]);
		mesh.position.set(...one.at);
		mesh.rotation.y = -one.turn;
		group.add(mesh);
	}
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
