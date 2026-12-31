// The walk on the floor off Oahu: the floor, the coral, the fan and the animals Sylvia Earle tells of,
// what drifts in the water, the submarine Star II and the line that ties the suit to it. The suit stays at the
// origin, as every craft does; the floor moves as it walks.
import type * as T from 'three';
import { hold, K } from './held.ts';
import type { Kit } from './kit.ts';
import type { Particles, ShippedScene } from '../../types.ts';
import { createLight } from './light.ts';
import * as shapes from './shapes.ts';

type Three = [number, number, number];

interface Station {
	// Still strapped to the bow.
	carried?: boolean;
	// How far the submarine has risen above the floor once it lifts the suit.
	rise?: number;
	// Where the suit stands on the floor, [x, z], and how far above it, in metres.
	at: [number, number];
	up: number;
	// The camera and what it looks at, from the suit; then the same for an upright screen.
	eye: Three;
	aim: Three;
	phone: [Three, Three];
}

const LANDING: [number, number] = [0, 0];
const FAN: [number, number] = [0.9, -1.8];
// When the last of the animals has left the picture, in seconds from their stop's arrival.
const OTHERS_GONE = 32;
// By the stop's id. A stop not named here is in open water, with no floor in reach.
const STATIONS: Record<string, Station> = {
	glimpse: {
		carried: true,
		at: LANDING,
		up: 3.6,
		eye: [3.4, 4.6, 9.4],
		aim: [-1.7, -0.1, -0.4],
		phone: [
			[10, 7.4, 10.6],
			[-1.2, -0.2, -0.2]
		]
	},
	floor: {
		at: LANDING,
		up: 0,
		eye: [2.8, 2.6, 7.4],
		aim: [-0.9, 0.95, -0.4],
		phone: [
			[9.6, 3.6, 7],
			[-0.4, 1.1, -0.4]
		]
	},
	fan: {
		at: LANDING,
		up: 0,
		eye: [1.9, 1.25, 0.55],
		aim: [0.8, 0.72, -1.8],
		phone: [
			[2.3, 1.5, 1.7],
			[0.8, 0.72, -1.7]
		]
	},
	coral: {
		at: [1.74, 0.84],
		up: 0,
		eye: [1.5, 1.45, 3.7],
		aim: [0.35, 1.1, 0.1],
		phone: [
			[2.3, 1.8, 5.8],
			[0.35, 1.1, 0.1]
		]
	},
	others: {
		at: [0.5, 0.4],
		up: 0,
		eye: [3.3, 1.75, 2.5],
		aim: [0.9, 0.82, 0.05],
		phone: [
			[4.6, 2.4, 3.7],
			[0.9, 0.85, 0.05]
		]
	},
	leave: {
		at: [0.5, 0.4],
		up: 2.2,
		rise: 3.3,
		eye: [3.6, 1.6, 9.4],
		aim: [-1.6, 0.9, -0.2],
		phone: [
			[11, 2.4, 9.4],
			[-1, 0.9, -0.2]
		]
	}
};
// Just gone under: the camera looks a little up, to the surface.
const UNDER: Omit<Station, 'at' | 'up'> = {
	eye: [2.2, 2.1, 8.8],
	aim: [-2, 1.75, 0],
	phone: [
		[9.6, 3, 9.6],
		[-1.4, 1.9, 0]
	]
};
const OPEN: Omit<Station, 'at' | 'up'> = {
	carried: true,
	eye: [2.2, 2.4, 8.6],
	aim: [-2, 1, 0],
	phone: [
		[9.6, 3.4, 9.6],
		[-1.4, 1.1, 0]
	]
};

// The points that drift: flakes and the bubbles of the way in.
function points(
	count: number,
	box: Three,
	seed: number,
	size: [number, number],
	colour: string,
	shape: 'dot' | 'ring',
	blending: T.Blending
) {
	const random = K.seeded(seed);
	const position = new Float32Array(count * 3);
	const own = new Float32Array(count);
	for (let i = 0; i < count; i++) {
		position.set(
			box.map((side) => random() * side),
			i * 3
		);
		own[i] = random();
	}
	const geometry = new K.BufferGeometry();
	geometry.setAttribute('position', new K.BufferAttribute(position, 3));
	geometry.setAttribute('seed', new K.BufferAttribute(own, 1));
	const uniforms = {
		box: { value: new K.Vector3(...box) },
		moved: { value: new K.Vector3() },
		time: { value: 0 },
		flash: { value: 0 },
		strength: { value: 1 },
		scale: { value: 700 }
	};
	const material = new K.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		blending,
		uniforms: {
			...uniforms,
			colour: { value: new K.Color(colour) }
		},
		vertexShader: `attribute float seed; uniform vec3 box, moved; uniform float time, flash, strength, scale; varying float vA;
      void main() {
        vec3 p = mod(position + moved * (0.8 + seed * 0.4), box) - box * 0.5 + vec3(0.0, 1.4, 0.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float near = exp(-length(p - vec3(0.2, 1.5, 0.0)) * 0.22);
        float blink = mix(1.0, smoothstep(0.1, 0.9, sin(time * (1.0 + seed * 2.0) + seed * 40.0)), flash);
        vA = strength * (0.3 + 0.7 * fract(seed * 7.3)) * blink * (0.35 + near) * smoothstep(0.2, 1.2, -mv.z);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(scale * mix(${size[0].toFixed(4)}, ${size[1].toFixed(4)}, fract(seed * 3.1)) / -mv.z, 1.0, 14.0);
      }`,
		fragmentShader: `uniform vec3 colour; varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = ${shape === 'ring' ? 'smoothstep(0.5, 0.4, d) * (0.15 + smoothstep(0.24, 0.42, d))' : 'smoothstep(0.5, 0.1, d)'};
        gl_FragColor = vec4(colour, a * min(vA, 1.0));
        #include <colorspace_fragment>
      }`
	});
	const object = new K.Points(geometry, material);
	object.frustumCulled = false;
	return { object, uniforms };
}

// Living light on the way down: clouds of points that drift and turn, brightest by the craft.
function clouds(count: number, each: number) {
	const random = K.seeded(43);
	const centre = new Float32Array(count * each * 3);
	const offset = new Float32Array(count * each * 3);
	const own = new Float32Array(count * each * 2);
	const round = () => (random() + random() + random() - 1.5) / 1.5;
	for (let c = 0; c < count; c++) {
		const at = [random() * 13, random() * 8, random() * 9];
		const seed = random();
		const size = 0.3 + random() * 0.55;
		for (let i = 0; i < each; i++) {
			const k = c * each + i;
			centre.set(at, k * 3);
			offset.set([round() * size, round() * size * 0.6, round() * size], k * 3);
			own.set([seed, random()], k * 2);
		}
	}
	const geometry = new K.BufferGeometry();
	geometry.setAttribute('position', new K.BufferAttribute(centre, 3));
	geometry.setAttribute('offset', new K.BufferAttribute(offset, 3));
	geometry.setAttribute('own', new K.BufferAttribute(own, 2));
	const uniforms = {
		time: { value: 0 },
		rise: { value: 0 },
		strength: { value: 1 },
		scale: { value: 700 }
	};
	const material = new K.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		blending: K.AdditiveBlending,
		uniforms,
		vertexShader: `attribute vec3 offset; attribute vec2 own; uniform float time, rise, strength, scale; varying float vA;
      void main() {
        vec3 box = vec3(13.0, 8.0, 9.0);
        vec3 c = mod(position + vec3(0.0, rise * (0.8 + own.x * 0.4), 0.0), box) - box * 0.5 + vec3(-1.0, 1.4, 0.0);
        float a = time * (0.12 + own.x * 0.2) * (own.x > 0.5 ? 1.0 : -1.0);
        vec3 p = c + vec3(offset.x * cos(a) - offset.z * sin(a), offset.y, offset.x * sin(a) + offset.z * cos(a));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float near = exp(-length(c - vec3(-0.4, 1.4, 0.0)) * 0.3);
        float blink = 0.55 + 0.45 * sin(time * (0.8 + own.y * 2.0) + own.y * 40.0);
        vA = strength * (0.14 + 1.1 * near) * blink * smoothstep(0.4, 1.6, -mv.z);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(scale * (0.032 + own.y * own.y * 0.07) / -mv.z, 2.0, 11.0);
      }`,
		fragmentShader: `varying float vA; void main() { float d = length(gl_PointCoord - 0.5);
      gl_FragColor = vec4(0.45, 0.86, 1.0, min(vA, 1.0) * smoothstep(0.5, 0.08, d));
      #include <colorspace_fragment>
    }`
	});
	const object = new K.Points(geometry, material);
	object.frustumCulled = false;
	return { object, uniforms };
}

// The height of the sea's surface above the suit as it goes under.
const SURFACE = 4.3;

// The sea's surface from just below: bright, rippled, fading with distance.
function surface() {
	const uniforms = { time: { value: 0 } };
	const material = new K.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		side: K.DoubleSide,
		uniforms,
		vertexShader: `varying vec3 vP; void main() {
      vP = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
    }`,
		fragmentShader: `uniform float time; varying vec3 vP;
      void main() {
        vec2 p = vP.xz;
        p += 0.5 * vec2(sin(p.y * 0.9 + time * 0.8), sin(p.x * 0.7 - time * 0.6));
        float w = sin(p.x * 2.1 + time) + sin(p.y * 2.7 - time * 1.3) + sin((p.x + p.y) * 1.3 + time * 0.7);
        float line = pow(1.0 - min(abs(w) / 1.6, 1.0), 3.0);
        float far = 1.0 - smoothstep(10.0, 34.0, distance(cameraPosition, vP));
        gl_FragColor = vec4(mix(vec3(0.22, 0.55, 0.7), vec3(0.85, 0.97, 1.0), line), (0.35 + 0.6 * line) * far);
        #include <colorspace_fragment>
      }`
	});
	const object = new K.Mesh(new K.PlaneGeometry(80, 80).rotateX(Math.PI / 2), material);
	object.position.y = SURFACE;
	object.frustumCulled = false;
	return { object, uniforms };
}

// A soft dark patch on the floor, where what stands on it keeps the light off.
function shadow(width: number, depth: number, dark: number) {
	const geometry = new K.PlaneGeometry(width, depth, 24, 12).rotateX(-Math.PI / 2);
	const material = new K.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		uniforms: { dark: { value: dark } },
		vertexShader: `varying vec2 vUv; void main() { vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
		fragmentShader: `uniform float dark; varying vec2 vUv;
      void main() { float d = length(vUv * 2.0 - 1.0);
      gl_FragColor = vec4(0.0, 0.0, 0.0, dark * smoothstep(1.0, 0.15, d)); }`
	});
	const object = new K.Mesh(geometry, material);
	object.frustumCulled = false;
	object.renderOrder = 1;
	const p = geometry.attributes.position;
	const flat = Float32Array.from(p.array);
	// Laid over the floor's own unevenness.
	const lay = (x: number, z: number) => {
		for (let i = 0; i < p.count; i++) {
			const at = [flat[i * 3] + x, flat[i * 3 + 2] + z];
			p.setXYZ(i, at[0], shapes.heightAt(at[0], at[1]) + 0.012, at[1]);
		}
		p.needsUpdate = true;
	};
	return { object, lay };
}

export interface Now {
	stop: string;
	lit: boolean;
	// The water's colour at the depth of the hour, and the share of daylight left there.
	water: T.Color;
	share: number;
	particles: Particles;
	rings: boolean;
	// Seconds of the water's own time; it stands where nothing may move.
	clock: number;
}

// The suit's arm at the coral, in seconds from the stop's arrival: it hangs a moment, reaches out to
// the stalk and closes on it. The light starts where and when the jaws close.
const WAIT = 0.6;
const REACH = 1.8;
const CLOSE = 0.5;
const TOUCH = WAIT + REACH + CLOSE;
// How far below its pose at the stalk the arm hangs, turned about its elbow, and how far the jaws open.
const HANGS = 0.42;
const OPENS = 0.065;
// The rings die over this long, and the last of the animals is out of the picture by then: after that
// the water of the stop is still.
const RINGS_FOR = 175;
const AWAKE: Record<string, number> = { coral: TOUCH + RINGS_FOR, others: OTHERS_GONE };

/** What of the craft reaches out: the meshes past one elbow, the jaws among them, and that elbow. */
export interface Arm {
	meshes: T.Mesh[];
	jaws: T.Mesh[];
	elbow: T.Vector3;
}

export function createWalk(kit: Kit, world: ShippedScene, small: boolean, still: boolean) {
	hold(kit);
	// Where the submarine's bow stands while the suit is strapped to it, from the suit.
	const CARRIED = new K.Vector3(-0.66, -0.2, 0);
	const group = new K.Group();
	const ground = new K.Group();
	group.add(ground);
	const light = createLight();
	const solid = light.surface();
	const mesh = (geometry: T.BufferGeometry, parent: T.Object3D = ground) => {
		const made = new K.Mesh(geometry, solid);
		made.frustumCulled = false;
		parent.add(made);
		return made;
	};

	const coral = world.coral!;
	const roots: [number, number][] = [...coral.at, FAN];
	mesh(shapes.floor(roots, small ? 110 : 180));
	mesh(shapes.stones(roots));
	const curves = coral.at.map(([x, z], i) => shapes.whipCurve(x, z, coral.height, i));
	for (const curve of curves) mesh(shapes.whip(curve));
	mesh(shapes.fan(...FAN));

	// The first whip is the one the suit's arm touches: rings start there and run out along it.
	const touched = curves[0];
	const length = touched.getLength();
	// Where the stalk stands 0.65 m above the floor the suit stands on, the height of its jaws; set to
	// the very place the jaws close once the arm is known.
	let touch = 0;
	const boots = shapes.heightAt(...STATIONS.coral.at);
	while (touch < 1 && touched.getPointAt(touch).y < boots + 0.65) touch += 0.005;
	const glowing = (opacity: number) =>
		new K.MeshBasicMaterial({
			color: '#4fb4ff',
			transparent: true,
			opacity,
			depthWrite: false,
			blending: K.AdditiveBlending,
			toneMapped: false
		});
	const RINGS = 16;
	const rings = [
		[new K.TorusGeometry(0.03, 0.007, 6, 18), glowing(0.95)] as const,
		[new K.TorusGeometry(0.036, 0.022, 6, 18), glowing(0.22)] as const
	].map(([geometry, material]) => {
		const made = new K.InstancedMesh(geometry, material, RINGS);
		made.frustumCulled = false;
		ground.add(made);
		return made;
	});
	const ringAt = new K.Object3D();
	const ahead = new K.Vector3(0, 0, 1);
	const bright = rings.map((one) => (one.material as T.MeshBasicMaterial).opacity);
	// The touch comes a moment after the stop: rings set out from it both ways, one after another, and
	// grow fainter over some minutes. Where nothing may move, they are shown as they are a little after.
	function ring(clock: number, since: number) {
		const t = still ? 6 : since;
		const fade = Math.max(0, 1 - t / RINGS_FOR);
		rings.forEach((one, i) => ((one.material as T.MeshBasicMaterial).opacity = bright[i] * fade));
		for (let i = 0; i < RINGS; i++) {
			const way = i % 2 ? 1 : -1;
			const age = t - 0.8 - Math.floor(i / 2) * 0.95;
			const gone = (age % ((RINGS / 2) * 0.95)) * 0.24;
			const u = touch + (way * gone) / length;
			const shown = age >= 0 && u > 0.01 && u < 0.99;
			const on = Math.min(1, Math.max(0, u));
			ringAt.position.copy(touched.getPointAt(on));
			ringAt.position.z += 0.5 * u * u * 0.045 * Math.sin(clock * 0.9);
			ringAt.quaternion.setFromUnitVectors(ahead, touched.getTangentAt(on));
			ringAt.scale.setScalar(shown ? Math.max(0.5, 1 - 0.25 * gone) : 0);
			ringAt.updateMatrix();
			for (const each of rings) each.setMatrixAt(i, ringAt.matrix);
		}
		for (const one of rings) one.instanceMatrix.needsUpdate = true;
	}

	// The small pale crab, which lifts its legs one by one.
	const pale = new K.Group();
	const crab = shapes.paleCrab(new K.Color('#d9a86c'));
	mesh(crab.body, pale);
	const legs = crab.legs.map(({ geometry, hip }, i) => {
		const leg = mesh(geometry, pale);
		leg.position.copy(hip);
		return { leg, order: (i * 3) % 8 };
	});
	const under = shadow(0.34, 0.34, 0.5);

	const others = new K.Group();
	ground.add(others);
	others.add(pale, under.object);
	const shark = mesh(shapes.shark(), others);
	const eyes = new K.MeshBasicMaterial({ color: '#5dff9a', toneMapped: false });
	const eye = new K.SphereGeometry(0.0085, 8, 6);
	for (const side of [-1, 1]) {
		const one = new K.Mesh(eye, eyes);
		one.position.set(0.17, 0.008, side * 0.025);
		shark.add(one);
	}
	const lantern = mesh(shapes.lanternFish(), others);
	const spot = new K.SphereGeometry(0.0028, 6, 4);
	const spots = new K.MeshBasicMaterial({ color: '#d8f4ff', toneMapped: false });
	for (let i = 0; i < 6; i++) {
		for (const side of [-1, 1]) {
			const one = new K.Mesh(spot, spots);
			one.position.set(0.035 - i * 0.013, -0.005, side * (0.0065 - Math.abs(i - 1.5) * 0.0006));
			lantern.add(one);
		}
	}
	const eel = mesh(shapes.eel(), others);

	// The submarine, which waits where its two lamps are, behind the suit.
	const places = (world.lamps ?? []).slice(0, 2).map((lamp) => new K.Vector3(...lamp.position));
	const home = places
		.reduce((sum, at) => sum.add(at), new K.Vector3())
		.divideScalar(places.length || 1)
		.setY(0);
	const carrier = new K.Group();
	group.add(carrier);
	mesh(shapes.submarine(), carrier);
	const belt = mesh(shapes.belt(), group);
	const warm = new K.MeshBasicMaterial({ color: '#ffe9c4', toneMapped: false });
	const glass = new K.CircleGeometry(0.085, 16).rotateY(Math.PI / 2);
	const glasses = places.map((at) => {
		const one = new K.Mesh(glass, warm);
		one.position.copy(at).sub(home).x += 0.005;
		carrier.add(one);
		return one;
	});
	// The line of 5.5 m between the suit and the submarine's bow.
	const line = new K.Mesh(new K.BufferGeometry(), solid);
	line.frustumCulled = false;
	group.add(line);
	const nylon = new K.Color('#b9b49c');
	function string(slack: number) {
		const top = new K.Vector3(-0.09, 2.53, 0);
		const end = carrier.position.clone().add(new K.Vector3(-0.3, 1.72, 0));
		const middle = top.clone().lerp(end, 0.5);
		middle.y += slack;
		line.geometry.dispose();
		line.geometry = shapes.paint(
			new K.TubeGeometry(new K.QuadraticBezierCurve3(top, middle, end), 40, 0.011, 5),
			nylon
		);
	}

	// The submarine's two lamps, on the floor and on the suit.
	const colour = '#ffe9c4';
	const lamps = (world.lamps ?? []).slice(0, 2).map((lamp, i) => {
		const spot_light = new K.SpotLight(colour, 0, 30, 0.7, 0.8, 1.4);
		group.add(spot_light, spot_light.target);
		return {
			light: spot_light,
			from: new K.Vector3(...lamp.position).sub(home),
			way: new K.Vector3(...lamp.direction).normalize(),
			power: lamp.intensity ?? 8,
			i
		};
	});

	const flakes = points(
		small ? 700 : 1600,
		[9, 6, 9],
		11,
		[0.004, 0.012],
		'#b9c6cf',
		'dot',
		K.NormalBlending
	);
	const living = clouds(small ? 24 : 36, small ? 28 : 40);
	const top = surface();
	const boot = shadow(1.5, 1, 0.55);
	const skids = shadow(6.4, 2.4, 0.5);
	skids.lay(home.x - 2.3, home.z);
	ground.add(boot.object, skids.object);
	const bubbles = points(
		small ? 500 : 1000,
		[9, 6, 5],
		59,
		[0.012, 0.055],
		'#dff4ff',
		'ring',
		K.NormalBlending
	);
	group.add(flakes.object, living.object, bubbles.object, top.object);

	let stop = '';
	// An upright screen is narrow: the animals pass closer in to the suit there.
	let upright = false;
	let since = 0;
	let begun = 0;

	// The craft's own surfaces, turned to the grey-blue of what light is left by the share `gone`.
	const drained = { value: 0 };
	const patched = new WeakSet<T.Material>();
	function drain(craft: T.Object3D, gone: number) {
		drained.value = gone;
		// The painted numbers hang on their parts: every surface under the craft is taken.
		craft.traverse((o) => {
			const own = (o as T.Mesh).material as T.Material | undefined;
			if (!own || patched.has(own)) return;
			patched.add(own);
			const before = own.onBeforeCompile.bind(own);
			const key = `${own.customProgramCacheKey()} drained`;
			own.customProgramCacheKey = () => key;
			own.onBeforeCompile = (shader, renderer) => {
				before(shader, renderer);
				shader.uniforms.drained = drained;
				shader.fragmentShader = `uniform float drained;\n${shader.fragmentShader}`.replace(
					'#include <opaque_fragment>',
					`outgoingLight = mix(outgoingLight, dot(outgoingLight, vec3(0.21, 0.72, 0.07)) * vec3(0.55, 1.0, 1.55), drained);
          #include <opaque_fragment>`
				);
			};
			own.needsUpdate = true;
		});
	}

	// The arm that reaches: each mesh past the elbow as the model has it, and the turn that brings the
	// jaws' tips to the stalk.
	let arm:
		| (Arm & {
				homes: T.Vector3[];
				jawed: { mesh: T.Mesh; built: Float32Array }[];
				at: T.Quaternion;
				from: T.Quaternion;
				middle: number;
				hinge: number;
				tip: number;
		  })
		| null = null;
	function reach(given: Arm) {
		const tips: T.Vector3[] = [];
		let low = Infinity;
		let high = -Infinity;
		const jawed = given.jaws.map((jaw) => {
			jaw.geometry = jaw.geometry.clone();
			const built = Float32Array.from(jaw.geometry.attributes.position.array);
			for (let i = 0; i < built.length; i += 3) {
				const y = built[i + 1] + jaw.position.y;
				low = Math.min(low, y);
				high = Math.max(high, y);
			}
			return { mesh: jaw, built };
		});
		for (const { mesh: jaw, built } of jawed) {
			for (let i = 0; i < built.length; i += 3) {
				if (built[i + 1] + jaw.position.y > low + 0.02) continue;
				tips.push(new K.Vector3().fromArray(built, i).add(jaw.position));
			}
		}
		if (!tips.length) return;
		const tip = tips.reduce((sum, at) => sum.add(at), new K.Vector3()).divideScalar(tips.length);
		// The place on the stalk, in the suit's frame, that lies as far from the elbow as the jaws do.
		const [sx, sz] = STATIONS.coral.at;
		const long = tip.distanceTo(given.elbow);
		let best = Infinity;
		const found = new K.Vector3();
		for (let u = 0; u <= 1; u += 0.001) {
			const p = touched.getPointAt(u);
			const above = p.y - boots;
			if (above < 0.4 || above > 0.95) continue;
			p.set(p.x - sx, above, p.z - sz);
			const miss = Math.abs(p.distanceTo(given.elbow) - long) + Math.abs(above - tip.y) * 0.05;
			if (miss < best) {
				best = miss;
				touch = u;
				found.copy(p);
			}
		}
		const at = new K.Quaternion().setFromUnitVectors(
			tip.clone().sub(given.elbow).normalize(),
			found.sub(given.elbow).normalize()
		);
		const down = new K.Quaternion().setFromAxisAngle(new K.Vector3(0, 0, 1), -HANGS);
		arm = {
			...given,
			homes: given.meshes.map((one) => one.position.clone()),
			jawed,
			at,
			from: down.multiply(at.clone()),
			middle: tip.z,
			hinge: high,
			tip: low
		};
	}
	const turned = new K.Quaternion();
	// `gone` is how far the arm has reached, `open` how far the jaws stand open; no number, the arm as
	// the model has it.
	function pose(gone?: number, open = 0) {
		if (!arm) return;
		if (gone === undefined) turned.identity();
		else turned.copy(arm.from).slerp(arm.at, gone);
		arm.meshes.forEach((one, i) => {
			one.quaternion.copy(turned);
			one.position.copy(arm!.homes[i]).sub(arm!.elbow).applyQuaternion(turned).add(arm!.elbow);
		});
		for (const { mesh: jaw, built } of arm.jawed) {
			const p = jaw.geometry.attributes.position;
			const home = arm.homes[arm.meshes.indexOf(jaw)];
			for (let i = 0; i < p.count; i++) {
				const z = built[i * 3 + 2] + home.z;
				const down = K.MathUtils.clamp(
					(arm.hinge - (built[i * 3 + 1] + home.y)) / (arm.hinge - arm.tip),
					0,
					1
				);
				p.setZ(i, built[i * 3 + 2] + Math.sign(z - arm.middle) * open * OPENS * down);
			}
			p.needsUpdate = true;
		}
	}

	// Where the floor, the submarine and the belt stand at a stop.
	function stand(name: string) {
		const station = STATIONS[name];
		const at = station?.at ?? LANDING;
		const carried = !station || !!station.carried;
		ground.visible = !!station;
		// The floor meets the boots where the suit stands.
		const floor = shapes.heightAt(...at);
		ground.position.set(-at[0], -(station?.up ?? 0) - floor, -at[1]);
		const down = !carried && !station.rise;
		boot.object.visible = skids.object.visible = down;
		if (down) boot.lay(at[0] + 0.3, at[1]);
		belt.visible = carried;
		if (carried) carrier.position.copy(CARRIED);
		else {
			carrier.position.set(home.x - at[0], 0, home.z - at[1]);
			// It sits on the floor, until it rises and takes the suit with it.
			carrier.position.y = station.rise
				? station.rise - station.up
				: shapes.heightAt(home.x, home.z) - floor;
		}
	}

	// The turn by hand, in steps of this many radians, at most this far each way.
	const STEP = 0.05;
	const TURN = 0.9;
	/** How far the picture may be turned by hand from where a stop opens it, as angles of the camera
	 * round what it looks at. Never under the floor or above the surface; never nearer to the suit, a
	 * stalk, the fan or the submarine than the stop itself stands; on an upright screen never so far
	 * that the suit leaves the picture, and never so that the suit stands before what is looked at. */
	function limits(name: string, eye: T.Vector3, aim: T.Vector3, narrow: boolean) {
		stand(name);
		const station = STATIONS[name];
		const offset = eye.clone().sub(aim);
		const far = offset.length();
		const theta = Math.atan2(offset.x, offset.z);
		const phi = Math.acos(offset.y / far);
		const floor = station ? ground.position.y + 0.35 : -Infinity;
		const roof = name === 'strapped' ? SURFACE - 0.4 : Infinity;
		const tilt = (height: number) => Math.acos(K.MathUtils.clamp((height - aim.y) / far, -1, 1));
		const low = Math.max(phi, Math.min(1.75, tilt(floor)));
		const high = Math.min(phi, Math.max(0.7, tilt(roof)));
		const aside = Math.hypot(aim.x, aim.z) > 1.2;
		const stalks = station
			? coral.at.map(([x, z]) => [x + ground.position.x, z + ground.position.z])
			: [];
		const fan = new K.Vector3(FAN[0], 0.8, FAN[1]).add(ground.position);
		const at = new K.Vector3();
		const way = new K.Vector3();
		// How far a camera at `at` is from each thing it must keep clear of.
		const clear = () => {
			const from = [Math.hypot(at.x, at.z)];
			for (const [x, z] of stalks) if (at.y < 2.6) from.push(Math.hypot(at.x - x, at.z - z));
			if (station) from.push(at.distanceTo(fan));
			// The submarine: a length of 5.4 m behind its bow's place.
			const along = K.MathUtils.clamp(at.x - carrier.position.x, -5.4, 0);
			way.set(carrier.position.x + along, carrier.position.y + 1.05, carrier.position.z);
			from.push(at.distanceTo(way));
			// Looking at a thing away from the suit: the line to it passes clear of the suit.
			let line = Infinity;
			for (let k = 0; aside && k <= 1; k += 0.05) {
				way.copy(aim).lerp(at, k);
				if (way.y < 2.3) line = Math.min(line, Math.hypot(way.x, way.z));
			}
			from.push(line);
			return from;
		};
		// The suit off the middle of the picture, as an angle seen from above.
		const off = () => {
			const look = Math.atan2(aim.x - at.x, aim.z - at.z);
			const suit = Math.atan2(-at.x, -at.z);
			return Math.abs(Math.atan2(Math.sin(suit - look), Math.cos(suit - look)));
		};
		at.copy(eye);
		const start = clear();
		// What a stop itself stands close to is not held against it.
		const margins = start.map((far, i) => {
			const wanted = i === 0 ? 2.4 : i === start.length - 1 ? 0.8 : 1.2;
			return Math.min(wanted, far * 0.95);
		});
		const stalkMargin = 0.6;
		const widest = Math.max(off(), narrow ? 0.16 : 0.45);
		const good = (turn: number, lean: number) => {
			at.setFromSphericalCoords(far, lean, turn).add(aim);
			const from = clear();
			const near = from.some((far, i) => {
				const stalk = i > 0 && i <= stalks.length;
				return far < (stalk ? Math.min(stalkMargin, margins[i] ?? stalkMargin) : (margins[i] ?? 0));
			});
			return !near && (aside || off() <= widest);
		};
		// How far it may be tipped, straight on: to the floor's and the roof's limit, or short of a thing.
		const tipped = (to: number) => {
			let lean = phi;
			while (Math.abs(to - lean) > 1e-6) {
				const next = lean + Math.sign(to - lean) * Math.min(STEP, Math.abs(to - lean));
				if (!good(theta, next)) break;
				lean = next;
			}
			return lean;
		};
		const [steepest, flattest] = [tipped(high), tipped(low)];
		const turnable = (side: number) => {
			let found = 0;
			while (found < TURN) {
				const next = theta + side * (found + STEP);
				if (![steepest, phi, flattest].every((lean) => good(next, lean))) break;
				found += STEP;
			}
			return found;
		};
		return {
			azimuth: [-turnable(-1), turnable(1)] as const,
			polar: [steepest, flattest] as const
		};
	}

	return {
		group,
		drain,
		limits,
		reach,
		// Whether the water of this stop still moves of itself.
		awake: (name: string) => name === stop && since < (AWAKE[name] ?? 0),
		set(now: Now) {
			const station = STATIONS[now.stop];
			if (now.stop !== stop) {
				stop = now.stop;
				begun = now.clock;
				stand(now.stop);
				// Stowed or slack, the line arches or sags; on the way up it is drawn tight.
				string(!station || station.carried ? 0.35 : station.rise ? 0 : -0.5);
			}
			since = now.clock - begun;
			light.uniforms.time.value = now.clock;
			light.uniforms.water.value.copy(now.water);
			light.uniforms.share.value = now.share;
			for (const { light: one, from, way, power, i } of lamps) {
				const on = now.lit && !!station && !station.carried;
				one.position.copy(carrier.position).add(from);
				one.target.position.copy(one.position).addScaledVector(way, 4);
				one.intensity = on ? power * 3 : 0;
				glasses[i].visible = on;
				light.uniforms.lampAt.value[i].copy(one.position);
				light.uniforms.lampDir.value[i].copy(way);
				light.uniforms.lampPower.value.setComponent(i, on ? power : 0);
			}
			const open = !station;
			const early = open && now.stop === 'strapped';
			// Flakes rise past a suit that sinks, and drift sideways on the floor with the current.
			flakes.uniforms.moved.value.set(0, open ? now.clock * 0.5 : 0, open ? 0 : now.clock * 0.07);
			flakes.uniforms.strength.value =
				now.particles === 'none' ? 0 : open ? 0.3 : now.lit ? 0.35 : 0.06;
			living.object.visible = !now.lit && !early;
			living.uniforms.rise.value = open ? now.clock * 0.5 : 0;
			living.uniforms.time.value = now.clock;
			living.uniforms.strength.value = open ? 1 : 0.3;
			top.object.visible = early;
			// It stays where it is as the suit leaves it, and is soon out of reach.
			top.object.position.y = SURFACE + (1 - now.share) * 70;
			top.uniforms.time.value = now.clock;
			bubbles.object.visible = early;
			bubbles.uniforms.moved.value.set(0, now.clock * 0.9, 0);
			// The bubbles of going under stay near the surface.
			bubbles.uniforms.strength.value = 0.85 * K.MathUtils.smoothstep(now.share, 0.65, 0.95);

			if (now.stop === 'coral') {
				const gone = still ? 1 : K.MathUtils.smoothstep(since, WAIT, WAIT + REACH);
				const open = still ? 0 : 1 - K.MathUtils.smoothstep(since, WAIT + REACH, TOUCH);
				pose(gone, open);
			} else pose();
			for (const one of rings) one.visible = now.rings;
			// The first ring sets out as the jaws close.
			if (now.rings) ring(now.clock, Math.max(0, since - TOUCH + 0.8));

			// The animals of the stop that names them: each passes, none waits.
			others.visible = now.stop === 'others';
			if (others.visible) {
				const [ax, az] = STATIONS.others.at;
				// The crab halts at the edge of the light, still in view. It goes sideways, as crabs do,
				// with its front to the reader.
				const walk = Math.min(since, 16) * (upright ? 0.016 : 0.045);
				const [cx, cz] = upright ? [1.55, 0.3] : [1.25, -0.25];
				pale.position.set(ax + cx + walk * 0.72, 0, az + cz - walk * 0.66);
				pale.position.y = shapes.heightAt(pale.position.x, pale.position.z) + 0.046;
				pale.rotation.y = -0.75;
				under.lay(pale.position.x, pale.position.z);
				for (const { leg, order } of legs) {
					const turn = since < 16 ? (since * 1.6 - order / 8) % 1 : 0;
					leg.rotation.x =
						turn > 0 && turn < 0.2 ? -Math.sign(leg.position.z) * Math.sin(turn * 15.7) * 0.4 : 0;
				}
				// How far each has gone past where it is first seen. Each goes by once and out of sight.
				const run = still ? 0 : since;
				const [s, l, e] = [run * 0.22, run * 0.13, run * 0.11];
				// Metres from the suit, on a wide screen and on an upright one.
				const [sx, sy, sz] = upright ? [1.25, 0.62, 0.55] : [2.35, 1.2, 0.05];
				shark.position.set(ax + sx - s * 0.7, sy, az + sz + s * 0.4);
				shark.rotation.y = Math.PI + 0.52 + Math.sin(run * 4) * 0.06;
				const [lx, ly, lz] = upright ? [0.95, 1.72, 0.45] : [1.5, 1.5, -0.3];
				lantern.position.set(ax + lx + l * 0.4, ly, az + lz - l * 0.45);
				lantern.rotation.y = 0.85;
				// The eel winds out of the light and back to its edge as it goes.
				const [ex, ez] = upright ? [1.3, -0.35] : [1.1, -0.85];
				const wind = Math.sin(e * 2.4) * 0.18;
				eel.position.set(ax + ex + e * 0.55 + wind * 0.4, 0.2, az + ez - e * 0.28 + wind * 0.7);
				eel.rotation.y = 0.47 - Math.cos(e * 2.4) * 0.6;
			}
		},
		view(at: { stop: string }, narrow: boolean) {
			upright = narrow;
			const station = STATIONS[at.stop] ?? (at.stop === 'strapped' ? UNDER : OPEN);
			const [eyeAt, aim] = narrow ? station.phone : [station.eye, station.aim];
			return { eye: new K.Vector3(...eyeAt), aim: new K.Vector3(...aim) };
		},
		// The camera stays above the floor, however the picture is turned.
		clear(camera: T.Vector3) {
			if (ground.visible) camera.y = Math.max(camera.y, ground.position.y + 0.3);
		},
		dispose() {
			group.traverse((o) => {
				const drawn = o as T.Mesh;
				drawn.geometry?.dispose();
				(drawn.material as T.Material | undefined)?.dispose();
			});
		}
	};
}

export type Walk = ReturnType<typeof createWalk>;
