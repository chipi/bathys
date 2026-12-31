// The one family of people of the village, for the walk, its buildings and the films: drawn in the manner of
// a clear line, with round heads, a small nose, two dots for eyes and a line for a mouth, mittens with a thumb
// and clothes with a fold or two. Nobody is a likeness of a real person or of a drawn one. A figure looks
// along +x. Poses are angles at its joints, and one passes into another by mixing them.
import type * as THREE from 'three';
import type { Pose } from '#lib/site/film.ts';
import type { Figure } from '#lib/site/types.ts';
import type { Kit } from './film/kit.ts';
import { HAIRS, RED, SKINS, SUITS, TRUNKS } from './person.ts';

export interface Look {
	suit: 'plain' | 'silver' | 'black';
	// Mask, air cylinders and fins.
	gear?: boolean;
	// The mask drawn heavy, frame and strap, for one seen as a diver from across a room.
	mask?: boolean;
	// The red knitted cap, worn in the dry only.
	beanie?: boolean;
	// What one is dressed in where it is not the usual of the suit: a short flowered dress indoors, or a
	// diving tunic with a small lung and the mask not yet on.
	wear?: 'dress' | 'tunic';
	// Which of the family: it settles height, build, hair, skin and clothes.
	who: number;
}

/** What a figure is at: a pose, the one it comes from and how far it has passed. */
export interface Posed {
	pose: Pose;
	was?: Pose;
	mix?: number;
	// Metres gone over the ground, which the steps keep time with.
	gone?: number;
	speed?: number;
	// How far one in the water has drawn the legs up, 0 to 1, to pass where there is no room to stretch.
	tuck?: number;
	// How far one in the water has put an arm out ahead to take hold of something, 0 to 1.
	reach?: number;
}

export interface Person {
	// Set it where the thing is: the floor point of one upright or seated, the hips of one in the water.
	group: THREE.Group;
	// The leading hand, for what it holds.
	hand: THREE.Group;
	set(posed: Posed, t: number, underwater: boolean): void;
	dispose(): void;
}

export interface Making {
	// `far` is about a fifth of the triangles: no face and no outline.
	detail?: 'near' | 'far';
	// Puts a material under the water's rule of colour.
	wetten?: (material: THREE.MeshStandardMaterial) => void;
}

// Angles in degrees; positive swings a limb forward. `pitch` turns the whole body, -90 to lie face down.
interface Angles {
	// How high the hips stand over the figure's place.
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
		rise: 0.92,
		pitch: 0,
		lean: 0,
		hip: [0, 0],
		knee: [0, 0],
		ankle: 90,
		shoulder: [5, -1],
		elbow: [20, 14]
	};
	if (pose === 'stand') return still;
	if (pose === 'sit') {
		// On a seat 46 cm high, forearms forward over a table or a desk.
		return {
			...still,
			rise: 0.55,
			lean: -5,
			hip: [88, 86],
			knee: [-90, -84],
			shoulder: [8, 12],
			elbow: [62, 58]
		};
	}
	if (pose === 'walk') {
		const s = Math.sin(gone * 4.4);
		const c = Math.cos(gone * 4.4);
		return {
			...still,
			// The foot that bears stays on the floor, however long the stride.
			rise: 0.936 - 0.875 * (1 - Math.cos(rad(24 * s))),
			lean: -4,
			hip: [24 * s, -24 * s],
			knee: [-32 * Math.max(0, c), -32 * Math.max(0, -c)],
			shoulder: [-18 * s, 18 * s],
			elbow: [20, 20]
		};
	}
	if (pose === 'climb') {
		// One rung every 32 cm, hand and foot of opposite sides together.
		const s = 0.5 + 0.5 * Math.sin((gone / 0.64) * Math.PI * 2);
		return {
			...still,
			lean: -8,
			// The toes, and any fins, hang down clear of the rungs.
			ankle: 8,
			hip: [8 + 36 * s, 44 - 36 * s],
			knee: [-18 - 78 * s, -96 + 78 * s],
			shoulder: [95 + 45 * (1 - s), 95 + 45 * s],
			elbow: [40 + 40 * s, 80 - 40 * s]
		};
	}
	if (pose === 'work') {
		// Kneeling on both knees, the shins along the floor: the weight is plainly on it.
		const busy = Math.sin(t * 1.9);
		return {
			...still,
			rise: 0.47,
			lean: -24,
			hip: [12, 4],
			knee: [-103, -95],
			ankle: 20,
			shoulder: [50 + 6 * busy, 42 - 8 * busy],
			elbow: [42 - 12 * busy, 50 + 12 * busy]
		};
	}
	if (pose === 'lie') {
		// On the front on a mattress: the chest raised on the forearms, the face ahead to a little window,
		// the shins up behind, where there is no room to stretch out.
		return {
			...still,
			rise: 0,
			pitch: -90,
			lean: 16,
			hip: [0, 2],
			knee: [-52, -48],
			ankle: 20,
			shoulder: [112, 116],
			elbow: [112, 108]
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

const rad = (degrees: number) => (degrees * Math.PI) / 180;

export function createPeople(kit: Kit) {
	// One set of surfaces for all who are drawn under one rule of colour.
	const held = new Map<Making['wetten'], ReturnType<typeof surfacesOf>>();
	function surfacesOf(wetten: Making['wetten']) {
		const dry = new kit.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
		const wet = dry.clone();
		wetten?.(wet);
		// The clear line: the same shape a little larger, seen from inside, in near black.
		const ink = new kit.MeshBasicMaterial({ color: '#15100e', side: kit.BackSide });
		ink.onBeforeCompile = (shader) => {
			shader.vertexShader = shader.vertexShader.replace(
				'#include <begin_vertex>',
				`#include <begin_vertex>
        float away = -(modelViewMatrix * vec4(position, 1.0)).z;
        transformed += normalize(normal) * clamp(away * 0.0013, 0.0016, 0.0062);`
			);
		};
		ink.customProgramCacheKey = () => 'clear-line';
		return { dry, wet, ink };
	}
	function surfaces(wetten: Making['wetten']) {
		const found = held.get(wetten) ?? surfacesOf(wetten);
		held.set(wetten, found);
		return found;
	}

	function make(look: Look, { detail = 'near', wetten }: Making = {}, torch = false): Person {
		const near = detail === 'near';
		const skin = SKINS[look.who % SKINS.length];
		const hair = HAIRS[(look.who * 3 + 1) % HAIRS.length];
		const suit = SUITS[look.suit];
		// Indoors, at 27 °C, as the photographs of 1963 show them: trunks and bare feet, the chest bare for
		// most, a white T-shirt or an open shirt for some.
		const indoors = look.suit === 'plain';
		const wear = !indoors
			? 'suit'
			: look.who % 5 === 4
				? 'open'
				: look.who % 3 === 1
					? 'tee'
					: 'bare';
		const own = look.wear;
		const usual = suit.body || (wear === 'tee' ? '#ece8dc' : wear === 'open' ? '#6f8c5c' : skin);
		const shirt = own === 'dress' ? '#dfe3ea' : own === 'tunic' ? '#27344d' : usual;
		const trunks = own ? shirt : indoors ? TRUNKS[look.who % TRUNKS.length] : suit.legs;
		const thigh = indoors ? skin : suit.legs;
		const shin = indoors ? skin : suit.limbs;
		const forearm = indoors ? skin : suit.limbs;
		const height = 0.95 + ((look.who * 7) % 9) * 0.011;
		const broad = 0.93 + ((look.who * 5) % 7) * 0.025;

		const { dry, wet, ink } = surfaces(wetten);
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
		const round = near ? 7 : 5;
		// A shape turned about its own length: [how far down from the joint, how thick] from the top.
		const turned = (colour: string, profile: [number, number][]) =>
			painted(
				new kit.LatheGeometry(
					[...profile].reverse().map(([down, r]) => new kit.Vector2(r, -down)),
					round
				),
				colour
			);
		const ball = (colour: string, r: number, x: number, y: number, z: number, high = 1, wide = 1) =>
			painted(
				new kit.SphereGeometry(r, near ? 7 : 5, near ? 5 : 3)
					.scale(1, high, wide)
					.translate(x, y, z),
				colour
			);
		const box = (colour: string, size: [number, number, number], x: number, y: number, z: number) =>
			painted(new kit.BoxGeometry(...size).translate(x, y, z), colour);
		const joint = (parent: THREE.Group, x: number, y: number, z: number) => {
			const group = new kit.Group();
			group.position.set(x, y, z);
			parent.add(group);
			return group;
		};
		// One mesh for what moves together; `lined` gives it the outline.
		const flesh = (parent: THREE.Group, geometries: THREE.BufferGeometry[], lined = true) => {
			const geometry = kit.mergeGeometries(geometries);
			for (const one of geometries) one.dispose();
			made.push(geometry);
			const mesh = new kit.Mesh(geometry, dry);
			parent.add(mesh);
			meshes.push(mesh);
			if (near && lined) parent.add(new kit.Mesh(geometry, ink));
		};

		const group = new kit.Group();
		group.scale.setScalar(height);
		const body = joint(group, 0, 0, 0);
		const spine = joint(body, 0, 0, 0);
		const skirt = joint(body, 0, 0, 0);
		flesh(spine, [
			turned(shirt, [
				[-0.52, 0.045],
				[-0.48, 0.12],
				[-0.4, 0.145],
				[-0.3, 0.135],
				[-0.16, 0.11],
				// The fold where the shirt hangs over the belt.
				[-0.07, 0.127],
				[-0.04, 0.112]
			]).scale(0.78, 1, 1.3 * broad),
			turned(trunks, [
				[-0.06, 0.111],
				[0.03, 0.125],
				[0.075, 0.11],
				[0.095, 0.0]
			]).scale(0.82, 1, 1.22 * broad),
			turned(skin, [
				[-0.6, 0.042],
				[-0.5, 0.05]
			])
		]);
		if (own) {
			// The skirt of the dress, or the tunic's hem, flaring from the hips; it lies along the thighs of one
			// who sits.
			const hem = own === 'dress' ? 0.17 : 0.14;
			flesh(skirt, [
				turned(shirt, [
					[-0.08, 0.11],
					[0.06, 0.15],
					[own === 'dress' ? 0.26 : 0.2, hem]
				]).scale(0.85, 1, 1.15)
			]);
			// Bare shoulders, and on the dress the flowers.
			flesh(spine, [ball(skin, 0.075, 0, 0.45, 0, 0.7, 1.9)], false);
			if (near && own === 'dress') {
				flesh(
					spine,
					[...Array(18).keys()].map((n) => {
						const a = n * 2.4;
						const y = 0.06 + (n % 6) * 0.06;
						return ball('#2f4f8f', 0.017, Math.cos(a) * 0.1, y, Math.sin(a) * 0.15);
					}),
					false
				);
			}
		}
		if (own === 'tunic') {
			// A small lung on the back.
			flesh(
				spine,
				[-0.06, 0.06].flatMap((z) => [
					painted(
						new kit.CylinderGeometry(0.055, 0.055, 0.34, 10).translate(-0.16, 0.29, z),
						'#aab4b8'
					),
					ball('#aab4b8', 0.055, -0.16, 0.46, z)
				])
			);
		}
		if (near && wear === 'open' && !own) {
			// Open down the front.
			flesh(spine, [box(skin, [0.02, 0.34, 0.075], 0.108, 0.3, 0)], false);
		}
		// The head is round and a little large, as a drawn one is.
		const head = joint(spine, 0.01, 0.705, 0);
		flesh(head, [
			painted(new kit.SphereGeometry(0.113, near ? 12 : 7, near ? 8 : 5), skin),
			...(near && !look.gear ? [ball(skin, 0.024, 0.113, -0.012, 0)] : [])
		]);
		if (near) {
			const face = [
				ball(skin, 0.024, -0.005, -0.008, 0.11, 1.3, 0.6),
				ball(skin, 0.024, -0.005, -0.008, -0.11, 1.3, 0.6)
			];
			if (!look.gear) {
				face.push(
					ball('#141010', 0.0115, 0.106, 0.018, 0.038, 1.3),
					ball('#141010', 0.0115, 0.106, 0.018, -0.038, 1.3),
					box('#5a2f28', [0.008, 0.006, 0.042], 0.103, -0.05, 0)
				);
			}
			flesh(head, face, false);
		}
		const cap = (r: number, down: number, colour: string) =>
			painted(
				new kit.SphereGeometry(r, near ? 10 : 6, near ? 5 : 3, 0, Math.PI * 2, 0, down).rotateZ(
					0.45
				),
				colour
			);
		if (look.beanie) {
			flesh(head, [
				cap(0.12, 1.25, RED).scale(1, 1.42, 1),
				painted(
					new kit.CylinderGeometry(0.122, 0.127, 0.052, near ? 10 : 6, 1, true)
						.translate(0, 0.052, 0)
						.rotateZ(0.45),
					'#a3211a'
				)
			]);
		} else if (own) {
			flesh(head, [cap(0.12, 1.5, '#c8a468'), ball('#c8a468', 0.062, -0.085, 0.085, 0)]);
		} else flesh(head, [cap(0.119, look.who % 4 === 3 ? 1.0 : 1.34, hair)]);
		if (look.gear) {
			const kitted = [
				box('#20242a', [0.035, 0.066, 0.15], 0.108, 0.018, 0),
				box('#9fc4cc', [0.012, 0.045, 0.125], 0.128, 0.018, 0),
				box('#20242a', [0.045, 0.035, 0.05], 0.11, -0.052, 0)
			];
			if (look.mask) {
				kitted.push(
					box('#0f1215', [0.05, 0.095, 0.185], 0.112, 0.022, 0),
					box('#bfe6ee', [0.014, 0.064, 0.15], 0.136, 0.022, 0)
				);
				// The strap round the head.
				kitted.push(
					painted(
						new kit.CylinderGeometry(0.118, 0.118, 0.03, near ? 14 : 8, 1, true).translate(
							0,
							0.022,
							0
						),
						'#0f1215'
					)
				);
			}
			flesh(head, kitted, false);
			// The two hoses of the lung, from the mouth back to its valve.
			flesh(
				head,
				[-1, 1].flatMap((s) =>
					[
						[0.085, -0.075, 0.075],
						[0.03, -0.1, 0.115],
						[-0.05, -0.1, 0.11],
						[-0.11, -0.095, 0.065]
					].map(([x, y, z]) => ball('#1a1f24', 0.026, x, y, z * s, 1, 1.4))
				),
				false
			);
			const tanks = [-0.085, 0.085].flatMap((z) => [
				painted(
					new kit.CylinderGeometry(0.072, 0.072, 0.44, near ? 10 : 5).translate(-0.18, 0.28, z),
					'#aab4b8'
				),
				ball('#aab4b8', 0.072, -0.18, 0.5, z)
			]);
			flesh(spine, tanks);
		}
		const legs = [-1, 1].map((s) => {
			const hip = joint(body, 0, 0, 0.088 * s);
			flesh(hip, [
				// Trunks reach a third of the way to the knee.
				...(indoors
					? [
							turned(trunks, [
								[-0.03, 0.058],
								[0.04, 0.087],
								[0.15, 0.08]
							])
						]
					: []),
				turned(thigh, [
					[-0.03, 0.055],
					[0.04, 0.083],
					[0.2, 0.072],
					[0.36, 0.056],
					[0.43, 0.052]
				]),
				ball(shin, 0.052, 0, -0.43, 0)
			]);
			const knee = joint(hip, 0, -0.43, 0);
			flesh(knee, [
				turned(shin, [
					[0.0, 0.052],
					[0.11, 0.059],
					[0.24, 0.046],
					[0.4, 0.033],
					[0.44, 0.035]
				])
			]);
			const ankle = joint(knee, 0, -0.44, 0);
			// The foot, lying along -y of its joint: heel to toes.
			const soled = look.suit === 'plain' ? skin : suit.limbs;
			const foot = [ball(soled, 0.044, 0.004, -0.06, 0, 2.4)];
			if (look.gear) {
				foot.push(
					painted(
						new kit.CylinderGeometry(0.045, 0.11, 0.46, near ? 10 : 5)
							.scale(0.16, 1, 1)
							.translate(0, -0.36, 0),
						'#31424f'
					)
				);
			}
			flesh(ankle, foot);
			return { hip, knee, ankle };
		});
		const arms = [-1, 1].map((s) => {
			const shoulder = joint(spine, 0, 0.44, 0.168 * broad * s);
			flesh(shoulder, [
				ball(shirt, 0.054, 0, -0.012, 0),
				turned(shirt, [
					[0.0, 0.052],
					[0.12, 0.045],
					// A short sleeve ends in a fold.
					[0.17, 0.052],
					[0.175, 0.042]
				]),
				turned(forearm, [
					[0.17, 0.042],
					[0.29, 0.035]
				]),
				ball(forearm, 0.035, 0, -0.29, 0)
			]);
			const elbow = joint(shoulder, 0, -0.29, 0);
			flesh(elbow, [
				turned(forearm, [
					[0.0, 0.035],
					[0.07, 0.04],
					[0.25, 0.025]
				]),
				// A mitten and its thumb.
				ball(skin, 0.033, 0, -0.305, 0, 1.6),
				ball(skin, 0.014, 0.032, -0.29, 0, 2.0)
			]);
			return { shoulder, elbow };
		});
		const hand = joint(arms[0].elbow, 0, -0.33, 0);

		return {
			group,
			hand,
			set(posed, t, underwater) {
				const of = (pose: Pose) => angles(pose, posed.gone ?? 0, t, posed.speed ?? 0, torch);
				const mix = posed.mix ?? 1;
				const open =
					mix < 1 && posed.was ? between(of(posed.was), of(posed.pose), mix) : of(posed.pose);
				const folded: Angles = {
					...open,
					hip: [18, 14],
					knee: [-90, -84],
					ankle: 6
				};
				const bent = posed.tuck ? between(open, folded, posed.tuck) : open;
				const ahead: Angles = {
					...bent,
					shoulder: [172, bent.shoulder[1]],
					elbow: [8, bent.elbow[1]]
				};
				const a = posed.reach ? between(bent, ahead, posed.reach) : bent;
				// Getting up and sitting down, the feet stay on the floor.
				const rising = mix < 1 && (posed.pose === 'sit' || posed.was === 'sit');
				const legs0 = 0.43 * Math.cos(rad(a.hip[0])) + 0.44 * Math.cos(rad(a.hip[0] + a.knee[0]));
				body.position.y = rising ? Math.max(a.rise, legs0 + 0.05) : a.rise;
				body.rotation.z = rad(a.pitch);
				spine.rotation.z = rad(a.lean);
				const along = (a.hip[0] + a.hip[1]) / 2;
				skirt.rotation.z = rad(along);
				// Lying on the thighs, the cloth is pressed flat.
				skirt.scale.x = 1 - 0.5 * Math.min(1, Math.max(0, along) / 85);
				// One who lies out in the water holds the head up to see ahead.
				head.rotation.z = rad(Math.max(0, -a.pitch - 30));
				legs.forEach((leg, i) => {
					leg.hip.rotation.z = rad(a.hip[i]);
					leg.knee.rotation.z = rad(a.knee[i]);
					leg.ankle.rotation.z = rad(a.ankle);
				});
				arms.forEach((arm, i) => {
					arm.shoulder.rotation.z = rad(a.shoulder[i]);
					arm.elbow.rotation.z = rad(a.elbow[i]);
					// Arms hang a little clear of the body.
					arm.shoulder.rotation.x = rad((i ? -1 : 1) * (a.pitch < -40 ? 2 : 7));
				});
				for (const mesh of meshes) mesh.material = underwater ? wet : dry;
			},
			dispose() {
				for (const one of made) one.dispose();
			}
		};
	}

	/**
	 * The people who stand still in a site, by group: `at` is the floor point of one seated or standing and
	 * the hips of one swimming, `turn` the way it faces, as the site file has them. A group is drawn as one
	 * shape and its line.
	 */
	function still(all: Figure[], making: Making = {}) {
		const shapes = new Map<string, Map<THREE.Material, THREE.BufferGeometry[]>>();
		all.forEach((one, i) => {
			const swims = one.pose === 'swim';
			const person = make({ suit: one.suit, gear: swims, beanie: one.beanie, who: i }, making);
			person.set({ pose: one.pose, speed: swims ? 0.2 : 0 }, i * 0.7, swims);
			person.group.position.set(...one.at);
			person.group.rotation.y = -one.turn;
			person.group.updateMatrixWorld(true);
			const surfaces = shapes.get(one.group) ?? new Map();
			shapes.set(one.group, surfaces);
			person.group.traverse((found) => {
				const mesh = found as THREE.Mesh;
				if (!mesh.isMesh) return;
				const material = mesh.material as THREE.Material;
				const list = surfaces.get(material) ?? [];
				surfaces.set(material, list);
				list.push(mesh.geometry.clone().applyMatrix4(mesh.matrixWorld));
			});
			person.dispose();
		});
		return new Map(
			[...shapes].map(([name, surfaces]) => {
				const group = new kit.Group();
				for (const [material, list] of surfaces) {
					group.add(new kit.Mesh(kit.mergeGeometries(list), material));
					for (const geometry of list) geometry.dispose();
				}
				return [name, group] as const;
			})
		);
	}

	return { make, still };
}

export type People = ReturnType<typeof createPeople>;
