// The giant moray, Gymnothorax javanicus: the fore part out of its hole. It is lofted straight, with its
// head in the proportions of side photographs, and each frame laid along the curve it holds.
import * as THREE from 'three';
import { hide, levels, loft, monotone, paintTexture, sheet, swim, type Section } from './beast.ts';
import {
	eyeShape,
	eyeSkin,
	eyeTexture,
	gaped,
	joined,
	mix,
	outline,
	rgb,
	skinOf,
	step,
	type Rgb
} from './creature.ts';
import { noise } from './noise.ts';

// One unit is MORAY_SIZE metres; the snout is at x = 0.5 and the head, to the gill opening, 0.245 long.
const HEAD: Section[] = (
	[
		[-0.5, 0.062, -0.056, 0.034],
		[-0.25, 0.076, -0.064, 0.04],
		[0.0, 0.081, -0.069, 0.043],
		[0.15, 0.088, -0.074, 0.046],
		[0.24, 0.096, -0.079, 0.049],
		[0.3, 0.11, -0.082, 0.053],
		[0.345, 0.112, -0.08, 0.053],
		[0.375, 0.099, -0.072, 0.049],
		[0.395, 0.078, -0.036, 0.042],
		[0.415, 0.059, -0.017, 0.036],
		[0.444, 0.049, -0.011, 0.031],
		[0.47, 0.036, -0.009, 0.025],
		[0.49, 0.025, -0.007, 0.018],
		[0.5, 0.015, -0.002, 0.008],
		[0.504, 0.007, 0.005, 0.0003]
	] as const
).map(([x, top, bottom, half]) => ({ x, top, bottom, half, n: 2.15 }));

const JAW: Section[] = (
	[
		[0.345, -0.03, -0.068, 0.026],
		[0.375, -0.022, -0.069, 0.032],
		[0.4, -0.019, -0.055, 0.029],
		[0.44, -0.015, -0.041, 0.022],
		[0.475, -0.014, -0.034, 0.016],
		[0.496, -0.017, -0.028, 0.007],
		[0.501, -0.022, -0.024, 0.0003]
	] as const
).map(([x, top, bottom, half]) => ({ x, top, bottom, half }));

export const MORAY_SIZE = 0.9;
export const MORAY_EYE = { x: 0.444, y: 0.024, r: 0.012 };
export const MORAY_GILL = { x: 0.245, y: -0.004 };
const HINGE = new THREE.Vector2(0.375, -0.034);

export const MORAY_BODY = HEAD;

/** Distance to the nearest of one jittered point in each square: what makes leopard spots. */
const jitter = new Map<number, [number, number]>();

function pointIn(a: number, b: number): [number, number] {
	const key = a * 8192 + b;
	let found = jitter.get(key);
	if (!found) {
		found = [
			a + noise(a * 7.3, b * 3.1, 0.5) * 1.4 - 0.2,
			b + noise(a * 2.9, b * 8.7, 4.5) * 1.4 - 0.2
		];
		jitter.set(key, found);
	}
	return found;
}

function cells(x: number, y: number) {
	const [i, j] = [Math.floor(x), Math.floor(y)];
	let best = 9;
	for (let a = i - 1; a <= i + 1; a++) {
		for (let b = j - 1; b <= j + 1; b++) {
			const [px, py] = pointIn(a, b);
			const d = (x - px) ** 2 + (y - py) ** 2;
			if (d < best) best = d;
		}
	}
	best = Math.sqrt(best);
	return best;
}

function spots(x: number, round: number, size: number) {
	const d = cells(x / size, round / size);
	const own = noise(x * 210, round * 210, 2);
	return 1 - step(d + (own - 0.5) * 0.35, 0.28, 0.46);
}

const SPOT = rgb('#211d17');

export function moraySkin(x: number, y: number, h: number): [number, number, number, number] {
	const round = Math.acos(THREE.MathUtils.clamp(h, -1, 1)) * 0.075;
	let c: Rgb = mix(rgb('#8c8260'), rgb('#6f6a52'), step(h, 0.3, 0.95));
	c = mix(c, rgb('#a49c86'), step(-h, 0.25, 0.85));
	c = mix(c, mix(c, rgb('#8d7f4a'), 0.55), step(x, 0.3, 0.42));
	// Fine close specks on the head, grown into leopard spots behind it.
	const behind = 1 - step(x, 0.22, 0.36);
	const fine = spots(x, round, 0.0085);
	const large = spots(x + 3, round, 0.024);
	const worn = 1 - step(-h, 0.55, 0.95) * 0.75;
	c = mix(c, SPOT, (fine * (1 - behind) + Math.max(large, fine * 0.35) * behind) * worn);
	// The folds of the throat.
	const fold = Math.abs((((y + x * 0.12) * 120 + noise(x * 30, y * 30, 8)) % 1) - 0.5) < 0.12;
	if (fold && x > 0.24 && x < 0.43 && y < -0.02) c = mix(c, SPOT, 0.55);
	// The gill opening lies in a black patch, the species' own mark.
	const gill = Math.hypot((x - MORAY_GILL.x) / 1.35, y - MORAY_GILL.y);
	const ragged = gill + (noise(x * 160, y * 160, 6) - 0.5) * 0.009;
	c = mix(c, rgb('#0b0a09'), (1 - step(ragged, 0.021, 0.031)) * 0.96);
	// The roof of the mouth, and the lips' edge.
	if (x > 0.385 && h < -0.8) c = mix(rgb('#8d5a63'), rgb('#4a2730'), step(-x, -0.45, -0.4));
	return [...c, 0.14];
}

function jawSkin(x: number, y: number, h: number): [number, number, number, number] {
	if (h > 0.55) return [...mix(rgb('#4a2730'), rgb('#96606a'), step(x, 0.38, 0.47)), 0.05];
	const [r, g, b, a] = moraySkin(x, y - 0.012, h);
	return [...mix([r, g, b], rgb('#a8a08a'), step(-h, 0.3, 0.9) * 0.5), a];
}

/** The straight animal's parts, each with the skin it wears. */
function parts(rings: number, around: number, near: boolean) {
	const line = outline(HEAD);
	// Rings close together on the head, further apart down the neck.
	const along = Array.from({ length: rings + 1 }, (_, i) => {
		const t = i / rings;
		return t < 0.55 ? -0.5 + (t / 0.55) * 0.75 : 0.25 + ((t - 0.55) / 0.45) * 0.25;
	});
	const head = [loft(HEAD, { along, around })];
	const jaw = [
		gaped(loft(JAW, { along: near ? 36 : 6, around: near ? 32 : 8 }), 1),
		// The dark of the gullet, so that nothing shows through the open mouth.
		gaped(
			new THREE.SphereGeometry(0.03, near ? 12 : 6, near ? 8 : 4)
				.scale(1, 0.9, 1)
				.translate(0.368, -0.036, 0),
			0
		)
	];
	const gullet = jaw.pop()!;
	// The folds of the throat are in the shape too, seen where the light grazes them.
	const P = head[0].attributes.position;
	for (let i = 0; i < P.count; i++) {
		const [x, y, z] = [P.getX(i), P.getY(i), P.getZ(i)];
		if (x < 0.22 || x > 0.385 || y > -0.012) continue;
		const deep = step(-y, 0.012, 0.035) * step(x, 0.22, 0.27);
		const k = 1 - deep * 0.075 * (0.5 + 0.5 * Math.cos((y + x * 0.12) * 120 * Math.PI * 2));
		P.setZ(i, z * k);
	}
	head[0].computeVertexNormals();
	// The gill opening itself, a small slit in the black patch.
	const holes: THREE.BufferGeometry[] = [];
	for (const side of [1, -1]) {
		const { at, out } = line.flank(MORAY_GILL.x, MORAY_GILL.y, side);
		const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), out);
		const disc = new THREE.CircleGeometry(0.007, near ? 16 : 6).scale(1.5, 0.6, 1);
		disc.applyQuaternion(turn).translate(at.x + out.x * 0.001, at.y, at.z + out.z * 0.001);
		holes.push(disc);
	}
	const teeth: THREE.BufferGeometry[] = [];
	const nose: THREE.BufferGeometry[] = [];
	if (near) {
		const jawLine = outline(JAW);
		for (const s of [-1, 1]) {
			for (let i = 0; i < 6; i++) {
				// Fangs, few and uneven, the longest at the front.
				const own = noise(i * 3.7, s * 5.1, 2);
				const x = 0.415 + i * 0.013 + (own - 0.5) * 0.006;
				const long = 0.0035 + own * 0.003 + (i > 3 ? 0.003 : 0);
				// A single row of fangs on each side of each jaw.
				const up = new THREE.ConeGeometry(0.0022, long, 5).rotateX(Math.PI);
				up.translate(x, line.bottom(x) - long * 0.35 + 0.002, s * line.half(x) * 0.62);
				teeth.push(gaped(up, 0));
				const low = new THREE.ConeGeometry(0.002, long * 0.85, 5);
				const lx = x - 0.005;
				low.translate(lx, jawLine.top(lx) + long * 0.28 - 0.002, s * jawLine.half(lx) * 0.62);
				teeth.push(gaped(low, 1));
			}
			// The tube nostrils at the tip of the snout.
			const tube = new THREE.CylinderGeometry(0.0022, 0.0032, 0.013, 7, 1, true);
			tube.rotateZ(-1.25).translate(0.502, 0.014, s * 0.009);
			nose.push(tube);
		}
	}
	const eyes = [1, -1].map((side) => {
		const { at, out } = line.flank(MORAY_EYE.x, MORAY_EYE.y, side);
		at.addScaledVector(out, -0.0028);
		return eyeShape(at, out, MORAY_EYE.r, new THREE.Vector3(1, 0, 0), near ? 18 : 6);
	});
	// The one long fin, from before the gill opening back along the whole body.
	const top = monotone(
		HEAD.map((s) => s.x),
		HEAD.map((s) => s.top)
	);
	const high = (x: number) => 0.03 * step(-x, -0.35, -0.27);
	const xs = [-0.5, -0.25, 0, 0.14, 0.24, 0.31, 0.35];
	const fin = sheet(
		xs.map((x) => new THREE.Vector3(x, top(x) - 0.008, 0)),
		xs.map((x) => new THREE.Vector3(x - 0.012, top(x) + high(x), 0)),
		near ? 90 : 14,
		near ? 4 : 1
	);
	return { head, jaw: [...jaw, ...nose.map((g) => gaped(g, 0))], gullet, holes, teeth, eyes, fin };
}

export interface MorayPose {
	// The curve it holds, in metres, from inside the rock to the tip of the snout.
	path: THREE.Vector3[];
	gape: number;
}

/**
 * Lays the straight animal along `curve`: the snout at its end, `scale` metres to one unit. Points
 * behind the curve's start run on straight into the rock.
 */
export function layAlong(
	straight: Float32Array,
	gape: Float32Array,
	out: Float32Array,
	curve: THREE.Curve<THREE.Vector3>,
	scale: number,
	open: number
) {
	const length = curve.getLength();
	const STEPS = 64;
	const at: THREE.Vector3[] = [];
	const ahead: THREE.Vector3[] = [];
	const up: THREE.Vector3[] = [];
	const side: THREE.Vector3[] = [];
	for (let i = 0; i <= STEPS; i++) {
		const p = curve.getPointAt(i / STEPS);
		const t = curve.getTangentAt(i / STEPS);
		const n = new THREE.Vector3(0, 1, 0).addScaledVector(t, -t.y).normalize();
		at.push(p);
		ahead.push(t);
		up.push(n);
		side.push(t.clone().cross(n));
	}
	const [c, s] = [Math.cos(open), Math.sin(open)];
	for (let i = 0; i < gape.length; i++) {
		let x = straight[i * 3];
		let y = straight[i * 3 + 1];
		const z = straight[i * 3 + 2];
		if (gape[i]) {
			const [dx, dy] = [x - HINGE.x, y - HINGE.y];
			x = HINGE.x + dx * c + dy * s;
			y = HINGE.y - dx * s + dy * c;
		}
		// Behind the head the neck is drawn longer, so that its end stays in the rock however far it reaches.
		const arc = length - (0.5 - x + Math.max(0, -x) * 0.6) * scale;
		const k = THREE.MathUtils.clamp((arc / length) * STEPS, 0, STEPS);
		const a = Math.min(STEPS - 1, Math.floor(k));
		const f = k - a;
		const over = Math.min(0, arc);
		for (let d = 0; d < 3; d++) {
			const get = (v: THREE.Vector3) => v.getComponent(d);
			const mixed = (list: THREE.Vector3[]) => get(list[a]) * (1 - f) + get(list[a + 1]) * f;
			out[i * 3 + d] =
				mixed(at) + get(ahead[0]) * over + mixed(up) * y * scale + mixed(side) * z * scale;
		}
	}
}

/**
 * The curve it holds at a moment, in its own frame: out of the wall along +x, up y, along the wall z.
 * `eye` is where whoever looks is, in the same frame: it turns its head to a passer-by and draws back
 * from one that comes too near.
 */
export function morayPose(clock: number, eye: THREE.Vector3 | null): MorayPose {
	const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
	const sway = Math.sin(clock * 0.55);
	const nod = Math.sin(clock * 0.37 + 1);
	const neck = v(0.32 + sway * 0.012, 0.085 + nod * 0.008, 0.11 + sway * 0.015);
	const rest = v(0.12, 0.09, 1).normalize();
	const way = rest.clone().applyAxisAngle(v(0, 1, 0), Math.sin(clock * 0.31) * 0.16);
	let back = 0;
	if (eye) {
		const to = eye.clone().sub(neck);
		const far = to.length();
		const noticed = 1 - step(far, 2.2, 4.5);
		back = 1 - step(far, 0.7, 1.5);
		to.normalize();
		const angle = way.angleTo(to);
		if (angle > 1e-4) {
			const turn = Math.min(angle, 0.65) * noticed;
			const axis = way.clone().cross(to).normalize();
			way.applyAxisAngle(axis, turn);
		}
	}
	const reach = 0.31 - back * 0.11;
	const head = neck.clone().addScaledVector(way, reach);
	const path = [
		v(-0.25, -0.03, -0.05),
		v(0.09, 0, 0),
		neck.clone().lerp(v(0.09, 0, 0), back * 0.35),
		neck.clone().addScaledVector(way, reach * 0.5),
		head
	];
	// It breathes through its mouth: open and shut, about once in two seconds.
	const gape = 0.03 + 0.17 * (0.5 + 0.5 * Math.sin(clock * 3.1)) + back * 0.14;
	return { path, gape };
}

export function giantMoray(wetten: (material: THREE.MeshStandardMaterial) => void = () => {}) {
	const moves = swim();
	const body = skinOf(HEAD, 768, 384, moraySkin);
	const jawMap = skinOf(JAW, 256, 256, jawSkin);
	const finMap = paintTexture(1024, 32, (u, v) => {
		const [r, g, b] = moraySkin(u * 0.82 - 0.5, 0.09 + v * 0.03, 0.95 - v * 0.55);
		const dim = 1 - step(v, 0.8, 1) * 0.35;
		return [r * dim, g * dim, b * dim, 0.1];
	});
	const eyeMap = eyeTexture(rgb('#e2d9a8'), rgb('#4a5c66'), rgb('#6f6a4c'));
	const tooth = paintTexture(2, 2, () => [0.92, 0.9, 0.84, 0]);
	const dark = paintTexture(2, 2, () => [0.13, 0.05, 0.07, 0]);
	const skin = (map: THREE.Texture, rough = 0.42) =>
		hide({ map, swim: moves, rough, metal: 0.06, mirror: 0.08, glow: 0.05 });
	const eyeMaterial = eyeSkin(eyeMap, moves);

	const levelOf = (rings: number, around: number, near: boolean) => {
		const group = new THREE.Group();
		const laid: { mesh: THREE.Mesh; straight: Float32Array; gape: Float32Array }[] = [];
		const add = (list: THREE.BufferGeometry[], material: THREE.MeshStandardMaterial) => {
			if (!list.length) return;
			const geometry = joined(list);
			const mesh = new THREE.Mesh(geometry, material);
			mesh.frustumCulled = false;
			group.add(mesh);
			laid.push({
				mesh,
				straight: Float32Array.from(geometry.attributes.position.array),
				gape: geometry.attributes.gape.array as Float32Array
			});
		};
		const made = parts(rings, around, near);
		add(made.head, materials.body);
		add(made.jaw, materials.jaw);
		add([made.gullet], materials.dark);
		add(made.holes, materials.dark);
		add(made.teeth, materials.tooth);
		add(made.eyes, materials.eye);
		add([made.fin], materials.fin);
		return { group, laid };
	};
	const materials = {
		body: skin(body),
		jaw: skin(jawMap),
		dark: skin(dark, 0.9),
		tooth: skin(tooth, 0.3),
		eye: eyeMaterial,
		fin: skin(finMap)
	};
	Object.values(materials).forEach(wetten);
	const near = levelOf(128, 58, true);
	const far = levelOf(28, 16, false);
	const object = levels(near.group, far.group, 7);

	let last = -1;
	function move(clock: number, eye: THREE.Vector3 | null) {
		const { path, gape } = morayPose(clock, eye);
		// Twice a frame at sixty frames is more than a slow animal needs.
		if (clock === last) return;
		last = clock;
		const curve = new THREE.CatmullRomCurve3(path, false, 'centripetal');
		const shown = object.getCurrentLevel() === 0 ? near : far;
		for (const { mesh, straight, gape: weights } of shown.laid) {
			const P = mesh.geometry.attributes.position;
			layAlong(straight, weights, P.array as Float32Array, curve, MORAY_SIZE, gape);
			P.needsUpdate = true;
			mesh.geometry.computeVertexNormals();
		}
	}
	move(0, null);
	// The far one is laid once, so that it has a shape before it is ever moved.
	for (const { mesh, straight, gape: weights } of far.laid) {
		const curve = new THREE.CatmullRomCurve3(morayPose(0, null).path, false, 'centripetal');
		const P = mesh.geometry.attributes.position;
		layAlong(straight, weights, P.array as Float32Array, curve, MORAY_SIZE, 0.2);
		mesh.geometry.computeVertexNormals();
	}
	return { object, near: near.group, far: far.group, move };
}
