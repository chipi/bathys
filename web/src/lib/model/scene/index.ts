// The viewer of a craft model, reached only by a dynamic import from the stage component. It draws on
// request: while the camera moves, after a change, and not while it is out of sight.
import * as THREE from 'three';
import type { SiteData } from '#lib/site/types.ts';
import type { SceneData } from '../types.ts';
import { kit as tourKit } from './tour/kit.ts';
import type { Visit, VisitOptions } from './village/visit.ts';
import { kit as villageKit } from './village/kit.ts';
import { buildCraft, type PartMesh } from './craft.ts';
import { holdIn } from './held.ts';
import { createMaterials } from './materials.ts';
import { FRAMES } from './plan.ts';
import { createContactShadow, createShade } from './shade.ts';
import { createSurface } from './surface.ts';
import { createStage } from './stage.ts';

// Taking apart is drawn by a viewer of its own, in the same built file as this one.
export { createPull } from './apart.ts';
export { createBlueprint } from './blueprint.ts';
export { createHow } from './how.ts';

export interface ViewerOptions {
	reducedMotion: boolean;
	small: boolean;
	onSelect(id: string | null): void;
	onFail(): void;
	/** The first picture is on the screen. */
	onReady(): void;
}

// The craft on its dive is a stage of the same viewer: Three.js has one door.
export { createDiver, type Diver, type Label, type View } from './dive.ts';

export interface Viewer {
	select(id: string | null): void;
	preset(id: string): void;
	tint(on: boolean): void;
	destroy(): void;
}

export function createViewer(
	container: HTMLElement,
	data: SceneData,
	options: ViewerOptions
): Viewer {
	const stage = createStage(data, options);
	const { renderer, scene, camera, controls } = stage;
	const materials = createMaterials(data);
	const craft = buildCraft(data, materials, renderer, stage.small);
	scene.add(craft.group);
	const release = holdIn(scene, data, renderer, stage.small, () => {
		stage.changed();
		invalidate();
	});
	const shade = createShade(stage);
	const contact = createContactShadow(stage, data);
	const water = data.water ? createSurface(data.water, data.overall_box) : null;
	if (water) scene.add(water.mesh);
	const canvas = renderer.domElement;
	canvas.setAttribute('aria-hidden', 'true');
	container.append(canvas);

	const parts = new Map(data.parts.map((part) => [part.id, part]));
	let preset = data.presets[0];
	let selected: string | null = null;
	let before: { position: THREE.Vector3; target: THREE.Vector3 } | null = null;
	let frame = 0;
	let previous = 0;
	let seen = true;
	let dead = false;
	let slow: number[] = [];
	let shown = '';
	// True once the reader has turned or zoomed: a resize then leaves the camera where it is.
	let moved = false;
	let frames = 0;
	// The version of the craft whose cast shadow is drawn.
	let shadowed = -1;

	function invalidate() {
		if (frame || dead || !seen || document.hidden) return;
		frame = requestAnimationFrame(draw);
		container.dataset.rest = 'false';
	}

	/** Seen from above, the floor's shadow only confuses the plan. */
	function floor() {
		const above =
			camera.position.y - controls.target.y < 0.75 * camera.position.distanceTo(controls.target);
		// A ship at sea stands on no floor.
		const afloat = !!water && !!preset.water && !selected;
		if (water) water.mesh.visible = afloat;
		stage.floor.visible = above && !afloat;
		if (stage.shadow) stage.shadow.visible = above && !afloat;
	}

	// One frame of the plan: what is stale is redrawn a frame at a time, then the picture.
	const passes: Record<keyof typeof FRAMES, () => void> = {
		contact: () => contact.update(),
		shadow() {
			renderer.shadowMap.needsUpdate = true;
			shade.prepare(camera);
			shadowed = stage.version;
		},
		screen() {
			sync();
			shade.prepare(camera);
			renderer.render(scene, camera);
			shade.lay();
			// It draws on request, so a craft that stands still is drawn no further.
			container.dataset.frames = String(++frames);
			// Where the camera stands, to the centimetre, for the test of a resize.
			container.dataset.camera = camera.position
				.toArray()
				.map((v) => v.toFixed(2))
				.join(' ');
			if (frames === 1) options.onReady();
		}
	};
	const due = (): keyof typeof FRAMES =>
		contact.stale ? 'contact' : shadowed !== stage.version ? 'shadow' : 'screen';

	function draw(now: number) {
		frame = 0;
		const continuing = previous > 0;
		const dt = continuing ? Math.min(0.1, (now - previous) / 1000) : 1 / 60;
		const moving = stage.step(dt);
		floor();
		const next = due();
		passes[next]();
		previous = moving || next !== 'screen' ? now : 0;
		if (next !== 'screen') return invalidate();
		if (!moving) {
			// At rest, unless the step asked for another frame.
			container.dataset.rest = String(!frame);
			slow = [];
			return;
		}
		if (continuing) slow.push(dt);
		if (slow.length === 120) {
			// Under 28 frames a second over the last 120: fewer pixels.
			if (slow.reduce((a, b) => a + b) / 120 > 1 / 28) stage.lower();
			slow = [];
		}
		invalidate();
	}

	/** Takes the container's size for the picture. Resizing clears it, so only a screen frame does. */
	function sync() {
		const { clientWidth: width, clientHeight: height } = container;
		if (!width || !height || shown === `${width} ${height}`) return;
		shown = `${width} ${height}`;
		stage.resize(width, height);
	}

	function aim() {
		const { clientWidth: width, clientHeight: height } = container;
		if (width && height) stage.aim(width, height);
	}

	function resize() {
		aim();
		// Untouched, the craft is fitted again from where it is seen; a flight under way is not cut.
		if (!moved && !selected && !stage.moving) {
			frameCraft(0, camera.position.clone().sub(controls.target).toArray());
		}
		invalidate();
	}

	/** A long thing on a tall stage is seen from the side that fills it. */
	const dirOf = () =>
		preset.tall && container.clientHeight > container.clientWidth ? preset.tall : preset.dir;

	function frameCraft(seconds: number, dir: number[] = dirOf()) {
		const chosen = preset.ids?.flatMap((id) => craft.meshesOf(id));
		let box = craft.box(chosen);
		// A preset that names nothing drawn shows the whole craft.
		if (box.isEmpty()) box = craft.box();
		stage.fly(stage.fit(box, dir, preset.margin ?? 1.05), seconds);
	}

	function focusOn(id: string) {
		const meshes = craft.meshesOf(id).filter((mesh) => mesh.visible);
		if (!meshes.length) return;
		const box = craft.box(meshes);
		const span = box.getSize(new THREE.Vector3()).length();
		box.expandByScalar(Math.max(0.65, 1.3 - span * 0.3) * stage.hint);
		const dir = camera.position.clone().sub(controls.target).normalize();
		// Look from the side the part is on.
		const centre = box.getCenter(new THREE.Vector3());
		if (Math.abs(centre.z) > 0.3 * stage.hint && dir.z * centre.z < 0) dir.z *= -1;
		if (centre.y < -1 * stage.hint && dir.y > 0.05) dir.y = 0.02;
		if (centre.y > 1.5 * stage.hint && dir.y < 0.35) dir.y = 0.45;
		stage.fly(stage.fit(box, dir.toArray(), 1.15), 0.9);
	}

	function select(id: string | null) {
		const part = id ? parts.get(id) : undefined;
		const was = selected;
		if ((part?.id ?? null) === was) return;
		selected = part?.id ?? null;
		// The card may just have narrowed the stage: the camera is placed for the size it has now.
		aim();
		controls.autoRotate = false;
		craft.mounts(selected);
		// A part inside a shell is shown through it.
		const ghost = new Set(data.shells?.[part?.hidden_inside ?? ''] ?? []);
		if (selected) ghost.delete(selected);
		craft.paint({ highlight: selected, ghost });
		if (selected && !was) {
			before = { position: camera.position.clone(), target: controls.target.clone() };
		}
		stage.changed();
		if (selected) focusOn(selected);
		else if (was && before) stage.fly(before, 0.8);
		invalidate();
	}

	// A click or a tap picks a part; a drag only turns the model.
	const raycaster = new THREE.Raycaster();
	const pick = (event: PointerEvent): string | null => {
		const box = canvas.getBoundingClientRect();
		const at = new THREE.Vector2(
			((event.clientX - box.left) / box.width) * 2 - 1,
			-((event.clientY - box.top) / box.height) * 2 + 1
		);
		raycaster.setFromCamera(at, camera);
		const hit = raycaster
			.intersectObjects(craft.meshes, false)
			.map((found) => found.object as PartMesh)
			.find((mesh) => mesh.visible && !mesh.material.transparent);
		return hit?.userData.part.id ?? null;
	};
	let pressed: [number, number] | null = null;
	const down = (event: PointerEvent) => (pressed = [event.clientX, event.clientY]);
	const up = (event: PointerEvent) => {
		if (!pressed || Math.hypot(event.clientX - pressed[0], event.clientY - pressed[1]) > 5) return;
		options.onSelect(pick(event));
	};
	const lost = (event: Event) => {
		event.preventDefault();
		options.onFail();
	};
	// The wheel scrolls the page until the craft has been pressed: the stage is no scroll trap.
	controls.enableZoom = false;
	const reached = () => (controls.enableZoom = true);
	const left = (event: PointerEvent) => {
		if (event.pointerType === 'mouse') controls.enableZoom = false;
	};
	canvas.addEventListener('pointerdown', reached, { capture: true });
	canvas.addEventListener('pointerleave', left);
	canvas.addEventListener('pointerdown', down);
	canvas.addEventListener('pointerup', up);
	canvas.addEventListener('webglcontextlost', lost);
	controls.addEventListener('change', invalidate);
	const touched = () => {
		moved = true;
		invalidate();
	};
	controls.addEventListener('start', touched);
	document.addEventListener('visibilitychange', invalidate);
	const sized = new ResizeObserver(resize);
	const watched = new IntersectionObserver(([entry]) => {
		seen = entry.isIntersecting;
		previous = 0;
		invalidate();
	});

	craft.take(preset.open, preset.without);
	stage.resize(1, 1);
	sync();
	aim();
	frameCraft(0);
	stage.changed();
	controls.autoRotate = !options.reducedMotion;
	sized.observe(container);
	watched.observe(container);
	invalidate();

	return {
		select,
		preset(id) {
			const found = data.presets.find((one) => one.id === id);
			if (!found) return;
			select(null);
			preset = found;
			craft.hide(data.shells?.[found.hide ?? ''] ?? [], null);
			stage.changed();
			controls.autoRotate = false;
			craft.take(found.open, found.without);
			stage.changed();
			before = null;
			moved = false;
			frameCraft(1);
			invalidate();
		},
		tint(on) {
			craft.paint({ tint: on });
			// The shade's depth and the cast shadow are of shapes, which a tint does not move.
			invalidate();
		},
		destroy() {
			dead = true;
			cancelAnimationFrame(frame);
			sized.disconnect();
			watched.disconnect();
			document.removeEventListener('visibilitychange', invalidate);
			canvas.removeEventListener('pointerdown', reached, { capture: true });
			canvas.removeEventListener('pointerleave', left);
			canvas.removeEventListener('pointerdown', down);
			canvas.removeEventListener('pointerup', up);
			canvas.removeEventListener('webglcontextlost', lost);
			release();
			water?.dispose();
			craft.dispose();
			materials.dispose();
			shade.dispose();
			contact.dispose();
			stage.dispose();
			canvas.remove();
		}
	};
}

// A site walked round is one more stage of the same viewer, and loads its own part when a visit opens.
export type { Visit } from './village/visit.ts';

export async function createVisit(
	container: HTMLElement,
	data: SiteData,
	craft: SceneData | null,
	options: VisitOptions
): Promise<Visit> {
	const { openVisit } = await import('./village/visit.ts');
	return openVisit(villageKit, container, data, craft, options);
}

// A ship walked through loads its own part with its page.
export async function createTour(
	container: HTMLElement,
	data: SiteData,
	ship: SceneData,
	saucer: SceneData | null,
	options: VisitOptions
): Promise<Visit> {
	const { tour } = await import('./tour/tour.ts');
	return tour(tourKit, container, data, ship, saucer, options);
}
