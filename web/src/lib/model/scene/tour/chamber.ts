// The chamber under the bow from inside: a steel ball with five round windows ahead and the sea through
// them, the foot of the ladder under its tube, the couch's slats, a camera at a window and the telephone.
// A source names each; their shapes and places are ours.
import type * as T from 'three';
import type { TourKit } from './kit.ts';

// The windows, in degrees either side of straight ahead, and how far they look up.
const TURNS = [-58, -29, 0, 29, 58];
const LIFT = 0.06;

export function createChamber(kit: TourKit, centre: T.Vector3) {
	const { three } = kit;
	const group = new three.Group();
	group.position.copy(centre);
	const ahead = TURNS.map((turn) => {
		const a = three.MathUtils.degToRad(turn);
		return new three.Vector3(Math.cos(a), LIFT, Math.sin(a)).normalize();
	});
	const uniforms = { time: { value: 0 }, ports: { value: ahead } };
	const shell = new three.Mesh(
		new three.SphereGeometry(0.66, 64, 48),
		new three.ShaderMaterial({
			side: three.BackSide,
			uniforms,
			vertexShader: `varying vec3 vD; void main() { vD = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
			fragmentShader: `uniform float time; uniform vec3 ports[5]; varying vec3 vD;
        void main() {
          vec3 d = normalize(vD);
          float near = 0.0;
          for (int i = 0; i < 5; i++) {
            float a = acos(clamp(dot(d, ports[i]), -1.0, 1.0));
            if (a < 0.19) near = 1.0 - a / 0.19;
            else if (a < 0.235) near = -1.0;
          }
          vec3 steel = vec3(0.2, 0.22, 0.22) * (0.55 + 0.45 * d.y) + 0.05;
          // Rows of rivets round the shell.
          float row = smoothstep(0.035, 0.0, abs(fract(d.y * 4.0) - 0.5) / 4.0);
          steel += row * 0.06 * step(0.5, fract(atan(d.z, d.x) * 14.0));
          vec3 sea = mix(vec3(0.02, 0.16, 0.26), vec3(0.28, 0.66, 0.74), smoothstep(-0.2, 0.3, d.y));
          float ripple = sin(d.z * 70.0 + time * 1.3) * sin(d.y * 90.0 - time);
          sea += max(ripple, 0.0) * 0.06 * smoothstep(-0.05, 0.15, d.y);
          vec3 colour = near > 0.0 ? sea * (0.75 + 0.25 * smoothstep(0.0, 0.3, near)) : near < 0.0 ? vec3(0.42, 0.36, 0.22) : steel;
          gl_FragColor = vec4(colour, 1.0);
          #include <colorspace_fragment>
        }`
		})
	);
	group.add(shell);

	const surfaces = new Map<string, T.MeshStandardMaterial>();
	const put = (geometry: T.BufferGeometry, color: string, metal = 0.2) => {
		const surface =
			surfaces.get(color) ??
			new three.MeshStandardMaterial({ color, metalness: metal, roughness: 0.55 });
		surfaces.set(color, surface);
		const mesh = new three.Mesh(geometry, surface);
		group.add(mesh);
		return mesh;
	};
	const bar = (
		from: [number, number, number],
		to: [number, number, number],
		r: number,
		c: string
	) => {
		const a = new three.Vector3(...from);
		const b = new three.Vector3(...to);
		const way = b.clone().sub(a);
		const mesh = put(new three.CylinderGeometry(r, r, way.length(), 10), c, 0.7);
		mesh.position.copy(a).addScaledVector(way, 0.5);
		mesh.quaternion.setFromUnitVectors(new three.Vector3(0, 1, 0), way.normalize());
		return mesh;
	};
	// The tube's mouth overhead, a little to port, and the ladder coming down out of it by the wall.
	const mouth = put(new three.TorusGeometry(0.17, 0.028, 10, 32), '#6e7678', 0.7);
	mouth.position.set(0.02, 0.6, -0.22);
	mouth.rotation.x = Math.PI / 2;
	const dark = put(new three.CircleGeometry(0.16, 32), '#05080a', 0);
	dark.position.set(0.02, 0.605, -0.22);
	dark.rotation.x = Math.PI / 2;
	// Its two sides, from above the mouth down to the floor, and the rungs between them.
	const top = [0.02, 0.66, -0.22] as const;
	const foot = [-0.02, -0.3, -0.48] as const;
	for (const x of [-0.09, 0.09]) {
		bar([top[0] + x, top[1], top[2]], [foot[0] + x, foot[1], foot[2]], 0.013, '#aeb6b9');
	}
	for (let i = 1; i < 7; i++) {
		const k = i / 7;
		const at = (n: number) => top[n] + (foot[n] - top[n]) * k;
		bar([at(0) - 0.09, at(1), at(2)], [at(0) + 0.09, at(1), at(2)], 0.01, '#aeb6b9');
	}
	// The slats of the couch.
	for (let i = 0; i < 8; i++) {
		const slat = put(new three.BoxGeometry(0.085, 0.018, 0.44), '#8c6238', 0.05);
		slat.position.set(-0.47 + i * 0.12, -0.262, 0);
	}
	// A film camera on its mount at a window: its body, two reels and the lens to the glass.
	const at = ahead[3].clone();
	const body = put(new three.BoxGeometry(0.13, 0.085, 0.075), '#20252a', 0.5);
	body.position.copy(at).multiplyScalar(0.47);
	body.lookAt(centre.clone().add(at));
	body.rotateY(Math.PI / 2);
	for (const k of [-0.035, 0.04]) {
		const reel = put(new three.CylinderGeometry(0.034, 0.034, 0.03, 16), '#3a4148', 0.6);
		reel.position
			.copy(at)
			.multiplyScalar(0.47 + k)
			.setY(at.y * 0.47 + 0.074);
		reel.rotation.x = Math.PI / 2;
		reel.rotation.z = -0.5;
	}
	bar(
		[at.x * 0.51, at.y * 0.51, at.z * 0.51],
		[at.x * 0.63, at.y * 0.63, at.z * 0.63],
		0.024,
		'#101316'
	);
	bar(
		[at.x * 0.47, at.y * 0.47 - 0.05, at.z * 0.47],
		[at.x * 0.55, -0.34, at.z * 0.55],
		0.012,
		'#8b9194'
	);
	// The telephone to the bridge: its box on the wall, the handset on its hook and the cord.
	const wall = new three.Vector3(0.26, 0.0, 0.53);
	const box = put(new three.BoxGeometry(0.11, 0.15, 0.05), '#7a2a22', 0.3);
	box.position.copy(wall);
	for (const up of [-0.055, 0.055]) {
		const cup = put(new three.CylinderGeometry(0.026, 0.03, 0.035, 14), '#14171a', 0.4);
		cup.position.set(wall.x, wall.y + up, wall.z - 0.06);
		cup.rotation.x = Math.PI / 2;
	}
	bar(
		[wall.x, wall.y - 0.055, wall.z + 0.065],
		[wall.x, wall.y + 0.055, wall.z + 0.065],
		0.012,
		'#14171a'
	);
	for (let i = 0; i < 9; i++) {
		const coil = put(new three.TorusGeometry(0.018, 0.004, 6, 14), '#14171a', 0.3);
		coil.position.set(wall.x - 0.012 * i, wall.y - 0.09 - 0.022 * i, wall.z - 0.05);
		coil.rotation.x = Math.PI / 2 - 0.4;
	}

	return {
		group,
		uniforms,
		dispose() {
			group.traverse((o) => (o as T.Mesh).geometry?.dispose());
			for (const one of surfaces.values()) one.dispose();
			(shell.material as T.Material).dispose();
		}
	};
}
