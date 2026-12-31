// The floor of a rift: young pillow lava, warm water from the gaps between, and what lived by it. It
// stands in the place of a bottom with chimneys, with the same face to the dive's stage. The craft
// stays at the origin; the site moves round her. She heads as each stop says.
import type * as THREE from 'three';
import type { BottomStop, Rift } from '../../types.ts';
import type { AbyssOptions, Now, Where } from '../abyss/index.ts';
import type { createLight } from '../abyss/light.ts';
import type { Lamp } from '../sea.ts';
import { CELL, createRiftGround, type Spot } from './ground.ts';
import { hold, T } from './held.ts';
import type { Kit } from './kit.ts';
import * as shapes from './shapes.ts';
import { haze, shimmer } from './water.ts';

// The lamps of 1977 are not recorded: a warm white, as of bulbs of that day. Our choice.
const LAMP = '#ffe9c4';
const FOOT = 0.3048;
const turnOf = (heading: number) => T.MathUtils.degToRad(90 - heading);
// Where the one octopus creeps and the puffballs hang, east and north of the site's middle.
const OCTOPUS: Spot = [6.6, -3.9];
const PUFFBALLS: Spot[] = [
	[5.6, -2.3],
	[7.6, -2.6],
	[8.6, -5.6],
	[4.4, -5.2],
	[-1.2, 2.2],
	[10.5, -3],
	[-3, -0.8],
	[6, -4.9]
];
const CRABS_BY: Spot[] = [
	[6, -3.2],
	[7.4, -4.6],
	[5.2, -3],
	[-2.2, 0.7]
];

/** The lava's own stuff: black glass with a brown skin where warm water touches it, under her lamps. */
function lava(light: ReturnType<typeof createLight>) {
	return new T.ShaderMaterial({
		uniforms: light.uniforms(),
		vertexShader: `attribute vec3 tint; attribute float warm; varying vec3 vP, vN, vC, vS; varying float vW;
      void main() {
        mat4 one = mat4(1.0);
        #ifdef USE_INSTANCING
        one = instanceMatrix;
        #endif
        // The place on the site, which the pattern of the rock keeps to.
        vec4 site = one * vec4(position, 1.0);
        vS = site.xyz;
        vec4 w = modelMatrix * site;
        vP = w.xyz;
        vec3 s = vec3(dot(one[0].xyz, one[0].xyz), dot(one[1].xyz, one[1].xyz), dot(one[2].xyz, one[2].xyz));
        vN = mat3(modelMatrix) * (mat3(one) * (normal / s));
        vC = tint;
        vW = warm;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
		fragmentShader: `uniform vec3 dark; varying vec3 vP, vN, vC, vS; varying float vW;
      ${light.glsl}
      float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float grain(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
          mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
      }
      // Wrinkles of the chilled crust, and the cracks that break it into plates.
      float relief(vec3 p) {
        float crack = 1.0 - smoothstep(0.0, 0.03, abs(grain(p * 4.3) - 0.5));
        return grain(p * 9.0) * 0.03 + grain(p * 31.0) * 0.007 - crack * 0.008;
      }
      void main() {
        vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
        float near = 1.0 - smoothstep(5.0, 13.0, distance(cameraPosition, vP));
        float here = relief(vS);
        vec3 slope = (vec3(relief(vS + vec3(0.012, 0.0, 0.0)), relief(vS + vec3(0.0, 0.012, 0.0)), relief(vS + vec3(0.0, 0.0, 0.012))) - here) / 0.012;
        n = normalize(n - (slope - n * dot(slope, n)) * near);
        vec3 colour = vC * (0.75 + 0.5 * grain(vS * 2.3));
        float stain = smoothstep(0.55, 0.8, grain(vS * 2.9 + 7.0) * 0.6 + grain(vS * 11.0) * 0.2 + vW * 0.25);
        colour = mix(colour, vec3(0.07, 0.035, 0.014), stain * vW * 0.9);
        vec3 got = lit(vP, n);
        // Glass gives back a glint where it faces the lamp and the eye together.
        vec3 halfway = normalize(normalize(cameraPosition - vP) + normalize(lampAt[0] - vP));
        float glint = pow(max(dot(n, halfway), 0.0), 36.0) * 0.034 * (1.0 - stain * 0.7);
        // Grey-black glass: what the lamps' warm light would tint is taken back, as a camera set for them would.
        gl_FragColor = vec4((colour * 1.6 + glint) * got * vec3(1.03, 1.0, 0.98), 1.0);
        #include <tonemapping_fragment>
        gl_FragColor.rgb += dark;
        #include <colorspace_fragment>
      }`,
		side: T.DoubleSide
	});
}

export function createRift(rift: Rift, lamps: Lamp[], options: AbyssOptions, kit: Kit) {
	hold(kit);
	const UP = new T.Vector3(0, 1, 0);
	const { small, stops } = options;
	const share = small ? 0.65 : 1;
	const stopOf = (id: string): BottomStop | undefined => rift.stops[id];
	const sat = stops.flatMap(({ id }) => {
		const stop = stopOf(id);
		return stop && stop.up < 2 ? [stop.at] : [];
	});
	const ground = createRiftGround(rift.step_m, rift.radius_m, sat);
	const light = T.createLight(lamps);
	light.shared.lampColour.value.set(LAMP);
	const surface = light.surface();
	const rock = lava(light);
	const group = new T.Group();
	const site = new T.Group();
	group.add(site);

	// --- the lava round her ---------------------------------------------------------------------------
	const NEAR = small ? 7 : 9;
	const FAR = small ? 13 : 18;
	const room = (radius: number) => Math.ceil((Math.PI * (radius + CELL) ** 2) / (CELL * CELL));
	const lumps = (detail: number, count: number) => {
		const geometry = shapes.pillow(detail);
		const warm = new T.InstancedBufferAttribute(new Float32Array(count), 1);
		geometry.setAttribute('warm', warm);
		const mesh = new T.InstancedMesh(geometry, rock, count);
		mesh.frustumCulled = false;
		site.add(mesh);
		return { mesh, warm };
	};
	const close = lumps(small ? 2 : 4, room(NEAR));
	const beyond = lumps(1, room(FAR));

	const STEP = 0.5;
	const SIDE = FAR * 2 + 4;
	const floor = new T.PlaneGeometry(SIDE, SIDE, SIDE / STEP, SIDE / STEP).rotateX(-Math.PI / 2);
	floor.deleteAttribute('uv');
	const dim = new T.Color('#101113');
	const tint = new Float32Array(floor.attributes.position.count * 3);
	for (let i = 0; i < tint.length; i += 3) dim.toArray(tint, i);
	floor.setAttribute('tint', new T.BufferAttribute(tint, 3));
	const warmed = new T.BufferAttribute(new Float32Array(floor.attributes.position.count), 1);
	floor.setAttribute('warm', warmed);
	const flat = floor.attributes.position.array.slice();
	const floorMesh = new T.Mesh(floor, rock);
	floorMesh.frustumCulled = false;
	site.add(floorMesh);

	const matrix = new T.Matrix4();
	const spin = new T.Quaternion();
	const position = new T.Vector3();
	const scale = new T.Vector3();
	let centred = '';

	function recentre(e: number, n: number) {
		const ci = Math.round(e / CELL);
		const cj = Math.round(n / CELL);
		const key = `${ci} ${cj}`;
		if (key === centred) return;
		centred = key;
		const x0 = Math.round(e / STEP) * STEP;
		const z0 = -Math.round(n / STEP) * STEP;
		const p = floor.attributes.position;
		for (let i = 0; i < p.count; i++) {
			const x = flat[i * 3] + x0;
			const z = flat[i * 3 + 2] + z0;
			p.setXYZ(i, x, ground.base(x, -z), z);
			warmed.setX(i, ground.warmth(x, -z));
		}
		p.needsUpdate = warmed.needsUpdate = true;
		floor.computeVertexNormals();
		const counts = [0, 0];
		const reach = Math.ceil(FAR / CELL);
		for (let di = -reach; di <= reach; di++) {
			for (let dj = -reach; dj <= reach; dj++) {
				const off = (di * di + dj * dj) * CELL * CELL;
				if (off > FAR * FAR) continue;
				const one = ground.pillow(ci + di, cj + dj);
				const which = off < NEAR * NEAR ? 0 : 1;
				const into = which ? beyond : close;
				const at = counts[which];
				if (at >= into.mesh.instanceMatrix.count) continue;
				spin.setFromAxisAngle(UP, one.turn);
				matrix.compose(
					position.set(one.e, one.y, -one.n),
					spin,
					scale.set(one.long, one.high, one.wide)
				);
				into.mesh.setMatrixAt(at, matrix);
				into.warm.setX(at, ground.warmth(one.e, one.n));
				counts[which] = at + 1;
			}
		}
		[close, beyond].forEach(({ mesh, warm }, k) => {
			mesh.count = counts[k];
			mesh.instanceMatrix.needsUpdate = true;
			warm.needsUpdate = true;
		});
	}

	// --- the clams and mussels, in the cracks by the warm openings ------------------------------------
	const random = T.seeded(1977);
	const anyOpening = () => ground.openings[Math.floor(random() * ground.openings.length)];
	const bed = ground.openings.filter((o) => Math.hypot(o.e - 7, o.n + 3.5) < 4);
	function beds(
		geometry: THREE.BufferGeometry,
		count: number,
		sizes: Spot,
		reach: number,
		high: number,
		sunk: number,
		tilt: number
	) {
		const mesh = new T.InstancedMesh(geometry, surface, count);
		mesh.frustumCulled = false;
		const euler = new T.Euler();
		let laid = 0;
		for (let tries = 0; laid < count && tries < count * 60; tries++) {
			// More by the openings near where she comes to them.
			const o = random() < 0.4 ? bed[Math.floor(random() * bed.length)] : anyOpening();
			const a = random() * Math.PI * 2;
			const r = Math.sqrt(random()) * reach;
			const [e, n] = [o.e + Math.cos(a) * r, o.n + Math.sin(a) * r];
			if (ground.above(e, n) > high || ground.under(e, n) > 0.5) continue;
			const size = sizes[0] + random() * (sizes[1] - sizes[0]);
			euler.set(
				(random() - 0.5) * tilt,
				random() * Math.PI * 2,
				0.25 + (random() - 0.5) * tilt,
				'YXZ'
			);
			matrix.compose(
				position.set(e, ground.surface(e, n) + size * sunk, -n),
				spin.setFromEuler(euler),
				scale.setScalar(size)
			);
			mesh.setMatrixAt(laid++, matrix);
		}
		mesh.count = laid;
		site.add(mesh);
	}
	// 15 to 30 cm, and 10 to 15 cm, as the cruise measured; how many is our drawing.
	beds(shapes.clam(), Math.round(520 * share), [0.16, 0.29], 0.6, 0.15, 0.24, 0.7);
	beds(shapes.mussel(), Math.round(340 * share), [0.1, 0.15], 0.8, 0.24, 0.24, 0.9);

	// --- the crabs ------------------------------------------------------------------------------------
	const homes = Array.from({ length: 26 }, (_, i) => {
		const by = i < 8 ? CRABS_BY[i % CRABS_BY.length] : null;
		const any = anyOpening();
		return {
			e: (by ? by[0] : any.e) + (random() - 0.5) * 1.2,
			n: (by ? by[1] : any.n) + (random() - 0.5) * 1.2,
			turn: random() * Math.PI * 2,
			seed: random() * 40,
			size: 0.8 + random() * 0.35
		};
	});
	const crabs = new T.InstancedMesh(shapes.crab(), surface, homes.length);
	crabs.frustumCulled = false;
	site.add(crabs);

	// --- the one octopus ------------------------------------------------------------------------------
	const octopus = new T.Group();
	const arms = Array.from({ length: 8 }, (_, i) => {
		const one = new T.Mesh(shapes.arm((i % 2 ? 1 : -1) * (0.5 + random() * 0.6)), surface);
		octopus.add(one);
		return one;
	});
	octopus.add(new T.Mesh(shapes.mantle(), surface));
	site.add(octopus);

	// --- the puffballs, each just off the rock on fine threads ----------------------------------------
	const ball = shapes.puffball();
	const puffs = PUFFBALLS.map(([e, n], i) => {
		const holder = new T.Group();
		const y = ground.surface(e, n) + 0.14 + (i % 3) * 0.04;
		holder.position.set(e, y, -n);
		const head = new T.Mesh(ball, surface);
		const threads = [0, 1, 2].map((k) => {
			const a = k * 2.1 + i;
			const [de, dn] = [Math.cos(a) * 0.14, Math.sin(a) * 0.14];
			return shapes.thread([de, ground.surface(e + de, n + dn) - y, -dn]);
		});
		holder.add(head, new T.Mesh(T.mergeGeometries(threads), surface));
		site.add(holder);
		return head;
	});

	const dummy = new T.Object3D();
	function live(time: number) {
		homes.forEach((crab, i) => {
			// A few steps sideways, then a pause.
			const t = time * 0.11 + crab.seed;
			const gone = Math.floor(t) + T.MathUtils.smoothstep(t % 1, 0, 0.4);
			const along = Math.sin(gone * 1.7) * 0.28;
			const e = crab.e + Math.sin(crab.turn) * along;
			const n = crab.n + Math.cos(crab.turn) * along;
			dummy.position.set(e, ground.surface(e, n) - 0.004, -n);
			dummy.rotation.set(0, crab.turn, 0);
			dummy.scale.setScalar(crab.size);
			dummy.updateMatrix();
			crabs.setMatrixAt(i, dummy.matrix);
		});
		crabs.instanceMatrix.needsUpdate = true;
		const e = OCTOPUS[0] + Math.sin(time * 0.05) * 0.3;
		const n = OCTOPUS[1] + Math.sin(time * 0.037) * 0.2;
		octopus.position.set(e, ground.surface(e, n) - 0.01, -n);
		octopus.rotation.y = 2.5 + Math.sin(time * 0.08) * 0.25;
		arms.forEach((one, i) => {
			one.rotation.y = (i / 8) * Math.PI * 2 + 0.3 + Math.sin(time * 0.5 + i * 1.9) * 0.16;
		});
		puffs.forEach((head, i) => {
			head.position.y = Math.sin(time * 0.7 + i * 2) * 0.012;
			head.rotation.y = time * 0.05 + i;
		});
	}
	live(0);

	// --- the water ------------------------------------------------------------------------------------
	const flakes = T.snow(light, Math.round(1800 * share));
	site.add(haze(light, ground.openings));
	group.add(flakes.object);
	const wavering = shimmer(ground.openings, light.shared.time);
	const over = new T.Scene();
	over.add(wavering.mesh);
	let picture: THREE.FramebufferTexture | null = null;
	const size = new T.Vector2();
	const origin = new T.Vector2();

	// The lamp's spill back on to her hull: she is found by her own light.
	const spills = lamps.map((lamp) => {
		const spill = new T.PointLight(LAMP, 0, 5, 1.5);
		spill.position.copy(lamp.position).addScaledVector(lamp.direction, 0.7);
		group.add(spill);
		return spill;
	});

	// --- where she is ---------------------------------------------------------------------------------
	const craftAt = new T.Vector3();
	let turn = 0;
	const feet = new Map(stops.map((stop) => [stop.id, stop.feet]));
	const stopFeet = (id: string) => feet.get(id) ?? 0;

	function pose(where: Where) {
		const a = stopOf(where.stop);
		const b = stopOf(where.next) ?? a;
		const from = a ?? b;
		if (!from) return false;
		const to = b ?? from;
		const k = a && b ? where.k : 0;
		const e = T.MathUtils.lerp(from.at[0], to.at[0], k);
		const n = T.MathUtils.lerp(from.at[1], to.at[1], k);
		turn = turnOf(T.MathUtils.lerp(from.heading, to.heading, k));
		const up = T.MathUtils.lerp(from.up, to.up, k);
		craftAt.set(e, rift.datum_m - where.feet * FOOT + up, -n);
		return true;
	}

	const toCraft = (point: THREE.Vector3) => point.sub(craftAt).applyAxisAngle(UP, -turn);
	const toSite = (point: THREE.Vector3) => point.applyAxisAngle(UP, turn).add(craftAt);

	let swum = -1;
	let shimmering = false;

	function set(now: Now) {
		shimmering = false;
		group.visible = pose(now);
		if (!group.visible) return;
		site.rotation.y = -turn;
		site.position.copy(craftAt).negate().applyAxisAngle(UP, -turn);
		wavering.mesh.rotation.copy(site.rotation);
		wavering.mesh.position.copy(site.position);
		const height = craftAt.y;
		const deep = height < 40;
		site.visible = deep;
		if (deep) recentre(craftAt.x, -craftAt.z);
		if (deep && now.clock !== swum) live((swum = now.clock));

		for (const spill of spills) spill.intensity = now.lit ? 1.6 : 0;
		const uniforms = light.shared;
		uniforms.lampOn.value = now.lit ? 1 : 0;
		uniforms.trueEye.value = now.window ? 1 : 0;
		// The eye at the port is used to the dark: it is given more of the little that comes back.
		uniforms.power.value = (now.window ? 34 : 11) / Math.max(1, lamps.length);
		// Outside, more of the floor than her one lamp would show.
		uniforms.fill.value.setRGB(0.42, 0.5, 0.58).multiplyScalar(now.window ? 0 : 1);
		uniforms.time.value = now.clock;
		uniforms.current.value.set(0.035, 0, 0.012).applyAxisAngle(UP, -turn);

		// Flakes stream up past her as she sinks, and drift while she holds.
		flakes.uniforms.carried.value.copy(uniforms.current.value).multiplyScalar(now.clock);
		const sinking = now.stop === now.next ? 0 : Math.sign(stopFeet(now.next) - stopFeet(now.stop));
		flakes.uniforms.carried.value.y += now.clock * sinking * 0.5;
		flakes.uniforms.floorY.value = -height;
		shimmering = deep && now.lit;
	}

	return {
		group,
		set,
		// The eye at the forward port looks down at the floor: degrees from level.
		tilt: -17,
		// No sampler is drawn: her arm stays as the model has it.
		arm: { pivot: new T.Vector3(), turn: new T.Quaternion() },
		/** The outside camera of the moment, in the craft frame; none above the floor's stops. */
		view(where: Where, narrow: boolean) {
			const a = stopOf(where.stop);
			const b = stopOf(where.next) ?? a;
			const from = a ?? b;
			if (!from) return null;
			const to = b ?? from;
			const k = a && b ? where.k : 0;
			const one = narrow ? from.phone : from;
			const two = narrow ? to.phone : to;
			return {
				eye: new T.Vector3(...one.eye).lerp(new T.Vector3(...two.eye), k),
				aim: new T.Vector3(...one.aim).lerp(new T.Vector3(...two.aim), k)
			};
		},
		/** Keeps a camera out of the lava. */
		clear(eye: THREE.Vector3) {
			if (!group.visible || !site.visible) return;
			const p = toSite(eye.clone());
			const least = ground.surface(p.x, -p.z) + 0.4;
			if (p.y >= least) return;
			p.y = least;
			eye.copy(toCraft(p));
		},
		/** Draws the shimmer over the finished picture. */
		over(renderer: THREE.WebGLRenderer, camera: THREE.Camera) {
			if (!shimmering) return;
			renderer.getDrawingBufferSize(size);
			if (!picture || picture.image.width !== size.x || picture.image.height !== size.y) {
				picture?.dispose();
				picture = new T.FramebufferTexture(size.x, size.y);
				wavering.uniforms.picture.value = picture;
				wavering.uniforms.size.value.copy(size);
				wavering.uniforms.ratio.value = renderer.getPixelRatio();
			}
			renderer.copyFramebufferToTexture(origin, picture);
			renderer.autoClear = false;
			renderer.render(over, camera);
			renderer.autoClear = true;
		},
		dispose() {
			picture?.dispose();
			for (const one of [group, over]) {
				one.traverse((o) => {
					const drawn = o as THREE.Mesh;
					drawn.geometry?.dispose();
					(drawn.material as THREE.Material | undefined)?.dispose();
				});
			}
		}
	};
}
