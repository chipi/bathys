// A craft on her way through a film: where she is and how she lies, and her own moving parts, all from the film's
// second. Her weights stay where they were let go, her mercury is where the pump has put it, her nozzles
// throw water, her lamps light what she passes and her skin can be seen through.
import type * as THREE from 'three';
import type { Point } from '#lib/model/types.ts';
import type { Thing } from '#lib/site/film.ts';
import type { Parted } from '../parted.ts';
import { createBeam } from './fx.ts';
import type { Kit } from './kit.ts';
import { stateAt, track } from './timeline.ts';

const hash = (n: number) => {
	const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return s - Math.floor(s);
};

/** Where a place on the craft (x forward, y up, z to starboard) stands in the water at a second. */
export function onCraft(thing: Thing, t: number, [x, y, z]: Point): Point {
	const { at, heading, pitch } = stateAt(thing, t);
	const [c, s] = [Math.cos(pitch), Math.sin(pitch)];
	const [fore, up] = [x * c - y * s, x * s + y * c];
	return [
		at[0] + fore * Math.cos(heading) - z * Math.sin(heading),
		at[1] + up,
		at[2] + fore * Math.sin(heading) + z * Math.cos(heading)
	];
}

const NOZZLES: Point[] = [
	[0.6, 1.04, 1.32],
	[0.6, 1.04, -1.32]
];
const LAMPS: Point[] = [
	[1.4, 1.07, 0.49],
	[1.4, 1.07, -0.49],
	[1.28, 1.03, -0.79]
];
// How fast a weight falls, and water leaves a nozzle.
const FALL = 1.1;
const JET = 1.4;

export function createSaucer(
	kit: Kit,
	thing: Thing,
	made: Parted,
	add: <O extends THREE.Object3D>(one: O) => O
) {
	const tracks = thing.tracks ?? {};
	const whole = add(new kit.Group());
	const body = new kit.Group();
	body.rotation.order = 'YZX';
	whole.add(body);
	const weights = ['weight1', 'weight2'].map((name) => ({ name, group: made.groups.get(name) }));
	for (const [name, group] of made.groups) {
		if (name.startsWith('weight')) {
			group.rotation.order = 'YZX';
			whole.add(group);
		} else body.add(group);
	}
	// The mercury swells at one end as it leaves the other: each is scaled about its own middle.
	const mercury = ['aft', 'fore'].map((name) => {
		const group = made.groups.get(name);
		if (!group) return null;
		const box = new kit.Vector3();
		const mesh = group.children[0] as THREE.Mesh;
		mesh.geometry.computeBoundingBox();
		mesh.geometry.boundingBox!.getCenter(box);
		return { group, middle: box };
	});
	const skin = (made.groups.get('skin')?.children ?? []) as THREE.Mesh<
		THREE.BufferGeometry,
		THREE.MeshStandardMaterial
	>[];

	// Lamps: a beam from each, and one light they throw ahead.
	const beams = LAMPS.map((at) => {
		const beam = createBeam(kit);
		beam.position.set(...at);
		beam.rotation.z = Math.PI / 2 - 0.12;
		body.add(beam);
		return beam;
	});
	const light = new kit.PointLight('#fff1d0', 0, 14, 1.2);
	light.position.set(3.2, 0.9, 0);
	body.add(light);

	// The little light inside, so that her crew are seen where the skin is seen through.
	const cabin = new kit.PointLight('#ffdcae', 0, 1.8, 1.4);
	cabin.position.set(0.1, 1.15, 0);
	body.add(cabin);

	// The jets: water that leaves a nozzle aft and slows.
	const room = 2 * 60;
	const position = new Float32Array(room * 3);
	const look = new Float32Array(room * 2);
	const geometry = new kit.BufferGeometry();
	geometry.setAttribute('position', new kit.BufferAttribute(position, 3));
	geometry.setAttribute('look', new kit.BufferAttribute(look, 2));
	const scale = { value: 600 };
	const jets = add(
		new kit.Points(
			geometry,
			new kit.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				uniforms: { scale },
				vertexShader: `attribute vec2 look; uniform float scale; varying float vA;
          void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vA = look.y;
            gl_Position = projectionMatrix * mv; gl_PointSize = clamp(scale * look.x / -mv.z, 1.0, 30.0); }`,
				fragmentShader: `varying float vA;
          void main() { float d = length(gl_PointCoord - 0.5) * 2.0;
            gl_FragColor = vec4(0.75, 0.9, 0.95, smoothstep(1.0, 0.1, d) * vA);
            #include <colorspace_fragment>
          }`
			})
		)
	);
	jets.frustumCulled = false;
	jets.renderOrder = 6;

	const place = (group: THREE.Object3D, t: number) => {
		const state = stateAt(thing, t);
		group.position.set(...state.at);
		group.rotation.set(0, -state.heading, state.pitch);
		return state;
	};

	return {
		scale,
		/** Where her lamp is and where it points, for the water's rule of colour. */
		light(t: number, lamp: { at: { value: THREE.Vector4 }; to: { value: THREE.Vector3 } }) {
			const shown = t >= thing.from && t <= thing.to;
			const from = onCraft(thing, t, [1.4, 1.05, 0]);
			const to = onCraft(thing, t, [2.4, 0.95, 0]);
			lamp.at.value.set(...from, shown ? 9 * track(tracks.lamps, t, 0) : 0);
			lamp.to.value.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]).normalize();
		},
		/** Her small fittings, drawn only where the eye is near enough to tell them. */
		near(eye: Point) {
			const at = body.position;
			const close = Math.hypot(eye[0] - at.x, eye[1] - at.y - 0.8, eye[2] - at.z) < 5;
			for (const mesh of made.fine) mesh.visible = close;
		},
		/** The depth of her lowest point, in metres. */
		depth: (t: number) => Math.max(0, -stateAt(thing, t).at[1]),
		set(t: number) {
			const shown = t >= thing.from && t <= thing.to;
			whole.visible = jets.visible = shown;
			const state = place(body, t);
			for (const { name, group } of weights) {
				if (!group) continue;
				// Its track holds the second it was let go; before that it rides with her.
				const dropped = tracks[name]?.[0]?.[0];
				const falling = dropped !== undefined && t >= dropped;
				place(group, falling ? dropped : t);
				if (falling) group.position.y -= (t - dropped) * FALL;
				group.visible = !falling || t - dropped < 4;
			}
			const fore = track(tracks.mercury, t, 0.5);
			mercury.forEach((one, i) => {
				if (!one) return;
				const share = 0.45 + 0.75 * (i ? fore : 1 - fore);
				one.group.scale.setScalar(share);
				one.group.position.copy(one.middle).multiplyScalar(1 - share);
			});
			const through = track(tracks.skin, t, 0);
			for (const mesh of skin) {
				mesh.material.transparent = through > 0;
				mesh.material.opacity = 1 - 0.84 * through;
				mesh.material.depthWrite = through === 0;
				mesh.renderOrder = through > 0 ? 8 : 0;
			}
			cabin.intensity = 2.4 * through;
			const lit = track(tracks.lamps, t, 0);
			for (const beam of beams) beam.visible = lit > 0.5;
			light.intensity = 22 * lit;

			let n = 0;
			NOZZLES.forEach((nozzle, side) => {
				const strength = track(tracks[side ? 'port' : 'starboard'], t, 0);
				for (let i = 0; i < 60; i++) {
					const age = ((i / 60 + t * 0.9) % 1) * 1.1;
					const born = t - age;
					if (strength < 0.05 || born < thing.from) continue;
					const seed = hash(i * 7 + side);
					const far = (age * JET * strength) / (1 + age * 0.7);
					const spread = 0.04 + age * 0.14;
					const at = onCraft(thing, born, [
						nozzle[0] - far,
						nozzle[1] + (hash(i + 3) - 0.5) * spread + age * 0.05,
						nozzle[2] + (seed - 0.5) * spread
					]);
					position.set(at, n * 3);
					look.set([0.05 + age * 0.13, (1 - age / 1.1) * 0.8 * strength], n * 2);
					n++;
				}
			});
			geometry.setDrawRange(0, n);
			geometry.attributes.position.needsUpdate = true;
			geometry.attributes.look.needsUpdate = true;
			return state;
		},
		dispose() {
			made.dispose();
		}
	};
}
