// The school at the windows: goldstripe sardinellas, Sardinella gibbosa (Cousteau writes "sardinellas";
// the species is our choice). One fish at three levels of detail, drawn as a crowd.
import * as THREE from 'three';
import { hide, loft, paintTexture, sheet, swim, type Section } from './beast.ts';
import { eyeShape, eyeTexture, joined, mix, outline, rgb, step, type Rgb } from './creature.ts';
import { noise, seeded } from './noise.ts';

export const SARDINE_BODY: Section[] = (
	[
		[-0.37, 0.027, -0.029, 0.01],
		[-0.33, 0.026, -0.028, 0.01],
		[-0.25, 0.042, -0.047, 0.019],
		[-0.12, 0.069, -0.092, 0.034],
		[0.02, 0.09, -0.122, 0.045],
		[0.16, 0.093, -0.127, 0.049],
		[0.28, 0.081, -0.106, 0.047],
		[0.38, 0.063, -0.072, 0.038],
		[0.45, 0.044, -0.046, 0.029],
		[0.487, 0.027, -0.028, 0.019],
		[0.501, 0.012, -0.012, 0.009],
		[0.504, 0.001, -0.001, 0.0003]
	] as const
).map(([x, top, bottom, half]) => ({ x, top, bottom, half, n: 1.8 }));

export const SARDINE_EYE = { x: 0.408, y: 0.009, r: 0.031 };

// One picture holds the whole fish, so that a level is one draw call: the body, the fins, the eye.
const ATLAS = { body: [0, 0.75], fin: [0.76, 0.87], eye: [0.88, 1] } as const;

export function sardineSkin(x: number, y: number, h: number): [number, number, number, number] {
	let c: Rgb = mix(rgb('#dfe7ea'), rgb('#9fbcc4'), step(h, 0.15, 0.45));
	c = mix(c, rgb('#2f5a62'), step(h, 0.45, 0.75));
	// The golden line along the middle of the flank that names it.
	c = mix(c, rgb('#d8bc55'), (1 - step(Math.abs(h - 0.24), 0.05, 0.11)) * step(-x, -0.28, -0.2));
	// Large thin scales, seen only close by.
	const scale = noise(x * 70, y * 110, 5) - 0.5;
	c = mix(c, scale > 0 ? [1, 1, 1] : [0.2, 0.3, 0.34], Math.abs(scale) * 0.22);
	// The gill cover's edge, the mouth, the dark spot where the back fin begins.
	const gill = x - (0.265 + (y * y) / 0.11);
	if (h < 0.68 && Math.abs(gill) < 0.008) c = mix(c, rgb('#334a54'), 0.75);
	if (h < 0.68 && Math.abs(gill - 0.014) < 0.007) c = mix(c, [1, 1, 1], 0.45);
	// The mouth opens upwards: the lower jaw closes up to the tip of the snout.
	if (x > 0.425 && Math.abs(y - (0.008 - (0.5 - x) * 0.62)) < 0.0035) c = rgb('#2b3a42');
	c = mix(
		c,
		rgb('#1c2a30'),
		(1 - step(Math.hypot(x - 0.085, (h - 0.92) * 0.06), 0.007, 0.014)) * 0.7
	);
	// The eye, for those seen from too far for one of its own.
	const eye = Math.hypot(x - SARDINE_EYE.x, y - SARDINE_EYE.y);
	if (eye < SARDINE_EYE.r * 1.15) c = eye < SARDINE_EYE.r * 0.55 ? rgb('#0c1014') : rgb('#d9d6b4');
	const mirror = 1 - step(h, 0.4, 0.75) * 0.75;
	return [...c, mirror];
}

function atlas() {
	const line = outline(SARDINE_BODY);
	const eye = eyeTexture(rgb('#d8d3a0'), rgb('#4b5a60'), rgb('#aebfc4'));
	const pixels = eye.image.data as Uint8Array;
	return paintTexture(512, 512, (u, v) => {
		if (v >= ATLAS.eye[0] - 0.005) {
			const row = Math.floor(
				THREE.MathUtils.clamp((v - ATLAS.eye[0]) / (ATLAS.eye[1] - ATLAS.eye[0]), 0, 0.999) * 64
			);
			const at = row * 8 * 4;
			return [pixels[at] / 255, pixels[at + 1] / 255, pixels[at + 2] / 255, row > 57 ? 0 : 0.2];
		}
		if (v >= ATLAS.fin[0] - 0.005) {
			const t = (v - ATLAS.fin[0]) / (ATLAS.fin[1] - ATLAS.fin[0]);
			const ray = Math.abs(((u * 16) % 1) - 0.5) < 0.12 ? 0.8 : 1;
			const c = mix(rgb('#c6d0d0'), rgb('#7d8c8e'), step(t, 0.65, 0.98));
			return [c[0] * ray, c[1] * ray, c[2] * ray, 0.3];
		}
		const x = u - 0.5;
		const around = Math.min(1, v / ATLAS.body[1]);
		const c = Math.cos(around * Math.PI);
		const h = Math.sign(c) * Math.abs(c) ** (2 / line.power(x));
		const [a, b] = [line.top(x), line.bottom(x)];
		return sardineSkin(x, (a + b) / 2 + ((a - b) / 2) * h, h);
	});
}

function into(g: THREE.BufferGeometry, [from, to]: readonly [number, number], whole = 1) {
	const uv = g.attributes.uv;
	for (let i = 0; i < uv.count; i++) uv.setY(i, from + (uv.getY(i) / whole) * (to - from));
	return g;
}

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

/** One fish: `level` 0 to stand before, 1 across a room, 2 far off. */
export function sardineShape(level: 0 | 1 | 2) {
	const [along, around] = [
		[13, 14],
		[7, 8],
		[5, 5]
	][level];
	const line = outline(SARDINE_BODY);
	const parts = [into(loft(SARDINE_BODY, { along, around }), ATLAS.body)];
	const fin = (root: THREE.Vector3[], edge: THREE.Vector3[], n: number) =>
		parts.push(into(sheet(root, edge, level ? 1 : n, 1), ATLAS.fin));
	// The forked tail: two lobes.
	fin([v(-0.34, 0.026), v(-0.375, 0)], [v(-0.5, 0.104), v(-0.452, 0.028)], 3);
	fin([v(-0.34, -0.028), v(-0.375, 0)], [v(-0.5, -0.106), v(-0.452, -0.028)], 3);
	if (level < 2) {
		const top = (x: number) => v(x, line.top(x) - 0.004);
		const low = (x: number) => v(x, line.bottom(x) + 0.004);
		fin(
			[top(0.085), top(-0.045)],
			[v(0.038, line.top(0.038) + 0.048), v(-0.062, line.top(-0.062) + 0.014)],
			4
		);
		fin([low(-0.17), low(-0.28)], [v(-0.21, -0.099), v(-0.305, -0.055)], 3);
		for (const s of [1, -1]) {
			const at = line.flank(0.255, -0.06, s).at;
			fin(
				[at.clone(), v(at.x - 0.01, at.y - 0.022, at.z * 0.93)],
				[v(0.15, -0.084, s * 0.07), v(0.168, -0.098, s * 0.062)],
				2
			);
			if (level === 0) {
				fin(
					[v(0.02, -0.105, s * 0.014), v(-0.01, -0.107, s * 0.012)],
					[v(-0.045, -0.155, s * 0.032), v(-0.05, -0.135, s * 0.028)],
					1
				);
			}
		}
	}
	if (level === 0) {
		for (const s of [1, -1]) {
			const { at, out } = line.flank(SARDINE_EYE.x, SARDINE_EYE.y, s);
			at.addScaledVector(out, -0.004);
			parts.push(into(eyeShape(at, out, SARDINE_EYE.r, v(1, 0), 9, false), ATLAS.eye, 0.85));
		}
	}
	return joined(parts);
}

export interface Intruder {
	at: [number, number, number];
	// How much room the fish give it, metres.
	room: number;
}

export interface School {
	at: [number, number, number];
	spread: [number, number, number];
	count: number;
	// Where the lit panes are: about half of the school hangs within a metre of them.
	panes: [number, number, number][];
	// No fish crosses this: the wall the panes are in, as the greatest x.
	wall: number;
}

/** Where each fish likes to be, and how it goes about it. */
export function schoolOf(school: School) {
	const random = seeded(41);
	const unit = () => {
		for (;;) {
			const p = v(random() * 2 - 1, random() * 2 - 1, random() * 2 - 1);
			if (p.lengthSq() <= 1) return p;
		}
	};
	return Array.from({ length: school.count }, (_, i) => {
		const atPane = school.panes.length > 0 && i % 2 === 0;
		const home = atPane
			? v(...school.panes[(i / 2) % school.panes.length]).add(unit().multiply(v(0.45, 0.55, 0.75)))
			: v(...school.at).add(unit().multiply(v(...school.spread).multiplyScalar(0.5)));
		return {
			home,
			atPane,
			loop: (atPane ? 0.14 : 0.24) * (0.6 + random() * 0.8),
			rate: (0.55 + random() * 0.6) * (random() < 0.12 ? -1 : 1),
			phase: random() * Math.PI * 2,
			// The golden angle: no two beat in step.
			beat: i * 2.39996,
			size: random()
		};
	});
}

export type Fish = ReturnType<typeof schoolOf>[number];

/** Where a fish is at a moment, before anyone is in its way. */
function path(fish: Fish, clock: number, out: THREE.Vector3) {
	// The common way: the whole school swings slowly round a flat loop, those at the panes less.
	const share = fish.atPane ? 0.3 : 1;
	const a = clock * 0.21;
	const own = clock * fish.rate + fish.phase;
	return out.set(
		fish.home.x + Math.cos(a) * 0.45 * share + Math.cos(own) * fish.loop,
		fish.home.y +
			Math.sin(a * 2.1 + fish.phase * 0.2) * 0.12 +
			Math.sin(own * 1.7) * fish.loop * 0.3,
		fish.home.z + Math.sin(a) * 1.1 * share + Math.sin(own) * fish.loop * 1.3
	);
}

/**
 * A fish at a moment: its place, and the way it heads. It gives room to whoever comes and closes up
 * again behind them, and never goes through the wall of the panes.
 */
export function sardineAt(
	fish: Fish,
	clock: number,
	wall: number,
	intruders: Intruder[],
	at: THREE.Vector3,
	ahead: THREE.Vector3
) {
	const give = (p: THREE.Vector3, t: number) => {
		path(fish, t, p);
		for (const one of intruders) {
			const [dx, dy, dz] = [p.x - one.at[0], p.y - one.at[1], p.z - one.at[2]];
			const d = Math.hypot(dx, dy, dz);
			const reach = one.room * 1.8;
			if (d >= reach) continue;
			// Pushed out from the intruder, the nearer the more; none ends inside its room.
			const want = one.room + (d * d) / (reach * 1.8);
			const k = (want - d) / Math.max(d, 1e-3);
			if (k > 0) p.set(p.x + dx * k, p.y + dy * k, p.z + dz * k);
		}
		if (p.x > wall) p.x = wall - (p.x - wall) * 0.2;
		p.x = Math.min(p.x, wall);
		return p;
	};
	give(at, clock);
	give(ahead, clock + 0.12).sub(at);
	if (ahead.lengthSq() < 1e-8) ahead.set(1, 0, 0);
	return ahead.normalize();
}

const LEVELS = [2.4, 7] as const;
const NEAR_MOST = 28;

export function sardines(
	school: School,
	{ size, sizeTo }: { size: number; sizeTo: number },
	wetten: (material: THREE.MeshStandardMaterial) => void = () => {}
) {
	const moves = swim();
	moves.uAmp.value = 0.045;
	moves.uRate.value = 13;
	moves.uWaves.value = 6.5;
	moves.uFrom.value = 0.22;
	// A silver flank: it throws back the water round it and flashes in a lamp as it turns.
	const material = hide({
		map: atlas(),
		swim: moves,
		mirror: 0.8,
		rough: 0.28,
		metal: 0.35,
		glow: 0.03
	});
	wetten(material);
	const fish = schoolOf(school);
	const group = new THREE.Group();
	const meshes = ([0, 1, 2] as const).map((level) => {
		const geometry = sardineShape(level);
		const beats = new THREE.InstancedBufferAttribute(new Float32Array(school.count), 1);
		geometry.setAttribute('beastPhase', beats);
		const mesh = new THREE.InstancedMesh(geometry, material, school.count);
		mesh.frustumCulled = false;
		group.add(mesh);
		return { mesh, beats, used: 0 };
	});
	const dummy = new THREE.Object3D();
	const ahead = new THREE.Vector3();
	function move(clock: number, eye: THREE.Vector3 | null, intruders: Intruder[] = []) {
		moves.uTime.value = clock;
		for (const one of meshes) one.used = 0;
		for (const f of fish) {
			const way = sardineAt(f, clock, school.wall, intruders, dummy.position, ahead);
			// Now and then one rolls as it turns, and its side flashes.
			const roll = Math.sin(clock * 0.8 * Math.abs(f.rate) + f.phase * 3) ** 9 * 0.7;
			dummy.rotation.set(
				roll,
				Math.atan2(-way.z, way.x),
				Math.asin(THREE.MathUtils.clamp(way.y, -0.6, 0.6)),
				'YZX'
			);
			dummy.scale.setScalar(size + f.size * (sizeTo - size));
			dummy.updateMatrix();
			const far = eye ? eye.distanceTo(dummy.position) : Infinity;
			const level = far < LEVELS[0] && meshes[0].used < NEAR_MOST ? 0 : far < LEVELS[1] ? 1 : 2;
			const to = meshes[level];
			to.mesh.setMatrixAt(to.used, dummy.matrix);
			to.beats.setX(to.used, f.beat);
			to.used++;
		}
		for (const { mesh, beats, used } of meshes) {
			mesh.count = used;
			mesh.visible = used > 0;
			mesh.instanceMatrix.needsUpdate = true;
			beats.needsUpdate = true;
		}
	}
	move(0, null);
	return { object: group, move, meshes: meshes.map((m) => m.mesh), fish };
}
