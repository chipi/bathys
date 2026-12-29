// Renderer, camera, the studio's lighting and the camera moves. A studio is drawn in code: a graded
// room with a few soft boxes, prefiltered for image-based lighting.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { Point, SceneData } from '../types.ts';

interface Room {
	top: string;
	horizon: string;
	ground: string;
	boxes: [string, number, Point, [number, number]][];
}

const DARK: Room = {
	top: '#9aa0a6',
	horizon: '#55585c',
	ground: '#34302c',
	boxes: [
		['#fff4e6', 5.5, [-6, 16, 14], [18, 8]],
		['#dfe9ff', 2.4, [20, 6, -8], [6, 18]],
		['#ffffff', 1.6, [-22, 3, -4], [4, 14]],
		['#ffffff', 1.1, [2, 20, -10], [20, 6]],
		['#e9ded0', 0.9, [3, -14, 12], [24, 10]]
	]
};
// The pale studio: light from all round and one soft key, on a plain ground.
const PALE: Room = {
	top: '#ffffff',
	horizon: '#c9c9c9',
	ground: '#8d8b88',
	boxes: [
		['#ffffff', 1.4, [-8, 14, 16], [20, 10]],
		['#ffffff', 0.8, [18, 6, 8], [8, 18]],
		['#ffffff', 0.7, [-20, 4, -8], [6, 16]]
	]
};

function environment(renderer: THREE.WebGLRenderer, { top, horizon, ground, boxes }: Room) {
	const scene = new THREE.Scene();
	const room = new THREE.Mesh(
		new THREE.SphereGeometry(40, 48, 24),
		new THREE.ShaderMaterial({
			side: THREE.BackSide,
			uniforms: {
				top: { value: new THREE.Color(top) },
				horizon: { value: new THREE.Color(horizon) },
				ground: { value: new THREE.Color(ground) }
			},
			vertexShader:
				'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
			fragmentShader: `uniform vec3 top, horizon, ground; varying vec3 vP;
				void main() { float h = normalize(vP).y;
				gl_FragColor = vec4(h > 0.0 ? mix(horizon, top, pow(h, 0.7)) : mix(horizon, ground, pow(-h, 0.4)), 1.0); }`
		})
	);
	scene.add(room);
	for (const [colour, strength, position, size] of boxes) {
		const panel = new THREE.Mesh(
			new THREE.PlaneGeometry(...size),
			new THREE.MeshBasicMaterial({
				color: new THREE.Color(colour).multiplyScalar(strength),
				side: THREE.DoubleSide
			})
		);
		panel.position.set(...position);
		panel.lookAt(0, 0, 0);
		scene.add(panel);
	}
	const pmrem = new THREE.PMREMGenerator(renderer);
	const target = pmrem.fromScene(scene, 0.02);
	pmrem.dispose();
	scene.traverse((o) => {
		if (!(o instanceof THREE.Mesh)) return;
		o.geometry.dispose();
		(o.material as THREE.Material).dispose();
	});
	return target;
}

export function createStage(data: SceneData, options: { small: boolean; reducedMotion: boolean }) {
	const { small, reducedMotion } = options;
	const renderer = new THREE.WebGLRenderer({
		antialias: true,
		alpha: true,
		powerPreference: 'high-performance'
	});
	let pixelRatio = Math.min(window.devicePixelRatio, small ? 1.5 : 2);
	renderer.setPixelRatio(pixelRatio);
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.setClearColor(0x000000, 0);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = small ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
	renderer.shadowMap.autoUpdate = false;
	const scene = new THREE.Scene();
	const studioRoom = environment(renderer, DARK);
	let paleRoom: ReturnType<typeof environment> | null = null;
	scene.environment = studioRoom.texture;

	const extent = Math.max(...Object.values(data.overall_box).map(([a, b]) => b - a));
	// The camera's limits were set on a craft about 18 m long; a smaller one scales them down.
	const hint = THREE.MathUtils.clamp(extent / 18, 0.08, 1);

	const studio = new THREE.Group();
	const key = new THREE.DirectionalLight('#fff0dd', 2.3);
	key.position.set(7, 15, 12);
	key.castShadow = true;
	key.shadow.mapSize.setScalar(small ? 1024 : 3072);
	const reach = Math.max(...Object.values(data.overall_box).flat().map(Math.abs)) * 1.75;
	Object.assign(key.shadow.camera, {
		left: -reach,
		right: reach,
		top: reach * 0.88,
		bottom: -reach * 0.88,
		near: 2,
		far: 50
	});
	key.shadow.bias = -0.0004;
	key.shadow.normalBias = 0.025;
	key.shadow.radius = 5;
	const rim = new THREE.DirectionalLight('#bcd4ff', 1.9);
	rim.position.set(-12, 7, -14);
	const floor = new THREE.Mesh(
		new THREE.PlaneGeometry(90, 90),
		new THREE.ShadowMaterial({ opacity: 0.34 })
	);
	floor.rotation.x = -Math.PI / 2;
	floor.position.y = data.floor_y;
	floor.receiveShadow = true;
	// Light thrown back up off the studio floor, so the underside reads.
	const bounce = new THREE.DirectionalLight('#c9bcae', 0.75);
	bounce.position.set(5, -9, 11);
	studio.add(key, rim, bounce, floor);
	scene.add(studio);

	const lights = [key, rim, bounce];
	const usual = lights.map((light) => [light.intensity, light.color.getHex()]);

	const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 600);
	const controls = new OrbitControls(camera, renderer.domElement);
	controls.enableDamping = true;
	controls.dampingFactor = 0.09;
	controls.autoRotateSpeed = 0.45;
	controls.enablePan = false;
	controls.maxDistance = 160 * hint;
	controls.minDistance = 1.2 * hint;

	let tween: {
		t: number;
		seconds: number;
		from: THREE.Vector3;
		to: THREE.Vector3;
		fromTarget: THREE.Vector3;
		toTarget: THREE.Vector3;
	} | null = null;
	const size = new THREE.Vector2(1, 1);

	const stage = {
		renderer,
		scene,
		camera,
		controls,
		floor,
		studio,
		small,
		hint,
		// The soft shadow under the craft, once it is made.
		shadow: null as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> | null,
		// Counts the changes to what stands where, for whatever is worked out once and kept.
		version: 0,
		get moving() {
			return !!tween;
		},
		// What stands where has changed: whatever is worked out once from it is stale.
		changed() {
			stage.version++;
		},
		/** The shape the camera sees, without touching the picture on the screen. */
		aim(width: number, height: number) {
			camera.aspect = width / height;
			camera.updateProjectionMatrix();
		},
		resize(width: number, height: number) {
			size.set(width, height);
			renderer.setSize(width, height, false);
			stage.aim(width, height);
		},
		// Gives up pixels, not content, when the machine cannot keep up.
		lower() {
			if (pixelRatio <= 1) return;
			pixelRatio = Math.max(1, pixelRatio - 0.5);
			renderer.setPixelRatio(pixelRatio);
			renderer.setSize(size.x, size.y, false);
		},
		setPale(background?: string) {
			if (background) {
				paleRoom ??= environment(renderer, PALE);
				scene.environment = paleRoom.texture;
				scene.background = new THREE.Color(background);
				key.intensity = 1.35;
				rim.intensity = 0.5;
				bounce.intensity = 0.55;
				lights.forEach((light) => light.color.set('#ffffff'));
			} else {
				scene.environment = studioRoom.texture;
				scene.background = null;
				lights.forEach((light, i) => {
					light.intensity = usual[i][0];
					light.color.setHex(usual[i][1]);
				});
			}
			floor.material.opacity = background ? 0.09 : 0.34;
			if (stage.shadow) stage.shadow.material.opacity = background ? 0.45 : 1;
		},
		/** The camera position that shows `box` from `dir`. */
		fit(box: THREE.Box3, dir: number[], margin = 1.08) {
			const d = new THREE.Vector3(dir[0], dir[1], dir[2]).normalize();
			const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), d);
			if (right.lengthSq() < 1e-6) right.set(1, 0, 0);
			right.normalize();
			const up = new THREE.Vector3().crossVectors(d, right);
			const centre = box.getCenter(new THREE.Vector3());
			const tanY = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
			const tanX = tanY * camera.aspect;
			let distance = 1 * hint;
			for (let i = 0; i < 8; i++) {
				const corner = new THREE.Vector3(
					i & 1 ? box.max.x : box.min.x,
					i & 2 ? box.max.y : box.min.y,
					i & 4 ? box.max.z : box.min.z
				).sub(centre);
				const depth = corner.dot(d);
				distance = Math.max(
					distance,
					depth + (Math.abs(corner.dot(right)) * margin) / tanX,
					depth + (Math.abs(corner.dot(up)) * margin) / tanY
				);
			}
			return { position: centre.clone().addScaledVector(d, distance), target: centre };
		},
		fly({ position, target }: { position: THREE.Vector3; target: THREE.Vector3 }, seconds = 0.9) {
			if (reducedMotion || seconds === 0) {
				camera.position.copy(position);
				controls.target.copy(target);
				controls.update();
				tween = null;
				return;
			}
			tween = {
				t: 0,
				seconds,
				from: camera.position.clone(),
				to: position.clone(),
				fromTarget: controls.target.clone(),
				toTarget: target.clone()
			};
		},
		/** Moves the camera on; true while the picture changes by itself. */
		step(dt: number): boolean {
			if (tween) {
				tween.t = Math.min(1, tween.t + dt / tween.seconds);
				const k = tween.t * tween.t * (3 - 2 * tween.t);
				// Swing round the target rather than cutting through it.
				const a = new THREE.Spherical().setFromVector3(tween.from.clone().sub(tween.fromTarget));
				const b = new THREE.Spherical().setFromVector3(tween.to.clone().sub(tween.toTarget));
				let turn = b.theta - a.theta;
				turn = Math.atan2(Math.sin(turn), Math.cos(turn));
				controls.target.lerpVectors(tween.fromTarget, tween.toTarget, k);
				camera.position
					.setFromSphericalCoords(
						THREE.MathUtils.lerp(a.radius, b.radius, k),
						THREE.MathUtils.lerp(a.phi, b.phi, k),
						a.theta + turn * k
					)
					.add(controls.target);
				if (tween.t === 1) tween = null;
			}
			return controls.update() || !!tween;
		},
		stopTween() {
			tween = null;
		},
		dispose() {
			controls.dispose();
			studioRoom.dispose();
			paleRoom?.dispose();
			floor.geometry.dispose();
			floor.material.dispose();
			key.shadow.map?.dispose();
			const lost = renderer.getContext().isContextLost();
			renderer.dispose();
			if (!lost) renderer.forceContextLoss();
		}
	};
	controls.addEventListener('start', () => {
		tween = null;
		controls.autoRotate = false;
	});
	return stage;
}

export type Stage = ReturnType<typeof createStage>;
