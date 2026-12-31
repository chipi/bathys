// The bubbles that stand in the village: what rises from its hatches and from those who breathe.
import * as THREE from './lent.ts';
import type { SiteData } from '#lib/site/types.ts';
import { seeded } from './noise.ts';

// --- bubbles ---------------------------------------------------------------------------------------

export function bubbles(sources: SiteData['bubbles']) {
	const random = seeded(17);
	const from: number[] = [];
	const seed: number[] = [];
	for (const { at, count, spread } of sources) {
		for (let i = 0; i < count; i++) {
			from.push(at[0] + (random() - 0.5) * spread, at[1], at[2] + (random() - 0.5) * spread);
			seed.push(random());
		}
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.Float32BufferAttribute(from, 3));
	geometry.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 1));
	const time = { value: 0 };
	const scale = { value: 600 };
	const material = new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		uniforms: { time, scale },
		vertexShader: `attribute float seed; uniform float time, scale; varying float vA;
      void main() {
        float rise = -position.y - 0.1;
        float speed = 0.22 + seed * 0.14;
        float t = fract(time * speed / rise + seed * 7.31);
        vec3 p = position;
        p.y += t * rise;
        p.x += sin(t * 37.0 + seed * 40.0) * 0.12 + (fract(seed * 13.0) - 0.5) * t * 0.5;
        p.z += cos(t * 29.0 + seed * 60.0) * 0.12 + 0.26 * t * rise / speed;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vA = (1.0 - t * 0.5) * smoothstep(0.5, 2.0, -mv.z) * exp(-max(-mv.z - 8.0, 0.0) * 0.035);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(scale * (0.02 + seed * seed * 0.07) * pow((10.33 - position.y) / (10.33 - p.y), 0.3333) / -mv.z, 1.5, 22.0);
      }`,
		fragmentShader: `varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float ring = smoothstep(1.0, 0.82, d) * (0.22 + smoothstep(0.45, 0.85, d));
        ring += smoothstep(0.28, 0.0, length(gl_PointCoord - vec2(0.36, 0.34)));
        gl_FragColor = vec4(0.82, 0.93, 0.96, ring * vA * 0.75);
        #include <colorspace_fragment>
      }`
	});
	const points = new THREE.Points(geometry, material);
	points.frustumCulled = false;
	points.renderOrder = 5;
	return { points, time, scale };
}
