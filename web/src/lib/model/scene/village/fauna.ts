// What lives round the village. Which animals the accounts name and which are our choice the page says; the
// shapes are simplified and the places are ours. Sizes are each kind's own, in metres.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Life } from '#lib/site/types.ts';
import { nearest, type Ground } from './reef.ts';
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
		// Long and silver with dark bars; the tail black with white tips.
		case 'barracuda':
			return eyed(
				fish({ tall: 0.14, wide: 0.1, round: 16, tail: 0.75, fin: 0.9 }),
				[0.4, 0.015, 0.035, 0.012],
				(x, y) => {
					if (x < -0.38) return Math.abs(y) > 0.075 ? '#e8eef0' : dark;
					return y > 0 && Math.sin(x * 62) > 0.45 ? '#3a4750' : y > 0.02 ? '#6d8290' : '#c3cfd4';
				}
			);
		// Brown with darker blotches and a saddle before the tail: Epinephelus polyphekadion.
		case 'grouper':
			return eyed(
				fish({ tall: 0.38, wide: 0.22, round: 16, tail: 0.3, fin: 0.56 }),
				[0.33, 0.08, 0.09, 0.028],
				(x, y, z) => {
					if (x > -0.33 && x < -0.22 && y > 0.02) return '#241a12';
					const spot = noise(x * 17, y * 17, z * 17);
					return spot > 0.63 ? '#3d2d1f' : spot < 0.3 ? '#b59a76' : '#846a4c';
				}
			);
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
							Math.sin(a) * 0.45,
							(0.2 + Math.cos(a) * 0.3) * s,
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
		// A moray's fore part, out of its hole: along +x from the hole, the head raised.
		case 'moray': {
			const path = new THREE.CatmullRomCurve3([
				v(-0.45, 0, 0),
				v(-0.1, 0.02, 0.03),
				v(0.18, 0.09, -0.02),
				v(0.36, 0.17, 0)
			]);
			const neck = new THREE.TubeGeometry(path, 20, 0.07, 10);
			const head = new THREE.SphereGeometry(0.09, 12, 8)
				.scale(1.5, 0.95, 0.85)
				.translate(0.4, 0.185, 0);
			const jaw = new THREE.SphereGeometry(0.055, 10, 6)
				.scale(1.8, 0.4, 0.8)
				.translate(0.45, 0.11, 0);
			return joined([
				paint(joined([neck, head, jaw]), (x, y, z) =>
					noise(x * 34, y * 34, z * 34) > 0.55 ? '#2c2a18' : '#77703a'
				),
				...eyes(0.46, 0.215, 0.062, 0.016).map((g) => paint(g, () => '#e8d98a'))
			]);
		}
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
					next.y += (random() - 0.25) * 0.9;
					arm(to, next.normalize(), length * 0.74, depth - 1);
				}
			};
			for (let k = 0; k < 5; k++) {
				const a = (k / 5) * Math.PI * 2;
				arm(v(0, 0, 0), v(Math.cos(a), 0.75, Math.sin(a)).normalize(), 0.2, 4);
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
		// Pink eggs in a hollow of the sand.
		case 'eggs': {
			const out: THREE.BufferGeometry[] = [];
			for (let i = 0; i < 40; i++) {
				const r = Math.sqrt(random()) * 0.4;
				const a = random() * Math.PI * 2;
				out.push(
					new THREE.OctahedronGeometry(0.06, 0).translate(
						Math.cos(a) * r,
						random() * 0.07,
						Math.sin(a) * r
					)
				);
			}
			return paint(joined(out), () => '#e2929a');
		}
	}
}

const smoothTip = (x: number) => THREE.MathUtils.smoothstep(x, 0.28, 0.5) * 0.65;

// How a kind moves: `drift` metres the whole school swings, `pace` of that swing, `beat` of the tail.
const WAYS: Record<Life['kind'], { drift: number; pace: number; beat: number; still?: boolean }> = {
	fusilier: { drift: 1.6, pace: 0.11, beat: 9 },
	goldie: { drift: 0.12, pace: 0.4, beat: 11 },
	butterflyfish: { drift: 0.3, pace: 0.16, beat: 5 },
	soldierfish: { drift: 0.1, pace: 0.2, beat: 3 },
	sardine: { drift: 1.1, pace: 0.19, beat: 12 },
	sleeper: { drift: 0, pace: 0, beat: 0, still: true },
	trigger: { drift: 0.04, pace: 0.5, beat: 6 },
	barracuda: { drift: 0.7, pace: 0.07, beat: 2.5 },
	grouper: { drift: 0.15, pace: 0.09, beat: 2 },
	lionfish: { drift: 0.12, pace: 0.08, beat: 1.5 },
	shark: { drift: 2.6, pace: 0.16, beat: 3 },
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

export function animals(
	all: Life[],
	small: boolean,
	ground?: Ground,
	// Puts a material under the water's rule of colour.
	wetten: (material: THREE.MeshStandardMaterial) => void = () => {}
) {
	const random = seeded(91);
	const group = new THREE.Group();
	const time = { value: 0 };
	const dummy = new THREE.Object3D();
	const swimmers = all.map((kind) => {
		const way = WAYS[kind.kind];
		const crowd = kind.count > 8;
		const count = Math.max(1, Math.round(kind.count * (small && crowd ? 0.6 : 1)));
		const material = skin(way.beat, time);
		// The parrot is in the dry, and shows in the dry's colours.
		if (kind.kind !== 'parrot') wetten(material);
		const mesh = new THREE.InstancedMesh(make(kind.kind, random), material, count);
		mesh.frustumCulled = false;
		mesh.name = kind.kind;
		let centre = new THREE.Vector3(...kind.at);
		let face: V | null = null;
		if (kind.kind === 'basketstar' && ground) {
			// On top of the coral head, which stands on the ledge here.
			centre.y = nearest(ground, [centre.x, -12, centre.z]).at.y + 0.62;
		}
		if (kind.kind === 'moray' && ground) {
			const found = nearest(ground, kind.at);
			centre = found.at.addScaledVector(found.normal, 0.2);
			face = found.normal;
		}
		const each = Array.from({ length: count }, () => ({
			off: v(random() - 0.5, random() - 0.5, random() - 0.5).multiply(v(...kind.spread)),
			phase: random() * Math.PI * 2,
			turn: (random() - 0.5) * 0.35,
			size: kind.size_to ? kind.size + random() * (kind.size_to - kind.size) : kind.size
		}));
		group.add(mesh);
		return { kind, way, mesh, centre, face, each };
	});
	function move(clock: number) {
		time.value = clock;
		for (const { kind, way, mesh, centre, face, each } of swimmers) {
			// The school swings as one along a long loop, and all of it heads the way it is going.
			const a = clock * way.pace + kind.at[0];
			const along = v(
				Math.cos(a) * way.drift,
				Math.sin(a * 2) * way.drift * 0.08,
				Math.sin(a) * way.drift * 0.7
			);
			const heading =
				way.drift > 0.5 ? Math.atan2(-Math.cos(a) * 0.7, -Math.sin(a)) : (kind.heading ?? 0);
			each.forEach(({ off, phase, turn, size }, i) => {
				dummy.position.copy(centre).add(off).add(along);
				if (!way.still) {
					dummy.position.y += Math.sin(clock * 0.9 + phase) * size * 0.12;
					dummy.position.x += Math.sin(clock * 0.45 + phase * 2) * size * 0.25;
				}
				dummy.rotation.set(
					0,
					heading + (way.still ? turn * 2 : turn),
					((kind.tilt ?? 0) * Math.PI) / 180,
					'YZX'
				);
				if (face) dummy.quaternion.setFromUnitVectors(v(1, 0, 0), face);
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
