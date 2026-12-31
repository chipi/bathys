// A craft on its dive, seen from outside: the water at the depth of the hour, the craft in it, its lamps.
// It holds no time: the page says the minute, and the scene draws it.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Particles, SceneData } from '../types.ts';
import { createAbyss, type Abyss } from './abyss/index.ts';
import type { Placed } from './abyss/ground.ts';
import { createLight, DARK } from './abyss/light.ts';
import { noise, seeded, step } from './abyss/noise.ts';
import { shrimp, tinted } from './abyss/shapes.ts';
import { sparks } from './abyss/water.ts';
import type { Trench } from './dsc/index.ts';
import type { Kit } from './dsc/kit.ts';
import type { createPlain } from './plain/index.ts';
import type { createRift } from './rift/index.ts';
import { kit as riftKit } from './rift/kit.ts';
import { floorOf } from '../floors.ts';
import { waterAt } from '../water.ts';
import { buildCraft } from './craft.ts';
import { createMaterials } from './materials.ts';
import { createSea, glowTexture, lampsOf } from './sea.ts';
import { createStage } from './stage.ts';
import type { Walk } from './walk/index.ts';
import { kit } from './walk/kit.ts';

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
	// The shot is let go.
	shot?: boolean;
	// The stop the day stands at or has left, the one it goes to, and how far of the way it is.
	stop: string;
	next: string;
	k: number;
}

// How long the water moves on after a stop is reached or the picture is touched, in milliseconds.
const ALIVE = 12_000;

// What a floor fetched apart from the viewer is built with: it may not load Three.js of its own.
const trenchKit: Kit = {
	THREE: {
		AdditiveBlending: THREE.AdditiveBlending,
		BufferAttribute: THREE.BufferAttribute,
		BufferGeometry: THREE.BufferGeometry,
		CanvasTexture: THREE.CanvasTexture,
		CircleGeometry: THREE.CircleGeometry,
		Color: THREE.Color,
		ConeGeometry: THREE.ConeGeometry,
		DepthTexture: THREE.DepthTexture,
		Float32BufferAttribute: THREE.Float32BufferAttribute,
		FramebufferTexture: THREE.FramebufferTexture,
		Group: THREE.Group,
		IcosahedronGeometry: THREE.IcosahedronGeometry,
		InstancedBufferAttribute: THREE.InstancedBufferAttribute,
		InstancedBufferGeometry: THREE.InstancedBufferGeometry,
		InstancedMesh: THREE.InstancedMesh,
		MathUtils: THREE.MathUtils,
		Matrix4: THREE.Matrix4,
		Mesh: THREE.Mesh,
		MeshBasicMaterial: THREE.MeshBasicMaterial,
		PerspectiveCamera: THREE.PerspectiveCamera,
		PlaneGeometry: THREE.PlaneGeometry,
		PointLight: THREE.PointLight,
		Quaternion: THREE.Quaternion,
		Scene: THREE.Scene,
		ShaderMaterial: THREE.ShaderMaterial,
		SphereGeometry: THREE.SphereGeometry,
		Sprite: THREE.Sprite,
		SpriteMaterial: THREE.SpriteMaterial,
		Vector2: THREE.Vector2,
		Vector3: THREE.Vector3,
		WebGLRenderTarget: THREE.WebGLRenderTarget
	},
	mergeGeometries,
	createLight,
	noise,
	seeded,
	step,
	shrimp,
	tinted,
	sparks,
	waterAt
};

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
	// The day's stops and their depths, for a bottom that is drawn from them.
	stops: Placed[];
	onReady: () => void;
	onFail: () => void;
	onLabels?: (labels: Label[]) => void;
	// The builder of a rift floor, loaded only for a scene that has one.
	rift?: typeof createRift;
}

// A picture a few pixels high, one colour falling into another.
function gradient(above: string, below: string) {
	const canvas = document.createElement('canvas');
	canvas.width = 4;
	canvas.height = 64;
	const g = canvas.getContext('2d')!;
	const fall = g.createLinearGradient(0, 0, 0, 64);
	fall.addColorStop(0, above);
	fall.addColorStop(1, below);
	g.fillStyle = fall;
	g.fillRect(0, 0, 4, 64);
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	return texture;
}

export function createDiver(container: HTMLElement, data: SceneData, options: DiverOptions): Diver {
	const world = data.scene!;
	const kind = floorOf(world);
	// A bare floor with a close look at its small life is drawn by code of its own. It is asked for
	// before the craft is built, so that it arrives meanwhile.
	const trench = kind === 'trench' ? world.plain! : null;
	const floorCode = trench ? import('./dsc/index.ts') : null;
	// A failure is met where the floor is put in, below.
	floorCode?.catch(() => {});
	const stage = createStage(data, options);
	const { renderer, scene, camera, controls } = stage;
	const materials = createMaterials(data);
	const craft = buildCraft(data, materials, renderer, stage.small);
	craft.mounts(null);
	scene.add(craft.group);
	// The studio's lights and floor are the craft view's: the sea has its own.
	stage.studio.visible = false;
	// A dive with a bottom of its own draws that; the others, the water round a flat floor.
	const floorOptions = {
		small: stage.small,
		reducedMotion: options.reducedMotion,
		stops: options.stops
	};
	let abyss: Abyss | null = world.bottom
		? createAbyss(world.bottom, lampsOf(data), floorOptions)
		: world.rift && options.rift
			? options.rift(world.rift, lampsOf(data), floorOptions, riftKit)
			: null;
	// A walk among coral is drawn by a part of its own, loaded with its scene; nothing is drawn before.
	let walk: Walk | null = null;
	// A flat floor on which a pale shape was reported has water of its own, loaded with its dive.
	const plain = kind === 'reported';
	let sea: ReturnType<typeof createSea> | ReturnType<typeof createPlain> | null =
		abyss || world.coral || plain || trench ? null : createSea(data, world, stage.small);
	const deep = !!(abyss || world.coral || trench);
	if (abyss ?? sea) scene.add((abyss ?? sea)!.group);
	const port = data.parts.find((part) => part.id === world.window?.part);
	const eye = port?.position && {
		axis: new THREE.Vector3(...port.axis!).normalize(),
		at: new THREE.Vector3(...port.position)
	};
	eye?.at.addScaledVector(eye.axis, (port!.params?.length ?? 0) / 2 + 0.06);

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
	const sky_blue = gradient('#6fb6d6', '#10415f');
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
		rings: false,
		stop: '',
		next: '',
		k: 0
	};
	let alive = 0;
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
	// The water starts some way into its own time: the jet and the wisps have risen.
	let clock = 40;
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
		const lit = moment.lamps === 'on' || blink;
		sea?.set({
			stop: moment.stop,
			feet: moment.feet,
			shot: moment.shot ?? false,
			lit,
			day,
			height,
			grown,
			particles: moment.particles,
			glimmer: moment.glimmer,
			rings: moment.rings,
			near: view === 'window',
			clock
		});
		abyss?.set({ ...moment, lit, day, window: view === 'window', clock });
		if (abyss) work(abyss.arm);
		walk?.set({ ...moment, lit, water, share: day, clock });
		// The plain water does not show itself again after the cabin unless told to.
		if (abyss) abyss.group.visible &&= view !== 'cabin';
		else if (sea) sea.group.visible = view !== 'cabin';
		if (abyss && day === 0) {
			water.set(DARK);
			fog.color.set(DARK);
		}
		// Near the surface the sea in the window is lighter above than below.
		if (abyss && view === 'window' && day > 0.2) scene.background = sky_blue;
		else scene.background = water;
		if (view === 'cabin') water.set('#0b0a09');
		scene.fog = view === 'cabin' ? null : fog;
		const outside = view === 'out';
		// Over a drawn bottom the edge by which she is found is fainter: the light there is her own.
		const found = deep ? 0.22 + 0.78 * Math.min(1, day * 4) : 1;
		sky.intensity = view === 'cabin' ? 0 : outside ? 0.85 * found + 2 * day : 0.5 * day;
		sun.intensity = outside ? (deep ? 0.05 : 0.25) + 2 * day : 0;
		rim.intensity = outside ? 1.8 * found : 0;
		front.intensity = outside ? 0.7 * found : 0;
		scene.environmentIntensity = (deep ? 0.07 : 0.4) + 0.45 * day;
		if (world.coral) takeColour();
	}

	// On a walk with no lamps on it the suit has no colour left, as nothing has in daylight at depth: it is
	// drawn grey-blue, and light enough to keep its shape beside the submarine.
	function takeColour() {
		const gone = moment.lamps === 'on' ? 0 : Math.min(1, moment.feet / 165);
		walk?.drain(craft.group, gone);
		scene.environmentIntensity *= 1 - gone;
		const dim = 1 - Math.min(1, waterAt(world.water, moment.feet).day * 4);
		sky.intensity *= 1 + 0.9 * gone * dim;
	}

	// Her starboard forearm, turned about its elbow as the bottom's work asks.
	const forearm = craft.meshes
		.filter((mesh) => /^arm-starboard-(fore|reach|wrist|hand|claw)$/.test(mesh.userData.part.id))
		.map((mesh) => ({ mesh, at: mesh.position.clone() }));
	function work({ pivot, turn }: { pivot: THREE.Vector3; turn: THREE.Quaternion }) {
		for (const { mesh, at } of forearm) {
			mesh.quaternion.copy(turn);
			mesh.position.copy(at).sub(pivot).applyQuaternion(turn).add(pivot);
		}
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
		// What lies inside the fairing is not seen from the water: it is not drawn there.
		if (abyss && view === 'out') {
			for (const mesh of craft.meshes) if (mesh.userData.part.hidden_inside) mesh.visible = false;
		}
		room.visible = view === 'cabin';
		controls.enabled = view === 'out';
		controls.enableDamping = view === 'out';
	}

	// The eye inside, turned as far as the reader has turned it.
	function aimInside() {
		const { clientWidth: width, clientHeight: height } = container;
		const cabin = view === 'cabin' ? world.cabin! : null;
		const from = cabin ? new THREE.Vector3(...cabin.eye) : eye!.at.clone();
		const forward = cabin ? new THREE.Vector3(...cabin.look).normalize() : eye!.axis.clone();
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
		camera.position.copy(from);
		camera.lookAt(from.clone().addScaledVector(forward, 0.8));
	}

	// The camera a stop of the bottom gives, free to turn a little each way round what it looks at.
	function frameBottom() {
		const { clientWidth: width, clientHeight: height } = container;
		const bottom = abyss ?? walk;
		const found = bottom
			? bottom.view(moment, width < 700)
			: sea && 'view' in sea
				? sea.view(moment, width / height)
				: null;
		if (!found || !width || !height) return false;
		camera.fov = 40;
		camera.near = 0.05;
		camera.updateProjectionMatrix();
		// The words take the foot of the stage: the picture is lifted clear of them.
		camera.setViewOffset(width, height, 0, height * (width < 700 ? 0.14 : 0.09), width, height);
		controls.minAzimuthAngle = -Infinity;
		controls.maxAzimuthAngle = Infinity;
		controls.minPolarAngle = 0;
		controls.maxPolarAngle = Math.PI;
		camera.position.copy(found.eye);
		controls.target.copy(found.aim);
		controls.update();
		const azimuth = controls.getAzimuthalAngle();
		controls.minAzimuthAngle = azimuth - 0.9;
		controls.maxAzimuthAngle = azimuth + 0.9;
		controls.minPolarAngle = 0.55;
		// Dragged down, the eye stops above the floor where the view names one.
		const lowest = (found as { floor?: number }).floor ?? -Infinity;
		const down = (lowest - found.aim.y) / found.eye.distanceTo(found.aim);
		controls.maxPolarAngle = Math.min(1.9, Math.acos(THREE.MathUtils.clamp(down, -1, 1)));
		// Among things that stand close, a walk says how far the picture may be turned.
		const held = walk?.limits(moment.stop, found.eye, found.aim, width < 700);
		if (held) {
			controls.minAzimuthAngle = azimuth + held.azimuth[0];
			controls.maxAzimuthAngle = azimuth + held.azimuth[1];
			[controls.minPolarAngle, controls.maxPolarAngle] = held.polar;
			controls.update();
		}
		return true;
	}

	function place() {
		if (view !== 'out') return aimInside();
		if (frameBottom()) return;
		camera.fov = 28;
		camera.near = 0.1;
		camera.updateProjectionMatrix();
		controls.minAzimuthAngle = -Infinity;
		controls.maxAzimuthAngle = Infinity;
		controls.minPolarAngle = 0;
		controls.maxPolarAngle = Math.PI;
		frameCraft();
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
		const beside = !narrow;
		if (beside) box.expandByPoint(new THREE.Vector3(...world.view.include));
		const reserved = narrow ? height * 0.34 : height * 0.2;
		// An upright craft fills a phone from top to bottom: it stands lower and to the left, clear of
		// the depth, which takes the head's right corner.
		const upright = narrow && box.max.y - box.min.y > 1.5 * (box.max.x - box.min.x);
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

	// A walk’s water moves for minutes: scrolled out of sight, only its first frame is drawn.
	let offstage = false;
	const watched = world.coral
		? new IntersectionObserver(([entry]) => {
				offstage = !entry.isIntersecting;
				previous = 0;
				if (!offstage) invalidate();
			})
		: null;

	function invalidate() {
		if (frame || dead || (offstage && frames > 0) || document.hidden || (world.coral && !walk))
			return;
		frame = requestAnimationFrame(draw);
		container.dataset.rest = 'false';
	}

	function draw(now: number) {
		frame = 0;
		// Nothing is shown before the water she is in has come.
		if (plain && !sea) return;
		const dt = previous ? Math.min(0.1, (now - previous) / 1000) : 0;
		previous = now;
		if (trench && !abyss) return;
		if (sync() && (!moved || view !== 'out')) place();
		// A walk keeps its own water moving at the stops where something is under way.
		// A floor fetched apart may hold what is alive, and may still be drawing its shadows.
		const trenched = trench ? (abyss as Trench) : null;
		const held = view === 'out' && !!walk?.awake(moment.stop);
		const living = (deep || plain) && !options.reducedMotion && (held || performance.now() < alive);
		const rings = moment.rings && running > 0 && !options.reducedMotion;
		if (rings) running -= dt || 1 / 60;
		const ease = living && !playing && !held ? Math.min(1, (alive - performance.now()) / 2000) : 1;
		if ((playing || rings || living) && !options.reducedMotion) clock += dt * ease;
		if ((playing || (plain && living)) && !options.reducedMotion) {
			// Flakes stream past a craft under way, and hang all but still round one that has landed.
			const landed = plain && (moment.full - moment.feet) * 0.3048 < 1;
			sea?.drift(dt * ease * (landed ? 0.012 : 0.35) * sinking);
		}
		const moving = view === 'out' && stage.step(dt || 1 / 60);
		apply(dt);
		const solid = abyss ?? walk ?? (sea && 'clear' in sea ? sea : null);
		if (view === 'out') solid?.clear(camera.position);
		if (view === 'out' && (deep || solid)) camera.lookAt(controls.target);
		renderer.render(scene, camera);
		if (view !== 'cabin') abyss?.over(renderer, camera);
		container.dataset.frames = String(++frames);
		labels();
		if (frames === 1) {
			options.onReady();
			grow();
		}
		if (playing || moving || living || trenched?.pending() || (rings && running > 0))
			return invalidate();
		previous = 0;
		container.dataset.rest = String(!frame);
	}

	// What a floor left for after its first view, a part to a frame.
	function grow() {
		const floor = abyss as { grow?: () => boolean } | null;
		if (!floor?.grow) return;
		requestAnimationFrame(() => {
			if (dead) return;
			if (floor.grow!()) return grow();
			invalidate();
		});
	}

	controls.minDistance = 6 * stage.hint;
	controls.enableZoom = false;
	controls.addEventListener('change', invalidate);
	const wake = () => {
		alive = performance.now() + ALIVE;
		invalidate();
	};
	controls.addEventListener('start', () => (moved = true));
	controls.addEventListener('start', wake);
	canvas.addEventListener('pointerdown', wake);
	if (deep) controls.minDistance = 0.8;
	if (trench) {
		floorCode!
			.then(({ createPlain }) => {
				if (dead) return;
				abyss = createPlain(trenchKit, trench, world, lampsOf(data), {
					small: stage.small,
					reducedMotion: options.reducedMotion,
					stops: options.stops
				});
				scene.add(abyss.group);
				controls.minDistance = 0.8;
				arrange();
				place();
				invalidate();
			})
			.catch(() => dead || options.onFail());
	}
	const lost = (event: Event) => {
		event.preventDefault();
		options.onFail();
	};
	canvas.addEventListener('webglcontextlost', lost);
	document.addEventListener('visibilitychange', invalidate);
	const sized = new ResizeObserver(invalidate);
	sized.observe(container);
	watched?.observe(container);
	invalidate();
	if (world.coral) {
		void import('./walk/index.ts').then(({ createWalk }) => {
			if (dead) return;
			walk = createWalk(kit, world, stage.small, options.reducedMotion);
			scene.add(walk.group);
			// The arm on the near side of the stalk, from its elbow out, is the one that reaches for it.
			const near = craft.meshes.filter((mesh) => mesh.userData.side > 0);
			const named = (which: RegExp) => near.filter((mesh) => which.test(mesh.userData.part.id));
			const [elbow] = named(/^elbow$/);
			if (elbow) {
				walk.reach({
					meshes: named(/^(forearm|wrist|jaw|t-handle)/),
					jaws: named(/^jaws$/),
					elbow: elbow.position
				});
			}
			place();
			invalidate();
		}, options.onFail);
	}
	if (plain) {
		import('./plain/index.ts')
			.then(({ createPlain }) => {
				if (dead) return;
				// Named one by one: handing on the whole of Three.js would keep all of it in the build.
				const kit = {
					AdditiveBlending: THREE.AdditiveBlending,
					BackSide: THREE.BackSide,
					BufferAttribute: THREE.BufferAttribute,
					BufferGeometry: THREE.BufferGeometry,
					CatmullRomCurve3: THREE.CatmullRomCurve3,
					Color: THREE.Color,
					DoubleSide: THREE.DoubleSide,
					Group: THREE.Group,
					InstancedBufferAttribute: THREE.InstancedBufferAttribute,
					InstancedBufferGeometry: THREE.InstancedBufferGeometry,
					Mesh: THREE.Mesh,
					PlaneGeometry: THREE.PlaneGeometry,
					PointLight: THREE.PointLight,
					Points: THREE.Points,
					RingGeometry: THREE.RingGeometry,
					ShaderMaterial: THREE.ShaderMaterial,
					SphereGeometry: THREE.SphereGeometry,
					SpotLight: THREE.SpotLight,
					Sprite: THREE.Sprite,
					SpriteMaterial: THREE.SpriteMaterial,
					TorusGeometry: THREE.TorusGeometry,
					TubeGeometry: THREE.TubeGeometry,
					Vector3: THREE.Vector3
				};
				const helpers = { glowTexture, lampsOf };
				sea = createPlain(kit, helpers, data, world, {
					small: stage.small,
					reducedMotion: options.reducedMotion
				});
				scene.add(sea.group);
				previous = 0;
				if (view === 'out' && !moved) place();
				invalidate();
			})
			.catch((error: unknown) => {
				console.warn(error);
				options.onFail();
			});
	}

	return {
		see(next) {
			if (next === view || (next === 'window' && !eye) || (next === 'cabin' && !world.cabin))
				return;
			view = next;
			gaze.yaw = gaze.pitch = 0;
			// A floor may ask the eye at the port to look down on it.
			if (next === 'window') gaze.pitch = (abyss as { tilt?: number } | null)?.tilt ?? 0;
			moved = false;
			alive = performance.now() + ALIVE;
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
			alive = performance.now() + ALIVE;
			invalidate();
		},
		show(next) {
			if (next.feet !== moment.feet) sinking = next.feet > moment.feet ? 1 : -1;
			if (next.rings) running = 8;
			// A new stop takes the camera back; on the way between two it goes with her.
			const travels = next.stop !== moment.stop || next.k !== moment.k;
			if (next.stop !== moment.stop) moved = false;
			moment = next;
			if (travels) {
				alive = performance.now() + ALIVE;
				if ((deep || plain) && view === 'out' && !moved) place();
			}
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
			watched?.disconnect();
			document.removeEventListener('visibilitychange', invalidate);
			canvas.removeEventListener('webglcontextlost', lost);
			canvas.removeEventListener('pointerdown', wake);
			sea?.dispose();
			sky_blue.dispose();
			abyss?.dispose();
			walk?.dispose();
			lining.dispose();
			craft.dispose();
			materials.dispose();
			stage.dispose();
			canvas.remove();
		}
	};
}
