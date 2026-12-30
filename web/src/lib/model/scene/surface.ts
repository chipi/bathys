// The sea's surface round a ship: a flat sheet at the waterline, seen through from above and below,
// fading out before its edge. It casts no shade and takes none.
import * as THREE from 'three';
import type { SceneData, Water } from '../types.ts';

export function createSurface({ level, colour }: Water, box: SceneData['overall_box']) {
	const radius = 1.1 * (box.x[1] - box.x[0]);
	const geometry = new THREE.CircleGeometry(radius, 64);
	const material = new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		side: THREE.DoubleSide,
		uniforms: { colour: { value: new THREE.Color(colour) }, radius: { value: radius } },
		vertexShader:
			'varying vec3 vAt; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vAt = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
		// Short ripples of two crossing waves, worked out from the place, so that nothing is fetched.
		fragmentShader: `uniform vec3 colour; uniform float radius; varying vec3 vAt;
			void main() {
				float far = length(vAt.xz) / radius;
				float wave = sin(vAt.x * 2.1 + sin(vAt.z * 0.9) * 1.7) * sin(vAt.z * 2.9 + sin(vAt.x * 0.7) * 1.3);
				float fade = 1.0 - smoothstep(0.35, 1.0, far);
				gl_FragColor = vec4(colour * (1.0 + 0.22 * wave), 0.58 * fade);
				#include <colorspace_fragment>
			}`
	});
	const mesh = new THREE.Mesh(geometry, material);
	mesh.rotation.x = -Math.PI / 2;
	mesh.position.set((box.x[0] + box.x[1]) / 2, level, 0);
	mesh.renderOrder = 1;
	return {
		mesh,
		dispose() {
			geometry.dispose();
			material.dispose();
		}
	};
}
