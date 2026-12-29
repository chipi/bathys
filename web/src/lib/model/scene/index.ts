// The viewer of a craft model, reached only by a dynamic import from the stage component. It draws on
// request: while the camera moves, after a change, and not while it is out of sight.
import * as THREE from 'three';
import type { SceneData } from '../types.ts';
import { buildCraft, type PartMesh } from './craft.ts';
import { createMaterials } from './materials.ts';
import { createContactShadow, createShade } from './shade.ts';
import { createStage } from './stage.ts';

export interface ViewerOptions {
	reducedMotion: boolean;
	small: boolean;
	onSelect(id: string | null): void;
	onFail(): void;
}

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
	const shade = createShade(stage);
	const contact = createContactShadow(stage, data);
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
	const peak = { calls: 0, triangles: 0 };
	let shown = '';
	let frames = 0;

	function invalidate() {
		if (!frame && !dead && seen && !document.hidden) frame = requestAnimationFrame(draw);
	}

	function render() {
		const above =
			camera.position.y - controls.target.y < 0.75 * camera.position.distanceTo(controls.target);
		// Seen from above, the floor's shadow only confuses the plan.
		stage.floor.visible = above;
		if (stage.shadow) stage.shadow.visible = above;
		renderer.info.reset();
		contact.update();
		renderer.render(scene, camera);
		shade.render(camera);
		// What the frame cost, every pass of it, and what the dearest has cost: for the budget. A frame
		// while turning draws the craft and its shade; one after a change also redraws both shadows.
		const { calls, triangles } = renderer.info.render;
		container.dataset.calls = String(calls);
		container.dataset.triangles = String(triangles);
		peak.calls = Math.max(peak.calls, calls);
		peak.triangles = Math.max(peak.triangles, triangles);
		container.dataset.peakCalls = String(peak.calls);
		container.dataset.peakTriangles = String(peak.triangles);
		// It draws on request, so a craft that stands still is drawn no further.
		container.dataset.frames = String(++frames);
	}

	function draw(now: number) {
		frame = 0;
		const continuing = previous > 0;
		const dt = continuing ? Math.min(0.1, (now - previous) / 1000) : 1 / 60;
		const moving = stage.step(dt);
		render();
		previous = moving ? now : 0;
		if (!moving) return void (slow = []);
		if (continuing) slow.push(dt);
		if (slow.length === 120) {
			// Under 28 frames a second over the last 120: fewer pixels.
			if (slow.reduce((a, b) => a + b) / 120 > 1 / 28) stage.lower();
			slow = [];
		}
		invalidate();
	}

	/** Takes the container's size; true where it has changed. */
	function sync() {
		const { clientWidth: width, clientHeight: height } = container;
		if (!width || !height || shown === `${width} ${height}`) return false;
		shown = `${width} ${height}`;
		stage.resize(width, height);
		return true;
	}

	function resize() {
		if (!sync()) return;
		if (!selected) frameCraft(0);
		render();
		invalidate();
	}

	function frameCraft(seconds: number) {
		const chosen = preset.ids?.flatMap((id) => craft.meshesOf(id));
		const box = craft.box(chosen);
		stage.fly(stage.fit(box, preset.dir, preset.margin ?? 1.05), seconds);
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
		sync();
		controls.autoRotate = false;
		craft.mounts(selected);
		// A part inside a shell is shown through it.
		const ghost = new Set(data.shells?.[part?.hidden_inside ?? ''] ?? []);
		if (selected) ghost.delete(selected);
		craft.paint({ highlight: selected, ghost });
		if (selected && !was) {
			before = { position: camera.position.clone(), target: controls.target.clone() };
		}
		stage.shadows();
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
	controls.addEventListener('start', invalidate);
	document.addEventListener('visibilitychange', invalidate);
	const sized = new ResizeObserver(resize);
	const watched = new IntersectionObserver(([entry]) => {
		seen = entry.isIntersecting;
		previous = 0;
		invalidate();
	});

	craft.mounts(null);
	stage.resize(1, 1);
	sync();
	stage.setPale(preset.studio?.background);
	frameCraft(0);
	stage.shadows();
	render();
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
			controls.autoRotate = false;
			stage.setPale(found.studio?.background);
			before = null;
			frameCraft(1);
			stage.shadows();
			invalidate();
		},
		tint(on) {
			craft.paint({ tint: on });
			stage.shadows();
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
			craft.dispose();
			materials.dispose();
			shade.dispose();
			contact.dispose();
			stage.dispose();
			canvas.remove();
		}
	};
}
