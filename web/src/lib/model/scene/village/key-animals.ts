// The village's animals a reader stops for: where each one is and what it does. Their shapes are in
// `moray.ts`, `trigger.ts`, `sardines.ts` and `claude.ts`; the places come from the site's "life".
import * as THREE from './lent.ts';
import type { Life } from '#lib/site/types.ts';
import { parrot } from './claude.ts';
import { julesAt } from './jules-way.ts';
import { giantMoray, MORAY_SIZE } from './moray.ts';
import { noise, seeded } from './noise.ts';
import { nearest, type Ground } from './reef.ts';
import { sardines, type Intruder } from './sardines.ts';
import { titanTrigger } from './trigger.ts';

export const KEY_KINDS: Life['kind'][] = ['moray', 'trigger', 'sardine', 'parrot'];

// Just outside the two large panes of the house, and the wall they are in.
export const PANES: [number, number, number][] = [
	[-0.65, -8.31, 9.38],
	[-0.65, -8.31, 10.62]
];
export const PANE_WALL = -0.02;

const step = (v: number, low: number, high: number) => THREE.MathUtils.smoothstep(v, low, high);

/** Which of the three triggerfish it is, by how the site sets it. */
export const triggerPart = (one: Life) =>
	(one.tilt ?? 0) > 20 ? 'hatch' : (one.tilt ?? 0) < -20 ? 'blower' : 'guard';

/**
 * What a triggerfish does at a moment, from where the site puts it: how far it has moved, how it is
 * turned and how far its mouth is open.
 */
export function triggerAct(part: ReturnType<typeof triggerPart>, one: Life, clock: number) {
	const tilt = ((one.tilt ?? 0) * Math.PI) / 180;
	const heading = one.heading ?? 0;
	const at = new THREE.Vector3(...one.at);
	if (part === 'hatch') {
		// It waits nose up with its eye just clear of the water, then puts its head out and snaps for a scrap.
		const t = (clock + 3) % 11;
		const up = step(t, 1, 2.2) * (1 - step(t, 5.2, 6.8));
		at.y += up * 0.07 + Math.sin(clock * 1.3) * 0.004;
		const snap = t > 2.4 && t < 4.6 ? Math.abs(Math.sin((t - 2.4) * 5)) * 0.42 : 0;
		// It lies a little over to one side, so that whoever stands at the hatch sees its flank.
		return { at, heading, tilt, roll: -0.4, gape: 0.04 + snap };
	}
	if (part === 'blower') {
		// Head down over the eggs, it blows water on them in short gusts.
		const puff = Math.max(0, Math.sin(clock * 4.4)) * (clock % 6 < 3.6 ? 1 : 0);
		at.y += Math.sin(clock * 0.9) * 0.015 + puff * 0.012;
		return { at, heading, tilt, roll: 0, gape: 0.05 + puff * 0.22 };
	}
	// The other circles round, watching.
	const a = clock * 0.33;
	at.x += Math.cos(a) * 0.35;
	at.z -= Math.sin(a) * 0.35;
	at.y += Math.sin(clock * 0.7) * 0.04;
	return {
		at,
		heading: a + Math.PI / 2,
		tilt: 0,
		roll: 0,
		gape: 0.05 + 0.04 * Math.sin(clock * 2)
	};
}

/** The sand stirred up where the water the fish blows strikes it. */
function puffs() {
	const random = seeded(23);
	const count = 60;
	const seed = Array.from({ length: count }, () => [random(), random(), random()]);
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
	const points = new THREE.Points(
		geometry,
		new THREE.PointsMaterial({
			color: '#b9ac8c',
			size: 0.012,
			transparent: true,
			opacity: 0.55,
			depthWrite: false
		})
	);
	points.frustumCulled = false;
	return {
		points,
		move(clock: number, mouth: THREE.Vector3, down: THREE.Vector3) {
			const P = geometry.attributes.position;
			const blowing = clock % 6 < 3.6;
			points.visible = blowing;
			seed.forEach(([a, b, c], i) => {
				const t = (clock * 1.4 + a) % 1;
				P.setXYZ(
					i,
					mouth.x + down.x * t * 0.3 + (b - 0.5) * t * 0.22,
					mouth.y + down.y * t * 0.24 + Math.max(0, t - 0.7) * c * 0.25,
					mouth.z + down.z * t * 0.3 + (c - 0.5) * t * 0.22
				);
			});
			P.needsUpdate = true;
		}
	};
}

/**
 * How far out of the wall's mean face the rock stands at each point of the moray's home: x as a function
 * of (y, z) there, from the reef's own triangles. 0 where there is none.
 */
export function wallAt(ground: Ground, home: THREE.Object3D, within = 1.2) {
	home.updateMatrixWorld();
	const toHome = home.matrixWorld.clone().invert();
	const { position, index } = ground;
	const near: THREE.Triangle[] = [];
	for (let i = 0; i < index.length; i += 3) {
		const a = new THREE.Vector3().fromArray(position, index[i] * 3);
		if (a.distanceToSquared(home.position) > within * within * 2) continue;
		const b = new THREE.Vector3().fromArray(position, index[i + 1] * 3);
		const c = new THREE.Vector3().fromArray(position, index[i + 2] * 3);
		near.push(
			new THREE.Triangle(a.applyMatrix4(toHome), b.applyMatrix4(toHome), c.applyMatrix4(toHome))
		);
	}
	const ray = new THREE.Ray(new THREE.Vector3(), new THREE.Vector3(-1, 0, 0));
	const hit = new THREE.Vector3();
	return (y: number, z: number) => {
		ray.origin.set(0.6, y, z);
		let out = -Infinity;
		for (const t of near) {
			if (ray.intersectTriangle(t.a, t.b, t.c, false, hit)) out = Math.max(out, hit.x);
		}
		return out > -0.6 ? out : 0;
	};
}

/** The crack in the rock the moray lives in: dark, uneven, taller than it is wide, lying on the rock. */
function burrow(wall: (y: number, z: number) => number) {
	const [round, rings] = [22, 5];
	const edge = (i: number) => {
		const a = ((i % round) / round) * Math.PI * 2;
		const k = 0.55 + noise(Math.cos(a) * 2.3, Math.sin(a) * 2.3, 4) * 0.9;
		return [Math.sin(a) * 0.19 * k + Math.cos(a) * 0.05, Math.cos(a) * 0.13 * k];
	};
	const position: number[] = [];
	const colour: number[] = [];
	const index: number[] = [];
	for (let r = 0; r <= rings; r++) {
		for (let i = 0; i <= round; i++) {
			const [y, z] = edge(i).map((v) => (v * r) / rings);
			position.push(wall(y, z) + 0.008, y, z);
			// Black within, and its lips fading into the rock.
			colour.push(0.02, 0.02, 0.016, Math.min(1, (1 - r / rings) * 4));
		}
	}
	for (let r = 0; r < rings; r++) {
		for (let i = 0; i < round; i++) {
			const a = r * (round + 1) + i;
			const b = a + round + 1;
			index.push(a, b, a + 1, a + 1, b, b + 1);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
	g.setAttribute('color', new THREE.Float32BufferAttribute(colour, 4));
	g.setIndex(index);
	g.computeVertexNormals();
	return new THREE.Mesh(
		g,
		new THREE.MeshStandardMaterial({
			vertexColors: true,
			roughness: 1,
			side: THREE.DoubleSide,
			transparent: true,
			depthWrite: false
		})
	);
}

interface Making {
	wetten?: (material: THREE.MeshStandardMaterial) => void;
	ground?: Ground;
}

export function keyAnimals(all: Life[], { wetten = () => {}, ground }: Making = {}) {
	const group = new THREE.Group();
	const moves: ((clock: number, eye: THREE.Vector3 | null) => void)[] = [];
	const jules = all.find((one) => one.kind === 'barracuda');

	for (const one of all.filter((each) => each.kind === 'trigger')) {
		const part = triggerPart(one);
		const fish = titanTrigger(wetten);
		fish.object.name = 'trigger';
		fish.object.scale.setScalar(one.size);
		group.add(fish.object);
		const sand = part === 'blower' ? puffs() : null;
		if (sand) group.add(sand.points);
		moves.push((clock) => {
			const act = triggerAct(part, one, clock);
			fish.object.position.copy(act.at);
			fish.object.rotation.set(act.roll, act.heading, act.tilt, 'YZX');
			fish.move(clock + one.size * 40, act.gape);
			if (sand) {
				const down = new THREE.Vector3(1, 0, 0).applyQuaternion(fish.object.quaternion);
				sand.move(
					clock,
					down
						.clone()
						.multiplyScalar(one.size * 0.52)
						.add(act.at),
					down
				);
			}
		});
	}

	for (const one of all.filter((each) => each.kind === 'moray')) {
		const moray = giantMoray(wetten);
		const home = new THREE.Group();
		home.name = 'moray';
		home.scale.setScalar(one.size / MORAY_SIZE);
		home.add(moray.object, burrow(ground ? wallAt(ground, home) : () => 0));
		home.position.set(...one.at);
		if (ground) {
			// Out of the wall where it stands, its own x the way out of the rock.
			const found = nearest(ground, one.at);
			const out = found.normal;
			const up = new THREE.Vector3(0, 1, 0).addScaledVector(out, -out.y).normalize();
			home.quaternion.setFromRotationMatrix(
				new THREE.Matrix4().makeBasis(out, up, out.clone().cross(up))
			);
			home.position.copy(found.at);
		}
		// Its place is moved out or in to where the rock's face in fact is.
		const wall = ground ? wallAt(ground, home) : () => 0;
		if (ground) {
			home.translateX(wall(0, 0) / home.scale.x);
			home.updateMatrixWorld();
		}
		group.add(home);
		moves.push((clock, eye) => {
			home.updateMatrixWorld();
			moray.move(clock, eye ? home.worldToLocal(eye.clone()) : null);
		});
	}

	for (const one of all.filter((each) => each.kind === 'sardine')) {
		const school = sardines(
			{
				at: one.at,
				spread: one.spread,
				count: one.count,
				panes: PANES,
				wall: PANE_WALL
			},
			{ size: one.size, sizeTo: one.size_to ?? one.size },
			wetten
		);
		school.object.name = 'sardine';
		group.add(school.object);
		moves.push((clock, eye) => {
			const near: Intruder[] = [];
			if (eye) near.push({ at: [eye.x, eye.y, eye.z], room: 0.55 });
			if (jules) {
				const he = julesAt(jules.at, jules.heading ?? 0, clock);
				near.push({ at: he.at, room: jules.size * 0.6 });
			}
			school.move(clock, eye, near);
		});
	}

	// The parrot is in the dry: the water takes nothing from it.
	for (const one of all.filter((each) => each.kind === 'parrot')) {
		const claude = parrot();
		claude.group.name = 'parrot';
		claude.group.position.set(...one.at);
		claude.group.rotation.y = one.heading ?? 0;
		group.add(claude.group);
		moves.push((clock) => claude.move(clock));
	}

	const move = (clock: number, eye: THREE.Vector3 | null) => {
		for (const each of moves) each(clock, eye);
	};
	move(0, null);
	return { group, move };
}
