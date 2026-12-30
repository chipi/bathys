// What is in the water round a craft on its dive: the lamps' beams, the falling flakes, the silt and the
// floor. All of it is illustration. Lit things are lit by the craft's lamps.
import * as THREE from 'three';
import type { Particles, Point, SceneData, ShippedScene } from '../types.ts';

const LAMPS = 4;

export interface Lamp {
	position: THREE.Vector3;
	direction: THREE.Vector3;
	intensity: number;
	cone: [number, number];
	// Where its glass is seen: one place, or each brick of a bank.
	glass: THREE.Vector3[];
}

const vector = (p: Point | number[]) => new THREE.Vector3(p[0], p[1], p[2]);

/** The lamps a craft carries: one for each lamp part, facing as the part says. A part that stands in
 * many places, as a tall bank of lamps does, throws one light from their middle. */
export function lampsOf(data: SceneData): Lamp[] {
	return data.parts.flatMap((part) => {
		if (!part.lamp || !part.position) return [];
		const axis = vector(part.axis ?? [1, 0, 0])
			.normalize()
			.multiplyScalar(part.lamp.facing);
		const places = part.at?.length ? part.at : [part.position];
		const glass = places.map((at) =>
			vector(at).addScaledVector(axis, (part.params?.length ?? 0) / 2)
		);
		const middle = glass.reduce((sum, at) => sum.add(at), new THREE.Vector3());
		return [
			{
				position: middle.divideScalar(glass.length),
				direction: part.lamp!.direction ? vector(part.lamp!.direction).normalize() : axis.clone(),
				intensity: part.lamp!.intensity ?? 60,
				cone: part.lamp!.cone ?? [5, 0.36],
				glass
			}
		];
	});
}

function seeded(seed: number) {
	let k = seed;
	return () => (k = (k * 16807) % 2147483647) / 2147483647;
}

const BEAMS = `uniform vec3 lampAt[${LAMPS}], lampDir[${LAMPS}]; uniform float lampCos[${LAMPS}], lampsOn;
  float inBeams(vec3 p, float soft, float fade) {
    float lit = 0.0;
    for (int i = 0; i < ${LAMPS}; i++) {
      vec3 d = p - lampAt[i];
      float len = max(length(d), 0.001);
      lit += smoothstep(lampCos[i] - soft, lampCos[i] + soft * 0.4, dot(d / len, lampDir[i])) * exp(-len * fade);
    }
    return min(lit, 1.3) * lampsOn;
  }`;

function beamUniforms(lamps: Lamp[]) {
	const pick = (i: number) => lamps[i % Math.max(1, lamps.length)];
	const range = Array.from({ length: LAMPS }, (_, i) => i);
	return {
		lampAt: { value: range.map((i) => pick(i)?.position.clone() ?? new THREE.Vector3()) },
		lampDir: { value: range.map((i) => pick(i)?.direction.clone() ?? new THREE.Vector3(0, -1, 0)) },
		lampCos: { value: range.map((i) => (i < lamps.length ? Math.cos(pick(i).cone[1]) : 2)) },
		lampsOn: { value: 0 }
	};
}

type Beams = ReturnType<typeof beamUniforms>;

function snow(count: number, spread: Point, floorY: number, beams: Beams) {
	const position = new Float32Array(count * 3);
	const seed = new Float32Array(count);
	const random = seeded(11);
	for (let i = 0; i < count; i++) {
		position.set(
			[(random() - 0.5) * spread[0], random() * spread[1], (random() - 0.5) * spread[2]],
			i * 3
		);
		seed[i] = random();
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
	geometry.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
	const material = new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		blending: THREE.AdditiveBlending,
		uniforms: {
			...beams,
			drift: { value: 0 },
			height: { value: spread[1] },
			base: { value: floorY },
			scale: { value: 700 },
			day: { value: 0 },
			amount: { value: 0.45 },
			size: { value: 1 },
			gain: { value: 1 },
			tint: { value: new THREE.Color('#aebfc8') }
		},
		vertexShader: `attribute float seed; uniform float drift, height, base, scale, day, amount, size; varying float vA;
      ${BEAMS}
      void main() {
        vec3 p = position;
        p.y = base + mod(p.y + drift * (0.8 + seed * 0.4), height);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float lit = max(inBeams(p, 0.05, 0.16), day * 0.35);
        vA = step(seed, amount) * lit * (0.35 + fract(seed * 7.3) * 0.65) * smoothstep(0.2, 2.5, -mv.z);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(scale * size * (0.018 + fract(seed * 3.1) * 0.035) / -mv.z, 1.0, 7.0);
      }`,
		fragmentShader: `uniform vec3 tint; uniform float gain; varying float vA; void main() { float d = length(gl_PointCoord - 0.5);
      gl_FragColor = vec4(tint, min(vA * gain, 1.0) * smoothstep(0.5, 0.1, d));
      #include <colorspace_fragment>
    }`
	});
	const points = new THREE.Points(geometry, material);
	points.frustumCulled = false;
	return points;
}

// Soft puffs that billow out from the landing place, wrap the craft and stay.
function silt(
	{ centre, spread, count, colour }: ShippedScene['silt'],
	floorY: number,
	beams: Beams
) {
	const random = seeded(23);
	const offsets = new Float32Array(count * 3);
	const looks = new Float32Array(count * 3);
	for (let i = 0; i < count; i++) {
		const a = random() * Math.PI * 2;
		const r = Math.sqrt(random());
		offsets.set(
			[Math.cos(a) * r * spread[0], random() ** 1.7 * spread[1], Math.sin(a) * r * spread[2]],
			i * 3
		);
		looks.set([1.1 + random() * 2.1, 0.1 + random() * 0.15, random()], i * 3);
	}
	const quad = new THREE.PlaneGeometry(1, 1);
	const geometry = new THREE.InstancedBufferGeometry();
	geometry.index = quad.index;
	geometry.attributes.position = quad.attributes.position;
	geometry.attributes.uv = quad.attributes.uv;
	geometry.setAttribute('offset', new THREE.InstancedBufferAttribute(offsets, 3));
	geometry.setAttribute('look', new THREE.InstancedBufferAttribute(looks, 3));
	geometry.instanceCount = count;
	const material = new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		uniforms: {
			...beams,
			grow: { value: 0 },
			centre: { value: vector(centre) },
			floorY: { value: floorY },
			colour: { value: new THREE.Color(colour) }
		},
		vertexShader: `attribute vec3 offset, look; uniform float grow, floorY; uniform vec3 centre;
      varying vec2 vUv; varying float vA, vLit, vY, vSeed;
      ${BEAMS}
      void main() {
        vec3 p = centre + offset * vec3(mix(0.1, 1.0, grow), grow, mix(0.1, 1.0, grow));
        float size = look.x * mix(0.35, 1.25, grow);
        vec4 mv = viewMatrix * vec4(p, 1.0);
        mv.xy += position.xy * size;
        vY = p.y + position.y * size;
        vUv = uv;
        vSeed = look.z;
        vA = look.y * smoothstep(0.0, 0.25, grow) * smoothstep(1.0, 5.0, -mv.z);
        float near = 0.0;
        for (int i = 0; i < ${LAMPS}; i++) near += exp(-distance(p, lampAt[i]) * 0.3);
        // Brightest low down, where the lamps' light strikes the floor and comes back up through the cloud.
        float under = exp(-max(vY - floorY, 0.0) * 0.55);
        vLit = 0.9 * inBeams(p, 0.2, 0.12) + (0.03 + 0.85 * under * under) * min(near * near, 1.0) * lampsOn;
        gl_Position = projectionMatrix * mv;
      }`,
		fragmentShader: `uniform vec3 colour; uniform float floorY; varying vec2 vUv; varying float vA, vLit, vY, vSeed;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float ragged = 1.0 + 0.18 * sin(atan(vUv.y - 0.5, vUv.x - 0.5) * 3.0 + vSeed * 50.0);
        float a = vA * smoothstep(1.0, 0.1, d * ragged) * smoothstep(floorY - 0.1, floorY + 0.6, vY);
        gl_FragColor = vec4(colour * vec3(1.12, 0.93, 0.7) * vLit, a);
        #include <colorspace_fragment>
      }`
	});
	const mesh = new THREE.Mesh(geometry, material);
	mesh.frustumCulled = false;
	mesh.renderOrder = 10;
	return mesh;
}

// What a beam scatters back: faint, cold, and gone within a few metres.
function beam([length, angle]: [number, number], floorY: number) {
	const geometry = new THREE.ConeGeometry(Math.tan(angle) * length, length, 40, 1, true);
	geometry.translate(0, -length / 2, 0);
	const material = new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		side: THREE.DoubleSide,
		blending: THREE.AdditiveBlending,
		uniforms: { reach: { value: length }, floorY: { value: floorY } },
		vertexShader: `varying vec3 vN, vV; varying float vAlong, vY; uniform float reach;
      void main() {
        vAlong = -position.y / reach;
        vec4 world = modelMatrix * vec4(position, 1.0);
        vY = world.y;
        vec4 mv = viewMatrix * world;
        vN = normalize(normalMatrix * normal);
        vV = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
		fragmentShader: `uniform float floorY; varying vec3 vN, vV; varying float vAlong, vY;
      void main() {
        float facing = abs(dot(normalize(vN), normalize(vV)));
        float a = 0.3 * pow(facing, 2.2) * pow(max(1.0 - vAlong, 0.0), 2.2) * smoothstep(0.0, 0.04, vAlong) * smoothstep(floorY, floorY + 0.7, vY);
        gl_FragColor = vec4(0.62, 0.62, 0.6, a);
      }`
	});
	return new THREE.Mesh(geometry, material);
}

// Fine, flat and pale, lit by the craft's lamps alone: the light of the sea above never reaches it.
function floorMaterial(colour: string) {
	const material = new THREE.MeshStandardMaterial({ color: colour, roughness: 1, metalness: 0 });
	material.envMapIntensity = 0;
	// Dark away from the pools, as a floor is that only the lamps reach.
	material.color.multiplyScalar(0.6);
	material.onBeforeCompile = (shader) => {
		shader.fragmentShader = shader.fragmentShader.replace(
			'#include <lights_fragment_begin>',
			THREE.ShaderChunk.lights_fragment_begin
				.replaceAll('( NUM_DIR_LIGHTS > 0 )', '( 0 > 1 )')
				.replaceAll('( NUM_HEMI_LIGHTS > 0 )', '( 0 > 1 )')
		);
	};
	return material;
}

// A soft round glow, for a lamp's glass seen through water.
function glowTexture() {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 64;
	const g = canvas.getContext('2d')!;
	const fall = g.createRadialGradient(32, 32, 0, 32, 32, 32);
	fall.addColorStop(0, 'rgba(255,246,224,1)');
	fall.addColorStop(0.25, 'rgba(255,224,170,0.55)');
	fall.addColorStop(1, 'rgba(255,210,150,0)');
	g.fillStyle = fall;
	g.fillRect(0, 0, 64, 64);
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	return texture;
}

// Short luminous trails that come and go before the window: living light, as the accounts tell of it.
function glimmers(eye: THREE.Vector3, axis: THREE.Vector3) {
	const random = seeded(41);
	const group = new THREE.Group();
	const up = new THREE.Vector3(0, 1, 0);
	const side = new THREE.Vector3().crossVectors(up, axis).normalize();
	const lift = new THREE.Vector3().crossVectors(axis, side);
	for (let i = 0; i < 9; i++) {
		const at = eye
			.clone()
			.addScaledVector(axis, 1.4 + random() * 2.6)
			.addScaledVector(side, (random() - 0.5) * 2.4)
			.addScaledVector(lift, (random() - 0.5) * 2);
		const bend = new THREE.Vector3(random() - 0.5, random() - 0.2, random() - 0.5).multiplyScalar(
			0.5
		);
		const curve = new THREE.QuadraticBezierCurve3(
			at,
			at.clone().add(bend),
			at.clone().add(bend.multiplyScalar(1.4)).addScaledVector(up, 0.12)
		);
		const trail = new THREE.Mesh(
			new THREE.TubeGeometry(curve, 16, 0.012, 6),
			new THREE.MeshBasicMaterial({
				color: '#9fe8d8',
				transparent: true,
				opacity: 0.55,
				depthWrite: false,
				blending: THREE.AdditiveBlending,
				fog: false,
				toneMapped: false
			})
		);
		trail.userData.phase = random() * 6;
		group.add(trail);
	}
	return group;
}

// Bamboo coral as an account tells it: tall stalks coiled like whiskers, dark brown and white, with
// rings of blue light that run along them. Drawn from words alone, and simply.
function bamboo({ height, at }: NonNullable<ShippedScene['coral']>) {
	const random = seeded(57);
	const group = new THREE.Group();
	const brown = new THREE.Color('#5a3b28');
	const white = new THREE.Color('#e4ddcc');
	const skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
	const halo = (opacity: number) =>
		new THREE.MeshBasicMaterial({
			color: '#49a8ff',
			transparent: true,
			opacity,
			depthWrite: false,
			blending: THREE.AdditiveBlending,
			fog: false,
			toneMapped: false
		});
	const core = new THREE.TorusGeometry(0.038, 0.009, 6, 20);
	const glow = new THREE.TorusGeometry(0.045, 0.028, 8, 20);
	const coreLight = halo(0.9);
	const glowLight = halo(0.22);
	const rings: { ring: THREE.Group; curve: THREE.CatmullRomCurve3; phase: number }[] = [];
	for (const [x, z] of at) {
		const tall = height * (0.82 + random() * 0.27);
		const turns = 1.2 + random() * 1.4;
		const wide = 0.1 + random() * 0.14;
		const from = random() * Math.PI * 2;
		const curve = new THREE.CatmullRomCurve3(
			Array.from({ length: 24 }, (_, i) => {
				const up = i / 23;
				const a = from + up * turns * Math.PI * 2;
				const r = wide * up ** 0.7;
				return new THREE.Vector3(x + Math.cos(a) * r, up * tall, z + Math.sin(a) * r);
			})
		);
		const geometry = new THREE.TubeGeometry(curve, 96, 0.022, 7);
		// Joints of white between lengths of brown, as bamboo has.
		const count = geometry.attributes.position.count;
		const colours = new Float32Array(count * 3);
		for (let i = 0; i < count; i++) {
			const along = Math.floor(i / 8) / 96;
			((along * 11) % 1 < 0.2 ? white : brown).toArray(colours, i * 3);
		}
		geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
		group.add(new THREE.Mesh(geometry, skin));
		const phase = random();
		for (let k = 0; k < 4; k++) {
			const ring = new THREE.Group();
			ring.add(new THREE.Mesh(core, coreLight), new THREE.Mesh(glow, glowLight));
			group.add(ring);
			rings.push({ ring, curve, phase: phase + k / 4 });
		}
	}
	const across = new THREE.Vector3(0, 0, 1);
	return {
		group,
		set(lit: boolean, clock: number) {
			for (const { ring, curve, phase } of rings) {
				ring.visible = lit;
				const up = 0.04 + ((phase + clock * 0.09) % 1) * 0.94;
				ring.position.copy(curve.getPointAt(up));
				ring.quaternion.setFromUnitVectors(across, curve.getTangentAt(up));
			}
		}
	};
}

const DRIFTING: Record<Particles, { amount: number; size: number; tint: string }> = {
	none: { amount: 0, size: 1, tint: '#aebfc8' },
	snow: { amount: 0.45, size: 1, tint: '#aebfc8' },
	plankton: { amount: 1, size: 1.4, tint: '#aebfc8' },
	mud: { amount: 0.55, size: 2.2, tint: '#a9906c' }
};

/** Everything in the water, as one group, and what moves it on. */
export function createSea(data: SceneData, world: ShippedScene, small: boolean) {
	const group = new THREE.Group();
	const lamps = [
		...lampsOf(data),
		...(world.lamps ?? []).map((lamp) => ({
			position: vector(lamp.position),
			direction: vector(lamp.direction).normalize(),
			intensity: lamp.intensity ?? 60,
			cone: [6, 0.36] as [number, number],
			// No glass of the craft's: it stands out of the picture.
			glass: []
		}))
	];
	const coral = world.coral && bamboo(world.coral);
	const beams = beamUniforms(lamps);
	const depth = world.floor.y;

	const ground = new THREE.Mesh(
		new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2),
		floorMaterial(world.floor.colour)
	);
	const flakes = snow(small ? 6000 : 14000, world.snow, depth - 4, beams);
	const cloud = silt(
		small ? { ...world.silt, count: Math.round(world.silt.count * 0.6) } : world.silt,
		depth,
		beams
	);
	group.add(ground, flakes, cloud);
	const port = data.parts.find((part) => part.id === world.window?.part);
	const eye = port?.position && {
		axis: vector(port.axis ?? [1, 0, 0]).normalize(),
		at: vector(port.position)
	};
	eye?.at.addScaledVector(eye.axis, (port!.params?.length ?? 0) / 2 + 0.06);
	const trails = eye && glimmers(eye.at, eye.axis);
	if (trails) group.add(trails);
	if (coral) group.add(coral.group);

	const texture = glowTexture();
	const lights = lamps.map((lamp) => {
		const light = new THREE.SpotLight('#ffc477', lamp.intensity * 1.5, 40, 0.62, 0.7, 1.5);
		light.position.copy(lamp.position);
		light.target.position.copy(lamp.position).addScaledVector(lamp.direction, 5);
		// Spill from the lamp's glass on to the hull round it, so that the craft is found by it.
		const spill = new THREE.PointLight('#ffbe72', 0, 6, 1.5);
		spill.position.copy(lamp.position).addScaledVector(lamp.direction, 0.8);
		const cone = beam(lamp.cone, depth);
		cone.position.copy(lamp.position);
		cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), lamp.direction);
		const glows = lamp.glass.map((at) => {
			const glow = new THREE.Sprite(
				new THREE.SpriteMaterial({
					map: texture,
					blending: THREE.AdditiveBlending,
					depthWrite: false,
					transparent: true
				})
			);
			glow.position.copy(at).addScaledVector(lamp.direction, 0.12);
			// The glasses of a bank stand close: each glows less, or they run into one white patch.
			glow.scale.setScalar(lamp.glass.length > 4 ? 0.36 : 0.9);
			return glow;
		});
		group.add(light, light.target, spill, cone, ...glows);
		return { light, spill, cone, glows, power: light.intensity };
	});

	return {
		group,
		/** Where the eye stands at the window, and the way it looks. */
		eye,
		/** `height` is how far the craft stands above the floor, in metres. */
		set(now: {
			lit: boolean;
			day: number;
			height: number;
			grown: number;
			particles: Particles;
			glimmer: boolean;
			rings: boolean;
			// Seen from close to, through the window.
			near: boolean;
			clock: number;
		}) {
			const { lit, day, height, grown, near } = now;
			const drifting = DRIFTING[now.particles];
			const flake = (flakes.material as THREE.ShaderMaterial).uniforms;
			flake.amount.value = drifting.amount;
			flake.size.value = drifting.size * (near ? 1.8 : 1);
			flake.tint.value.set(drifting.tint);
			flake.gain.value = near ? 3.5 : 1;
			if (trails) {
				trails.visible = now.glimmer && near && !lit;
				for (const trail of trails.children) {
					const material = (trail as THREE.Mesh).material as THREE.MeshBasicMaterial;
					material.opacity =
						0.15 + 0.6 * Math.max(0, Math.sin(now.clock * 0.9 + trail.userData.phase));
				}
			}
			const floorY = depth - height;
			ground.position.y = floorY;
			if (coral) {
				coral.group.position.y = floorY;
				coral.group.visible = height < 60;
				coral.set(now.rings, now.clock);
			}
			ground.visible = height < 60;
			cloud.position.y = -height;
			(cloud.material as THREE.ShaderMaterial).uniforms.floorY.value = floorY;
			(cloud.material as THREE.ShaderMaterial).uniforms.grow.value = grown;
			cloud.visible = grown > 0.01 && height < 60;
			(flakes.material as THREE.ShaderMaterial).uniforms.day.value = day;
			beams.lampsOn.value = lit ? 1 : 0;
			for (const { light, spill, cone, glows, power } of lights) {
				light.intensity = lit ? power : 0;
				spill.intensity = lit ? 2.4 : 0;
				cone.visible = lit;
				for (const glow of glows) glow.visible = lit;
				(cone.material as THREE.ShaderMaterial).uniforms.floorY.value = floorY;
			}
		},
		/** The flakes rise past a craft that sinks, and fall past one that rises. */
		drift(by: number) {
			(flakes.material as THREE.ShaderMaterial).uniforms.drift.value += by;
		},
		dispose() {
			texture.dispose();
			group.traverse((o) => {
				const drawn = o as THREE.Mesh;
				drawn.geometry?.dispose();
				(drawn.material as THREE.Material | undefined)?.dispose();
			});
		}
	};
}
