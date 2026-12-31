// The skin of the water standing in an opening, in the walk and in the films.
import type { Point } from '#lib/model/types.ts';
import type { Kit } from './film/kit.ts';

/**
 * The open water standing in a hatch or a hangar's floor. From below it is a trembling mirror, save in the
 * round window the eye can see up through; from above, a thin moving skin.
 */
export function createSkin(
	kit: Pick<Kit, 'CircleGeometry' | 'ShaderMaterial' | 'DoubleSide' | 'Mesh' | 'Vector3'>,
	[x, y, z]: Point,
	radius: number,
	time: { value: number }
) {
	const geometry = new kit.CircleGeometry(radius, 48).rotateX(-Math.PI / 2);
	const material = new kit.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		side: kit.DoubleSide,
		uniforms: { time, radius: { value: radius }, middle: { value: new kit.Vector3(x, y, z) } },
		vertexShader: `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
		fragmentShader: `uniform float time, radius; uniform vec3 middle; varying vec3 vW;
      float wave(vec2 p) { return sin(p.x * 5.3 + time * 1.9 + sin(p.y * 3.1 - time)) * sin(p.y * 4.7 - time * 1.5 + sin(p.x * 2.3)); }
      void main() {
        float a = wave(vW.xz) + 0.6 * wave(vW.zx * 2.1 + 3.0);
        vec3 ray = normalize(vW - cameraPosition);
        float edge = smoothstep(radius - 0.07, radius, length(vW.xz - middle.xz));
        vec4 c;
        if (cameraPosition.y < middle.y) {
          float through = smoothstep(0.66, 0.8, abs(ray.y) + a * 0.07);
          vec3 mirror = vec3(0.006, 0.04, 0.055) + vec3(0.14, 0.17, 0.13) * pow(max(a * 0.62, 0.0), 3.0);
          vec3 lit = vec3(0.62, 0.52, 0.32);
          c = vec4(mix(mirror, lit, through), mix(0.88, 0.16 + 0.12 * abs(a), through));
        } else {
          float glint = pow(max(a * 0.66, 0.0), 6.0);
          c = vec4(vec3(0.02, 0.12, 0.16) + glint * vec3(0.9, 0.8, 0.55), 0.5 + 0.4 * glint + 0.25 * (1.0 - abs(ray.y)));
        }
        gl_FragColor = vec4(mix(c.rgb, vec3(0.55, 0.62, 0.6), edge), max(c.a, edge * 0.8));
        #include <colorspace_fragment>
      }`
	});
	const mesh = new kit.Mesh(geometry, material);
	mesh.position.set(x, y, z);
	mesh.renderOrder = 3;
	return mesh;
}
