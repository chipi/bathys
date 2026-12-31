// The floor of the walk and what stands on it and passes over it. Drawn from Sylvia Earle's words:
// shapes, places, numbers and most sizes are ours.
import type * as T from 'three';
import { K } from './held.ts';

/** A geometry with the two attributes the light asks for: its colour, and how it moves. */
export function paint(
	source: T.BufferGeometry,
	colour: T.Color | ((at: T.Vector3) => T.Color),
	sway: (at: T.Vector3) => number = () => 0,
	along?: (at: T.Vector3) => number,
	// Pieces that are merged carry no index; a piece that stands alone keeps its own.
	alone = false
) {
	const geometry = source.index && !alone ? source.toNonIndexed() : source;
	geometry.deleteAttribute('uv');
	const position = geometry.attributes.position;
	const tint = new Float32Array(position.count * 3);
	const move = new Float32Array(position.count * 2);
	const at = new K.Vector3();
	for (let i = 0; i < position.count; i++) {
		at.fromBufferAttribute(position, i);
		(typeof colour === 'function' ? colour(at) : colour).toArray(tint, i * 3);
		move[i * 2] = sway(at);
		move[i * 2 + 1] = along?.(at) ?? 0;
	}
	geometry.setAttribute('tint', new K.BufferAttribute(tint, 3));
	geometry.setAttribute('move', new K.BufferAttribute(move, 2));
	return geometry;
}

// A thin round limb from one point to another.
function limb(a: T.Vector3, b: T.Vector3, ra: number, rb: number, sides = 4) {
	const way = b.clone().sub(a);
	const g = new K.CylinderGeometry(rb, ra, way.length(), sides, 1, true);
	g.applyQuaternion(new K.Quaternion().setFromUnitVectors(new K.Vector3(0, 1, 0), way.normalize()));
	g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
	return g;
}

/** The floor's height at a point: gently uneven, never more than a few fingers. */
export const heightAt = (x: number, z: number) =>
	(K.noise(x * 0.35, 1.7, z * 0.35) - 0.5) * 0.14 + (K.noise(x * 1.6, 5.1, z * 1.6) - 0.5) * 0.04;

/** Pale sediment with darker patches of hard ground, more of them where something is rooted. */
export function floor(roots: [number, number][], rows: number) {
	const g = new K.PlaneGeometry(56, 56, rows, rows).rotateX(-Math.PI / 2);
	const p = g.attributes.position;
	for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i), p.getZ(i)));
	g.computeVertexNormals();
	const pale = new K.Color('#b9b09c');
	const hard = new K.Color('#514b43');
	const colour = new K.Color();
	const shade = ({ x, z }: T.Vector3) => {
		let patch = K.step(0.52, 0.68, K.noise(x * 0.55 + 3, 0.4, z * 0.55));
		for (const [rx, rz] of roots) {
			const d = Math.hypot(x - rx, z - rz) + (K.noise(x * 4, 2, z * 4) - 0.5) * 0.5;
			patch = Math.max(patch, 1 - K.step(0.2, 0.6, d));
		}
		colour.copy(pale).lerp(hard, patch * 0.85);
		return colour.multiplyScalar(0.82 + 0.36 * K.noise(x * 7, 9, z * 7));
	};
	return paint(g, shade, undefined, undefined, true);
}

/** Low broken stones: the hard ground where the coral and the fan are rooted, and a few more. */
export function stones(roots: [number, number][]) {
	const random = K.seeded(71);
	const out: T.BufferGeometry[] = [];
	const colour = new K.Color();
	const stone = (x: number, z: number, size: number) => {
		const g = new K.IcosahedronGeometry(1, 1);
		const p = g.attributes.position;
		for (let i = 0; i < p.count; i++) {
			const v = new K.Vector3().fromBufferAttribute(p, i);
			v.multiplyScalar(0.7 + 0.6 * K.noise(v.x * 2 + x, v.y * 2, v.z * 2 + z));
			p.setXYZ(i, v.x, v.y, v.z);
		}
		g.scale(size, size * (0.3 + random() * 0.25), size * (0.7 + random() * 0.5));
		g.rotateY(random() * 6.3);
		g.translate(x, heightAt(x, z), z);
		g.computeVertexNormals();
		const shade = 0.75 + random() * 0.4;
		out.push(paint(g, () => colour.set('#6d665a').multiplyScalar(shade)));
	};
	for (const [x, z] of roots) {
		stone(x, z, 0.16 + random() * 0.08);
		for (let i = 0; i < 3; i++)
			stone(x + (random() - 0.5) * 0.7, z + (random() - 0.5) * 0.7, 0.04 + random() * 0.08);
	}
	for (let i = 0; i < 90; i++)
		stone((random() - 0.4) * 22, (random() - 0.5) * 22, 0.02 + random() ** 2 * 0.14);
	return K.mergeGeometries(out);
}

/** One whip of bamboo coral: a single unbranched stalk, coiled above, leaning with the current. */
export function whipCurve(x: number, z: number, height: number, seed: number) {
	const random = K.seeded(101 + seed * 37);
	const tall = height * (0.84 + random() * 0.24);
	const turns = 1.3 + random() * 1.3;
	const wide = 0.12 + random() * 0.13;
	const from = random() * Math.PI * 2;
	const base = heightAt(x, z);
	return new K.CatmullRomCurve3(
		Array.from({ length: 30 }, (_, i) => {
			const up = i / 29;
			const coil = K.step(0.42, 0.75, up);
			const a = from + up * turns * Math.PI * 2;
			const r = wide * coil;
			return new K.Vector3(
				x + Math.cos(a) * r,
				// The tip droops; the height given is the stalk as it stands.
				base + (tall * (up - 0.1 * K.step(0.8, 1, up))) / 0.9,
				z + Math.sin(a) * r + 0.34 * up * up
			);
		})
	);
}

/** Dark brown lengths and white joints, as the account says: banded like bamboo. */
export function whip(curve: T.CatmullRomCurve3) {
	const tube = new K.TubeGeometry(curve, 72, 0.012, 5);
	const brown = new K.Color('#6e3413');
	const white = new K.Color('#e9e2d0');
	const colours = new Float32Array(tube.attributes.position.count * 3);
	for (let i = 0; i < tube.attributes.position.count; i++) {
		const along = Math.floor(i / 6) / 72;
		((along * 12) % 1 < 0.3 ? white : brown).toArray(colours, i * 3);
	}
	tube.setAttribute('tint', new K.BufferAttribute(colours, 3));
	tube.setAttribute(
		'move',
		new K.BufferAttribute(new Float32Array(tube.attributes.position.count * 2), 2)
	);
	const p = tube.attributes.position;
	const move = tube.attributes.move;
	for (let i = 0; i < p.count; i++) move.setX(i, 0.5 * (Math.floor(i / 6) / 72) ** 2);
	tube.deleteAttribute('uv');
	return tube.toNonIndexed();
}

// How far a point of the fan, or of a crab on it, goes with the current.
const swayAt = (base: number) => (at: T.Vector3) => Math.max(0, (at.y - base) / 1.2) ** 2;

/** A lacy sea fan in one plane, across the current, with its crabs: forking branches beset with fine
 * twigs of uneven length. */
export function fan(x: number, z: number) {
	const random = K.seeded(83);
	const base = heightAt(x, z);
	const sway = swayAt(base);
	const stem = new K.Color('#9c5b45');
	const fine = new K.Color('#c08a70');
	const out: T.BufferGeometry[] = [];
	const nodes: T.Vector3[] = [];
	const reach = (from: T.Vector3, angle: number, length: number) =>
		new K.Vector3(
			from.x + Math.sin(angle) * length,
			Math.max(base + 0.22, from.y + Math.cos(angle) * length),
			z + (random() - 0.5) * 0.035
		);
	const twig = (from: T.Vector3, angle: number, length: number, again: boolean) => {
		const to = reach(from, angle, length);
		out.push(paint(limb(from, to, 0.0032, 0.0014, 3), fine, sway));
		if (!again) return;
		const middle = from.clone().lerp(to, 0.3 + random() * 0.4);
		twig(middle, angle + (random() < 0.5 ? -1 : 1) * (0.5 + random()), length * 0.55, false);
	};
	const branch = (from: T.Vector3, angle: number, length: number, radius: number) => {
		const to = reach(from, angle, length);
		out.push(paint(limb(from, to, radius, radius * 0.72, 4), stem, sway));
		nodes.push(to);
		for (let i = 0; i < 5; i++) {
			const at = from.clone().lerp(to, random());
			const side = i % 2 ? 1 : -1;
			twig(at, angle + side * (0.5 + random() * 0.9), 0.035 + random() * 0.085, random() < 0.6);
		}
		if (radius < 0.0048 || (radius < 0.008 && random() < 0.2)) {
			for (let i = 0; i < 3; i++) {
				twig(to, angle + (random() - 0.5) * 2, 0.05 + random() * 0.08, true);
			}
			return;
		}
		for (const side of [-1, 1]) {
			branch(
				to,
				K.MathUtils.clamp(angle + side * (0.12 + random() * 0.5), -1.5, 1.5),
				length * (0.62 + random() * 0.34),
				radius * (0.66 + random() * 0.12)
			);
		}
	};
	const root = new K.Vector3(x, base + 0.02, z);
	const fork = new K.Vector3(x, base + 0.24, z);
	out.push(paint(limb(root, fork, 0.038, 0.026, 6), stem, sway));
	for (const angle of [-0.95, -0.35, 0.2, 0.85]) {
		branch(fork, angle, 0.22 + random() * 0.08, 0.014);
	}
	// About a dozen red crabs with long legs, holding on.
	const red = new K.Color('#8e2b1f');
	const held: T.Vector3[] = [];
	for (let tries = 0; held.length < 12 && tries < 4000; tries++) {
		const node = nodes[Math.floor(random() * nodes.length)];
		if (node.y - base < 0.4 || held.some((other) => other.distanceTo(node) < 0.19)) continue;
		held.push(node);
		const span = 0.12 + random() * 0.065;
		const side = held.length % 3 ? 1 : -1;
		// Small in the body, long in the leg, the feet bent down round the twigs.
		const { body, legs } = crab(span, 1.35, 1.45, 0.12, 0.34);
		const turn = new K.Matrix4()
			.makeRotationZ((random() - 0.5) * 2.4)
			.multiply(new K.Matrix4().makeRotationX((side * Math.PI) / 2))
			.setPosition(node.x, node.y, node.z + side * 0.018);
		for (const g of [body, ...legs.map((leg) => leg.geometry.translate(...leg.hip.toArray()))]) {
			out.push(paint(g.applyMatrix4(turn), red, sway));
		}
	}
	return K.mergeGeometries(out);
}

/** A crab: its body, and eight legs each about its own hip, so that one can be lifted. */
export function crab(span: number, thick: number, spread = 1, round = 0.19, drop = 0.14) {
	const body = new K.SphereGeometry(span * round, 10, 7).scale(1, 0.5, 1);
	const legs: { geometry: T.BufferGeometry; hip: T.Vector3 }[] = [];
	for (const side of [-1, 1]) {
		for (let i = 0; i < 4; i++) {
			const x = span * (0.13 - i * 0.085);
			// The legs leave the body, however small it is.
			const hip = new K.Vector3(
				x * Math.min(1, round * 5),
				0,
				side * span * Math.min(0.13 * spread, round * 0.6)
			);
			const knee = new K.Vector3(
				span * (0.1 - i * 0.09),
				span * 0.14,
				side * span * spread * (i ? 0.25 : 0.2)
			);
			const toe = new K.Vector3(
				span * (0.22 - i * 0.16),
				-span * drop,
				side * span * spread * (i ? 0.4 : 0.3)
			);
			const r = span * 0.022 * thick;
			const geometry = K.mergeGeometries([
				limb(new K.Vector3(), knee, r * 1.2, r),
				limb(knee, toe, r, r * 0.4)
			]);
			legs.push({ geometry, hip });
		}
	}
	return { body, legs };
}

/** The small pale crab: a shell wider than it is long, two heavy claws held up in front, four short
 * legs a side that go out and down. It faces along x, about 20 cm from leg tip to leg tip. */
export function paleCrab(colour: T.Color) {
	const dark = colour.clone().multiplyScalar(0.62);
	const shell = [
		paint(new K.SphereGeometry(0.058, 18, 10).scale(0.8, 0.46, 1.18), colour),
		// its rim, a shade darker, so that the shell reads against pale sediment
		paint(new K.TorusGeometry(0.056, 0.004, 5, 24).rotateX(Math.PI / 2).scale(0.8, 1, 1.18), dark)
	];
	for (const side of [-1, 1]) {
		const elbow = new K.Vector3(0.058, 0.004, side * 0.075);
		const wrist = new K.Vector3(0.082, 0.008, side * 0.052);
		shell.push(
			paint(limb(new K.Vector3(0.024, 0, side * 0.045), elbow, 0.012, 0.01, 7), colour),
			paint(limb(elbow, wrist, 0.01, 0.012, 7), colour),
			paint(
				new K.SphereGeometry(0.019, 10, 7)
					.scale(1.45, 0.85, 0.9)
					.translate(0.098, 0.008, side * 0.043),
				colour
			)
		);
		// the two halves of the pincer
		for (const lift of [1, -1]) {
			shell.push(
				paint(
					limb(
						new K.Vector3(0.112, 0.008 + lift * 0.008, side * 0.04),
						new K.Vector3(0.14, 0.008 + lift * 0.003, side * 0.026),
						0.0065,
						0.0015,
						5
					),
					dark
				)
			);
		}
		// an eye on its short stalk
		const eye = new K.Vector3(0.056, 0.034, side * 0.022);
		shell.push(
			paint(limb(new K.Vector3(0.04, 0.012, side * 0.018), eye, 0.004, 0.004, 5), colour),
			paint(
				new K.SphereGeometry(0.0062, 8, 6).translate(eye.x, eye.y, eye.z),
				new K.Color('#14100c')
			)
		);
	}
	const legs: { geometry: T.BufferGeometry; hip: T.Vector3 }[] = [];
	for (const side of [-1, 1]) {
		for (let i = 0; i < 4; i++) {
			const hip = new K.Vector3(0.014 - i * 0.02, -0.006, side * 0.055);
			// the first pair reaches forward, the last back
			const lean = 0.028 - i * 0.022;
			const knee = new K.Vector3(lean * 0.6, 0.016, side * 0.036);
			const toe = new K.Vector3(lean, -0.038, side * 0.062);
			legs.push({
				hip,
				geometry: K.mergeGeometries([
					paint(limb(new K.Vector3(), knee, 0.0085, 0.007, 6), colour),
					paint(limb(knee, toe, 0.007, 0.0022, 6), dark)
				])
			});
		}
	}
	return { body: K.mergeGeometries(shell), legs };
}

// A fish's body along x, nose forward, from a row of [along, half height] in shares of its length.
function spindle(length: number, row: [number, number][], flat: number, sides = 10) {
	const points = row.map(([at, r]) => new K.Vector2(r * length, at * length));
	return new K.LatheGeometry(points, sides).rotateZ(-Math.PI / 2).scale(1, 1, flat);
}

function fin(points: [number, number, number][]) {
	const g = new K.BufferGeometry();
	const [a, b, c] = points;
	g.setAttribute('position', new K.Float32BufferAttribute([...a, ...b, ...c], 3));
	g.computeVertexNormals();
	return g;
}

/** A small shark, 45 cm long. No species is named. */
export function shark() {
	const colour = new K.Color('#4c4f52');
	const body = spindle(
		0.45,
		[
			[-0.42, 0.006],
			[-0.25, 0.028],
			[0, 0.072],
			[0.2, 0.082],
			[0.36, 0.064],
			[0.46, 0.038],
			[0.5, 0]
		],
		0.8
	);
	const fins = [
		fin([
			[-0.17, 0, 0],
			[-0.29, 0.11, 0],
			[-0.23, 0, 0]
		]),
		fin([
			[-0.17, 0, 0],
			[-0.25, -0.045, 0],
			[-0.22, 0, 0]
		]),
		fin([
			[0.03, 0.025, 0],
			[-0.045, 0.085, 0],
			[-0.05, 0.02, 0]
		]),
		fin([
			[0.09, -0.01, 0.025],
			[-0.01, -0.04, 0.11],
			[0.02, -0.01, 0.02]
		]),
		fin([
			[0.09, -0.01, -0.025],
			[-0.01, -0.04, -0.11],
			[0.02, -0.01, -0.02]
		])
	];
	return K.mergeGeometries([body, ...fins].map((g) => paint(g, colour)));
}

/** A lantern fish, 10 cm: the row of lights along its side is drawn apart from it. */
export function lanternFish() {
	const colour = new K.Color('#77808a');
	const body = spindle(
		0.11,
		[
			[-0.4, 0.012],
			[-0.2, 0.05],
			[0.15, 0.13],
			[0.38, 0.11],
			[0.5, 0]
		],
		0.45
	);
	const tail = fin([
		[-0.042, 0, 0],
		[-0.07, 0.022, 0],
		[-0.07, -0.022, 0]
	]);
	return K.mergeGeometries([body, tail].map((g) => paint(g, colour)));
}

/** A grey, silky eel, 70 cm: a head with an eye, a low fin along its back; it undulates as it goes. */
export function eel() {
	const along = ({ x }: T.Vector3) => (0.36 - x) / 0.7;
	const grey = new K.Color('#596063');
	const piece = (g: T.BufferGeometry, colour: T.Color) => paint(g, colour, () => 0, along);
	const thick = (share: number) =>
		share < 0.1
			? 0.03 * (0.4 + 0.6 * Math.sin((share / 0.1) * 1.57))
			: 0.03 * (share < 0.16 ? 1 - (share - 0.1) * 2 : 0.88 * (1 - 0.86 * share * share));
	const curve = new K.LineCurve3(new K.Vector3(0.35, 0, 0), new K.Vector3(-0.35, 0, 0));
	const g = new K.TubeGeometry(curve, 56, 1, 10);
	const p = g.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const r = thick((0.35 - p.getX(i)) / 0.7);
		p.setXYZ(i, p.getX(i), p.getY(i) * r * 1.2, p.getZ(i) * r * 0.85);
	}
	g.computeVertexNormals();
	const parts = [piece(g, grey)];
	for (let i = 0; i < 26; i++) {
		const at = 0.2 + i * 0.03;
		const x = 0.35 - at * 0.7;
		const top = thick(at) * 1.15;
		parts.push(
			piece(
				fin([
					[x, top, 0],
					[x - 0.021, top + 0.016 * (1 - at * 0.6), 0],
					[x - 0.028, thick(at + 0.04) * 1.15, 0]
				]),
				grey
			)
		);
	}
	for (const side of [-1, 1]) {
		const eye = (r: number, out: number) =>
			new K.SphereGeometry(r, 8, 6).translate(0.312, 0.01, side * out);
		parts.push(piece(eye(0.0085, 0.021), new K.Color('#cfd6c8')));
		parts.push(piece(eye(0.0052, 0.027), new K.Color('#050505')));
	}
	return K.mergeGeometries(parts);
}

/** The submarine that carries the suit, as a plain shape: 5.4 m long and 1.6 m in the beam (Busby,
 * 1976). Its form, colour and fittings are ours. Its bow is at x = 0 and its skids stand at y = 0. */
export function submarine() {
	const hull = new K.Color('#c9c7bd');
	const dark = new K.Color('#34383a');
	const out: T.BufferGeometry[] = [];
	const add = (g: T.BufferGeometry, colour = hull) => out.push(paint(g, colour));
	const body = [
		[0.02, -5.4],
		[0.14, -5.1],
		[0.42, -4.1],
		[0.7, -2.9],
		[0.78, -1.5],
		[0.76, -0.75],
		[0.64, -0.32],
		[0.42, -0.09],
		[0, 0]
	].map(([r, x]) => new K.Vector2(r, x));
	add(new K.LatheGeometry(body, 24).rotateZ(-Math.PI / 2).translate(0, 1.05, 0));
	add(new K.CylinderGeometry(0.34, 0.42, 0.4, 18).translate(-1.5, 1.88, 0));
	add(new K.CylinderGeometry(0.27, 0.27, 0.07, 18).translate(-1.5, 2.1, 0), dark);
	add(new K.TorusGeometry(0.19, 0.04, 6, 18).rotateX(Math.PI / 2).translate(-2.35, 1.86, 0), dark);
	for (const turn of [0, 1, 2, 3]) {
		const flat = new K.BoxGeometry(0.55, 0.62, 0.04).translate(-4.75, 0.5, 0);
		add(flat.rotateX((turn * Math.PI) / 2).translate(0, 1.05, 0));
	}
	for (const side of [-1, 1]) {
		add(
			new K.TorusGeometry(0.17, 0.025, 6, 16)
				.rotateY(Math.PI / 2)
				.translate(-4.95, 1.05, side * 0.72),
			dark
		);
		add(
			limb(
				new K.Vector3(-3.9, 0.06, side * 0.55),
				new K.Vector3(-0.55, 0.06, side * 0.55),
				0.05,
				0.05,
				8
			),
			dark
		);
		for (const x of [-3.2, -1.1]) {
			add(
				limb(new K.Vector3(x, 0.06, side * 0.55), new K.Vector3(x, 0.55, side * 0.5), 0.035, 0.035),
				dark
			);
		}
		// A viewport in the bow, and the lamp's housing on its arm.
		add(
			new K.SphereGeometry(0.085, 12, 8).scale(0.5, 1, 1).translate(-0.14, 1.22, side * 0.34),
			dark
		);
		add(
			limb(
				new K.Vector3(-0.5, 1.5, side * 0.4),
				new K.Vector3(-0.08, 2.15, side * 0.85),
				0.055,
				0.045,
				8
			),
			hull
		);
		add(
			new K.CylinderGeometry(0.11, 0.08, 0.16, 12)
				.rotateZ(-Math.PI / 2)
				.translate(-0.08, 2.15, side * 0.85),
			dark
		);
	}
	return K.mergeGeometries(out);
}

/** The safety belt round the suit, what holds it to the bow, and a rest under its boots. */
export function belt() {
	const webbing = new K.Color('#8d7a52');
	const metal = new K.Color('#34383a');
	const out = [
		paint(
			new K.TorusGeometry(1, 0.07, 5, 36)
				.rotateX(Math.PI / 2)
				.scale(0.42, 0.4, 0.41)
				.translate(-0.02, 1.04, 0),
			webbing
		)
	];
	for (const side of [-1, 1]) {
		out.push(
			paint(
				limb(
					new K.Vector3(-0.22, 1.04, side * 0.35),
					new K.Vector3(-0.62, 1.04, side * 0.3),
					0.022,
					0.022
				),
				metal
			),
			paint(
				limb(
					new K.Vector3(0.14, -0.03, side * 0.24),
					new K.Vector3(-0.75, 0.0, side * 0.5),
					0.028,
					0.028
				),
				metal
			)
		);
	}
	out.push(paint(new K.BoxGeometry(0.34, 0.03, 0.72).translate(0.03, -0.035, 0), metal));
	return K.mergeGeometries(out);
}
