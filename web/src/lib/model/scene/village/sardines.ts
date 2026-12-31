// The school at the windows: goldstripe sardinellas, Sardinella gibbosa (Cousteau writes "sardinellas";
// the species is our choice). One fish at three levels of detail, drawn as a crowd.
import * as THREE from './lent.ts';
import { hide, loft, paintTexture, sheet, swim, type Section } from './beast.ts';
import { joined, mix, outline, rgb, step, type Rgb } from './creature.ts';
import { noise, seeded } from './noise.ts';

export const SARDINE_BODY: Section[] = (
	[
		[-0.36, 0.024, -0.026, 0.003],
		[-0.32, 0.027, -0.029, 0.009],
		[-0.25, 0.042, -0.047, 0.019],
		[-0.12, 0.069, -0.092, 0.034],
		[0.02, 0.09, -0.122, 0.045],
		[0.16, 0.093, -0.127, 0.049],
		[0.28, 0.081, -0.106, 0.047],
		[0.38, 0.063, -0.072, 0.038],
		[0.45, 0.046, -0.049, 0.03],
		[0.475, 0.038, -0.04, 0.026],
		[0.494, 0.027, -0.029, 0.02],
		[0.505, 0.012, -0.018, 0.012],
		[0.51, 0.001, -0.001, 0.0003]
	] as const
).map(([x, top, bottom, half]) => ({ x, top, bottom, half, n: 1.8 }));

export const SARDINE_EYE = { x: 0.408, y: 0.009, r: 0.027 };

// One picture holds the body and the eye, so that a level far off is one draw call, its plain fins in it.
const ATLAS = { body: [0, 0.75], eye: [0.88, 1] } as const;

export function sardineSkin(x: number, y: number, h: number): [number, number, number, number] {
	let c: Rgb = mix(rgb('#b4c4ca'), rgb('#6f919c'), step(h, 0.1, 0.4));
	// The back dark, so that against the light the fish stands as a small shape.
	c = mix(c, rgb('#122a33'), step(h, 0.36, 0.66));
	// The golden line along the middle of the flank that names it, faint.
	c = mix(
		c,
		rgb('#c3ae66'),
		(1 - step(Math.abs(h - 0.22), 0.04, 0.1)) * step(-x, -0.28, -0.2) * 0.45
	);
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
	if (eye < SARDINE_EYE.r) c = eye < SARDINE_EYE.r * 0.6 ? rgb('#0c1014') : rgb('#a9b3ae');
	const mirror = 1 - step(h, 0.3, 0.6) * 0.92;
	return [...c, mirror];
}

function atlas() {
	const line = outline(SARDINE_BODY);
	return paintTexture(512, 512, (u, v) => {
		if (v >= ATLAS.eye[0] - 0.005) {
			// Out from the middle of the eye: the pupil, a silver ring, a fine dark edge; and one glint.
			const out = (v - ATLAS.eye[0]) / (ATLAS.eye[1] - ATLAS.eye[0]);
			if (Math.abs(u - 0.62) < 0.05 && out > 0.28 && out < 0.5) return [0.95, 0.97, 1, 0];
			let c = mix(rgb('#06090c'), rgb('#cfc68c'), step(out, 0.6, 0.68));
			c = mix(c, rgb('#8c9a96'), step(out, 0.9, 0.98));
			return [c[0], c[1], c[2], 0];
		}
		const x = u - 0.5;
		const around = Math.min(1, v / ATLAS.body[1]);
		const c = Math.cos(around * Math.PI);
		const h = Math.sign(c) * Math.abs(c) ** (2 / line.power(x));
		const [a, b] = [line.top(x), line.bottom(x)];
		return sardineSkin(x, (a + b) / 2 + ((a - b) / 2) * h, h);
	});
}

/** The fins' own picture: clear skin on fine rays. */
function finPicture() {
	return paintTexture(128, 32, (u, v) => {
		const ray = Math.abs(((u * 16) % 1) - 0.5) < 0.1;
		const c = mix(rgb('#8fa4a8'), rgb('#4d6266'), ray ? 1 : step(v, 0.7, 1));
		return [c[0], c[1], c[2], ray ? 0.75 : 0.28 + step(v, 0.75, 1) * 0.2];
	});
}

/** An eye as a smooth low dome, sunk to its edge in the head. */
function dome(at: THREE.Vector3, out: THREE.Vector3, r: number) {
	const g = new THREE.LatheGeometry(
		[
			[1, -0.02],
			[0.82, 0.09],
			[0.5, 0.16],
			[0.001, 0.19]
		].map(([a, b]) => new THREE.Vector2(a * r, b * r)),
		16
	);
	const P = g.attributes.position;
	const uv = g.attributes.uv;
	for (let i = 0; i < P.count; i++) {
		const share = Math.min(1, Math.hypot(P.getX(i), P.getZ(i)) / r);
		uv.setY(i, ATLAS.eye[0] + share * (ATLAS.eye[1] - ATLAS.eye[0]));
	}
	g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), out));
	return g.translate(at.x, at.y, at.z);
}

function into(g: THREE.BufferGeometry, [from, to]: readonly [number, number], whole = 1) {
	const uv = g.attributes.uv;
	for (let i = 0; i < uv.count; i++) uv.setY(i, from + (uv.getY(i) / whole) * (to - from));
	return g;
}

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

/**
 * One fish: `level` 0 to stand before, 1 across a room, 2 far off. Near by, its fins are clear and come
 * apart from it (`sardineFins`); further off they are part of the body.
 */
export function sardineShape(level: 0 | 1 | 2) {
	const [along, around] = [
		[13, 14],
		[7, 8],
		[5, 5]
	][level];
	const line = outline(SARDINE_BODY);
	const parts = [into(loft(SARDINE_BODY, { along, around }), ATLAS.body)];
	if (level > 0) {
		// Dark as the back, from far off.
		for (const g of finSheets(level)) {
			const uv = g.attributes.uv;
			for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5, 0.2);
			parts.push(g);
		}
	} else {
		for (const s of [1, -1]) {
			const { at, out } = line.flank(SARDINE_EYE.x, SARDINE_EYE.y, s);
			at.addScaledVector(out, -0.0012);
			parts.push(dome(at, out, SARDINE_EYE.r));
		}
	}
	return joined(parts);
}

/** The fins, each rooted in the skin along its whole length, so that it grows out of the body. */
function finSheets(level: 0 | 1 | 2) {
	const line = outline(SARDINE_BODY);
	const list: THREE.BufferGeometry[] = [];
	// A smooth run through the given points, for hollow edges and round tips.
	const run = (points: THREE.Vector3[]) =>
		level ? points : new THREE.CatmullRomCurve3(points, false, 'centripetal').getPoints(16);
	const fin = (root: THREE.Vector3[], edge: THREE.Vector3[], n: number) =>
		list.push(sheet(run(root), run(edge), level ? Math.min(n, level === 1 ? 4 : 2) : n, 1));
	// One forked tail, joined across the root of the stem, its edges curving inwards.
	fin(
		[v(-0.315, 0.022), v(-0.35, 0), v(-0.315, -0.024)],
		[
			v(-0.5, 0.104),
			v(-0.455, 0.055),
			v(-0.425, 0.014),
			v(-0.42, 0),
			v(-0.425, -0.016),
			v(-0.455, -0.058),
			v(-0.5, -0.106)
		],
		level ? 2 : 16
	);
	if (level === 2) return list;
	const top = (x: number) => v(x, line.top(x) - 0.01);
	const low = (x: number) => v(x, line.bottom(x) + 0.01);
	fin(
		[top(0.085), top(0.02), top(-0.045)],
		[
			v(0.052, line.top(0.052) + 0.026),
			v(0.028, line.top(0.028) + 0.044),
			v(-0.012, line.top(-0.012) + 0.028),
			v(-0.066, line.top(-0.066) + 0.006)
		],
		8
	);
	fin(
		[low(-0.17), low(-0.225), low(-0.28)],
		[
			v(-0.19, line.bottom(-0.19) - 0.022),
			v(-0.215, line.bottom(-0.215) - 0.028),
			v(-0.255, line.bottom(-0.255) - 0.018),
			v(-0.295, line.bottom(-0.295) - 0.004)
		],
		6
	);
	for (const s of [1, -1]) {
		// The small side fin, lying along the flank.
		const at = (x: number, y: number, proud = 0) => {
			const p = line.flank(x, y, s).at;
			p.z += s * proud;
			return p;
		};
		fin(
			[at(0.258, -0.05, -0.003), at(0.25, -0.068, -0.003)],
			[at(0.2, -0.066, 0.008), at(0.17, -0.076, 0.012), at(0.185, -0.084, 0.008)],
			4
		);
		if (level === 0) {
			fin(
				[
					v(0.02, line.bottom(0.02) + 0.006, s * 0.012),
					v(-0.012, line.bottom(-0.012) + 0.006, s * 0.011)
				],
				[v(-0.028, -0.138, s * 0.022), v(-0.044, -0.136, s * 0.024), v(-0.04, -0.124, s * 0.02)],
				3
			);
		}
	}
	return list;
}

/** The near fish's clear fins. */
export const sardineFins = () => joined(finSheets(0));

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
			loop: (atPane ? 0.03 : 0.05) * (0.6 + random() * 0.8),
			rate: (0.55 + random() * 0.6) * (random() < 0.12 ? -1 : 1),
			phase: random() * Math.PI * 2,
			// How long after the first of them it turns, in seconds.
			late: random() * 0.9,
			// The golden angle: no two beat in step.
			beat: i * 2.39996,
			size: random()
		};
	});
}

export type Fish = ReturnType<typeof schoolOf>[number];

/** Where a fish is at a moment, before anyone is in its way. */
function path(fish: Fish, clock: number, out: THREE.Vector3) {
	// The school swings round a flat loop and back, all one way, each turning a little after the first;
	// those at the panes go a shorter way.
	const share = fish.atPane ? 0.6 : 1;
	const a = (clock - fish.late) * 0.26;
	const own = clock * fish.rate + fish.phase;
	return out.set(
		fish.home.x + Math.cos(a) * 0.42 * share + Math.cos(own) * fish.loop,
		fish.home.y + Math.sin(a * 2.1) * 0.12 + Math.sin(own * 1.7) * fish.loop,
		fish.home.z + Math.sin(a) * 1.05 * share + Math.sin(own) * fish.loop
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

/**
 * A fish seen against the lit windows shows its shaded side: a dark shape, and its rim dark everywhere.
 * The lamps that light the house would else make white slips of them all.
 */
export function againstLight(
	material: THREE.MeshStandardMaterial,
	panes: [number, number, number][],
	wall: number
) {
	const before = material.onBeforeCompile;
	const at = [0, 1].map(
		(i) => new THREE.Vector3(wall + 0.2, panes[i]?.[1] ?? -1e4, panes[i]?.[2] ?? -1e4)
	);
	material.customProgramCacheKey = () => 'school';
	material.onBeforeCompile = (shader, renderer) => {
		before.call(material, shader, renderer);
		shader.uniforms.uPanes = { value: at };
		shader.vertexShader = shader.vertexShader
			.replace('#include <common>', '#include <common>\nvarying vec3 vSchool;')
			.replace(
				'#include <project_vertex>',
				`#include <project_vertex>
        {
          vec4 here = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            here = instanceMatrix * here;
          #endif
          vSchool = (modelMatrix * here).xyz;
        }`
			);
		shader.fragmentShader = shader.fragmentShader
			.replace(
				'#include <common>',
				'#include <common>\nuniform vec3 uPanes[2];\nvarying vec3 vSchool;\nfloat beastBefore = 0.0;'
			)
			.replace(
				'#include <lights_physical_fragment>',
				`{
          vec3 ray = vSchool - cameraPosition;
          float far = length(ray);
          float before = 0.0;
          for (int i = 0; i < 2; i++) {
            vec3 to = uPanes[i] - cameraPosition;
            float near = smoothstep(0.86, 0.95, dot(ray / far, to / length(to)));
            before = max(before, near * step(far, length(to) + 0.3));
            before = max(before, 0.92 * (1.0 - smoothstep(1.3, 3.2, distance(vSchool, uPanes[i]))));
          }
          float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.0);
          beastBefore = before;
          diffuseColor.rgb *= (1.0 - 0.6 * rim) * (1.0 - 0.9 * before);
          // The mirror falls to a fifth: a flash only as one rolls.
          totalEmissiveRadiance *= 1.0 - 0.82 * before;
        }
        #include <lights_physical_fragment>
        // Nor do the lamps gild it from the side it is not seen from.
        material.specularColor *= 1.0 - 0.85 * beastBefore;`
			);
	};
}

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
	// The flank is Jules's: a mirror of the water round it, its scales flashing one by one.
	const material = hide({
		map: atlas(),
		swim: moves,
		mirror: 0.8,
		glint: 1.3,
		scales: [90, 26],
		rough: 0.28,
		metal: 0.28,
		glow: 0.015
	});
	material.color.setRGB(0.42, 0.48, 0.55);
	againstLight(material, school.panes, school.wall);
	wetten(material);
	const clear = hide({
		map: finPicture(),
		swim: moves,
		rough: 0.45,
		metal: 0,
		glow: 0.02,
		see: true
	});
	wetten(clear);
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
	const finGeometry = sardineFins();
	finGeometry.setAttribute('beastPhase', meshes[0].beats);
	const fins = new THREE.InstancedMesh(finGeometry, clear, school.count);
	fins.frustumCulled = false;
	// They go where the near bodies go.
	fins.instanceMatrix = meshes[0].mesh.instanceMatrix;
	group.add(fins);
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
		fins.count = meshes[0].mesh.count;
		fins.visible = meshes[0].mesh.visible;
	}
	move(0, null);
	return { object: group, move, meshes: meshes.map((m) => m.mesh), fish };
}
