// How a craft works, shown on the model: at each step the shells thin or open, the liquids move to their
// levels, and the shot and the bubbles fall and rise. All of it is the model's `how` block.
import * as THREE from 'three';
import type { Diagram, SceneData } from '../types.ts';
import { buildCraft } from './craft.ts';
import { createExplain } from './explain.ts';
import { corners, tight } from './frame.ts';
import { createMaterials } from './materials.ts';
import { holdIn } from './held.ts';
import { sectionFaces } from './section.ts';
import { createStage } from './stage.ts';

export interface HowOptions {
	reducedMotion: boolean;
	small: boolean;
	onFail(): void;
	onReady(): void;
	/** How far down the step has brought the craft, as a share of the full depth. */
	onDepth(share: number): void;
}

export interface How {
	go(step: number): void;
	destroy(): void;
}

// Seconds for a level to move to its place.
const EASE = 5;

export function createHow(container: HTMLElement, data: SceneData, options: HowOptions): How {
	const { steps, diagram, full_depth_ft: FULL = 1 } = data.how!;
	// A craft with no diagram is shown on the model itself.
	if (!diagram) return createExplain(container, data, options);
	const D: Diagram = diagram;
	const stage = createStage(data, options);
	const { renderer, scene, camera, controls } = stage;
	renderer.localClippingEnabled = true;
	// Far enough out that nothing is cut until a step cuts it.
	const FAR = 100;
	const planes = Object.fromEntries(
		Object.entries(D.cut).map(([name, { normal }]) => [
			name,
			new THREE.Plane(new THREE.Vector3().fromArray(normal), FAR)
		])
	);
	const materials = createMaterials(data, planes);
	const craft = buildCraft(data, materials, renderer, stage.small);
	scene.add(craft.group);
	const release = holdIn(scene, data, renderer, stage.small, () => {
		stage.changed();
		invalidate();
	});
	stage.floor.visible = false;
	const homes = new Map(craft.meshes.map((mesh) => [mesh, mesh.position.clone()]));
	const byId = new Map(data.parts.map((part) => [part.id, part]));
	const group = new THREE.Group();
	scene.add(group);

	const liquid = (color: string, opacity: number) =>
		new THREE.MeshStandardMaterial({
			color,
			transparent: true,
			opacity,
			roughness: 0.15,
			metalness: 0,
			depthWrite: false,
			emissive: color,
			emissiveIntensity: 0.22
		});
	// A liquid stands up to a level: what is above it is cut away.
	const levelled = (colour: string, opacity: number, height: number) => {
		const material = liquid(colour, opacity);
		const top = new THREE.Plane(new THREE.Vector3(0, -1, 0), height);
		material.clippingPlanes = [top];
		return { material, top, holds: new THREE.Group() };
	};
	const gas = levelled(D.gas.colour, D.gas.opacity, D.gas.rest);
	const sea = levelled(D.sea.colour, D.sea.opacity, D.sea.rest);
	const flood = levelled(D.flood.colour, D.flood.opacity, D.flood.empty);
	group.add(gas.holds, sea.holds, flood.holds);

	const cylinder = (radius: number, length: number, material: THREE.Material, round = 48) =>
		new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, round), material);

	// Gas and sea fill the tanks, parted at the walls.
	const [first, last] = D.tanks.walls_within;
	const walls = (byId.get(D.tanks.walls)!.params!.stations as number[]).filter(
		(x) => x > first && x < last
	);
	const marks = [D.tanks.from, ...walls, D.tanks.to];
	for (let i = 1; i < marks.length; i++) {
		for (const [into, radius] of [
			[gas, D.gas.radius],
			[sea, D.sea.radius]
		] as const) {
			const tank = cylinder(radius, marks[i] - marks[i - 1] - 0.14, into.material);
			tank.rotation.z = Math.PI / 2;
			tank.position.x = (marks[i] + marks[i - 1]) / 2;
			into.holds.add(tank);
		}
	}
	// End tanks and entrance trunk: air on the surface, water when flooded.
	for (const id of D.flood.parts) {
		for (const source of craft.meshesOf(id)) {
			const water = new THREE.Mesh(source.geometry, flood.material);
			water.position.copy(homes.get(source)!);
			water.scale.setScalar(0.95);
			flood.holds.add(water);
		}
	}
	const trunk = byId.get(D.flood.trunk)!;
	const trunkWater = cylinder(
		trunk.params!.diameter! / 2 + 0.01,
		trunk.params!.length!,
		flood.material,
		32
	);
	trunkWater.position.fromArray(trunk.position!);
	flood.holds.add(trunkWater);

	const section = sectionFaces(
		D.sections,
		data.parts,
		new THREE.MeshStandardMaterial({
			color: D.section_colour,
			roughness: 0.7,
			side: THREE.DoubleSide
		})
	);
	group.add(section);

	const many = (geometry: THREE.BufferGeometry, material: THREE.Material, count: number) => {
		const mesh = new THREE.InstancedMesh(geometry, material, count);
		mesh.frustumCulled = false;
		group.add(mesh);
		return mesh;
	};
	// Shot, drawn far larger than life.
	const outlets = D.shot.outlets.map((id) => {
		const part = byId.get(id)!;
		const [x, y, z] = part.position!;
		return new THREE.Vector3(x, y - part.params!.length! / 2, z);
	});
	const pellets = many(
		new THREE.SphereGeometry(D.shot.size, 6, 5),
		new THREE.MeshStandardMaterial({ color: '#b9bcc0', metalness: 0.8, roughness: 0.4 }),
		D.shot.count
	);
	const held = new THREE.Group();
	for (const id of D.held.tubs) {
		const fill = cylinder(
			D.held.radius,
			D.held.height,
			new THREE.MeshStandardMaterial({ color: '#8d8f93', metalness: 0.7, roughness: 0.65 }),
			40
		);
		fill.position.fromArray(byId.get(id)!.position!);
		held.add(fill);
	}
	group.add(held);
	const bubbles = many(
		new THREE.SphereGeometry(D.bubbles.size, 10, 8),
		liquid('#f0b541', 0.85),
		D.bubbles.count
	);
	const tank = byId.get(D.bubbles.from)!;
	const tankTop = tank.position![1] + tank.params!.length! / 2;

	const matrix = new THREE.Matrix4();
	let index = 0;
	let clock = 0;
	let depth = 0;
	let frame = 0;
	let previous = 0;
	let seen = true;
	let dead = false;
	let ready = false;
	let shown = '';
	const shows = (what: string) => steps[index].show.includes(what);

	// Where each pellet and bubble is at one moment.
	function scatter(time: number) {
		pellets.visible = shows('shot');
		bubbles.visible = shows('release');
		if (pellets.visible) {
			for (let i = 0; i < D.shot.count; i++) {
				const from = outlets[i % outlets.length];
				const age = (time * 0.6 + i / D.shot.count) % 1;
				const wobble = Math.sin(i * 12.9898) * 43758.5453;
				const spread = (wobble - Math.floor(wobble) - 0.5) * (0.03 + age * 0.45);
				const turn = i * 2.39996;
				matrix.makeTranslation(
					from.x + spread * Math.cos(turn),
					from.y - age * age * D.shot.fall - age * 0.3,
					from.z + spread * Math.sin(turn)
				);
				pellets.setMatrixAt(i, matrix);
			}
			pellets.instanceMatrix.needsUpdate = true;
		}
		if (bubbles.visible) {
			for (let i = 0; i < D.bubbles.count; i++) {
				const age = (time * 0.18 + i / D.bubbles.count) % 1;
				const size = 0.45 + (i % 5) * 0.16;
				matrix
					.makeScale(size, size, size)
					.setPosition(
						tank.position![0] + Math.sin(i * 7.1 + age * 6) * (0.06 + age * 0.4),
						tankTop + 0.25 + age * D.bubbles.rise,
						Math.cos(i * 3.7 + age * 5) * age * 0.35
					);
				bubbles.setMatrixAt(i, matrix);
			}
			bubbles.instanceMatrix.needsUpdate = true;
		}
	}

	/** The levels at a share `k` of the way to where the step leaves them. */
	function levels(k: number, time: number) {
		gas.top.constant = shows('release')
			? D.gas.rest - (D.gas.rest - D.gas.released) * k
			: D.gas.rest;
		sea.top.constant = shows('flooded')
			? D.sea.rising
			: shows('ends')
				? D.sea.rest + (D.sea.rising - D.sea.rest) * k
				: D.sea.rest + Math.sin(time * 0.9) * 0.05;
		flood.top.constant = shows('flooded')
			? D.flood.full
			: D.flood.empty + (D.flood.full - D.flood.empty) * k;
	}

	function aim(seconds: number) {
		const { dir, only, expand } = steps[index].view;
		const meshes = only ? only.flatMap((id) => craft.meshesOf(id)) : craft.meshes;
		let points = corners(meshes);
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
		} else {
			// Room under the craft for what falls from it.
			const floor = D.floor_point_y[shows('shot') ? 'shot' : 'rest'];
			points.push(new THREE.Vector3(0, floor, 0));
		}
		stage.fly(tight(camera, points, dir), seconds);
	}

	function go(step: number) {
		index = THREE.MathUtils.clamp(step, 0, steps.length - 1);
		const now = steps[index];
		clock = 0;
		gas.holds.visible = shows('gas');
		sea.holds.visible = shows('sea');
		flood.holds.visible = shows('ends');
		held.visible = shows('tubs');
		section.visible = shows('cut');
		for (const [name, plane] of Object.entries(planes)) {
			plane.constant = shows('cut') ? D.cut[name].at : FAR;
		}
		craft.mounts(now.highlight ?? null);
		craft.paint({
			ghost: new Set(now.show.flatMap((what) => D.ghost[what] ?? [])),
			highlight: now.highlight ?? null
		});
		aim(ready && !options.reducedMotion ? 1 : 0);
		if (options.reducedMotion) {
			depth = (now.depth_ft ?? 0) / FULL;
			options.onDepth(depth);
			levels(1, 0);
			scatter(0.4);
		}
		renderer.shadowMap.needsUpdate = true;
		invalidate();
	}

	function invalidate() {
		if (frame || dead || !seen || document.hidden) return;
		frame = requestAnimationFrame(draw);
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
		if (!options.reducedMotion) {
			clock += dt;
			const goal = (steps[index].depth_ft ?? 0) / FULL;
			depth =
				Math.abs(goal - depth) < 0.0005 ? goal : depth + (goal - depth) * (1 - Math.exp(-dt * 1.3));
			options.onDepth(depth);
			levels(Math.min(1, clock / EASE), clock);
			scatter(clock);
		}
		const moving = stage.step(dt);
		renderer.render(scene, camera);
		container.dataset.step = String(index);
		if (!ready) {
			ready = true;
			options.onReady();
		}
		if (!options.reducedMotion || moving) invalidate();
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
			group.traverse((o) => {
				if (!(o instanceof THREE.Mesh)) return;
				o.geometry.dispose();
				(o.material as THREE.Material).dispose();
			});
			release();
			craft.dispose();
			materials.dispose();
			stage.dispose();
			canvas.remove();
		}
	};
}
