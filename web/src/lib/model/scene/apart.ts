// The viewer of a craft taken apart. It draws on request, as the craft's own viewer does, and the pull
// moves on only after a picture, so that every place it reaches is seen.
import * as THREE from 'three';
import type { SceneData } from '../types.ts';
import type { Piece } from '../laid.ts';
import { createPlaces, type Turned } from './apart-parts.ts';
import { buildCraft, type PartMesh } from './craft.ts';
import { corners, tight } from './frame.ts';
import { createMaterials } from './materials.ts';
import { FRAMES } from './plan.ts';
import { createContactShadow, createShade } from './shade.ts';
import { createStage } from './stage.ts';

export interface PullOptions {
	reducedMotion: boolean;
	small: boolean;
	onSelect(id: string | null): void;
	onFail(): void;
	onReady(): void;
	/** How far apart the craft stands, and whether it is still moving by itself. */
	onExpand(e: number, moving: boolean): void;
}

export interface Pull {
	select(id: string | null): void;
	/** Holds the craft this far apart, from 0 to 1. */
	expand(e: number): void;
	/** Moves on to fully apart (1) or back together (-1); 0 holds it where it is. */
	play(direction: 1 | -1 | 0): void;
	/** Each system's parts with their sizes, to be laid out. */
	pieces(): { name: string; pieces: Piece[] }[];
	/** A picture of one part alone, `width` by `height` pixels. */
	picture(id: string, width: number, height: number): string;
	destroy(): void;
}

// Seconds from assembled to fully apart.
const PULL = 11;

export function createPull(container: HTMLElement, data: SceneData, options: PullOptions): Pull {
	const stage = createStage(data, options);
	const { renderer, scene, camera, controls } = stage;
	const materials = createMaterials(data);
	const craft = buildCraft(data, materials, renderer, stage.small);
	scene.add(craft.group);
	const places = createPlaces(data, craft.group, craft.meshes, stage.hint);
	const shade = createShade(stage);
	const contact = createContactShadow(stage, data);
	const canvas = renderer.domElement;
	canvas.setAttribute('aria-hidden', 'true');
	container.append(canvas);

	const view = data.apart!.view;
	let turned: Map<string, Turned> | undefined;
	let expanded = 0;
	let playing = 0;
	let selected: string | null = null;
	// True once the reader has turned or moved the picture: a resize then leaves the camera be.
	let moved = false;
	let frame = 0;
	let previous = 0;
	let seen = true;
	let dead = false;
	let shown = '';
	let shadowed = -1;
	let frames = 0;

	function invalidate() {
		if (frame || dead || !seen || document.hidden) return;
		frame = requestAnimationFrame(draw);
		container.dataset.rest = 'false';
	}

	const standing = () => expanded < 0.02;

	function floor() {
		const above =
			camera.position.y - controls.target.y < 0.75 * camera.position.distanceTo(controls.target);
		// There is no floor under a craft that is apart, and seen from above its shadow confuses.
		stage.floor.visible = above && standing();
		if (stage.shadow) stage.shadow.visible = above && standing();
	}

	// Apart, the craft throws no soft shadow, and the frame that would make it goes to the movement.
	const due = (): keyof typeof FRAMES =>
		contact.stale && standing() ? 'contact' : shadowed !== stage.version ? 'shadow' : 'screen';

	function draw(now: number) {
		frame = 0;
		const dt = previous ? Math.min(0.1, (now - previous) / 1000) : 1 / 60;
		const moving = stage.step(dt);
		floor();
		const next = due();
		if (next === 'contact') contact.update();
		else if (next === 'shadow') {
			renderer.shadowMap.needsUpdate = true;
			shade.prepare(camera);
			shadowed = stage.version;
		} else {
			sync();
			shade.prepare(camera);
			renderer.render(scene, camera);
			shade.lay();
			container.dataset.frames = String(++frames);
			if (frames === 1) options.onReady();
		}
		previous = moving || playing || next !== 'screen' ? now : 0;
		if (next !== 'screen') return invalidate();
		if (playing) pull(dt);
		if (moving || playing) invalidate();
		else container.dataset.rest = String(!frame);
	}

	function sync() {
		const { clientWidth: width, clientHeight: height } = container;
		// Hidden behind the laid-out parts, it has no size and keeps the one it had.
		if (!width || !height || shown === `${width} ${height}`) return;
		shown = `${width} ${height}`;
		stage.resize(width, height);
	}

	const towards = () => camera.position.clone().sub(controls.target).toArray();

	/** The whole craft, as far apart as it now is, filling the picture. */
	function fit(dir: number[] = towards()) {
		stage.fly(tight(camera, corners(craft.meshes), dir), 0);
	}

	// On an upright screen a long craft is turned a little towards an end, where it stands larger.
	function opening(): number[] {
		if (camera.aspect >= 1) return view;
		const points = corners(craft.meshes);
		const turns = [-40, -30, -20, -10, 0, 10, 20, 30, 40].map((degrees) =>
			new THREE.Vector3()
				.fromArray(view)
				.applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(degrees))
				.toArray()
		);
		return turns
			.map((dir) => ({ dir, distance: tight(camera, points, dir).distance }))
			.reduce((best, next) => (next.distance < best.distance ? next : best)).dir;
	}

	function place(e: number) {
		expanded = e;
		places.explode(e);
		stage.changed();
		fit();
		invalidate();
	}

	// Two frames pass for each step, the cast shadow's and the picture's.
	function pull(dt: number) {
		const e = THREE.MathUtils.clamp(expanded + (playing * Math.max(dt, 1 / 30)) / PULL, 0, 1);
		if (e === 0 || e === 1) playing = 0;
		place(e);
		options.onExpand(e, playing !== 0);
	}

	function select(id: string | null) {
		if (id === selected) return;
		selected = id;
		playing = 0;
		craft.paint({ highlight: selected });
		invalidate();
	}

	function resize() {
		const { clientWidth: width, clientHeight: height } = container;
		if (width && height) stage.aim(width, height);
		if (!moved && width && height) {
			sync();
			fit(opening());
		}
		invalidate();
	}

	const raycaster = new THREE.Raycaster();
	let pressed: [number, number] | null = null;
	const down = (event: PointerEvent) => {
		pressed = [event.clientX, event.clientY];
		controls.enableZoom = true;
	};
	const up = (event: PointerEvent) => {
		if (!pressed || Math.hypot(event.clientX - pressed[0], event.clientY - pressed[1]) > 5) return;
		const box = canvas.getBoundingClientRect();
		raycaster.setFromCamera(
			new THREE.Vector2(
				((event.clientX - box.left) / box.width) * 2 - 1,
				-((event.clientY - box.top) / box.height) * 2 + 1
			),
			camera
		);
		const hit = raycaster
			.intersectObjects(craft.meshes, false)
			.map((found) => found.object as PartMesh)
			.find((mesh) => mesh.visible);
		options.onSelect(hit?.userData.part.id ?? null);
	};
	// The wheel scrolls the page until the craft has been pressed.
	controls.enableZoom = false;
	const left = (event: PointerEvent) => {
		if (event.pointerType === 'mouse') controls.enableZoom = false;
	};
	const lost = (event: Event) => {
		event.preventDefault();
		options.onFail();
	};
	const touched = () => {
		moved = true;
		invalidate();
	};
	canvas.addEventListener('pointerdown', down, { capture: true });
	canvas.addEventListener('pointerup', up);
	canvas.addEventListener('pointerleave', left);
	canvas.addEventListener('webglcontextlost', lost);
	controls.addEventListener('change', invalidate);
	controls.addEventListener('start', touched);
	document.addEventListener('visibilitychange', invalidate);
	const sized = new ResizeObserver(resize);
	const watched = new IntersectionObserver(([entry]) => {
		seen = entry.isIntersecting;
		previous = 0;
		invalidate();
	});

	const { clientWidth, clientHeight } = container;
	stage.resize(1, 1);
	sync();
	if (clientWidth && clientHeight) stage.aim(clientWidth, clientHeight);
	// A craft apart is far wider than the craft the camera's limits were set on.
	controls.maxDistance = Infinity;
	craft.mounts(null);
	for (const mesh of craft.meshes) mesh.visible = true;
	fit(opening());
	invalidate();

	// One part alone, on the stage's own lights, drawn to the canvas and read straight off it.
	function picture(id: string, width: number, height: number): string {
		turned ??= (() => {
			const found = places.turned();
			places.explode(expanded);
			return found;
		})();
		const one = turned.get(id)!;
		const alone = new THREE.Group();
		for (const mesh of one.meshes) {
			const copy = mesh.clone();
			copy.visible = true;
			copy.castShadow = copy.receiveShadow = false;
			// Where it was built, about the part's own middle.
			copy.position.copy(places.home(mesh)).sub(one.centre).applyQuaternion(one.turn);
			copy.quaternion.copy(one.turn);
			alone.add(copy);
		}
		const hidden = [craft.group, stage.floor, stage.shadow].filter((o) => o?.visible);
		for (const o of hidden) o!.visible = false;
		scene.add(alone);
		const through = new THREE.OrthographicCamera(
			-one.w / 2,
			one.w / 2,
			one.h / 2,
			-one.h / 2,
			0.1,
			200
		);
		through.position.set(0, 0, 100);
		renderer.setSize(width, height, false);
		renderer.render(scene, through);
		const url = canvas.toDataURL();
		scene.remove(alone);
		for (const o of hidden) o!.visible = true;
		// The stage's own picture is drawn again when it is next seen.
		shown = '';
		return url;
	}
	sized.observe(container);
	watched.observe(container);

	return {
		select,
		expand(e) {
			playing = 0;
			place(e);
		},
		play(direction) {
			if (options.reducedMotion && direction) {
				place(direction > 0 ? 1 : 0);
				options.onExpand(expanded, false);
				return;
			}
			playing = direction;
			options.onExpand(expanded, direction !== 0);
			invalidate();
		},
		pieces() {
			playing = 0;
			turned = places.turned();
			places.explode(expanded);
			return places.pieces(turned);
		},
		picture,
		destroy() {
			dead = true;
			cancelAnimationFrame(frame);
			sized.disconnect();
			watched.disconnect();
			document.removeEventListener('visibilitychange', invalidate);
			places.dispose();
			craft.dispose();
			materials.dispose();
			shade.dispose();
			contact.dispose();
			stage.dispose();
			canvas.remove();
		}
	};
}
