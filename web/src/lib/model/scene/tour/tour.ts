// A ship walked through in stops: the craft as its own model has it, cut open where a stop looks into a
// room, the people a source puts there, and the chamber under the bow from inside.
import type * as T from 'three';
import type { SiteData, SiteStop } from '#lib/site/types.ts';
import type { SceneData } from '../../types.ts';
import type { Visit, VisitOptions } from '../village/visit.ts';
import { posed } from './figures.ts';
import type { TourKit } from './kit.ts';
import { createPeople } from '../village/people.ts';
import { createChamber } from './chamber.ts';
import { gather } from './merge.ts';
import { createRooms, openingOf, ROOMS } from './rooms.ts';
import { createCutSea } from './sea.ts';

// The after deck is opened on its near side, over the hold, from and to along the ship in metres.
const HOLD: [number, number] = [-17.2, -13.6];
// The stop seen from inside the chamber, where nothing of the ship is drawn but what stands in it.
const INSIDE = 'chamber';

// On a slow phone the saucer is a prop on the deck, a few millimetres of the screen: its lofted shells
// are drawn with few rings and without their recesses, which spares the better part of a second.
function coarser(model: SceneData): SceneData {
	return {
		...model,
		parts: model.parts.map((part) => {
			if (part.shape !== 'plan_loft') return part;
			const step = (part.params!.step ?? 0.05) * 5;
			return { ...part, params: { ...part.params, step, samples: 24, recesses: [] } };
		})
	};
}

export function tour(
	kit: TourKit,
	container: HTMLElement,
	data: SiteData,
	ship: SceneData,
	saucer: SceneData | null,
	options: VisitOptions
): Visit {
	const { three } = kit;
	// What lies inside the hull stays whole; the hull, its decks and its houses are what is cut.
	const drawn: SceneData = {
		...ship,
		// The diving well keeps its cut: its near side is taken away where the stop looks down it.
		parts: ship.parts.map((part) =>
			part.hidden_inside && part.cut !== 'well' ? { ...part, cut: undefined } : part
		)
	};
	const stage = kit.createStage(drawn, options);
	const { renderer, scene, camera, controls } = stage;
	stage.floor.visible = false;
	renderer.localClippingEnabled = true;
	// A fragment goes only where all four say so: on the near side, between the two ends and above the
	// floor. Below the floor of a room the ship stays whole, so that no other deck shows.
	const planes = [
		new three.Plane(new three.Vector3(0, 0, -1), 0),
		new three.Plane(new three.Vector3(-1, 0, 0), 0),
		new three.Plane(new three.Vector3(1, 0, 0), 0),
		new three.Plane(new three.Vector3(0, -1, 0), 0)
	];
	// The model's own cut of the well.
	const shaftCut = drawn.blueprint?.cut.well;
	const shaft = new three.Plane(new three.Vector3(...(shaftCut?.normal ?? [0, 0, -1])), 100);
	const materials = kit.createMaterials(drawn, { shell: planes[0], well: shaft });
	const well = openingOf(ship);
	const craft = kit.buildCraft(drawn, materials, renderer, options.small);
	craft.mounts(null);
	const leave = new Set(data.buildings?.[0]?.leave ?? []);
	for (const mesh of craft.meshes) {
		if (leave.has(mesh.userData.part.id)) mesh.visible = false;
		const material = mesh.material as T.Material;
		if (material.clippingPlanes?.[0] === planes[0]) {
			material.clippingPlanes = planes;
			material.clipIntersection = true;
		}
	}
	// The ship's pieces, gathered by when a stop shows them: what stands in the open, and each kind of
	// what lies inside.
	const kinds = new Map<string, T.Mesh[]>();
	for (const mesh of craft.meshes) {
		const { part } = mesh.userData;
		const kind = part.hidden_inside
			? `${part.hidden_inside} ${part.cut === 'well'} ${part.shape === 'box'}`
			: '';
		kinds.set(kind, [...(kinds.get(kind) ?? []), mesh]);
	}
	const gathered: ReturnType<typeof gather>[] = [];
	const collect = (roots: T.Object3D[]) => {
		const one = gather(kit, roots);
		gathered.push(one);
		scene.add(one.group);
		return one.group;
	};
	const shown = [...kinds.values()].map((meshes) => {
		const { part } = meshes[0].userData as { part: SceneData['parts'][number] };
		// The well's few pieces stay as they are: its walls and its water lie in the same planes, where
		// pieces moved together would speckle.
		if (part.cut !== 'well') return [collect(meshes), part] as const;
		const apart = new three.Group();
		apart.add(...meshes);
		scene.add(apart);
		return [apart, part] as const;
	});

	const held =
		saucer &&
		data.saucer &&
		kit.heldCraft(
			options.small ? coarser(saucer) : saucer,
			data.saucer!.leave ?? [],
			renderer,
			options.small
		);
	if (held) {
		held.group.position.set(...data.saucer!.position);
		held.group.rotation.y = data.saucer!.turn;
		scene.add(held.group);
	}
	const maker = createPeople(three as unknown as Parameters<typeof createPeople>[0]);
	const figures = data.figures.map((one, i) => posed(maker, one, i));
	const people = new Map<string, T.Group>();
	data.figures.forEach(({ group }, i) => {
		const together = people.get(group) ?? new three.Group();
		together.add(figures[i].group);
		people.set(group, together);
	});
	// Who is drawn at a stop never moves. One drawn smaller stays apart: the line round a figure is
	// worked out in the figure's own measure.
	for (const [group, together] of people) {
		if (together.children.every((one) => one.scale.x === 1)) people.set(group, collect([together]));
		else scene.add(together);
	}
	const sea = ship.water ? kit.createSurface(ship.water, ship.overall_box) : null;
	if (sea) scene.add(sea.mesh);
	const furnished = createRooms(kit, well);
	// The galley's two halves stay two: over the well the near one is taken away.
	const rooms = new Map<string, T.Group>();
	let near: T.Group | undefined;
	for (const [name, room] of furnished.rooms) {
		const stays = (piece: T.Object3D) =>
			!well || name !== 'galley' || piece.position.z <= well.z[1];
		rooms.set(name, collect(room.children.filter(stays)));
		const rest = room.children.filter((piece) => !stays(piece));
		if (rest.length) near = collect(rest);
	}
	// A warm lamp in the room a stop looks into.
	const lamp = new three.PointLight('#ffdcae', 0, 9, 1.4);
	scene.add(lamp);
	// The chamber itself is the round part of the nose's shell.
	const nose = drawn.parts.find(
		(part) => drawn.shells?.nose?.includes(part.id) && part.shape === 'lathe'
	);
	const inside = createChamber(kit, new three.Vector3(...(nose?.position ?? [0, 0, 0])));
	scene.add(inside.group);
	const around = ship.water && createCutSea(kit, ship.water.level, ship.water.colour);
	if (around) scene.add(around.group);

	const canvas = renderer.domElement;
	canvas.setAttribute('aria-hidden', 'true');
	container.append(canvas);
	const sky = new three.Color('#9cc3dd');
	const deep = new three.Color('#10283a');

	let stop: SiteStop = data.stops[0];
	let moving = !options.reducedMotion;
	let frame = 0;
	let previous = 0;
	let dead = false;
	let frames = 0;
	let ready = false;
	let seen = true;
	let size = '';

	function view(flight: number) {
		const narrow = container.clientWidth < 700;
		const eye = (narrow && stop.eye_narrow) || stop.eye;
		const look = (narrow && stop.look_narrow) || stop.look;
		const within = stop.id === INSIDE;
		camera.fov = within ? (narrow ? 100 : 86) : stop.wide ? 42 : 36;
		camera.near = within ? 0.02 : 0.2;
		camera.updateProjectionMatrix();
		const { clientWidth: width, clientHeight: height } = container;
		// The words take the foot of the stage: the picture is lifted clear of them.
		// The well is tall and stands to the right of the words on a wide screen.
		if (width && height)
			camera.setViewOffset(
				width,
				height,
				stop.id === 'well' && !narrow ? -width * 0.2 : 0,
				height *
					(within ? 0.08 : stop.id === 'well' ? (narrow ? 0.15 : 0.07) : narrow ? 0.17 : 0.2),
				width,
				height
			);
		controls.minDistance = within ? 0.05 : 2;
		controls.maxDistance = within ? 1.4 : 90;
		stage.fly({ position: new three.Vector3(...eye), target: new three.Vector3(...look) }, flight);
	}

	function arrange() {
		const within = stop.id === INSIDE;
		// The diving well is seen with the galley over it, the ship opened down to her bottom.
		const down = stop.id === 'well';
		const room = ROOMS[down ? 'galley' : stop.id];
		const hold = stop.id === 'after-deck';
		// A room is opened right across and down to its floor; the hold on the near side only. Over the
		// well the opening is wider than the galley, so that the eye sees past its ends.
		const [from, to] = down ? [4.2, 10.8] : room ? room.x : HOLD;
		const open = !!room || hold;
		// With nothing to open the first plane keeps everything.
		planes[0].constant = down && well ? well.z[1] : room ? -100 : open ? 0 : 100;
		planes[1].constant = open ? from : -100;
		planes[2].constant = open ? -to : -100;
		planes[3].constant = room && !down ? room.floor - 0.02 : -100;
		shaft.constant = down ? (shaftCut?.at ?? 100) : 100;
		const atShaft = down || stop.id === 'galley';
		for (const [group, part] of shown) {
			// Inside a room only what is drawn for it stands, and in the galley the model's well.
			const kept = !part.hidden_inside || (atShaft && part.cut === 'well');
			// Under the bow the model's couch stands; the ladder there is drawn with the chamber.
			const couch = part.hidden_inside === 'nose' && part.shape === 'box';
			group.visible = within ? couch : !room || kept;
		}
		for (const [name, group] of rooms) group.visible = name === (down ? 'galley' : stop.id);
		// Over the well the galley's near half is taken away, to look down the shaft.
		if (near) near.visible = stop.id === 'galley';
		inside.group.visible = within;
		if (held) held.group.visible = !within;
		for (const [group, figures] of people) {
			figures.visible =
				group === stop.id ||
				(down && group === 'galley') ||
				(stop.id === 'galley' && group === 'well');
		}
		// Below the waterline the sea is drawn round the opening, with its line on the cut hull.
		const below = !!room && (down || room.floor < (ship.water?.level ?? 0));
		if (sea) sea.mesh.visible = !within && !below;
		if (around) {
			around.group.visible = below;
			if (below)
				around.open(from, to, down ? 3.8 : room.half, down && well ? well.z[1] : -room.half);
		}
		scene.background = within ? deep : sky;
		const [x, y] = stop.look;
		lamp.intensity = within ? 1.6 : room ? 6 : 0;
		lamp.position.set(within ? x - 1 : x, within ? y + 0.55 : y + 0.9, within ? 0 : 0.6);
		renderer.shadowMap.needsUpdate = true;
	}

	function sync() {
		const { clientWidth: width, clientHeight: height } = container;
		if (!width || !height || size === `${width} ${height}`) return false;
		size = `${width} ${height}`;
		stage.resize(width, height);
		return true;
	}

	function invalidate() {
		if (frame || dead || !seen || document.hidden) return;
		frame = requestAnimationFrame(draw);
	}

	function draw(now: number) {
		frame = 0;
		const dt = previous ? Math.min(0.1, (now - previous) / 1000) : 0;
		previous = now;
		if (sync()) view(0);
		const flying = stage.step(dt || 1 / 60);
		const alive = moving && !options.reducedMotion && stop.id === INSIDE;
		if (alive) inside.uniforms.time.value += dt;
		renderer.render(scene, camera);
		container.dataset.frames = String(++frames);
		container.dataset.calls = String(renderer.info.render.calls);
		container.dataset.triangles = String(renderer.info.render.triangles);
		if (!ready) {
			ready = true;
			options.onReady();
		}
		if (flying || alive) invalidate();
		else previous = 0;
	}

	function go(id: string) {
		const found = data.stops.find((one) => one.id === id);
		if (!found || (ready && found === stop)) return;
		stop = found;
		arrange();
		// Into the chamber and out of it there is no way to fly.
		view(!ready || id === INSIDE || camera.near < 0.1 ? 0 : 1.1);
		invalidate();
	}

	controls.enableZoom = false;
	controls.addEventListener('change', invalidate);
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
	options.onLabels?.([]);
	sync();
	arrange();
	view(0);
	invalidate();

	return {
		go,
		move(on) {
			moving = on;
			invalidate();
		},
		nudge(yaw, pitch, closer) {
			stage.stopTween();
			const offset = camera.position.clone().sub(controls.target);
			const length = three.MathUtils.clamp(
				offset.length() * closer,
				controls.minDistance,
				controls.maxDistance
			);
			const around = Math.atan2(offset.x, offset.z) + yaw;
			const down = three.MathUtils.clamp(Math.acos(offset.y / offset.length()) + pitch, 0.25, 1.75);
			camera.position
				.set(Math.sin(down) * Math.sin(around), Math.cos(down), Math.sin(down) * Math.cos(around))
				.multiplyScalar(length)
				.add(controls.target);
			controls.update();
			invalidate();
		},
		// The tour has no film.
		direct: () => null,
		redraw: invalidate,
		destroy() {
			dead = true;
			cancelAnimationFrame(frame);
			sized.disconnect();
			watched.disconnect();
			document.removeEventListener('visibilitychange', invalidate);
			canvas.removeEventListener('webglcontextlost', lost);
			sea?.dispose();
			held?.dispose();
			craft.dispose();
			materials.dispose();
			for (const one of gathered) one.dispose();
			furnished.dispose();
			for (const person of figures) person.dispose();
			inside.dispose();
			around?.dispose();
			stage.dispose();
			canvas.remove();
		}
	};
}
