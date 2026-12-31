// The floor of a deep trench as a craft with one pilot met it: a soft, pale, bare plain with small
// life, lit by her lamps alone. The craft stays at the origin; the floor moves and
// turns round her.
import type * as Three from 'three';
import type { Plain, ShippedScene } from '../../types.ts';
import type { Lamp } from '../sea.ts';
import type { Abyss, Now, Where } from '../abyss/index.ts';
import { kit, THREE, use, type Kit } from './kit.ts';
import { placeAnimals, SPOTS, type Animal, type Spot } from './places.ts';
import * as shapes from './shapes.ts';
import { cloud, createOil, flakes, mud, surface } from './water.ts';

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

export function createPlain(
	handed: Kit,
	plain: Plain,
	world: ShippedScene,
	lamps: Lamp[],
	options: PlainOptions
): Abyss {
	use(handed);
	const { createLight, noise, step, sparks, waterAt } = kit;
	const UP = new THREE.Vector3(0, 1, 0);
	const { small, stops } = options;
	const light = createLight(lamps);
	light.shared.loss.value.set(...plain.loss);
	light.shared.reach.value.set(...REACH);
	light.shared.lampColour.value.set(plain.lamp);
	const stuff = light.surface();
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
	const cells = Math.round((HALF * 2) / CELL);
	const ground = new THREE.PlaneGeometry(HALF * 2, HALF * 2, cells, cells).rotateX(-Math.PI / 2);
	ground.deleteAttribute('uv');
	const tint = new Float32Array(ground.attributes.position.count * 3);
	ground.setAttribute('tint', new THREE.BufferAttribute(tint, 3));
	const flat = ground.attributes.position.array.slice();
	const earth = mud(light);
	// From the picture's frame back to the floor's own.
	const back = new THREE.Matrix4();
	earth.uniforms.ground = { value: back };
	const floorMesh = new THREE.Mesh(ground, earth);
	floorMesh.frustumCulled = false;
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
	const found = ([0, 1] as const).map((kind) =>
		lay(
			shapes.cucumber(kind),
			placed.cucumbers.filter((_, i) => i % 2 === kind),
			stuff
		)
	);
	const tests = mud(light);
	tests.side = 2;
	tests.uniforms.ground = earth.uniforms.ground;
	for (const kind of [0, 1, 2] as const) {
		found.push(
			lay(
				shapes.xenophyophore(kind, base),
				placed.xenophyophores.filter((_, i) => i % 3 === kind),
				tests,
				0.002
			)
		);
	}
	// The faint mark each sea cucumber leaves behind it.
	const mark = new THREE.CircleGeometry(0.5, 12).rotateX(-Math.PI / 2).scale(1, 1, 0.22);
	mark.translate(-0.55, 0, 0);
	const markStuff = new THREE.MeshBasicMaterial({
		color: '#000000',
		transparent: true,
		opacity: 0.08,
		depthWrite: false,
		fog: false
	});
	found.push(
		lay(
			mark,
			placed.cucumbers.map((one) => ({ ...one, size: one.size * 1.5 })),
			markStuff,
			0.003
		)
	);

	const swimmers = lay(shapes.amphipod(), placed.amphipods, stuff);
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

	// --- the water ------------------------------------------------------------------------------------
	const snow = flakes(light, Math.round(2600 * (small ? 0.6 : 1)));
	const trails = sparks(small ? 500 : 900);
	const silt = cloud(light, Math.round(world.silt.count * (small ? 0.6 : 1)), world.silt.colour);
	group.add(snow.object, trails.object);
	const [landX, landZ] = SPOTS.floor?.at ?? [0, 0];
	silt.object.position.set(landX, height(landX, landZ), landZ);
	silt.object.rotation.y = turnOf(SPOTS.floor.heading);
	site.add(silt.object);
	const oil = createOil();
	// The surface stands this far over her keel when she is at it: just clear of her head.
	const AWASH = 8.6;
	const sky = surface();
	group.add(sky.object);

	// The shade under her, where her own lamps do not reach.
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 64;
	const g = canvas.getContext('2d')!;
	const fall = g.createRadialGradient(32, 32, 0, 32, 32, 32);
	fall.addColorStop(0, 'rgba(0,0,0,0.7)');
	fall.addColorStop(0.55, 'rgba(0,0,0,0.4)');
	fall.addColorStop(1, 'rgba(0,0,0,0)');
	g.fillStyle = fall;
	g.fillRect(0, 0, 64, 64);
	const soft = new THREE.CanvasTexture(canvas);
	const shade = new THREE.Mesh(
		new THREE.PlaneGeometry(3, 2.6).rotateX(-Math.PI / 2),
		new THREE.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false, fog: false })
	);
	shade.position.set(-0.4, 0.06, 0);
	craft.add(shade);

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
	const silted = { at: -1, grown: 0 };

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
		shade.visible = above < 1.5;
		if (shown) swim(now.clock);

		const passed = rank(now.stop) + (now.k >= 0.999 ? 1 : 0);
		coated = now.window && passed >= oiled;

		for (const spill of spills) spill.intensity = now.lit ? 0.45 : 0;
		for (const glow of glows) glow.visible = now.lit && !now.window;

		const close = plain.sights[now.stop] === 'close-life' && now.k < 0.02;
		const coming = plain.sights[now.next] === 'close-life' && now.k > 0.98;
		for (const mesh of found) mesh.visible = close || coming;

		const depth = now.feet * FOOT;
		sky.object.visible = depth < 60;
		sky.object.position.y = AWASH + depth;
		sky.uniforms.time.value = now.clock;
		const { colour: blue } = waterAt(world.water, now.feet);
		sky.uniforms.water.value.set(blue);

		const uniforms = light.shared;
		// The close look is near the floor: the same lamps would burn it white.
		uniforms.power.value = (lamps.length ? 12 / lamps.length : 0) * (close || coming ? 0.4 : 1);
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

		// The cloud: full as she lands, thinner at each stop after, and gone by the end.
		const since = rank(now.stop) - rank('floor') + now.k;
		const thin = since <= 0 ? 1 : Math.max(0, 1 - since * 0.3);
		// It spreads over some seconds as she lands; where the water’s time stands, it is already there.
		const raised = 1 - step(0.5, 8, above);
		const lapse = now.clock - silted.at;
		silted.at = now.clock;
		silted.grown = lapse > 0 ? Math.min(raised, silted.grown + lapse / 6) : raised;
		silt.uniforms.grow.value = silted.grown;
		silt.uniforms.thin.value = thin;
		silt.object.visible = now.lit && shown && thin > 0 && since > -0.5;
	}

	return {
		group,
		set,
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
			group.traverse((o) => {
				const drawn = o as Three.Mesh;
				drawn.geometry?.dispose();
				(drawn.material as Three.Material | undefined)?.dispose();
			});
			soft.dispose();
			halo.dispose();
		}
	};
}
