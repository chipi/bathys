// The people as plain figures, and the bubbles.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Figure, SiteData } from '#lib/site/types.ts';
import { seeded } from './noise.ts';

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
			const fin = new THREE.CylinderGeometry(0.11, 0.045, 0.5, 8).scale(0.16, 1, 1);
			fin.rotateZ(Math.PI / 2 - 0.2 * s).translate(foot[0] - 0.24, foot[1] + 0.05 * s, foot[2]);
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

export function figures(all: Figure[], wetten: (material: THREE.MeshStandardMaterial) => void) {
	const groups = new Map<string, THREE.Group>();
	// Those indoors are in the dry; the divers are in the sea.
	const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
	const sea = material.clone();
	wetten(sea);
	all.forEach((one, i) => {
		const group = groups.get(one.group) ?? new THREE.Group();
		groups.set(one.group, group);
		const mesh = new THREE.Mesh(
			figure(one.pose, one.suit, SHIRTS[i % SHIRTS.length]),
			one.pose === 'swim' ? sea : material
		);
		mesh.position.set(...one.at);
		mesh.rotation.y = -one.turn;
		if (one.pose === 'swim') mesh.rotation.z = (i % 2 ? 1 : -1) * 0.16;
		group.add(mesh);
	});
	return groups;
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
        float speed = 0.22 + seed * 0.14;
        float t = fract(time * speed / rise + seed * 7.31);
        vec3 p = position;
        p.y += t * rise;
        p.x += sin(t * 37.0 + seed * 40.0) * 0.12 + (fract(seed * 13.0) - 0.5) * t * 0.5;
        p.z += cos(t * 29.0 + seed * 60.0) * 0.12 + 0.26 * t * rise / speed;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vA = (1.0 - t * 0.5) * smoothstep(0.5, 2.0, -mv.z) * exp(-max(-mv.z - 8.0, 0.0) * 0.035);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(scale * (0.02 + seed * seed * 0.07) * pow((10.33 - position.y) / (10.33 - p.y), 0.3333) / -mv.z, 1.5, 22.0);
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
