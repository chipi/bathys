// The titan triggerfish, Balistoides viridescens, one unit from the snout to the end of the tail, drawn
// after the measures taken off side photographs (see the lab's ANIMALS.md).
import * as THREE from 'three';
import { hide, levels, loft, paintTexture, swim, type Section, type Swim } from './beast.ts';
import {
	eyeShape,
	eyeSkin,
	eyeTexture,
	finTexture,
	gaped,
	joined,
	mix,
	outline,
	rgb,
	rippling,
	skinOf,
	step,
	type Rgb
} from './creature.ts';
import { noise } from './noise.ts';

// x, back, belly, half width.
export const TRIGGER_BODY: Section[] = (
	[
		[-0.375, 0.052, -0.034, 0.014],
		[-0.337, 0.049, -0.029, 0.016],
		[-0.281, 0.064, -0.04, 0.024],
		[-0.206, 0.097, -0.086, 0.045],
		[-0.141, 0.136, -0.143, 0.064],
		[-0.067, 0.175, -0.174, 0.078],
		[0.027, 0.202, -0.191, 0.084],
		[0.12, 0.196, -0.189, 0.085],
		[0.213, 0.174, -0.18, 0.083],
		[0.288, 0.145, -0.172, 0.078],
		[0.353, 0.106, -0.166, 0.069],
		[0.42, 0.055, -0.152, 0.054],
		[0.466, 0.012, -0.134, 0.042],
		[0.49, -0.022, -0.118, 0.031],
		[0.5, -0.046, -0.1, 0.018],
		[0.503, -0.068, -0.08, 0.0004]
	] as const
).map(([x, top, bottom, half]) => ({ x, top, bottom, half, n: 2.25 }));

export const TRIGGER_EYE = { x: 0.262, y: 0.09, r: 0.021 };
const HINGE = new THREE.Vector2(0.41, -0.1);

const NET = rgb('#20201a');
const FLANK = rgb('#8d7a2c');
const BACK = rgb('#4a4426');
const CHEEK = rgb('#b39a55');
const CHIN = rgb('#c4ad8a');
const MASK = rgb('#1d1a1c');
const WAIST = rgb('#e3d6ad');

/** The skin at a point of the flank. */
export function triggerSkin(x: number, y: number, h: number): [number, number, number, number] {
	const grain = noise(x * 90, y * 90, h * 9) - 0.5;
	let c: Rgb = mix(FLANK, BACK, step(h, 0.45, 0.95));
	c = mix(c, rgb('#a89350'), step(-h, 0.35, 0.9));
	// The net: every scale with its dark middle, in slanting rows.
	const cell = 0.022;
	const [p, q] = [(x + y * 0.8) / cell, (x - y * 0.8) / cell];
	const [a, b] = [(((p % 1) + 1) % 1) - 0.5, (((q % 1) + 1) % 1) - 0.5];
	// Diamonds, a little rounded, with thin bright lines between them.
	const spot = Math.max(Math.abs(a), Math.abs(b)) * 0.6 + Math.hypot(a, b) * 0.4;
	c = mix(c, NET, (1 - step(spot, 0.22, 0.44)) * 0.66);
	// The pale face below and ahead of the eye, finely freckled.
	const face =
		step(x - 0.16 - Math.max(0, y + 0.02) * 1.1, 0.05, 0.09) * (1 - step(y, 0.03, 0.055));
	const freckle = noise(x * 140, y * 140, 3) > 0.68 ? 0.28 : 0;
	c = mix(c, mix(mix(CHEEK, CHIN, step(-y, 0.09, 0.12)), NET, freckle), face);
	// The forehead dark and speckled.
	const brow = step(x, 0.25, 0.3) * step(y, 0.02 + (x - 0.3) * -0.3, 0.06 + (x - 0.3) * -0.3);
	c = mix(c, mix(rgb('#3c3a30'), rgb('#76683a'), noise(x * 120, y * 120, 1) > 0.62 ? 1 : 0), brow);
	// The mask: from the back down through the eye to the root of the side fin.
	const way = x - (0.19 + (y - 0.02) * 0.55);
	const mask = (1 - step(Math.abs(way), 0.035, 0.07)) * step(y, -0.11, -0.05);
	c = mix(c, MASK, mask * 0.92);
	// The line above the upper lip that gives it its other name, and the lips.
	const line = 1 - step(Math.abs(y - (-0.072 - (0.49 - x) * 0.62)), 0.006, 0.014);
	c = mix(c, MASK, line * step(x, 0.385, 0.415));
	c = mix(c, rgb('#3a3340'), step(x, 0.474, 0.486));
	// The pale waist before the tail, with its fine lines, and the dark net on the tail's root.
	const waist = step(-x, 0.17, 0.21) * (1 - step(-x, 0.33, 0.35));
	const lines = Math.abs(((y * 90) % 1) - 0.5) < 0.12 ? 0.14 : 0;
	c = mix(c, mix(WAIST, NET, lines), waist);
	c = mix(c, mix(NET, rgb('#6f6a4a'), spot < 0.3 ? 0 : 1), step(-x, 0.34, 0.352));
	// The dark seat of the two large fins.
	c = mix(c, rgb('#181a2a'), step(Math.abs(h), 0.86, 0.95) * step(-x, -0.03, 0.02) * (1 - waist));
	// The gill slit, small, just above the side fin.
	const slit = Math.abs(x - 0.165 - (y + 0.04) * 0.5) < 0.004 && y > -0.055 && y < -0.01;
	if (slit) c = MASK;
	return [...mix(c, [0, 0, 0], Math.max(0, grain) * 0.18), 0.12];
}

/** The margins of the two large fins: yellow within, a row of black dashes, a black edge. */
function largeFin(u: number, v: number): [number, number, number, number] {
	const ray = Math.abs(((u * 25) % 1) - 0.5) * 2;
	let c = mix(rgb('#241f24'), rgb('#c9963a'), step(v, 0.08, 0.3));
	c = mix(c, rgb('#d8b88a'), step(v, 0.45, 0.7));
	// Fine dashes along the margin, no two quite alike.
	const k = u * 40 + noise(u * 31, 2, 7) * 0.8;
	const own = noise(Math.floor(k) * 3.1, 5, 1);
	const dash = Math.abs((k % 1) - 0.5) < 0.16 + own * 0.14;
	if (v > 0.67 + own * 0.07 && v < 0.85 && dash) c = mix(c, rgb('#14151c'), 0.6 + own * 0.4);
	c = mix(c, rgb('#171821'), step(v, 0.9, 0.93));
	const line = step(ray, 0.7, 0.98) * 0.32;
	return [c[0] * (1 - line), c[1] * (1 - line), c[2] * (1 - line), 0.1];
}

function tailFin(u: number, v: number): [number, number, number, number] {
	const ray = Math.abs(((u * 12) % 1) - 0.5) * 2;
	let c = mix(rgb('#191b24'), rgb('#c8861f'), step(v, 0.22, 0.42));
	c = mix(c, rgb('#16171f'), Math.max(step(v, 0.76, 0.82), step(Math.abs(u - 0.5), 0.4, 0.46)));
	const line = step(ray, 0.7, 0.98) * 0.3;
	return [c[0] * (1 - line), c[1] * (1 - line), c[2] * (1 - line), 0.1];
}

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

function textures(width: number) {
	return {
		body: skinOf(TRIGGER_BODY, width, width / 2, triggerSkin),
		large: paintTexture(256, 64, largeFin),
		tail: paintTexture(128, 64, tailFin),
		side: finTexture(14, rgb('#2c2620'), rgb('#b58d34'), rgb('#2a2522'), { margin: 0.8 }),
		spine: finTexture(3, rgb('#2a2721'), rgb('#4a4426'), rgb('#2a2721')),
		eye: eyeTexture(rgb('#b9903a'), rgb('#23303a'), rgb('#6d6438')),
		tooth: paintTexture(2, 2, () => [0.93, 0.9, 0.82, 0])
	};
}

let painted: ReturnType<typeof textures> | null = null;

/**
 * The fish's parts. `rings` and `around` set how finely the body is drawn: fine for the one a reader
 * stands before, coarse for one far off.
 */
function make(
	paint: ReturnType<typeof textures>,
	moves: Swim,
	rings: number,
	around: number,
	near: boolean
) {
	const group = new THREE.Group();
	const skin = (map: THREE.Texture, rough = 0.5) =>
		hide({ map, swim: moves, rough, metal: 0.08, mirror: 0.12, glow: 0.06 });
	const line = outline(TRIGGER_BODY);
	const body = [loft(TRIGGER_BODY, { along: rings, around })];
	const teeth: THREE.BufferGeometry[] = [];
	// The lips: the upper one still, the lower one on the jaw.
	const lip = (y: number, high: number, jaw: number) =>
		gaped(
			loft(
				[
					{ x: 0.42, top: y + high * 0.5, bottom: y - high * 0.5, half: 0.03 },
					{ x: 0.466, top: y + high, bottom: y - high, half: 0.042 },
					{ x: 0.497, top: y + high, bottom: y - high, half: 0.03 },
					{ x: 0.512, top: y + high * 0.5, bottom: y - high * 0.5, half: 0.016 },
					{ x: 0.516, top: y, bottom: y, half: 0.0004 }
				],
				{ along: near ? 14 : 3, around: near ? 24 : 8 }
			),
			jaw
		);
	body.push(lip(-0.062, 0.017, 0), lip(-0.103, 0.015, 1));
	if (near) {
		// Strong teeth like a parrot's, eight to a jaw, seen when the mouth opens.
		for (const [y, way, jaw] of [
			[-0.076, -1, 0],
			[-0.088, 1, 1]
		] as const) {
			for (let i = 0; i < 8; i++) {
				const a = ((i - 3.5) / 3.5) * 1.2;
				const g = new THREE.ConeGeometry(0.0048, 0.012, 6);
				if (way < 0) g.rotateX(Math.PI);
				g.translate(0.484 + Math.cos(a) * 0.012, y + way * 0.001, Math.sin(a) * 0.017);
				teeth.push(gaped(g, jaw));
			}
		}
	}
	const solid = new THREE.Mesh(joined(body), skin(paint.body, 0.45));
	group.add(solid);
	if (teeth.length) group.add(new THREE.Mesh(joined(teeth), skin(paint.tooth, 0.3)));
	const eyes = [1, -1].map((side) => {
		const { at, out } = line.flank(TRIGGER_EYE.x, TRIGGER_EYE.y, side);
		at.addScaledVector(out, -0.006);
		return eyeShape(at, out, TRIGGER_EYE.r, v(1, 0), near ? 20 : 8);
	});
	group.add(new THREE.Mesh(joined(eyes), eyeSkin(paint.eye, moves)));

	const n = (fine: number) => Math.max(3, Math.round(fine * (near ? 1 : 0.3)));
	const on = (x: number) => v(x, line.top(x) - 0.006);
	const under = (x: number) => v(x, line.bottom(x) + 0.006);
	const dorsal = rippling(
		[on(0.055), on(-0.065), on(-0.17), on(-0.27)],
		[
			v(0.005, 0.228),
			v(-0.055, 0.25),
			v(-0.125, 0.236),
			v(-0.205, 0.202),
			v(-0.275, 0.172),
			v(-0.3, 0.12)
		],
		n(32),
		n(7)
	);
	const anal = rippling(
		[under(-0.045), under(-0.125), under(-0.21), under(-0.295)],
		[
			v(-0.08, -0.215),
			v(-0.14, -0.232),
			v(-0.205, -0.214),
			v(-0.275, -0.185),
			v(-0.32, -0.14),
			v(-0.33, -0.075)
		],
		n(30),
		n(7)
	);
	const tail = rippling(
		[v(-0.365, 0.05), v(-0.372, 0.01), v(-0.365, -0.032)],
		[v(-0.498, 0.11), v(-0.478, 0.06), v(-0.474, 0.008), v(-0.478, -0.05), v(-0.496, -0.097)],
		n(20),
		n(6)
	);
	// One picture of rays serves both: the fin below has fewer than the one above.
	const uv = anal.geometry.attributes.uv;
	for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (23 / 25));
	const large = new THREE.Mesh(joined([dorsal.geometry, anal.geometry]), skin(paint.large));
	const rear = new THREE.Mesh(tail.geometry, skin(paint.tail));
	// The joined copy is what is drawn, so it is what must move.
	const copy = () => {
		const P = large.geometry.attributes.position.array as Float32Array;
		P.set(dorsal.geometry.attributes.position.array);
		P.set(
			anal.geometry.attributes.position.array,
			dorsal.geometry.attributes.position.array.length
		);
		large.geometry.attributes.position.needsUpdate = true;
		large.geometry.computeVertexNormals();
	};
	group.add(large, rear);
	const sides = [1, -1].map((side) => {
		const { at } = line.flank(0.17, -0.07, side);
		const out = (dx: number, dy: number, dz: number) => v(at.x + dx, at.y + dy, at.z + side * dz);
		const fin = rippling(
			[out(0, 0.035, -0.006), out(0.004, -0.035, -0.009)],
			[
				out(-0.04, 0.072, 0.022),
				out(-0.095, 0.058, 0.04),
				out(-0.122, 0.008, 0.047),
				out(-0.095, -0.042, 0.038),
				out(-0.04, -0.062, 0.02)
			],
			n(16),
			n(4)
		);
		group.add(new THREE.Mesh(fin.geometry, skin(paint.side)));
		return fin;
	});
	// The first dorsal fin: the stout spine that locks upright, and the two small ones behind it.
	const spine = new THREE.ConeGeometry(0.014, 0.135, near ? 8 : 4);
	spine.translate(0, 0.0675, 0).rotateZ(0.8);
	spine.translate(0.2, line.top(0.2) - 0.012, 0);
	const web = rippling(
		[v(0.19, line.top(0.19) - 0.004), v(0.085, line.top(0.085) - 0.004)],
		[on(0.2).add(v(-0.092, 0.092)), v(0.085, line.top(0.085) + 0.004)],
		n(6),
		n(3)
	);
	// The second and third spines, short, which hold the first one locked.
	const after = [
		[0.155, 0.05],
		[0.115, 0.03]
	].map(([x, high]) =>
		new THREE.ConeGeometry(0.008, high, near ? 6 : 3)
			.translate(0, high / 2, 0)
			.rotateZ(0.9)
			.translate(x, line.top(x) - 0.006, 0)
	);
	group.add(new THREE.Mesh(joined([spine, ...after, web.geometry]), skin(paint.spine)));
	// The flap of skin along the keel of the belly, with the spine that stands in it.
	const flap = rippling(
		[under(0.07), under(-0.04)],
		[v(0.05, line.bottom(0.05) - 0.012), v(0.0, line.bottom(0.0) - 0.05), v(-0.04, -0.185)],
		n(8),
		n(3)
	);
	const stub = new THREE.ConeGeometry(0.008, 0.055, near ? 6 : 3);
	stub.rotateZ(Math.PI + -0.5).translate(0.02, line.bottom(0.02) - 0.014, 0);
	group.add(new THREE.Mesh(joined([stub, flap.geometry]), skin(paint.spine)));
	for (const mesh of group.children) mesh.frustumCulled = false;
	return {
		group,
		move(time: number) {
			dorsal.move(time, 0.028, 5.2, 7);
			anal.move(time, 0.028, 5.2, 7);
			copy();
			tail.move(time, 0.012, 2.1, 3);
			sides.forEach((fin, i) => fin.move(time + i * 1.7, 0.012, 8, 4));
		}
	};
}

/** The triggerfish at two levels; `gape` opens its mouth, in radians. */
export function titanTrigger(
	wetten: (material: THREE.MeshStandardMaterial) => void = () => {},
	{ far = 5.5 } = {}
) {
	const moves = swim();
	moves.uHinge.value.copy(HINGE);
	moves.uAmp.value = 0.018;
	moves.uRate.value = 2.1;
	moves.uFrom.value = -0.1;
	// One painting serves every one of them.
	const fine = (painted ??= textures(768));
	const near = make(fine, moves, 112, 72, true);
	const distant = make(fine, moves, 24, 16, false);
	const object = levels(near.group, distant.group, far);
	object.traverse((o) => {
		const mesh = o as THREE.Mesh;
		if (mesh.isMesh) wetten(mesh.material as THREE.MeshStandardMaterial);
	});
	return {
		object,
		near: near.group,
		far: distant.group,
		move(time: number, gape: number) {
			moves.uTime.value = time;
			moves.uGape.value = gape;
			(object.getCurrentLevel() === 0 ? near : distant).move(time);
		}
	};
}
