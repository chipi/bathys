// How a craft works where its ideas are shown on the model itself: at each step some parts are seen
// through, one is lit, and the camera comes to it. It draws on request.
import * as THREE from 'three';
import type { SceneData } from '../types.ts';
import { buildCraft } from './craft.ts';
import { corners, tight } from './frame.ts';
import type { How, HowOptions } from './how.ts';
import { createMaterials } from './materials.ts';
import { createStage } from './stage.ts';
import { createSurface } from './surface.ts';

export function createExplain(container: HTMLElement, data: SceneData, options: HowOptions): How {
	const { steps } = data.how!;
	const stage = createStage(data, options);
	const { renderer, scene, camera, controls } = stage;
	const materials = createMaterials(data);
	// The craft, and the pieces only these steps show.
	const whole = { ...data, parts: [...data.parts, ...(data.step_parts ?? [])] };
	const craft = buildCraft(whole, materials, renderer, stage.small);
	scene.add(craft.group);
	const water = data.water ? createSurface(data.water, data.overall_box) : null;
	if (water) scene.add(water.mesh);

	let index = 0;
	let frame = 0;
	let previous = 0;
	let seen = true;
	let dead = false;
	let ready = false;
	let shown = '';

	function invalidate() {
		if (frame || dead || !seen || document.hidden) return;
		frame = requestAnimationFrame(draw);
	}

	function aim(seconds: number) {
		const { dir, only, expand } = steps[index].view;
		let points = corners(only ? only.flatMap((id) => craft.meshesOf(id)) : craft.meshes);
		if (only) {
			const box = new THREE.Box3().setFromPoints(points).expandByScalar(expand ?? 0);
			points = [0, 1, 2, 3, 4, 5, 6, 7].map(
				(i) =>
					new THREE.Vector3(
						i & 1 ? box.max.x : box.min.x,
						i & 2 ? box.max.y : box.min.y,
						i & 4 ? box.max.z : box.min.z
					)
			);
		}
		stage.fly(tight(camera, points, dir), seconds);
	}

	function go(step: number) {
		index = THREE.MathUtils.clamp(step, 0, steps.length - 1);
		const { highlight, ghost, show, hide, shift } = steps[index];
		if (water) {
			water.mesh.visible = !!steps[index].water;
			water.ring(steps[index].ring);
		}
		stage.floor.visible = !steps[index].water;
		craft.shift(shift);
		craft.take([], hide);
		craft.mounts(highlight ?? null, show);
		craft.paint({ ghost: new Set(ghost ?? []), highlight: highlight ?? null });
		aim(ready && !options.reducedMotion ? 1 : 0);
		renderer.shadowMap.needsUpdate = true;
		invalidate();
	}

	function sync() {
		const { clientWidth: width, clientHeight: height } = container;
		if (!width || !height || shown === `${width} ${height}`) return;
		shown = `${width} ${height}`;
		stage.resize(width, height);
		aim(0);
	}

	function draw(now: number) {
		frame = 0;
		const dt = previous ? Math.min(0.1, (now - previous) / 1000) : 1 / 60;
		previous = now;
		sync();
		const moving = stage.step(dt);
		renderer.render(scene, camera);
		container.dataset.step = String(index);
		if (!ready) {
			ready = true;
			options.onReady();
		}
		if (moving) invalidate();
		else previous = 0;
	}

	const canvas = renderer.domElement;
	canvas.setAttribute('aria-hidden', 'true');
	container.append(canvas);
	// The wheel scrolls the page until the craft has been pressed.
	controls.enableZoom = false;
	const down = () => (controls.enableZoom = true);
	const left = (event: PointerEvent) => {
		if (event.pointerType === 'mouse') controls.enableZoom = false;
	};
	const lost = (event: Event) => {
		event.preventDefault();
		options.onFail();
	};
	canvas.addEventListener('pointerdown', down, { capture: true });
	canvas.addEventListener('pointerleave', left);
	canvas.addEventListener('webglcontextlost', lost);
	controls.addEventListener('change', invalidate);
	document.addEventListener('visibilitychange', invalidate);
	const sized = new ResizeObserver(invalidate);
	const watched = new IntersectionObserver(([entry]) => {
		seen = entry.isIntersecting;
		previous = 0;
		invalidate();
	});
	go(0);
	sized.observe(container);
	watched.observe(container);

	return {
		go,
		destroy() {
			dead = true;
			cancelAnimationFrame(frame);
			sized.disconnect();
			watched.disconnect();
			document.removeEventListener('visibilitychange', invalidate);
			water?.dispose();
			craft.dispose();
			materials.dispose();
			stage.dispose();
			canvas.remove();
		}
	};
}
