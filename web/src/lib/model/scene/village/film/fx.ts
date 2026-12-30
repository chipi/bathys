// What the film adds to the water: breath that follows a mouth, a torch's beam, the skin of the water in an
// opening, and the drops that run off a mask that has come up into air. All of it is set from the second.
import type * as THREE from 'three';
import type { Point } from '#lib/model/types.ts';
import type { Prop, Thing } from '#lib/site/film.ts';
import type { Kit } from './kit.ts';
import { BREATH, breaths, inAir, mouthOf, stateAt } from './timeline.ts';

const hash = (n: number) => {
	const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return s - Math.floor(s);
};

/** The bubbles of the breathers: each is born at the mouth and rises and drifts from where it was born. */
export function createBreath(
	kit: Kit,
	breathers: Thing[],
	air: [number, number, number, number, number][],
	streams: Prop[] = []
) {
	const room = Math.max(1, breathers.length * 3 + streams.length * 3) * BREATH.bubbles * 2;
	const position = new Float32Array(room * 3);
	const look = new Float32Array(room * 2);
	const geometry = new kit.BufferGeometry();
	geometry.setAttribute('position', new kit.BufferAttribute(position, 3));
	geometry.setAttribute('look', new kit.BufferAttribute(look, 2));
	const scale = { value: 600 };
	const material = new kit.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		uniforms: { scale },
		vertexShader: `attribute vec2 look; uniform float scale; varying float vA;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vA = look.y * smoothstep(0.25, 1.1, -mv.z) * exp(-max(-mv.z - 8.0, 0.0) * 0.035);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(scale * look.x / -mv.z, 1.5, 26.0);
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
	const points = new kit.Points(geometry, material);
	points.frustumCulled = false;
	points.renderOrder = 6;
	return {
		points,
		scale,
		set(t: number) {
			let at = 0;
			breathers.forEach((thing, who) => {
				for (const { born, n } of breaths(t, who + 1)) {
					if (born < thing.from || born > thing.to || t > thing.to || at >= room) continue;
					const mouth = mouthOf(stateAt(thing, born));
					if (inAir(air, mouth)) continue;
					const seed = hash(n * 3 + who);
					const age = t - born;
					const y = mouth[1] + age * (0.22 + seed * 0.14);
					const place: Point = [
						mouth[0] + Math.sin(age * 7 + seed * 40) * 0.04 + (hash(n) - 0.5) * age * 0.16,
						y,
						mouth[2] + Math.cos(age * 6 + seed * 60) * 0.04 + age * 0.12
					];
					// A bubble ends at the water's surface, under the sky or in a room.
					if (y > -0.15 || inAir(air, place)) continue;
					position.set(place, at * 3);
					look.set([0.015 + seed * seed * 0.055, Math.min(1, age * 8) * (1 - age / 10)], at * 2);
					at++;
				}
			});
			streams.forEach((stream, who) => {
				for (let n = 0; n < 40 && at < room; n++) {
					const seed = hash(n * 5 + who);
					const born = stream.from + seed * (stream.to - stream.from);
					const age = t - born;
					const y = stream.at[1] + age * (0.22 + hash(n) * 0.14);
					const place: Point = [
						stream.at[0] +
							(hash(n + 1) - 0.5) * stream.radius +
							Math.sin(age * 7 + seed * 40) * 0.04,
						y,
						stream.at[2] + (hash(n + 2) - 0.5) * stream.radius + age * 0.12
					];
					if (age < 0 || age > 4 || y > -0.15 || inAir(air, place)) continue;
					position.set(place, at * 3);
					look.set([0.015 + hash(n + 3) * 0.04, Math.min(1, age * 8) * (1 - age / 4)], at * 2);
					at++;
				}
			});
			geometry.setDrawRange(0, at);
			geometry.attributes.position.needsUpdate = true;
			geometry.attributes.look.needsUpdate = true;
		},
		dispose() {
			geometry.dispose();
			material.dispose();
		}
	};
}

/** A torch's beam: seen only because what drifts in the water throws its light back. */
export function createBeam(kit: Kit) {
	const length = 3.4;
	const geometry = new kit.ConeGeometry(0.5, length, 24, 8, true).translate(0, -length / 2, 0);
	const material = new kit.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		side: kit.DoubleSide,
		blending: kit.AdditiveBlending,
		uniforms: { length: { value: length } },
		vertexShader: `uniform float length; varying float vFar, vFace;
      varying vec3 vAt;
      void main() {
        vAt = position;
        vFar = -position.y / length;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFace = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
		fragmentShader: `varying float vFar, vFace;
      varying vec3 vAt;
      void main() {
        float a = pow(1.0 - vFar, 1.6) * pow(vFace, 3.0) * 0.16;
        // What drifts in the beam shows it.
        vec3 cell = floor(vAt * 22.0);
        float speck = step(0.985, fract(sin(dot(cell, vec3(12.9, 78.2, 37.7))) * 43758.5453));
        a += speck * (1.0 - vFar) * smoothstep(0.75, 0.2, length(fract(vAt * 22.0) - 0.5)) * 0.5;
        gl_FragColor = vec4(0.75, 0.93, 0.9, a);
        #include <colorspace_fragment>
      }`
	});
	const mesh = new kit.Mesh(geometry, material);
	mesh.renderOrder = 7;
	// The lamp's glass.
	const glass = new kit.Mesh(
		new kit.SphereGeometry(0.045, 8, 6),
		new kit.ShaderMaterial({
			vertexShader: `void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
			fragmentShader: `void main() { gl_FragColor = vec4(1.0, 0.96, 0.85, 1.0); }`
		})
	);
	mesh.add(glass);
	// The glare round it, which carries further than the beam.
	const glare = new kit.Mesh(
		new kit.SphereGeometry(0.22, 12, 8),
		new kit.ShaderMaterial({
			transparent: true,
			depthWrite: false,
			blending: kit.AdditiveBlending,
			vertexShader: `varying float vFace; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFace = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }`,
			fragmentShader: `varying float vFace; void main() { gl_FragColor = vec4(1.0, 0.9, 0.7, pow(vFace, 4.0) * 0.55); }`
		})
	);
	mesh.add(glare);
	return mesh;
}

/**
 * The open water standing in a hatch or a hangar's floor. From below it is a trembling mirror, save in the
 * round window the eye can see up through; from above, a thin moving skin.
 */
export function createSkin(kit: Kit, [x, y, z]: Point, radius: number, time: { value: number }) {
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

/** Water running off a mask just come up: drops and streaks before the eye for a few seconds. */
export function createDrops(kit: Kit) {
	const age = { value: 9 };
	const geometry = new kit.PlaneGeometry(2, 2);
	const material = new kit.ShaderMaterial({
		transparent: true,
		depthTest: false,
		depthWrite: false,
		uniforms: { age },
		vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
		fragmentShader: `uniform float age; varying vec2 vUv;
      float h(float n) { return fract(sin(n * 91.7) * 43758.5453); }
      void main() {
        float a = 0.0;
        // A sheet of water drawing off downward, then streaks and drops.
        float edge = 1.0 - age * 1.7 + 0.04 * sin(vUv.x * 23.0) + 0.02 * sin(vUv.x * 71.0);
        a += 0.3 * smoothstep(0.02, -0.02, vUv.y - edge) * smoothstep(-0.4, 0.0, vUv.y - edge) * (1.0 - smoothstep(0.0, 0.7, age));
        a += 0.35 * smoothstep(0.03, 0.0, abs(vUv.y - edge)) * (1.0 - smoothstep(0.3, 0.8, age));
        for (int i = 0; i < 26; i++) {
          float n = float(i);
          vec2 p = vec2(h(n), 1.1 - h(n + 3.0) - age * (0.1 + 0.3 * h(n + 7.0)));
          vec2 d = (vUv - p) * vec2(1.6, 1.0);
          d.y *= d.y > 0.0 ? 0.35 : 1.0;
          float r = 0.006 + 0.016 * h(n + 11.0);
          float drop = smoothstep(r, r * 0.6, length(d));
          a += drop * (0.12 + 0.5 * smoothstep(r * 0.55, r, length(d))) * (1.0 - smoothstep(1.2, 2.6, age));
        }
        gl_FragColor = vec4(0.78, 0.87, 0.9, clamp(a, 0.0, 0.6));
      }`
	});
	const mesh = new kit.Mesh(geometry, material);
	mesh.frustumCulled = false;
	mesh.renderOrder = 20;
	return { mesh, age };
}

/** The moving light the water under a dome throws up on its wall. */
export function createGleam(kit: Kit, [x, y, z]: Point, radius: number, time: { value: number }) {
	const high = 1.4;
	const material = new kit.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		side: kit.DoubleSide,
		blending: kit.AdditiveBlending,
		uniforms: { time },
		vertexShader: `varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
		fragmentShader: `uniform float time; varying vec3 vP;
      void main() {
        float a = atan(vP.z, vP.x) * 9.0;
        float w = sin(a + sin(vP.y * 7.0 - time * 1.4) * 2.0 + time) * sin(a * 0.7 - vP.y * 11.0 - time * 1.9 + sin(a * 0.3 + time));
        float low = 1.0 - smoothstep(-0.7, 0.7, vP.y);
        gl_FragColor = vec4(0.75, 0.95, 0.85, pow(max(w, 0.0), 3.0) * low * 0.3);
        #include <colorspace_fragment>
      }`
	});
	const mesh = new kit.Mesh(new kit.CylinderGeometry(radius, radius, high, 72, 1, true), material);
	mesh.position.set(x, y + high / 2, z);
	mesh.renderOrder = 5;
	return mesh;
}

/** Light falling through a hatch into the water under it. */
export function createShaft(kit: Kit, [x, y, z]: Point, radius: number) {
	const length = 1.9;
	const material = new kit.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		side: kit.DoubleSide,
		blending: kit.AdditiveBlending,
		vertexShader: `varying float vFar, vFace;
      void main() {
        vFar = 0.5 - position.y / ${length.toFixed(1)};
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFace = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
		fragmentShader: `varying float vFar, vFace;
      void main() {
        gl_FragColor = vec4(1.0, 0.82, 0.55, pow(1.0 - vFar, 1.3) * pow(vFace, 2.0) * 0.34);
        #include <colorspace_fragment>
      }`
	});
	const mesh = new kit.Mesh(
		new kit.CylinderGeometry(radius * 0.8, radius * 1.7, length, 32, 6, true),
		material
	);
	mesh.position.set(x, y - length / 2, z);
	mesh.renderOrder = 5;
	return mesh;
}

/**
 * A rock with a small soft coral on it, dull as all red things are down here, until a torch brings the
 * colour back: `lit` goes from 0 to 1.
 */
export function createBloom(kit: Kit, [x, y, z]: Point, radius: number) {
	const lit = { value: 0 };
	const surface = (dull: string, bright: string) =>
		new kit.ShaderMaterial({
			uniforms: {
				lit,
				dull: { value: new kit.Color(dull) },
				bright: { value: new kit.Color(bright) }
			},
			vertexShader: `varying vec3 vN; varying vec3 vP; void main() { vN = normalize(normalMatrix * normal); vP = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
			fragmentShader: `uniform float lit; uniform vec3 dull, bright; varying vec3 vN, vP;
        void main() {
          float round = 0.35 + 0.65 * abs(vN.z) + 0.15 * vN.y;
          float speck = 0.85 + 0.3 * fract(sin(dot(floor(vP * 38.0), vec3(12.9, 78.2, 37.7))) * 43758.5453);
          gl_FragColor = vec4(mix(dull, bright, lit) * round * speck, 1.0);
          #include <colorspace_fragment>
        }`
		});
	const merged = (parts: THREE.BufferGeometry[]) => {
		const whole = kit.mergeGeometries(parts);
		for (const one of parts) one.dispose();
		return whole;
	};
	// A lump of old reef rock, half sunk in the sand.
	const rock = new kit.SphereGeometry(radius, 18, 12);
	const at = rock.attributes.position;
	for (let i = 0; i < at.count; i++) {
		const [px, py, pz] = [at.getX(i), at.getY(i), at.getZ(i)];
		const rough =
			1 + 0.18 * Math.sin(px * 23 + pz * 17) + 0.14 * Math.sin(py * 31 + px * 11 + pz * 29);
		at.setXYZ(i, px * rough * 1.25, py * rough * 0.62, pz * rough);
	}
	rock.computeVertexNormals();
	const top = radius * 0.55;
	const stems: THREE.BufferGeometry[] = [];
	const heads: THREE.BufferGeometry[] = [];
	const stem = (from: THREE.Vector3, to: THREE.Vector3, thick: number) => {
		const way = to.clone().sub(from);
		const one = new kit.CylinderGeometry(thick * 0.65, thick, way.length(), 6).translate(
			0,
			way.length() / 2,
			0
		);
		one.applyQuaternion(
			new kit.Quaternion().setFromUnitVectors(new kit.Vector3(0, 1, 0), way.normalize())
		);
		stems.push(one.translate(from.x, from.y, from.z).toNonIndexed());
	};
	const foot = new kit.Vector3(0, top * 0.8, 0);
	const fork = new kit.Vector3(0.02, top + radius * 0.45, 0);
	stem(foot, fork, radius * 0.11);
	for (let arm = 0; arm < 7; arm++) {
		const a = arm * 0.9 + hash(arm);
		const out = radius * (0.25 + 0.35 * hash(arm + 7));
		const tip = new kit.Vector3(
			Math.cos(a) * out,
			fork.y + radius * (0.15 + 0.6 * hash(arm + 13)),
			Math.sin(a) * out
		);
		stem(fork, tip, radius * 0.05);
		for (let bud = 0; bud < 7; bud++) {
			const n = arm * 7 + bud;
			heads.push(
				new kit.SphereGeometry(radius * (0.05 + 0.05 * hash(n + 5)), 6, 4)
					.translate(
						tip.x + (hash(n + 1) - 0.5) * radius * 0.28,
						tip.y + (hash(n + 2) - 0.5) * radius * 0.24,
						tip.z + (hash(n + 3) - 0.5) * radius * 0.28
					)
					.toNonIndexed()
			);
		}
	}
	const group = new kit.Group();
	group.add(
		new kit.Mesh(rock, surface('#0d1b2b', '#6b5a4a')),
		new kit.Mesh(merged(stems), surface('#1a2a3c', '#e6c9bd')),
		new kit.Mesh(merged(heads), surface('#0c1626', '#d8303a'))
	);
	group.position.set(x, y, z);
	return { mesh: group, lit };
}
