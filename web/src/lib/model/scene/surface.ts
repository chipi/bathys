// The sea round a ship: one calm surface at her waterline, fading towards a horizon, with a pale wet
// edge where the hull meets it. From above it lets the hull show when looked down into and gives back
// the sky when looked along. From below the sky is seen only inside a round window overhead; outside
// it the surface is a mirror of the water (total internal reflection). It casts no shade.
import * as THREE from 'three';
import type { SceneData, Water } from '../types.ts';

// The half angle of the window overhead, from the upright: light coming into water of refractive
// index 1.34 runs no flatter than this.
export const WINDOW_HALF_ANGLE = Math.asin(1 / 1.34);

const VERTEX =
	'varying vec3 vAt; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vAt = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';

// Slow swell from smoothed noise, which makes no rings and no lattice; where its grain would be finer
// than the picture's, it is left flat.
const SEA = /* glsl */ `
	uniform vec3 colour, sky, ring; uniform float radius, level, rim; uniform vec2 middle; varying vec3 vAt;
	float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
	float noise(vec2 p) {
		vec2 i = floor(p), f = fract(p);
		vec2 u = f * f * (3.0 - 2.0 * f);
		return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
	}
	void main() {
		float far = length(vAt.xz - middle) / radius;
		vec2 p = vec2(vAt.x * 0.45, vAt.z * 0.8);
		float fine = 1.0 - smoothstep(0.25, 0.9, fwidth(p.x * 2.3) + fwidth(p.y * 2.3));
		float swell = (noise(p * 0.45) - 0.5) + (noise(p * 2.3 + 7.0) - 0.5) * 0.55 * fine;
		vec3 view = normalize(cameraPosition - vAt);
		float fade = 1.0 - smoothstep(0.3, 1.0, far);
		// A broken circle of pale water round a thing afloat.
		float off = ring.z > 0.0 ? abs(length(vAt.xz - ring.xy) - ring.z - swell * 0.25) : 9.0;
		float foam = 1.0 - smoothstep(0.05, 0.32, off);
		if (cameraPosition.y < level) {
			// The edge of the window, trembling with the swell.
			float win = smoothstep(rim - 0.04, rim + 0.04, abs(view.y) + swell * 0.08);
			vec3 mirror = colour * 0.55 * (1.0 + 0.3 * swell);
			vec3 under = mix(mirror, sky * vec3(0.85, 1.06, 1.2) * (1.0 + 0.12 * swell), win);
			gl_FragColor = vec4(mix(under, vec3(0.8), foam * 0.6), mix(1.0, 0.55, win) * fade);
		} else {
			float glance = pow(1.0 - clamp(abs(view.y) + swell * 0.12, 0.0, 1.0), 3.0);
			vec3 sea = mix(colour * (1.0 + 0.34 * swell), sky, glance);
			gl_FragColor = vec4(mix(sea, vec3(0.85), foam * 0.7), max(mix(0.55, 0.95, glance), foam * 0.8) * fade);
		}
		#include <colorspace_fragment>
	}`;

const EDGE = /* glsl */ `
	attribute float across; varying float vAcross; varying vec3 vAt;
	void main() { vAcross = across; vec4 w = modelMatrix * vec4(position, 1.0); vAt = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

const WET = /* glsl */ `
	varying float vAcross; varying vec3 vAt;
	void main() {
		float broken = 0.75 + 0.25 * sin(vAt.x * 3.7 + sin(vAt.x * 1.3) * 2.0);
		gl_FragColor = vec4(vec3(0.78, 0.86, 0.9), 0.55 * (1.0 - vAcross) * broken);
		#include <colorspace_fragment>
	}`;

/** A ribbon out from the hull on both sides, opaque at the hull and gone 0.35 m off it. */
function edge(line: [number, number][], level: number) {
	const position: number[] = [];
	const across: number[] = [];
	for (const side of [1, -1]) {
		for (let i = 1; i < line.length; i++) {
			const [[x0, z0], [x1, z1]] = [line[i - 1], line[i]];
			for (const [x, z, out] of [
				[x0, z0, 0],
				[x1, z1, 0],
				[x0, z0, 1],
				[x0, z0, 1],
				[x1, z1, 0],
				[x1, z1, 1]
			]) {
				position.push(x, level + 0.012, side * (z + out * 0.35));
				across.push(out);
			}
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
	g.setAttribute('across', new THREE.Float32BufferAttribute(across, 1));
	return g;
}

export function createSurface({ level, colour, line }: Water, box: SceneData['overall_box']) {
	const radius = 2.2 * (box.x[1] - box.x[0]);
	const cx = (box.x[0] + box.x[1]) / 2;
	const shared = { transparent: true, depthWrite: false, side: THREE.DoubleSide };
	const geometry = new THREE.CircleGeometry(radius, 72).rotateX(-Math.PI / 2);
	const material = new THREE.ShaderMaterial({
		...shared,
		uniforms: {
			colour: { value: new THREE.Color(colour) },
			sky: { value: new THREE.Color('#a9c4d8') },
			level: { value: level },
			rim: { value: Math.cos(WINDOW_HALF_ANGLE) },
			ring: { value: new THREE.Vector3() },
			radius: { value: radius },
			middle: { value: new THREE.Vector2(cx, 0) }
		},
		vertexShader: VERTEX,
		fragmentShader: SEA
	});
	const mesh = new THREE.Mesh(geometry, material);
	mesh.position.set(cx, level, 0);
	mesh.renderOrder = 1;
	const parts: (THREE.BufferGeometry | THREE.Material)[] = [geometry, material];
	if (line) {
		const wet = edge(line, level);
		const foam = new THREE.ShaderMaterial({ ...shared, vertexShader: EDGE, fragmentShader: WET });
		const ribbon = new THREE.Mesh(wet, foam);
		// Placed in the model's frame, not about the sea's middle.
		ribbon.position.set(-cx, -level, 0);
		ribbon.renderOrder = 2;
		mesh.add(ribbon);
		parts.push(wet, foam);
	}
	return {
		mesh,
		/** Sets the ring round a thing afloat, [x, z, radius], or takes it away. */
		ring(at?: [number, number, number]) {
			material.uniforms.ring.value.set(...(at ?? [0, 0, 0]));
		},
		dispose: () => parts.forEach((part) => part.dispose())
	};
}
