// The water itself: its colour by depth at evening, the surface seen from below, and what drifts in it.
import * as THREE from './lent.ts';
import type { Water } from '#lib/site/types.ts';
import { seeded } from './noise.ts';

export function colourAt(water: Water, metres: number, out: THREE.Color): number {
	const stops = water.colours;
	let i = 1;
	while (i < stops.length - 1 && metres > stops[i][0]) i++;
	const [from, before, light] = stops[i - 1];
	const [to, after, day] = stops[i];
	const k = THREE.MathUtils.clamp((metres - from) / (to - from), 0, 1);
	out.set(before).lerp(new THREE.Color(after), k);
	return light + (day - light) * k;
}

export function createWater(water: Water, small: boolean) {
	const air = water.air.length ? water.air : [[0, 0, 0, 0, 0]];
	const group = new THREE.Group();
	const colour = new THREE.Color();
	const time = { value: 0 };
	// Lighter above, darker below, round wherever the eye is.
	const sky = new THREE.Mesh(
		new THREE.SphereGeometry(150, 32, 24),
		new THREE.ShaderMaterial({
			side: THREE.BackSide,
			depthWrite: false,
			fog: false,
			uniforms: { water: { value: colour } },
			vertexShader: `varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
			fragmentShader: `uniform vec3 water; varying vec3 vP;
        void main() { float h = normalize(vP).y;
          vec3 c = h > 0.0 ? water * (1.0 + pow(h, 1.3) * 1.9) : water * (1.0 - pow(-h, 0.7) * 0.72);
          // Darker out over the open sea, to the west.
          c *= 1.0 - 0.45 * smoothstep(0.1, 1.0, -normalize(vP).x) * (1.0 - max(h, 0.0));
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`
		})
	);
	sky.renderOrder = -10;
	sky.frustumCulled = false;
	const surface = new THREE.Mesh(
		new THREE.PlaneGeometry(400, 400).rotateX(Math.PI / 2),
		new THREE.ShaderMaterial({
			transparent: true,
			depthWrite: false,
			side: THREE.DoubleSide,
			uniforms: { time, water: { value: colour } },
			vertexShader: `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
			fragmentShader: `uniform float time; uniform vec3 water; varying vec3 vW;
        float wave(vec2 p) { return sin(p.x * 0.7 + time * 0.9 + sin(p.y * 0.45)) * sin(p.y * 0.83 - time * 0.7 + sin(p.x * 0.31)); }
        void main() {
          float a = wave(vW.xz) + 0.6 * wave(vW.zx * 2.3 + 4.0) + 0.3 * wave(vW.xz * 5.1);
          vec3 ray = normalize(vW - cameraPosition);
          float d = length(vW - cameraPosition);
          // Seen from below, the whole sky stands in a round window about 97 degrees wide.
          float up = max(ray.y, 0.0);
          float window = smoothstep(0.63, 0.69, up + a * 0.05);
          vec2 h = normalize(ray.xz + 1e-5);
          // The last light stands to the west-north-west, the risen moon to the east-south-east.
          float west = max(dot(h, vec2(-0.90, -0.44)), 0.0);
          float rim = smoothstep(0.86, 0.68, up);
          vec3 sky = mix(vec3(0.10, 0.20, 0.38), vec3(0.55, 0.30, 0.22), rim * west * west);
          vec3 c = mix(water * (0.7 + a * 0.12), sky * (1.0 + a * 0.08), window);
          c += vec3(0.5, 0.55, 0.6) * pow(max(dot(ray, normalize(vec3(0.66, 0.67 + a * 0.03, 0.34))), 0.0), 600.0);
          gl_FragColor = vec4(mix(water, c, exp(-d * 0.03)), mix(1.0, 0.86, window * exp(-d * 0.05)));
          #include <colorspace_fragment>
        }`
		})
	);
	surface.position.y = 0;
	const random = seeded(5);
	const count = small ? 1500 : 3500;
	const position = new Float32Array(count * 3);
	for (let i = 0; i < count; i++) {
		position.set([(random() - 0.5) * 30, (random() - 0.5) * 18, (random() - 0.5) * 30], i * 3);
	}
	const flakeGeometry = new THREE.BufferGeometry();
	flakeGeometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
	const scale = { value: 600 };
	const flakes = new THREE.Points(
		flakeGeometry,
		new THREE.ShaderMaterial({
			transparent: true,
			depthWrite: false,
			uniforms: {
				time,
				scale,
				airAt: { value: air.map(([x, z, r]) => new THREE.Vector3(x, z, r)) },
				airFrom: { value: air.map((one) => new THREE.Vector2(one[3], one[4])) }
			},
			// The same flakes wrap round the eye, wherever it goes.
			vertexShader: `uniform float time, scale; varying float vA;
        uniform vec3 airAt[${air.length}]; uniform vec2 airFrom[${air.length}];
        void main() {
          vec3 box = vec3(30.0, 18.0, 30.0);
          vec3 p = position + vec3(0.0, sin(time * 0.3 + position.x) * 0.08, time * 0.26);
          p = mod(p - cameraPosition + box * 0.5, box) - box * 0.5 + cameraPosition;
          vec4 mv = viewMatrix * vec4(p, 1.0);
          float wet = step(p.y, -0.2);
          // Nothing drifts in the air of a house or a hangar: [x, z, radius], [from, to].
          for (int i = 0; i < ${air.length}; i++) {
            if (distance(p.xz, airAt[i].xy) < airAt[i].z && p.y > airFrom[i].x && p.y < airFrom[i].y) wet = 0.0;
          }
          vA = wet * smoothstep(0.6, 2.5, -mv.z) * (1.0 - smoothstep(8.0, 15.0, -mv.z));
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(scale * 0.018 / -mv.z, 1.0, 4.0);
        }`,
			fragmentShader: `varying float vA; void main() { float d = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(0.72, 0.84, 0.86, vA * 0.4 * smoothstep(0.5, 0.15, d)); }`
		})
	);
	flakes.frustumCulled = false;
	group.add(sky, surface, flakes);
	const fog = new THREE.FogExp2(0x000000, water.fog);
	return {
		group,
		fog,
		time,
		scale,
		/** The water as seen from a depth, and the share of the day's light there. */
		from(eye: THREE.Vector3): number {
			const day = colourAt(water, Math.max(0, -eye.y), colour);
			fog.color.copy(colour);
			sky.position.copy(eye);
			return day;
		}
	};
}
