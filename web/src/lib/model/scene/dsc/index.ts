// The floor of a deep trench as a craft with one pilot met it: a soft, pale, bare plain with small
// life, lit by her lamps alone. The craft stays at the origin; the floor moves and
// turns round her.
import type * as Three from 'three';
import type { Plain, ShippedScene } from '../../types.ts';
import type { Lamp } from '../sea.ts';
import type { Abyss, Now, Where } from '../abyss/index.ts';
import { kit, THREE, use, type Kit } from './kit.ts';
import { CASTS, createMatter } from './matter.ts';
import {
	DRIVE,
	placeAnimals,
	SPOTS,
	VISITORS,
	type Animal,
	type Loop,
	type Spot
} from './places.ts';
import * as shapes from './shapes.ts';
import { createOil, flakes, stir, surface, type Puff } from './water.ts';

const FOOT = 0.3048;
// Her floor is pale: seen to about 15 m, faint to 30 m.
const REACH: [number, number] = [12, 30];
// Metres the floor reaches each way round her.
const HALF = 34;
const CELL = 0.5;
const turnOf = (heading: number) => ((90 - heading) * Math.PI) / 180;

export interface PlainOptions {
	small: boolean;
	reducedMotion: boolean;
	stops: { id: string; feet: number }[];
}

/** What the viewer asks of this floor beyond what every floor does. */
export type Trench = Abyss & {
	// More of her shadows are still to be drawn: ask for another picture.
	pending(): boolean;
	// How far the eye at the window looks down, in degrees.
	tilt: number;
};

export function createPlain(
	handed: Kit,
	plain: Plain,
	world: ShippedScene,
	lamps: Lamp[],
	options: PlainOptions
): Trench {
	use(handed);
	const { createLight, noise, step, sparks, waterAt } = kit;
	const UP = new THREE.Vector3(0, 1, 0);
	const { small, stops } = options;
	const light = createLight(lamps);
	light.shared.loss.value.set(...plain.loss);
	light.shared.reach.value.set(...REACH);
	light.shared.lampColour.value.set(plain.lamp);
	light.shared.power.value = 3;
	const matter = createMatter(lamps, small, REACH);
	const stuff = matter.material({ soft: true });
	const group = new THREE.Group();
	const site = new THREE.Group();
	const craft = new THREE.Group();
	group.add(site, craft);

	const order = new Map(stops.map((stop, at) => [stop.id, at]));
	const rank = (id: string) => order.get(id) ?? 0;
	const feet = new Map(stops.map((stop) => [stop.id, stop.feet]));
	const full = Math.max(...stops.map((stop) => stop.feet));
	const oiled = Math.min(
		Infinity,
		...Object.entries(plain.sights)
			.filter(([, sight]) => sight === 'oiled-window')
			.map(([id]) => rank(id))
	);

	// --- the floor ------------------------------------------------------------------------------------
	// Flat, but for swells too slight to read as anything, and a slow rise past the far place.
	const height = (x: number, z: number) =>
		(noise(x * 0.16, 2.7, z * 0.16) - 0.5) * 0.05 + 0.07 * Math.max(0, -z - 40);
	const squares = Math.round((HALF * 2) / CELL);
	const ground = new THREE.PlaneGeometry(HALF * 2, HALF * 2, squares, squares).rotateX(
		-Math.PI / 2
	);
	ground.deleteAttribute('uv');
	const tint = new Float32Array(ground.attributes.position.count * 3);
	ground.setAttribute('tint', new THREE.BufferAttribute(tint, 3));
	const flat = ground.attributes.position.array.slice();
	// From the picture's frame back to the floor's own.
	const back = matter.uniforms.ground.value;
	const floorMesh = new THREE.Mesh(ground, matter.material({ ground: true }));
	floorMesh.frustumCulled = false;
	// Where the small life stands whose shadows are to be drawn, in the craft frame.
	const focus = new THREE.Vector3();
	let watched: Three.Vector3 | null = null;
	floorMesh.onBeforeRender = (renderer, scene) => matter.cast(renderer, scene, watched);
	site.add(floorMesh);
	const base = new THREE.Color(world.floor.colour);
	const colour = new THREE.Color();
	let centred = '';
	function recentre(x: number, z: number) {
		const x0 = Math.round(x / CELL) * CELL;
		const z0 = Math.round(z / CELL) * CELL;
		if (`${x0} ${z0}` === centred) return;
		centred = `${x0} ${z0}`;
		const p = ground.attributes.position;
		for (let i = 0; i < p.count; i++) {
			const px = flat[i * 3] + x0;
			const pz = flat[i * 3 + 2] + z0;
			p.setXYZ(i, px, height(px, pz), pz);
			colour
				.copy(base)
				.multiplyScalar(
					0.93 + 0.08 * noise(px * 0.35, 5.1, pz * 0.35) + 0.07 * noise(px * 2.3, 1.3, pz * 2.3)
				)
				.toArray(tint, i * 3);
		}
		p.needsUpdate = true;
		ground.attributes.tint.needsUpdate = true;
		ground.computeVertexNormals();
	}

	// --- the life -------------------------------------------------------------------------------------
	const placed = placeAnimals(small);
	const matrix = new THREE.Matrix4();
	const spin = new THREE.Quaternion();
	const at = new THREE.Vector3();
	const size = new THREE.Vector3();
	function lay(geometry: Three.BufferGeometry, list: Animal[], material: Three.Material, up = 0) {
		const mesh = new THREE.InstancedMesh(geometry, material, list.length);
		mesh.frustumCulled = false;
		list.forEach((one, i) => {
			spin.setFromAxisAngle(UP, one.turn);
			matrix.compose(
				at.set(one.x, height(one.x, one.z) + up, one.z),
				spin,
				size.setScalar(one.size)
			);
			mesh.setMatrixAt(i, matrix);
		});
		site.add(mesh);
		return mesh;
	}
	// What was found afterwards in his video is drawn at the stop that tells of it, and at no other.
	const cells = (list: Animal[]) =>
		([0, 1, 2] as const).map((kind) =>
			lay(
				shapes.xenophyophore(kind, base),
				list.filter((_, i) => i % 3 === kind),
				stuff,
				0.001
			)
		);
	const slugs = (list: Animal[]) =>
		([0, 1] as const).map((kind) =>
			lay(
				shapes.cucumber(kind),
				list.filter((_, i) => i % 2 === kind),
				stuff
			)
		);
	const close = [...slugs(placed.near.cucumbers), ...cells(placed.near.xenophyophores)];
	for (const mesh of close) mesh.layers.enable(CASTS.life);
	const found = [...close, ...slugs(placed.cucumbers), ...cells(placed.xenophyophores)];
	// The faint mark each sea cucumber leaves behind it.
	const mark = new THREE.CircleGeometry(0.5, 12).rotateX(-Math.PI / 2).scale(0.9, 1, 0.12);
	mark.translate(-0.72, 0, 0);
	const markStuff = new THREE.MeshBasicMaterial({
		color: '#000000',
		transparent: true,
		opacity: 0.07,
		depthWrite: false,
		fog: false
	});
	found.push(
		lay(
			mark,
			[...placed.cucumbers, ...placed.near.cucumbers].map((one) => ({
				...one,
				size: one.size * 1.5
			})),
			markStuff,
			0.003
		)
	);
	// Those near the eye breathe and creep, each in its own time.
	function creep(time: number) {
		([0, 1] as const).forEach((kind) => {
			placed.near.cucumbers
				.filter((_, i) => i % 2 === kind)
				.forEach((one, i) => {
					const wave = Math.sin(time * 0.9 + one.seed * 9);
					spin.setFromAxisAngle(UP, one.turn + 0.05 * Math.sin(time * 0.23 + one.seed * 5));
					size.set(1 + 0.06 * wave, 1 - 0.05 * wave, 1 - 0.03 * wave).multiplyScalar(one.size);
					matrix.compose(at.set(one.x, height(one.x, one.z), one.z), spin, size);
					close[kind].setMatrixAt(i, matrix);
				});
			close[kind].instanceMatrix.needsUpdate = true;
		});
	}

	const swimmers = lay(shapes.amphipod(), placed.amphipods, stuff);
	swimmers.layers.enable(CASTS.life);
	// Short darts, then a moment's hang, each in its own time.
	function swim(time: number) {
		placed.amphipods.forEach((one, i) => {
			const beat = time * (0.45 + one.seed * 0.3) + one.seed * 40;
			const n = Math.floor(beat);
			const k = step(0, 0.3, beat - n);
			const far = one.held ? 0.08 : 0.5;
			const where = (m: number) => [
				(noise(m * 0.73, one.seed * 50, 1) - 0.5) * far,
				(noise(m * 0.91, one.seed * 50, 7) - 0.5) * far * 0.2,
				(noise(m * 0.57, one.seed * 50, 13) - 0.5) * far
			];
			const [a, b] = [where(n), where(n + 1)];
			const x = one.x + THREE.MathUtils.lerp(a[0], b[0], k);
			const z = one.z + THREE.MathUtils.lerp(a[2], b[2], k);
			const y = height(x, z) + Math.max(0.012, one.up + THREE.MathUtils.lerp(a[1], b[1], k));
			spin.setFromAxisAngle(UP, one.held ? one.turn : Math.atan2(a[2] - b[2], b[0] - a[0]));
			matrix.compose(at.set(x, y, z), spin, size.setScalar(one.size));
			swimmers.setMatrixAt(i, matrix);
		});
		swimmers.instanceMatrix.needsUpdate = true;
	}
	swim(0);

	// Those that keep coming back through the lamps' light: out, round and back, in short darts.
	const loop = (list: Loop[]) => {
		const mesh = new THREE.InstancedMesh(shapes.amphipod(), stuff, list.length);
		mesh.frustumCulled = false;
		mesh.layers.enable(CASTS.life);
		craft.add(mesh);
		return (time: number) => {
			list.forEach((one, i) => {
				const beat = time * 2.2 + one.seed * 10;
				const darted = (Math.floor(beat) + step(0, 0.6, beat - Math.floor(beat))) / 2.2;
				const a = (darted / one.seconds + one.seed) * Math.PI * 2;
				const out = Math.sin(a) * one.reach;
				const side = Math.sin(a * 2 + one.seed * 6) * one.reach * 0.18;
				const [x, y, z] = one.middle;
				const [ax, , az] = one.along;
				const forward = Math.cos(a) >= 0 ? 1 : -1;
				spin.setFromAxisAngle(UP, Math.atan2(-az * forward, ax * forward));
				at.set(
					x + ax * out + az * side,
					y + Math.sin(a * 3 + one.seed * 4) * one.rise,
					z + az * out - ax * side
				);
				matrix.compose(at, spin, size.setScalar(0.023));
				mesh.setMatrixAt(i, matrix);
			});
			mesh.instanceMatrix.needsUpdate = true;
			return mesh;
		};
	};
	const driveBy = loop(DRIVE);
	const visit = loop(VISITORS);
	const drivers = driveBy(0);
	const visitors = visit(0);

	// --- the water ------------------------------------------------------------------------------------
	const snow = flakes(light, Math.round(2600 * (small ? 0.6 : 1)));
	const trails = sparks(small ? 500 : 900);
	group.add(snow.object, trails.object);

	// --- the mud she stirs ----------------------------------------------------------------------------
	const roll = kit.seeded(41);
	const some = (a: number, b: number) => a + roll() * (b - a);
	// A ring of puffs thrown out from round her feet, more of them behind her than before.
	const burst = (count: number, throw_: number, high: number, born: [number, number]): Puff[] =>
		Array.from({ length: Math.round(count * (small ? 0.6 : 1)) }, () => {
			const a = roll() * Math.PI * 2;
			// Before her window the mud lies low and further out: it goes out behind and below.
			const before = Math.cos(a) > 0.3;
			const r = before ? some(1.5, 2.2) : some(0.45, 1.3);
			const far = throw_ * roll() ** 0.7 * (before ? 0.5 : 1);
			return {
				from: [Math.cos(a) * r - 0.7, Math.sin(a) * r],
				drift: [Math.cos(a) * far - 0.8, Math.sin(a) * far],
				high: high * roll() ** 1.6 * (before ? 0.2 : 1) + 0.04,
				size: some(0.4, 0.95) * (before ? 0.6 : 1),
				born: some(...born)
			};
		});
	const [landX, landZ] = SPOTS.floor.at;
	const [farX, farZ] = SPOTS.plain.at;
	const tone = world.silt.colour;
	const landing = stir(light, burst(world.silt.count * 7, 2.1, 0.85, [0, 1.4]), tone, 0.75);
	landing.object.position.set(landX, height(landX, landZ), landZ);
	landing.object.rotation.y = turnOf(SPOTS.floor.heading);
	// Raised behind her all the way across, born as she passes over.
	const trail = stir(
		light,
		Array.from({ length: small ? 170 : 280 }, (_, i): Puff => {
			const f = ((i + roll()) / (small ? 170 : 280)) * 0.9;
			return {
				from: [
					THREE.MathUtils.lerp(landX, farX, f) + some(-0.5, 0.5),
					THREE.MathUtils.lerp(landZ, farZ, f) + some(-0.5, 0.5)
				],
				drift: [some(-0.9, 0.9), some(-0.5, 1.1)],
				high: some(0.1, 0.8),
				size: some(0.5, 1.2),
				born: f
			};
		}),
		tone,
		9
	);
	trail.object.position.y = height(farX, farZ);
	const around = stir(light, burst(60, 1.1, 0.4, [0.55, 1]), tone, 4);
	around.object.position.set(farX, height(farX, farZ), farZ);
	around.object.rotation.y = turnOf(SPOTS.plain.heading);
	site.add(landing.object, trail.object, around.object);
	const oil = createOil();
	// The surface stands this far over her keel when she is at it: just clear of her head.
	const AWASH = 8.6;
	const sky = surface();
	group.add(sky.object);

	// The lamps' glass, and their spill back on to the hull.
	const glowCanvas = document.createElement('canvas');
	glowCanvas.width = glowCanvas.height = 64;
	const gg = glowCanvas.getContext('2d')!;
	const round = gg.createRadialGradient(32, 32, 0, 32, 32, 32);
	round.addColorStop(0, 'rgba(255,255,255,1)');
	round.addColorStop(0.25, 'rgba(230,238,255,0.4)');
	round.addColorStop(1, 'rgba(200,220,255,0)');
	gg.fillStyle = round;
	gg.fillRect(0, 0, 64, 64);
	const halo = new THREE.CanvasTexture(glowCanvas);
	const glowStuff = new THREE.SpriteMaterial({
		map: halo,
		color: plain.lamp,
		blending: THREE.AdditiveBlending,
		depthWrite: false,
		fog: false
	});
	const glows = lamps.flatMap((lamp) =>
		lamp.glass.map((glass) => {
			const glow = new THREE.Sprite(glowStuff);
			glow.position.copy(glass).addScaledVector(lamp.direction, 0.08);
			glow.scale.setScalar(lamp.glass.length > 4 ? 0.2 : 0.36);
			craft.add(glow);
			return glow;
		})
	);
	const spills = lamps.map((lamp) => {
		const spill = new THREE.PointLight(plain.lamp, 0, 5, 1.5);
		spill.position.copy(lamp.position).addScaledVector(lamp.direction, 0.7);
		craft.add(spill);
		return spill;
	});

	// --- where she is ---------------------------------------------------------------------------------
	const craftAt = new THREE.Vector3();
	let turn = 0;
	let shown = false;
	let coated = false;
	// When she touched down, in the water's own time.
	let landed: number | null = null;

	// The place of a moment: between two stops she goes from the one to the other.
	function between(where: Where) {
		const a: Spot | undefined = SPOTS[where.stop];
		const b: Spot | undefined = SPOTS[where.next] ?? a;
		const from = a ?? b;
		if (!from) return null;
		return { a, from, to: b ?? from, k: a && b ? where.k : 0 };
	}

	function set(now: Now) {
		const place = between(now);
		const up = Math.max(0, (full - now.feet) * FOOT);
		const [from, to, k] = place ? [place.from, place.to, place.k] : [SPOTS.floor, SPOTS.floor, 0];
		const x = THREE.MathUtils.lerp(from.at[0], to.at[0], k);
		const z = THREE.MathUtils.lerp(from.at[1], to.at[1], k);
		const swing = ((((to.heading - from.heading) % 360) + 540) % 360) - 180;
		turn = turnOf(from.heading + swing * k);
		// Her skids sink a little into the mud; over the way across she floats just clear of it.
		const driving = from.at[0] !== to.at[0] || from.at[1] !== to.at[1];
		const lift = driving ? Math.sin(Math.PI * k) * 0.45 : 0;
		craftAt.set(x, height(x, z) - world.floor.y + up + lift, z);
		group.visible = true;
		site.rotation.y = -turn;
		site.position.copy(craftAt).negate().applyAxisAngle(UP, -turn);
		const above = up + lift;
		shown = above < 40;
		back.makeRotationY(turn).setPosition(craftAt);
		site.visible = shown;
		if (shown) recentre(x, z);

		const passed = rank(now.stop) + (now.k >= 0.999 ? 1 : 0);
		coated = now.window && passed >= oiled;

		for (const spill of spills) spill.intensity = now.lit ? 0.45 : 0;
		for (const glow of glows) glow.visible = now.lit && !now.window;

		const looking = plain.sights[now.stop] === 'close-life' && now.k < 0.02;
		const coming = plain.sights[now.next] === 'close-life' && now.k > 0.98;
		for (const mesh of found) mesh.visible = looking || coming;
		const driven = plain.sights[now.stop] === 'amphipods' && now.k < 0.5;
		const arriving = plain.sights[now.next] === 'amphipods' && now.k > 0.6;
		drivers.visible = shown && up < 1 && (driven || arriving);
		visitors.visible = shown && up < 1 && passed >= oiled;
		if (shown) {
			swim(now.clock);
			creep(now.clock);
			driveBy(now.clock);
			visit(now.clock);
		}
		watched = !shown
			? null
			: looking || coming
				? focus.set(2.6, 0.03, 0.5)
				: drivers.visible
					? focus.set(2.6, 0.03, 0.55)
					: null;

		const depth = now.feet * FOOT;
		sky.object.visible = depth < 60;
		sky.object.position.y = AWASH + depth;
		sky.uniforms.time.value = now.clock;
		const { colour: blue } = waterAt(world.water, now.feet);
		sky.uniforms.water.value.set(blue);

		const gain = looking || coming ? 0.4 : 1;
		matter.uniforms.on.value = now.lit ? 1 : 0;
		matter.uniforms.gain.value = gain;
		matter.uniforms.eye.value = now.window ? 1 : 0;
		const uniforms = light.shared;
		uniforms.lampOn.value = now.lit ? 1 : 0;
		uniforms.trueEye.value = now.window ? 1 : 0;
		uniforms.fill.value.setRGB(0, 0, 0);
		uniforms.time.value = now.clock;

		// Flakes stream up past her as she falls and down as she rises; on the floor they hardly move.
		const change = (feet.get(now.next) ?? 0) - (feet.get(now.stop) ?? 0);
		const resting = up < 1 && now.k < 0.001;
		const moving = now.stop === now.next || resting ? 0 : Math.sign(change);
		// About 2 m a second early in the dive and 1 m near the bottom.
		const speed = moving > 0 ? (now.feet < 32000 ? 2 : 1) : 1.3;
		snow.uniforms.carried.value = now.clock * (moving ? moving * speed : 0.012);
		snow.uniforms.streak.value = moving && !options.reducedMotion ? speed * 0.1 : 0;
		snow.uniforms.amount.value = up < 1 ? 0.12 : now.feet > 30000 ? 0.45 : 1;
		snow.uniforms.floorY.value = -up;
		snow.object.visible = now.lit && now.day < 0.2;

		const metres = now.feet * FOOT;
		trails.uniforms.amount.value = metres < 200 || up < 1 ? 0 : metres < 2500 ? 0.3 : 0.05;
		trails.uniforms.time.value = now.clock;
		trails.uniforms.held.value = now.stop === now.next || now.k < 0.001 ? 1 : 0;
		trails.object.visible = !now.lit && now.day < 0.2 && up >= 1;

		// The mud of the landing: it billows as she touches down, and settles stop by stop.
		if (up < 1.5) landed ??= now.clock;
		else if (up > 4) landed = null;
		const since = rank(now.stop) - rank('floor') + now.k;
		landing.uniforms.age.value =
			options.reducedMotion || since > 0.05 ? 30 : landed === null ? 0 : now.clock - landed;
		// Minutes pass between stops: most of it is down again by the next one.
		landing.uniforms.thin.value = since <= 0 ? 1 : Math.max(0.16, 0.55 - since * 0.2);
		landing.uniforms.sunk.value = since <= 0 ? 1 : Math.max(0.25, 0.6 - since * 0.18);
		landing.object.visible = now.lit && shown && up < 1.5;
		// The way across: how much of it is behind her.
		const across = rank('plain') - 1;
		const along = passed > across ? 1.4 : rank(now.stop) === across ? now.k * 1.4 : 0;
		const later = Math.max(0, since - 2);
		for (const mud of [trail, around]) {
			mud.uniforms.age.value = along;
			mud.uniforms.thin.value = Math.max(0.25, 0.85 - later * 0.2);
			mud.uniforms.sunk.value = Math.max(0.35, 1 - later * 0.25);
			// By the time of the close look it has all come down.
			mud.object.visible = now.lit && shown && up < 1.5 && along > 0 && !looking;
		}
		for (const mud of [landing, trail, around])
			mud.uniforms.floorY.value = world.floor.y - up - lift;
	}

	return {
		group,
		set,
		pending: () => shown && matter.pending(),
		tilt: -18,
		arm: { pivot: new THREE.Vector3(), turn: new THREE.Quaternion() },
		view(where: Where, narrow: boolean) {
			const place = between(where);
			if (!place?.a) return null;
			const { from, to, k } = place;
			const one = narrow ? from.phone : from;
			const two = narrow ? to.phone : to;
			return {
				eye: new THREE.Vector3(...one.eye).lerp(new THREE.Vector3(...two.eye), k),
				aim: new THREE.Vector3(...one.aim).lerp(new THREE.Vector3(...two.aim), k)
			};
		},
		clear(eye: Three.Vector3) {
			// Under the sea's skin, seen from below: never up through it.
			const top = sky.object.position.y - 0.8;
			if (sky.object.visible && eye.y > top) {
				// Down and out, not down and in: she stays as far off.
				const middle = SPOTS.surface.aim[1];
				const [across, away] = [
					Math.hypot(eye.x, eye.z),
					eye.distanceTo(UP.clone().multiplyScalar(middle))
				];
				const out = Math.sqrt(Math.max(0, away * away - (top - middle) ** 2));
				eye.set((eye.x * out) / across, top, (eye.z * out) / across);
			}
			if (!shown) return;
			const p = eye.clone().applyAxisAngle(UP, turn).add(craftAt);
			const lowest = height(p.x, p.z) + 0.2 - craftAt.y;
			if (eye.y < lowest) eye.y = lowest;
		},
		over(renderer: Three.WebGLRenderer, camera: Three.Camera) {
			if (coated) oil.draw(renderer, camera);
		},
		dispose() {
			oil.dispose();
			matter.dispose();
			for (const mud of [landing, trail, around]) mud.patch.dispose();
			group.traverse((o) => {
				const drawn = o as Three.Mesh;
				drawn.geometry?.dispose();
				(drawn.material as Three.Material | undefined)?.dispose();
			});
			halo.dispose();
		}
	};
}
