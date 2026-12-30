// A site walked round: its buildings, its reef and the sea about them, and a craft that stands in it drawn
// from the craft's own model. It is reached by a dynamic import from the viewer, so no craft's page carries it.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SiteData, SitePart, SiteStop } from '#lib/site/types.ts';
import type { SceneData, ScenePart } from '../../types.ts';
import { buildCraft } from '../craft.ts';
import { createMaterials } from '../materials.ts';
import { animals } from './fauna.ts';
import { bubbles, figures } from './life.ts';
import { corals, ground as groundOf, reefMesh } from './reef.ts';
import { shapesOf } from './shapes.ts';
import { createWater } from './water.ts';

/** Where a building's name stands on the picture, as shares of its width and height. */
export interface Label {
	text: string;
	x: number;
	y: number;
}

export interface Visit {
	go(stop: string): void;
	// Whether the water and what lives in it move.
	move(on: boolean): void;
	// Turns and draws the eye nearer or further, for keys and buttons.
	nudge(yaw: number, pitch: number, closer: number): void;
	destroy(): void;
}

export interface VisitOptions {
	reducedMotion: boolean;
	small: boolean;
	onReady: () => void;
	onFail: () => void;
	onLabels?: (labels: Label[]) => void;
}

function glowTexture() {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 64;
	const g = canvas.getContext('2d')!;
	const fall = g.createRadialGradient(32, 32, 0, 32, 32, 32);
	fall.addColorStop(0, 'rgba(255,255,255,1)');
	fall.addColorStop(0.4, 'rgba(255,255,255,0.35)');
	fall.addColorStop(1, 'rgba(255,255,255,0)');
	g.fillStyle = fall;
	g.fillRect(0, 0, 64, 64);
	return new THREE.CanvasTexture(canvas);
}

// Parts gathered into one mesh for each group, lid and finish: few draw calls for a thousand pieces.
function buildings(data: SiteData, materials: ReturnType<typeof createMaterials>) {
	const found = new Map<string, { part: SitePart; geometries: THREE.BufferGeometry[] }>();
	for (const part of data.parts) {
		const key = `${part.group}|${part.layer ?? ''}|${part.finish}`;
		const held = found.get(key) ?? { part, geometries: [] };
		found.set(key, held);
		for (const source of shapesOf(part)) {
			const geometry = source.index ? source.toNonIndexed() : source;
			for (const name of Object.keys(geometry.attributes)) {
				if (name !== 'position' && name !== 'normal') geometry.deleteAttribute(name);
			}
			geometry.clearGroups();
			geometry.setAttribute('aCraft', geometry.attributes.position.clone());
			held.geometries.push(geometry);
		}
	}
	return [...found.values()].map(({ part, geometries }) => {
		const geometry = mergeGeometries(geometries);
		for (const one of geometries) one.dispose();
		const material = materials.get(part as unknown as ScenePart);
		const glow = data.glow[part.finish];
		if (glow)
			Object.assign(material, { emissive: material.color.clone(), emissiveIntensity: glow });
		// Paint in shadow takes the dusk's blue, and does not turn a flat green.
		else material.emissive.set('#07173e');
		const mesh = new THREE.Mesh(geometry, material);
		mesh.userData = { group: part.group, layer: part.layer };
		if (material.transparent) mesh.renderOrder = 3;
		return mesh;
	});
}

// The saucer as its model has it, its pieces gathered by surface. Nothing of the model is changed.
function saucer(model: SceneData, leave: string[], renderer: THREE.WebGLRenderer, small: boolean) {
	const materials = createMaterials(model);
	const craft = buildCraft(model, materials, renderer, small);
	craft.mounts(null);
	// Its small fittings are kept apart, and drawn only from close by.
	const by = new Map<THREE.Material, THREE.BufferGeometry[]>();
	const little = new Map<THREE.Material, THREE.BufferGeometry[]>();
	const loose: THREE.Object3D[] = [];
	craft.group.updateMatrixWorld(true);
	for (const mesh of craft.meshes) {
		if (!mesh.visible || leave.includes(mesh.userData.part.id)) continue;
		const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
		for (const name of Object.keys(geometry.attributes)) {
			if (!['position', 'normal', 'aCraft'].includes(name)) geometry.deleteAttribute(name);
		}
		geometry.clearGroups();
		geometry.computeBoundingSphere();
		const into = geometry.boundingSphere!.radius < 0.3 ? little : by;
		into.set(mesh.material, [...(into.get(mesh.material) ?? []), geometry]);
		for (const child of mesh.children) {
			const own = child.clone();
			child.matrixWorld.decompose(own.position, own.quaternion, own.scale);
			loose.push(own);
		}
	}
	const group = new THREE.Group();
	const fine = new THREE.Group();
	for (const [into, held] of [
		[group, by],
		[fine, little]
	] as const) {
		for (const [material, geometries] of held) {
			into.add(new THREE.Mesh(mergeGeometries(geometries), material));
			for (const one of geometries) one.dispose();
		}
	}
	if (loose.length) fine.add(...loose);
	group.add(fine);
	return {
		group,
		fine,
		dispose() {
			craft.dispose();
			materials.dispose();
		}
	};
}

export function createVisit(
	container: HTMLElement,
	data: SiteData,
	craft: SceneData | null,
	options: VisitOptions
): Visit {
	const { small, reducedMotion } = options;
	const renderer = new THREE.WebGLRenderer({
		antialias: true,
		powerPreference: 'high-performance'
	});
	let pixelRatio = Math.min(window.devicePixelRatio, small ? 1.5 : 2);
	renderer.setPixelRatio(pixelRatio);
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(50, 1, 0.08, 400);
	const canvas = renderer.domElement;
	canvas.setAttribute('aria-hidden', 'true');
	container.append(canvas);

	// The wheel scrolls the page; a pinch, or the wheel with Control held, comes nearer. The buttons too.
	const wheel = (event: WheelEvent) => {
		if (!event.ctrlKey && !event.metaKey) event.stopImmediatePropagation();
	};
	container.addEventListener('wheel', wheel, { capture: true });
	const controls = new OrbitControls(camera, canvas);
	controls.enableDamping = !reducedMotion;
	controls.dampingFactor = 0.09;
	controls.minDistance = 0.6;
	controls.maxDistance = 75;

	const water = createWater(data.water, small);
	scene.fog = water.fog;
	scene.add(water.group);
	// Evening: a low sun from the sea side, the water's own light, and the lamps of the village.
	const above = new THREE.HemisphereLight('#8aa6ee', '#141a3c', 1);
	// The last of the day, from high over the open sea to the west.
	const sun = new THREE.DirectionalLight('#a9c4f2', 1);
	sun.position.set(-18, 30, 8);
	scene.add(above, sun);
	for (const { at, colour, intensity, reach } of data.lights) {
		const light = new THREE.PointLight(colour, intensity, reach, 1.6);
		light.position.set(...at);
		scene.add(light);
	}

	// A soft glow where a lamp or a lit window shows through the water.
	const halo = glowTexture();
	for (const { at, colour, reach } of data.lights) {
		const glow = new THREE.Sprite(
			new THREE.SpriteMaterial({
				map: halo,
				color: colour,
				opacity: 0.26,
				blending: THREE.AdditiveBlending,
				depthWrite: false,
				transparent: true
			})
		);
		glow.position.set(...at);
		glow.scale.setScalar(Math.min(6, reach * 0.42));
		glow.renderOrder = 4;
		scene.add(glow);
	}

	const materials = createMaterials({
		finishes: data.finishes,
		colours: {},
		parts: []
	} as unknown as SceneData);
	const built = buildings(data, materials);
	scene.add(...built);
	const surface = groundOf(data.reef, small);
	const bed = reefMesh(data.reef, data.lights, surface);
	scene.add(bed);
	const people = figures(data.figures);
	for (const group of people.values()) scene.add(group);
	const craftMade = craft && saucer(craft, data.saucer.leave ?? [], renderer, small);
	if (craftMade) {
		craftMade.group.position.set(...data.saucer.position);
		craftMade.group.rotation.y = data.saucer.turn;
		scene.add(craftMade.group);
	}

	let alive: ReturnType<typeof animals> | undefined;
	let air: ReturnType<typeof bubbles> | undefined;
	let stop: SiteStop = data.stops[0];
	let moving = !reducedMotion;
	let seen = true;
	let dead = false;
	let frame = 0;
	let previous = 0;
	let clock = 0;
	let frames = 0;
	let slow = 0;
	let size = '';
	let turned = false;
	let flight: {
		t: number;
		eye: THREE.Vector3;
		look: THREE.Vector3;
		from: THREE.Vector3;
		at: THREE.Vector3;
	} | null = null;

	function hide(layers: string[] = []) {
		for (const mesh of built) mesh.visible = !layers.includes(mesh.userData.layer);
		// Figures stay, whatever is taken off round them.
	}

	// Narrow pictures see wider, so that a house still fits a phone held upright.
	function lens() {
		const aspect = camera.aspect;
		const across = THREE.MathUtils.degToRad((aspect < 1 ? 52 : 70) + (stop.wide ? 22 : 0));
		camera.fov = THREE.MathUtils.clamp(
			THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(across / 2) / aspect)),
			34,
			78
		);
		camera.updateProjectionMatrix();
	}

	function go(id: string, fly = true) {
		const next = data.stops.find((one) => one.id === id);
		if (!next) return;
		stop = next;
		turned = false;
		hide(stop.hide ?? []);
		lens();
		// A phone held upright is composed for on its own, where the stop says how.
		const narrow = container.clientWidth < container.clientHeight;
		const eye = new THREE.Vector3(...((narrow && stop.eye_narrow) || stop.eye));
		const look = new THREE.Vector3(...((narrow && stop.look_narrow) || stop.look));
		if (!fly || reducedMotion) {
			camera.position.copy(eye);
			controls.target.copy(look);
			flight = null;
			controls.update();
		} else flight = { t: 0, eye, look, from: camera.position.clone(), at: controls.target.clone() };
		invalidate();
	}

	// The eye stays in the water, and near the village.
	function hold() {
		const t = controls.target;
		const before = t.clone();
		t.set(
			THREE.MathUtils.clamp(t.x, -30, 32),
			THREE.MathUtils.clamp(t.y, -55, -1.5),
			THREE.MathUtils.clamp(t.z, -30, 30)
		);
		camera.position.add(t.clone().sub(before));
		camera.position.y = Math.min(camera.position.y, -0.5);
	}

	function sync() {
		const { clientWidth: width, clientHeight: height } = container;
		if (!width || !height || size === `${width} ${height}`) return;
		size = `${width} ${height}`;
		renderer.setSize(width, height, false);
		camera.aspect = width / height;
		lens();
	}

	function labels() {
		if (!options.onLabels) return;
		if (turned || flight || !['village', 'arrive'].includes(stop.id)) return options.onLabels([]);
		camera.updateMatrixWorld();
		options.onLabels(
			data.places.flatMap(({ name, at }) => {
				const p = new THREE.Vector3(...at).project(camera);
				const inside = p.z < 1 && Math.abs(p.x) < 0.86 && Math.abs(p.y) < 0.8;
				return inside ? [{ text: name, x: (p.x + 1) / 2, y: (1 - p.y) / 2 }] : [];
			})
		);
	}

	function invalidate() {
		if (frame || dead || !seen || document.hidden) return;
		frame = requestAnimationFrame(draw);
		container.dataset.rest = 'false';
	}

	function draw(now: number) {
		frame = 0;
		const dt = previous ? Math.min(0.1, (now - previous) / 1000) : 0;
		previous = now;
		sync();
		if (flight) {
			flight.t = Math.min(1, flight.t + dt / 2.6);
			const k = flight.t * flight.t * (3 - 2 * flight.t);
			camera.position.lerpVectors(flight.from, flight.eye, k);
			controls.target.lerpVectors(flight.at, flight.look, k);
			if (flight.t === 1) flight = null;
		}
		const turning = controls.update();
		if (!flight) hold();
		camera.lookAt(controls.target);
		if (moving) clock += dt;
		water.time.value = clock;
		if (air) air.time.value = clock;
		if (moving) alive?.move(clock);
		if (craftMade) {
			// It stands inside the hangar: from far off none of it is seen.
			const away = camera.position.distanceTo(craftMade.group.position);
			craftMade.group.visible = away < 13;
			craftMade.fine.visible = away < 7.5;
		}
		const day = water.from(camera.position);
		above.intensity = 0.65 + 3.2 * day;
		sun.intensity = 0.25 + 2.8 * day;
		const points = renderer.domElement.height * 0.9;
		water.scale.value = points;
		if (air) air.scale.value = points;
		renderer.render(scene, camera);
		container.dataset.frames = String(++frames);
		container.dataset.calls = String(renderer.info.render.calls);
		container.dataset.triangles = String(renderer.info.render.triangles);
		labels();
		if (frames === 1) {
			options.onReady();
			// The second stage: what lives here, once the village stands on the screen.
			setTimeout(populate, 30);
		}
		// A machine that cannot keep up gives up pixels, not content.
		if (moving && dt > 0.045 && frames > 30) slow++;
		else slow = Math.max(0, slow - 1);
		if (slow > 40 && pixelRatio > 1) {
			pixelRatio = Math.max(1, pixelRatio - 0.5);
			renderer.setPixelRatio(pixelRatio);
			size = '';
			slow = 0;
		}
		if (moving || flight || turning) return invalidate();
		previous = 0;
		container.dataset.rest = String(!frame);
	}

	function populate() {
		if (dead) return;
		scene.add(corals(data.reef, data.lights, surface, small, bed.geometry));
		alive = animals(data.life, small, surface);
		scene.add(alive.group);
		air = bubbles(data.bubbles);
		scene.add(air.points);
		// Every triangle of the scene, so that no view a reader turns to can pass the limit.
		let total = 0;
		scene.traverse((o) => {
			const drawn = o as THREE.InstancedMesh;
			const shape = drawn.isMesh ? drawn.geometry : null;
			if (!shape) return;
			const count = shape.index ? shape.index.count : shape.attributes.position.count;
			total += (count / 3) * (drawn.isInstancedMesh ? drawn.count : 1);
		});
		container.dataset.total = String(Math.round(total));
		container.dataset.full = 'true';
		invalidate();
	}

	controls.addEventListener('change', invalidate);
	controls.addEventListener('start', () => {
		turned = true;
		flight = null;
	});
	const lost = (event: Event) => {
		event.preventDefault();
		options.onFail();
	};
	canvas.addEventListener('webglcontextlost', lost);
	document.addEventListener('visibilitychange', invalidate);
	const sized = new ResizeObserver(invalidate);
	sized.observe(container);
	const watched = new IntersectionObserver(([entry]) => {
		seen = entry.isIntersecting;
		previous = 0;
		invalidate();
	});
	watched.observe(container);
	sync();
	go(stop.id, false);

	return {
		go: (id) => go(id),
		move(on) {
			moving = on;
			invalidate();
		},
		nudge(yaw, pitch, closer) {
			turned = true;
			flight = null;
			const offset = camera.position.clone().sub(controls.target);
			const round = new THREE.Spherical().setFromVector3(offset);
			round.theta += yaw;
			round.phi = THREE.MathUtils.clamp(round.phi + pitch, 0.15, Math.PI - 0.15);
			round.radius = THREE.MathUtils.clamp(
				round.radius * closer,
				controls.minDistance,
				controls.maxDistance
			);
			camera.position.setFromSpherical(round).add(controls.target);
			invalidate();
		},
		destroy() {
			dead = true;
			cancelAnimationFrame(frame);
			sized.disconnect();
			watched.disconnect();
			container.removeEventListener('wheel', wheel, { capture: true });
			document.removeEventListener('visibilitychange', invalidate);
			canvas.removeEventListener('webglcontextlost', lost);
			controls.dispose();
			craftMade?.dispose();
			halo.dispose();
			materials.dispose();
			scene.traverse((o) => {
				const drawn = o as THREE.Mesh;
				drawn.geometry?.dispose();
				const material = drawn.material as THREE.Material | THREE.Material[] | undefined;
				if (Array.isArray(material)) material.forEach((one) => one.dispose());
				else material?.dispose();
			});
			const gone = renderer.getContext().isContextLost();
			renderer.dispose();
			if (!gone) renderer.forceContextLoss();
			canvas.remove();
		}
	};
}
