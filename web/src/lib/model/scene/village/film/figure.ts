// A plain person without a face, jointed, so that it can sit, rise, walk, climb and swim. It looks along +x.
// The poses are angles at the joints; one pose passes into another by mixing them.
import type * as THREE from 'three';
import type { Pose, Thing } from '#lib/site/film.ts';
import type { Kit } from './kit.ts';
import type { State } from './timeline.ts';

const SKIN = '#9a7862';
const SUITS = {
	plain: { body: '#6f7468', legs: '#2d3a52', limbs: SKIN },
	silver: { body: '#878d91', legs: '#7a8084', limbs: '#878d91' },
	black: { body: '#262d36', legs: '#20262e', limbs: '#262d36' }
};

// Angles in degrees; positive swings a limb forward. `pitch` turns the whole body, -90 to lie face down.
interface Angles {
	// How high the hips stand over the thing's place.
	rise: number;
	pitch: number;
	lean: number;
	hip: [number, number];
	knee: [number, number];
	ankle: number;
	shoulder: [number, number];
	elbow: [number, number];
}

function angles(pose: Pose, gone: number, t: number, speed: number, torch: boolean): Angles {
	const still: Angles = {
		rise: 0.93,
		pitch: 0,
		lean: 0,
		hip: [0, 0],
		knee: [0, 0],
		ankle: 90,
		shoulder: [3, 3],
		elbow: [8, 8]
	};
	if (pose === 'stand') return still;
	if (pose === 'sit') {
		return {
			...still,
			rise: 0.54,
			hip: [88, 88],
			knee: [-86, -86],
			shoulder: [18, 22],
			elbow: [75, 70]
		};
	}
	if (pose === 'walk') {
		const s = Math.sin(gone * 4.4);
		const c = Math.cos(gone * 4.4);
		return {
			...still,
			rise: 0.91 + 0.025 * Math.abs(c),
			hip: [24 * s, -24 * s],
			knee: [-32 * Math.max(0, c), -32 * Math.max(0, -c)],
			shoulder: [-16 * s, 16 * s]
		};
	}
	if (pose === 'climb') {
		// One rung every 32 cm, hand and foot of opposite sides together.
		const s = 0.5 + 0.5 * Math.sin((gone / 0.64) * Math.PI * 2);
		return {
			...still,
			lean: -8,
			hip: [12 + 58 * s, 70 - 58 * s],
			knee: [-18 - 78 * s, -96 + 78 * s],
			shoulder: [95 + 45 * (1 - s), 95 + 45 * s],
			elbow: [40 + 40 * s, 80 - 40 * s]
		};
	}
	if (pose === 'work') {
		const s = Math.sin(t * 1.9);
		return {
			...still,
			rise: 0.4,
			lean: -28,
			hip: [95, 20],
			knee: [-125, -110],
			ankle: 40,
			shoulder: [62 + 6 * s, 55 - 9 * s],
			elbow: [42 - 12 * s, 50 + 14 * s]
		};
	}
	// In the water: a kick from the hip with the knees following, about one a second.
	const beat = t * (speed > 0.03 ? 5.6 : 3);
	const big = speed > 0.03 ? 1 : 0.45;
	const kick = (phase: number): [number, number] => [
		Math.sin(beat + phase) * 17 * big + 4,
		-(1 + Math.sin(beat + phase + 1.3)) * 13 * big - 4
	];
	const [one, two] = [kick(0), kick(Math.PI)];
	if (pose === 'hover') {
		return {
			rise: 0,
			pitch: -18,
			lean: -6,
			hip: [one[0] + 8, two[0] + 8],
			knee: [one[1] - 10, two[1] - 10],
			ankle: 25,
			shoulder: [torch ? 148 : 20 + 6 * Math.sin(t), 28 - 6 * Math.sin(t)],
			elbow: [torch ? 5 : 45, 60]
		};
	}
	return {
		rise: 0,
		pitch: -84,
		lean: 0,
		hip: [one[0], two[0]],
		knee: [one[1], two[1]],
		ankle: 8,
		// The torch arm is held ahead; the other trails along the side.
		shoulder: [torch ? 172 : 12, 6],
		elbow: [torch ? 8 : 22, 18]
	};
}

function between(a: Angles, b: Angles, k: number): Angles {
	const one = (x: number, y: number) => x + (y - x) * k;
	const two = (x: [number, number], y: [number, number]): [number, number] => [
		one(x[0], y[0]),
		one(x[1], y[1])
	];
	return {
		rise: one(a.rise, b.rise),
		pitch: one(a.pitch, b.pitch),
		lean: one(a.lean, b.lean),
		hip: two(a.hip, b.hip),
		knee: two(a.knee, b.knee),
		ankle: one(a.ankle, b.ankle),
		shoulder: two(a.shoulder, b.shoulder),
		elbow: two(a.elbow, b.elbow)
	};
}

export function createFigure(
	kit: Kit,
	thing: Thing,
	wetten: (material: THREE.MeshStandardMaterial) => void
) {
	const look = SUITS[thing.suit];
	const dry = new kit.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
	const wet = dry.clone();
	wetten(wet);
	const meshes: THREE.Mesh[] = [];
	const made: THREE.BufferGeometry[] = [];
	const painted = (geometry: THREE.BufferGeometry, colour: string) => {
		const out = geometry.index ? geometry.toNonIndexed() : geometry;
		out.deleteAttribute('uv');
		const c = new kit.Color(colour);
		const all = new Float32Array(out.attributes.position.count * 3);
		for (let i = 0; i < all.length; i += 3) c.toArray(all, i);
		out.setAttribute('color', new kit.BufferAttribute(all, 3));
		return out;
	};
	// A limb from its joint down -y, thicker where it starts, rounded at both ends.
	const limb = (colour: string, length: number, wide: number, thin: number) => [
		painted(
			new kit.CylinderGeometry(wide, thin, length, 9, 1, true).translate(0, -length / 2, 0),
			colour
		),
		painted(new kit.SphereGeometry(wide, 9, 6), colour),
		painted(new kit.SphereGeometry(thin, 9, 6).translate(0, -length, 0), colour)
	];
	const joint = (parent: THREE.Group, x: number, y: number, z: number) => {
		const group = new kit.Group();
		group.position.set(x, y, z);
		parent.add(group);
		return group;
	};
	const flesh = (parent: THREE.Group, geometries: THREE.BufferGeometry[]) => {
		const geometry = kit.mergeGeometries(geometries);
		for (const one of geometries) one.dispose();
		made.push(geometry);
		const mesh = new kit.Mesh(geometry, dry);
		parent.add(mesh);
		meshes.push(mesh);
	};

	const group = new kit.Group();
	const body = joint(group, 0, 0, 0);
	const spine = joint(body, 0, 0, 0);
	const trunk = [
		...limb(look.body, 0.4, 0.15, 0.12).map((g) => g.scale(1, -1, 1.28).translate(0, 0.04, 0)),
		painted(new kit.SphereGeometry(0.125, 10, 8).scale(1, 0.85, 1.25), look.legs),
		painted(
			new kit.SphereGeometry(0.105, 14, 10).scale(1, 1.15, 0.92).translate(0.01, 0.69, 0),
			SKIN
		),
		painted(
			new kit.SphereGeometry(0.108, 12, 7, 0, Math.PI * 2, 0, 1.25)
				.rotateZ(0.35)
				.translate(0.002, 0.705, 0),
			'#3b2f27'
		),
		painted(new kit.CylinderGeometry(0.052, 0.06, 0.12, 8).translate(0, 0.56, 0), SKIN)
	];
	// Indoors the two faces of a turned cylinder would show inside out: it is drawn from both sides.
	dry.side = wet.side = kit.DoubleSide;
	if (thing.gear) {
		for (const z of [-0.085, 0.085]) {
			trunk.push(
				painted(
					new kit.CylinderGeometry(0.075, 0.075, 0.44, 10).translate(-0.19, 0.28, z),
					'#8d979b'
				),
				painted(new kit.SphereGeometry(0.075, 10, 6).translate(-0.19, 0.5, z), '#8d979b')
			);
		}
		trunk.push(
			painted(new kit.BoxGeometry(0.06, 0.08, 0.16).translate(0.11, 0.71, 0), '#4a5862'),
			painted(new kit.BoxGeometry(0.05, 0.05, 0.08).translate(0.11, 0.63, 0), '#1a1f24')
		);
	}
	flesh(spine, trunk);
	const legs = [-1, 1].map((s) => {
		const hip = joint(body, 0, 0, 0.095 * s);
		flesh(hip, limb(look.legs, 0.43, 0.088, 0.066));
		const knee = joint(hip, 0, -0.43, 0);
		flesh(knee, limb(look.limbs === SKIN ? SKIN : look.limbs, 0.43, 0.062, 0.042));
		const ankle = joint(knee, 0, -0.44, 0);
		const foot = [
			painted(new kit.BoxGeometry(0.075, 0.2, 0.09).translate(0, -0.07, 0), look.limbs)
		];
		if (thing.gear) {
			foot.push(
				painted(
					new kit.CylinderGeometry(0.045, 0.11, 0.46, 8).scale(0.16, 1, 1).translate(0, -0.34, 0),
					'#2c3a46'
				)
			);
		}
		flesh(ankle, foot);
		return { hip, knee, ankle };
	});
	const arms = [-1, 1].map((s) => {
		const shoulder = joint(spine, 0, 0.46, 0.215 * s);
		flesh(shoulder, limb(look.body, 0.3, 0.06, 0.047));
		const elbow = joint(shoulder, 0, -0.3, 0);
		flesh(elbow, limb(look.limbs, 0.29, 0.045, 0.03));
		return { shoulder, elbow };
	});
	// The torch is in the leading hand, and points on from the forearm.
	const hand = joint(arms[0].elbow, 0, -0.31, 0);

	const rad = (d: number) => (d * Math.PI) / 180;
	return {
		group,
		hand,
		// `t` is the film's second; `underwater` picks the look of what is seen through water.
		set(state: State, t: number, underwater: boolean) {
			const of = (pose: Pose) => angles(pose, state.gone, t, state.speed, !!thing.torch);
			const a = state.mix < 1 ? between(of(state.was), of(state.pose), state.mix) : of(state.pose);
			group.position.set(...state.at);
			group.rotation.y = -state.heading;
			body.position.y = a.rise;
			body.rotation.z = rad(a.pitch);
			spine.rotation.z = rad(a.lean);
			legs.forEach((leg, i) => {
				leg.hip.rotation.z = rad(a.hip[i]);
				leg.knee.rotation.z = rad(a.knee[i]);
				leg.ankle.rotation.z = rad(a.ankle);
			});
			arms.forEach((arm, i) => {
				arm.shoulder.rotation.z = rad(a.shoulder[i]);
				arm.elbow.rotation.z = rad(a.elbow[i]);
			});
			for (const mesh of meshes) mesh.material = underwater ? wet : dry;
		},
		dispose() {
			for (const one of made) one.dispose();
			dry.dispose();
			wet.dispose();
		}
	};
}
