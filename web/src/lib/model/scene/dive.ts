// A craft on its dive, seen from outside: the water at the depth of the hour, the craft in it, its lamps.
// It holds no time: the page says the minute, and the scene draws it.
import * as THREE from 'three';
import type { Particles, SceneData } from '../types.ts';
import { waterAt } from '../water.ts';
import { buildCraft } from './craft.ts';
import { createMaterials } from './materials.ts';
import { createSea } from './sea.ts';
import { createStage } from './stage.ts';

export interface Moment {
	feet: number;
	lamps: 'off' | 'blink' | 'on';
	// The craft has landed and raised the floor.
	silt: boolean;
	// The deepest point of the dive: the floor stands this far down.
	full: number;
	particles: Particles;
	glimmer: boolean;
	// Rings of light run along the coral.
	rings: boolean;
}

export type View = 'out' | 'window' | 'cabin';

/** Where a label of the cabin stands on the picture, as shares of its width and height. */
export interface Label {
	text: string;
	x: number;
	y: number;
}

export interface Diver {
	show(moment: Moment): void;
	see(view: View): void;
	// Turns the eye inside, in degrees.
	look(yaw: number, pitch: number): void;
	// While the day plays, the water moves and a blinking lamp blinks.
	play(on: boolean): void;
	destroy(): void;
}

export interface DiverOptions {
	reducedMotion: boolean;
	small: boolean;
	onReady: () => void;
	onFail: () => void;
	onLabels?: (labels: Label[]) => void;
}

export function createDiver(container: HTMLElement, data: SceneData, options: DiverOptions): Diver {
	const world = data.scene!;
	const stage = createStage(data, options);
	const { renderer, scene, camera, controls } = stage;
	const materials = createMaterials(data);
	const craft = buildCraft(data, materials, renderer, stage.small);
	craft.mounts(null);
	scene.add(craft.group);
	// The studio's lights and floor are the craft view's: the sea has its own.
	stage.studio.visible = false;
	const sea = createSea(data, world, stage.small);
	scene.add(sea.group);

	const sky = new THREE.HemisphereLight('#a5cde2', '#14283a', 1);
	const sun = new THREE.DirectionalLight('#c4e2f2', 1);
	sun.position.set(3, 12, 8);
	// The faint edge by which the craft is found in the dark. It is illustration, and the page says so.
	const rim = new THREE.DirectionalLight('#7fa6c8', 1.4);
	rim.position.set(-6, 6, -10);
	const front = new THREE.DirectionalLight('#8fa9bd', 0.5);
	front.position.set(8, 2, 14);
	scene.add(sky, sun, rim, front);
	const water = new THREE.Color();
	const fog = new THREE.FogExp2(0x000000, 0.009);
	scene.background = water;
	scene.fog = fog;

	const canvas = renderer.domElement;
	canvas.setAttribute('aria-hidden', 'true');
	container.append(canvas);

	let moment: Moment = {
		feet: 0,
		lamps: 'off',
		silt: false,
		full: 1,
		particles: 'none',
		glimmer: false,
		rings: false
	};
	let view: View = 'out';
	const gaze = { yaw: 0, pitch: 0 };
	// The cabin: its own two small lamps, and the parts named as standing in it.
	const room = new THREE.Group();
	room.visible = false;
	scene.add(room);
	if (world.cabin) {
		const bulb = new THREE.PointLight('#e9d3b0', 0.9, 4, 1.4);
		bulb.position.set(...world.cabin.light);
		const fill = new THREE.PointLight('#6f8092', 0.35, 3, 1.2);
		fill.position.set(...world.cabin.eye);
		room.add(bulb, fill);
	}
	const lining = new THREE.MeshStandardMaterial({
		color: '#5c635e',
		roughness: 0.85,
		metalness: 0.1,
		side: THREE.DoubleSide
	});
	const skins = new Map(craft.meshes.map((mesh) => [mesh, mesh.material]));
	let playing = false;
	let grown = 0;
	let clock = 0;
	// The coral's rings run on for a while after a stop is reached, then rest where they are.
	let running = 0;
	let frame = 0;
	let previous = 0;
	let frames = 0;
	let moved = false;
	let size = '';
	// Which way the craft was last going: the flakes rise past a craft that sinks.
	let sinking = 1;
	let dead = false;

	function apply(dt: number) {
		const { colour, day } = waterAt(world.water, moment.feet);
		water.set(colour);
		fog.color.set(colour);
		const height = Math.max(0, (moment.full - moment.feet) * 0.3048);
		if (!moment.silt) grown = 0;
		else if (options.reducedMotion || !playing) grown = 1;
		else grown += (1 - grown) * (1 - Math.exp(-dt * 0.55));
		// Held still, blinking lamps show lit, save where there is living light to be seen by their being out.
		const dark = moment.glimmer && view === 'window';
		const blink = moment.lamps === 'blink' && (playing ? clock % 6 < 3 : !dark);
		sea.set({
			lit: moment.lamps === 'on' || blink,
			day,
			height,
			grown,
			particles: moment.particles,
			glimmer: moment.glimmer,
			rings: moment.rings,
			near: view === 'window',
			clock
		});
		sea.group.visible = view !== 'cabin';
		if (view === 'cabin') water.set('#0b0a09');
		scene.fog = view === 'cabin' ? null : fog;
		const outside = view === 'out';
		sky.intensity = view === 'cabin' ? 0 : outside ? 0.85 + 2 * day : 0.5 * day;
		sun.intensity = outside ? 0.25 + 2 * day : 0;
		rim.intensity = outside ? 1.8 : 0;
		front.intensity = outside ? 0.7 : 0;
		scene.environmentIntensity = 0.4 + 0.45 * day;
	}

	// What of the craft is seen from where: all of it outside, only the cabin's parts inside, none of
	// it through the window.
	function arrange() {
		craft.mounts(null);
		const inside = new Set(world.cabin?.parts ?? []);
		for (const mesh of craft.meshes) {
			const { part } = mesh.userData;
			if (view === 'cabin') mesh.visible = inside.has(part.id);
			mesh.material = view === 'cabin' && part.shape === 'sphere_slice' ? lining : skins.get(mesh)!;
		}
		craft.group.visible = view !== 'window';
		room.visible = view === 'cabin';
		controls.enabled = view === 'out';
		controls.enableDamping = view === 'out';
	}

	// The eye inside, turned as far as the reader has turned it.
	function aimInside() {
		const { clientWidth: width, clientHeight: height } = container;
		const cabin = view === 'cabin' ? world.cabin! : null;
		const eye = cabin ? new THREE.Vector3(...cabin.eye) : sea.eye!.at.clone();
		const forward = cabin ? new THREE.Vector3(...cabin.look).normalize() : sea.eye!.axis.clone();
		const up = new THREE.Vector3(0, 1, 0);
		const sideways = new THREE.Vector3().crossVectors(forward, up).normalize();
		forward
			.applyAxisAngle(sideways, THREE.MathUtils.degToRad(gaze.pitch))
			.applyAxisAngle(up, THREE.MathUtils.degToRad(-gaze.yaw));
		camera.clearViewOffset();
		// The round window on the page has this share of the lesser side as its radius.
		const half = Math.tan(THREE.MathUtils.degToRad(world.window?.half_angle ?? 34));
		const radius = Math.min(width, height) * 0.36;
		camera.fov = cabin
			? 72
			: THREE.MathUtils.clamp(
					THREE.MathUtils.radToDeg(2 * Math.atan((half * height) / (2 * radius))),
					20,
					120
				);
		camera.near = 0.03;
		camera.updateProjectionMatrix();
		camera.position.copy(eye);
		camera.lookAt(eye.clone().addScaledVector(forward, 0.8));
	}

	function place() {
		if (view === 'out') {
			camera.fov = 28;
			camera.near = 0.1;
			camera.updateProjectionMatrix();
			frameCraft();
		} else aimInside();
	}

	function labels() {
		if (!options.onLabels) return;
		if (view !== 'cabin') return options.onLabels([]);
		camera.updateMatrixWorld();
		options.onLabels(
			(world.cabin?.labels ?? []).flatMap(({ part, text }) => {
				const [mesh] = craft.meshesOf(part);
				if (!mesh) return [];
				const at = mesh.position.clone().project(camera);
				const seen = at.z < 1 && Math.abs(at.x) < 0.92 && Math.abs(at.y) < 0.92;
				return seen ? [{ text, x: (at.x + 1) / 2, y: (1 - at.y) / 2 }] : [];
			})
		);
	}

	// The craft stands in the free water: above the player, clear of the depth beside it.
	function frameCraft() {
		const { clientWidth: width, clientHeight: height } = container;
		if (!width || !height) return;
		const narrow = width < 700;
		const box = craft.box();
		// Where coral stands by the craft, a phone steps back too: the coral is what its stop shows.
		const beside = !narrow || !!world.coral;
		if (beside) box.expandByPoint(new THREE.Vector3(...world.view.include));
		const reserved = narrow ? height * 0.34 : height * 0.2;
		// An upright craft fills a phone from top to bottom: it stands lower and to the left, clear of
		// the depth, which takes the head's right corner.
		const upright = narrow && !world.coral && box.max.y - box.min.y > 1.5 * (box.max.x - box.min.x);
		const aside = upright ? width * 0.14 : 0;
		const lower = upright ? height * 0.1 : 0;
		camera.setViewOffset(width, height, aside, reserved / 2 - lower, width, height);
		stage.fly(stage.fit(box, world.view.dir, upright ? 1.4 : narrow ? 1.08 : 1.3), 0);
	}

	function sync() {
		const { clientWidth: width, clientHeight: height } = container;
		if (!width || !height || size === `${width} ${height}`) return false;
		size = `${width} ${height}`;
		stage.resize(width, height);
		return true;
	}

	function invalidate() {
		if (frame || dead || document.hidden) return;
		frame = requestAnimationFrame(draw);
		container.dataset.rest = 'false';
	}

	function draw(now: number) {
		frame = 0;
		const dt = previous ? Math.min(0.1, (now - previous) / 1000) : 0;
		previous = now;
		if (sync() && (!moved || view !== 'out')) place();
		const rings = moment.rings && running > 0 && !options.reducedMotion;
		if (rings) running -= dt || 1 / 60;
		if ((playing || rings) && !options.reducedMotion) clock += dt;
		if (playing && !options.reducedMotion) sea.drift(dt * 0.35 * sinking);
		const moving = view === 'out' && stage.step(dt || 1 / 60);
		apply(dt);
		renderer.render(scene, camera);
		container.dataset.frames = String(++frames);
		labels();
		if (frames === 1) options.onReady();
		if (playing || moving || (rings && running > 0)) return invalidate();
		previous = 0;
		container.dataset.rest = String(!frame);
	}

	controls.minDistance = 6 * stage.hint;
	controls.enableZoom = false;
	controls.addEventListener('change', invalidate);
	controls.addEventListener('start', () => (moved = true));
	const lost = (event: Event) => {
		event.preventDefault();
		options.onFail();
	};
	canvas.addEventListener('webglcontextlost', lost);
	document.addEventListener('visibilitychange', invalidate);
	const sized = new ResizeObserver(invalidate);
	sized.observe(container);
	invalidate();

	return {
		see(next) {
			if (next === view || (next === 'window' && !sea.eye) || (next === 'cabin' && !world.cabin))
				return;
			view = next;
			gaze.yaw = gaze.pitch = 0;
			moved = false;
			arrange();
			place();
			invalidate();
		},
		look(yaw, pitch) {
			if (view === 'out') return;
			const limit = view === 'window' ? (world.window?.look ?? 20) : 180;
			gaze.yaw = THREE.MathUtils.clamp(gaze.yaw + yaw, -limit, limit);
			gaze.pitch = THREE.MathUtils.clamp(
				gaze.pitch + pitch,
				-Math.min(limit, 40),
				Math.min(limit, 40)
			);
			aimInside();
			invalidate();
		},
		show(next) {
			if (next.feet !== moment.feet) sinking = next.feet > moment.feet ? 1 : -1;
			if (next.rings) running = 8;
			moment = next;
			invalidate();
		},
		play(on) {
			playing = on;
			invalidate();
		},
		destroy() {
			dead = true;
			cancelAnimationFrame(frame);
			sized.disconnect();
			document.removeEventListener('visibilitychange', invalidate);
			canvas.removeEventListener('webglcontextlost', lost);
			sea.dispose();
			lining.dispose();
			craft.dispose();
			materials.dispose();
			stage.dispose();
			canvas.remove();
		}
	};
}
