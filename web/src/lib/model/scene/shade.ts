// Soft shade, computed from the model itself and not painted: an ambient-occlusion pass over the picture's depth,
// with a slight lift on convex edges so that plates, rims and rings catch the light, and a soft shadow on the floor
// under the craft. Both are illustration, like the studio light. Neither is recomputed while nothing moves.
import * as THREE from 'three';
import type { SceneData } from '../types.ts';
import type { Stage } from './stage.ts';

const QUAD = new THREE.PlaneGeometry(2, 2);
const EYE = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const VERTEX =
	'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

function pass(
	fragmentShader: string,
	uniforms: Record<string, THREE.IUniform>,
	extra: THREE.ShaderMaterialParameters = {}
) {
	const material = new THREE.ShaderMaterial({
		vertexShader: VERTEX,
		fragmentShader,
		uniforms,
		depthTest: false,
		depthWrite: false,
		...extra
	});
	const scene = new THREE.Scene();
	scene.add(new THREE.Mesh(QUAD, material));
	return {
		material,
		draw: (renderer: THREE.WebGLRenderer, target: THREE.WebGLRenderTarget | null) => {
			renderer.setRenderTarget(target);
			renderer.render(scene, EYE);
		}
	};
}

const occlusion = (samples: number) => /* glsl */ `
  uniform sampler2D depthMap;
  uniform mat4 projection, unprojection;
  uniform vec2 texel;
  uniform float radius;
  varying vec2 vUv;
  vec3 at(vec2 uv) {
    vec4 p = unprojection * vec4(uv * 2.0 - 1.0, texture2D(depthMap, uv).x * 2.0 - 1.0, 1.0);
    return p.xyz / p.w;
  }
  void main() {
    if (texture2D(depthMap, vUv).x >= 1.0) { gl_FragColor = vec4(0.5, 1.0, 0.0, 1.0); return; }
    vec3 p = at(vUv);
    vec3 l = at(vUv - vec2(texel.x, 0.0)), r = at(vUv + vec2(texel.x, 0.0));
    vec3 d = at(vUv - vec2(0.0, texel.y)), u = at(vUv + vec2(0.0, texel.y));
    vec3 dx = abs(r.z - p.z) < abs(p.z - l.z) ? r - p : p - l;
    vec3 dy = abs(u.z - p.z) < abs(p.z - d.z) ? u - p : p - d;
    vec3 n = normalize(cross(dx, dy));
    // The radius on screen, in texture coordinates, at this distance.
    vec4 edge = projection * vec4(p + vec3(radius, 0.0, 0.0), 1.0);
    float reach = clamp(abs(edge.x / edge.w * 0.5 + 0.5 - vUv.x), 3.0 * texel.x, 0.09);
    float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
    float shade = 0.0;
    for (int i = 0; i < ${samples}; i++) {
      float k = (float(i) + 0.5) / ${samples}.0;
      float a = turn + float(i) * 2.3999632;
      vec2 o = vec2(cos(a), sin(a) * texel.y / texel.x) * reach * k;
      vec3 v = at(vUv + o) - p;
      float far = length(v);
      shade += max(0.0, dot(n, v) / max(far, 1e-5) - 0.14) * (1.0 - smoothstep(radius * 0.8, radius * 2.0, far));
    }
    float open = 1.0 - clamp(shade / ${samples}.0 * 1.9, 0.0, 0.45);
    // A convex edge: this point stands nearer than the middle of its two neighbours.
    float pixel = length(r - l) * 0.5;
    vec2 two = texel * 2.0;
    float bendX = p.z - 0.5 * (at(vUv - vec2(two.x, 0.0)).z + at(vUv + vec2(two.x, 0.0)).z);
    float bendY = p.z - 0.5 * (at(vUv - vec2(0.0, two.y)).z + at(vUv + vec2(0.0, two.y)).z);
    float bend = max(bendX, bendY);
    float lift = smoothstep(pixel * 0.25, pixel * 1.6, bend) * (1.0 - smoothstep(radius * 0.3, radius, bend));
    gl_FragColor = vec4(open * (1.0 + 0.16 * lift) * 0.5, -p.z, 0.0, 1.0);
  }`;

// Averages neighbours that lie at about the same distance, then lays the result over the picture: 0.5 leaves a
// pixel as it was, less darkens it, more lifts it.
const LAY = /* glsl */ `
  uniform sampler2D shadeMap;
  uniform vec2 texel;
  uniform float radius;
  varying vec2 vUv;
  void main() {
    vec4 here = texture2D(shadeMap, vUv);
    float sum = 0.0, weight = 0.0;
    for (int x = -1; x <= 2; x++) for (int y = -1; y <= 2; y++) {
      vec4 s = texture2D(shadeMap, vUv + (vec2(float(x), float(y)) - 0.5) * texel);
      float w = 1.0 - smoothstep(radius * 0.3, radius, abs(s.g - here.g));
      sum += s.r * w;
      weight += w;
    }
    float k = weight > 0.0 ? sum / weight : here.r;
    if (abs(k - 0.5) < 0.004) discard;
    gl_FragColor = vec4(vec3(k), 1.0);
  }`;

export function createShade(stage: Stage) {
	const { renderer, scene, small } = stage;
	const radius = 0.26 * stage.hint ** 0.75;
	const depth = new THREE.WebGLRenderTarget(1, 1, {
		depthTexture: new THREE.DepthTexture(1, 1),
		minFilter: THREE.NearestFilter,
		magFilter: THREE.NearestFilter
	});
	const shaded = new THREE.WebGLRenderTarget(1, 1, {
		type: THREE.HalfFloatType,
		depthBuffer: false
	});
	const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
	const occlude = pass(occlusion(small ? 9 : 14), {
		depthMap: { value: depth.depthTexture },
		projection: { value: new THREE.Matrix4() },
		unprojection: { value: new THREE.Matrix4() },
		texel: { value: new THREE.Vector2() },
		radius: { value: radius }
	});
	const lay = pass(
		LAY,
		{
			shadeMap: { value: shaded.texture },
			texel: { value: new THREE.Vector2() },
			radius: { value: radius }
		},
		{
			transparent: true,
			blending: THREE.CustomBlending,
			blendSrc: THREE.DstColorFactor,
			blendDst: THREE.SrcColorFactor,
			blendSrcAlpha: THREE.ZeroFactor,
			blendDstAlpha: THREE.OneFactor
		}
	);
	const size = new THREE.Vector2();
	let seen = '';

	// Only solid things cast shade: what is seen through, lines and points are left out of the depth.
	function solidOnly(draw: () => void) {
		const hidden: THREE.Object3D[] = [];
		scene.traverseVisible((o) => {
			if (seeThrough(o)) hidden.push(o);
		});
		for (const o of hidden) o.visible = false;
		draw();
		for (const o of hidden) o.visible = true;
	}

	return {
		// Works out the shade for this camera, where it is not worked out already: one depth pass.
		prepare(camera: THREE.PerspectiveCamera) {
			renderer.getDrawingBufferSize(size);
			const [w, h] = [Math.ceil(size.x / 2), Math.ceil(size.y / 2)];
			const key = `${w} ${h} ${stage.version} ${camera.matrixWorld.elements.map((v) => v.toFixed(5))} ${camera.projectionMatrix.elements.map((v) => v.toFixed(5))}`;
			if (key !== seen) {
				seen = key;
				depth.setSize(w, h);
				shaded.setSize(w, h);
				const { background } = scene;
				scene.background = null;
				scene.overrideMaterial = depthOnly;
				solidOnly(() => {
					renderer.setRenderTarget(depth);
					renderer.clear();
					renderer.render(scene, camera);
				});
				scene.overrideMaterial = null;
				scene.background = background;
				occlude.material.uniforms.projection.value.copy(camera.projectionMatrix);
				occlude.material.uniforms.unprojection.value.copy(camera.projectionMatrixInverse);
				occlude.material.uniforms.texel.value.set(1 / w, 1 / h);
				occlude.draw(renderer, shaded);
				lay.material.uniforms.texel.value.set(1 / w, 1 / h);
				// The picture is drawn next, to the screen.
				renderer.setRenderTarget(null);
			}
		},
		// Call straight after the picture is drawn.
		lay() {
			const auto = renderer.autoClear;
			renderer.autoClear = false;
			lay.draw(renderer, null);
			renderer.autoClear = auto;
		},
		dispose() {
			QUAD.dispose();
			depth.depthTexture?.dispose();
			depth.dispose();
			shaded.dispose();
			depthOnly.dispose();
			occlude.material.dispose();
			lay.material.dispose();
		}
	};
}

/** What casts no shade: points, lines, and what is seen through. */
function seeThrough(o: THREE.Object3D): boolean {
	if (o instanceof THREE.Points || o instanceof THREE.Line) return true;
	return (
		o instanceof THREE.Mesh &&
		((o.material as THREE.Material).transparent || o.material instanceof THREE.ShadowMaterial)
	);
}

// The soft shadow under the craft: the model seen from below, darker the nearer a surface is to the floor, blurred.
export function createContactShadow(stage: Stage, data: SceneData) {
	const { renderer, scene, small, floor } = stage;
	const box = data.overall_box;
	const floorY = data.floor_y;
	const height = box.y[1] - floorY;
	const margin = 0.22 * Math.max(box.x[1] - box.x[0], box.z[1] - box.z[0], height * 0.5);
	const [x0, x1, z0, z1] = [
		box.x[0] - margin,
		box.x[1] + margin,
		box.z[0] - margin,
		box.z[1] + margin
	];
	const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
	const under = new THREE.OrthographicCamera(
		(x0 - x1) / 2,
		(x1 - x0) / 2,
		(z1 - z0) / 2,
		(z0 - z1) / 2,
		0,
		height
	);
	under.position.set(cx, floorY - 0.001, cz);
	under.up.set(0, 0, 1);
	under.lookAt(cx, floorY + 1, cz);
	under.updateMatrixWorld();
	const n = small ? 256 : 512;
	const [first, second] = [0, 1].map(
		() => new THREE.WebGLRenderTarget(n, n, { depthBuffer: true })
	);
	const near = new THREE.ShaderMaterial({
		side: THREE.DoubleSide,
		uniforms: { floorY: { value: floorY }, height: { value: height } },
		vertexShader:
			'varying float vY; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }',
		// A craft that hangs clear of the floor still leaves a faint shape under it.
		fragmentShader:
			'uniform float floorY, height; varying float vY; void main() { float k = clamp((vY - floorY) / height, 0.0, 1.0); gl_FragColor = vec4(mix(0.3, 1.0, pow(1.0 - k, 2.0)), 0.0, 0.0, 1.0); }'
	});
	const blur = pass(
		`uniform sampler2D map; uniform vec2 step; varying vec2 vUv;
    void main() {
      float sum = 0.0, weight = 0.0;
      for (int i = -8; i <= 8; i++) { float w = exp(-float(i * i) / 24.0); sum += texture2D(map, vUv + step * float(i)).r * w; weight += w; }
      gl_FragColor = vec4(sum / weight, 0.0, 0.0, 1.0);
    }`,
		{ map: { value: null }, step: { value: new THREE.Vector2() } }
	);
	const mesh = new THREE.Mesh(
		new THREE.PlaneGeometry(x1 - x0, z1 - z0),
		new THREE.ShaderMaterial({
			transparent: true,
			depthWrite: false,
			uniforms: {
				map: { value: first.texture },
				view: {
					value: new THREE.Matrix4().multiplyMatrices(
						under.projectionMatrix,
						under.matrixWorldInverse
					)
				},
				strength: { value: 0.62 }
			},
			vertexShader:
				'uniform mat4 view; varying vec4 vAt; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vAt = view * w; gl_Position = projectionMatrix * viewMatrix * w; }',
			fragmentShader:
				'uniform sampler2D map; uniform float strength; varying vec4 vAt; void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, texture2D(map, vAt.xy * 0.5 + 0.5).r * strength); }'
		})
	);
	mesh.rotation.x = -Math.PI / 2;
	mesh.position.set(cx, floorY + 0.004, cz);
	// The page dims the shadow on a pale ground through the material's opacity, as for any other.
	mesh.onBeforeRender = () => {
		mesh.material.uniforms.strength.value = 0.72 * mesh.material.opacity;
	};
	stage.studio.add(mesh);
	stage.shadow = mesh;
	let seen = -1;

	return {
		update() {
			// Whether it is shown or not: it is made in a frame of its own, never beside the others.
			if (seen === stage.version) return false;
			seen = stage.version;
			const shown = mesh.visible;
			const hidden: THREE.Object3D[] = [];
			scene.traverseVisible((o) => {
				if (o === floor || o === mesh || seeThrough(o)) hidden.push(o);
			});
			for (const o of hidden) o.visible = false;
			const { background } = scene;
			const colour = renderer.getClearColor(new THREE.Color());
			const alpha = renderer.getClearAlpha();
			scene.background = null;
			scene.overrideMaterial = near;
			renderer.setClearColor(0x000000, 1);
			renderer.setRenderTarget(first);
			renderer.clear();
			renderer.render(scene, under);
			scene.overrideMaterial = null;
			const passes = [
				[first, second, 3.4 / n, 0],
				[second, first, 0, 3.4 / n]
			] as const;
			for (const [from, to, x, y] of passes) {
				blur.material.uniforms.map.value = from.texture;
				blur.material.uniforms.step.value.set(x, y);
				blur.draw(renderer, to);
			}
			renderer.setRenderTarget(null);
			renderer.setClearColor(colour, alpha);
			scene.background = background;
			for (const o of hidden) o.visible = true;
			mesh.visible = shown;
			return true;
		},
		get stale() {
			return seen !== stage.version;
		},
		dispose() {
			first.dispose();
			second.dispose();
			near.dispose();
			blur.material.dispose();
			mesh.geometry.dispose();
			mesh.material.dispose();
		}
	};
}
