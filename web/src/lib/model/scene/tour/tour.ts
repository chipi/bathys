// A ship walked through in stops: the craft as its own model has it, cut open where a stop looks into a
// room, the people a source puts there, and the chamber under the bow from inside.
import type * as T from 'three';
import type { SiteData, SiteStop } from '#lib/site/types.ts';
import type { SceneData } from '../../types.ts';
import type { Visit, VisitOptions } from '../village/visit.ts';
import { posed } from './figures.ts';
import type { TourKit } from './kit.ts';
import { createRooms, ROOMS, WELL } from './rooms.ts';

// The after deck is opened on its near side, over the hold, from and to along the ship in metres.
const HOLD: [number, number] = [-17.2, -13.6];
// The stop seen from inside the chamber, where nothing of the ship is drawn but what stands in it.
const INSIDE = 'chamber';

// The chamber from inside: a steel ball with five round windows ahead, the sea through them.
function chamber(kit: TourKit, centre: T.Vector3) {
	const { three } = kit;
	const windows = [-58, -29, 0, 29, 58].map((turn) => {
		const a = three.MathUtils.degToRad(turn);
		return new three.Vector3(Math.cos(a), -0.12, Math.sin(a)).normalize();
	});
	const uniforms = { time: { value: 0 }, ports: { value: windows } };
	const shell = new three.Mesh(
		new three.SphereGeometry(0.66, 64, 48),
		new three.ShaderMaterial({
			side: three.BackSide,
			uniforms,
			vertexShader: `varying vec3 vD; void main() { vD = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
			fragmentShader: `uniform float time; uniform vec3 ports[5]; varying vec3 vD;
        void main() {
          vec3 d = normalize(vD);
          float near = 0.0;
          vec2 across = vec2(0.0);
          for (int i = 0; i < 5; i++) {
            float a = acos(clamp(dot(d, ports[i]), -1.0, 1.0));
            if (a < 0.19) near = 1.0 - a / 0.19;
            else if (a < 0.235) near = -1.0;
          }
          vec3 steel = vec3(0.2, 0.22, 0.22) * (0.55 + 0.45 * d.y) + 0.05;
          // The way down, open at the top.
          if (d.y > 0.86) steel = vec3(0.03);
          // Rows of rivets round the shell.
          float row = smoothstep(0.035, 0.0, abs(fract(d.y * 4.0) - 0.5) / 4.0);
          steel += row * 0.06 * step(0.5, fract(atan(d.z, d.x) * 14.0));
          vec3 sea = mix(vec3(0.02, 0.16, 0.26), vec3(0.28, 0.66, 0.74), smoothstep(-0.32, 0.12, d.y));
          float ripple = sin(d.z * 70.0 + time * 1.3) * sin(d.y * 90.0 - time);
          sea += max(ripple, 0.0) * 0.06 * smoothstep(-0.1, 0.1, d.y);
          vec3 colour = near > 0.0 ? sea * (0.75 + 0.25 * smoothstep(0.0, 0.3, near)) : near < 0.0 ? vec3(0.42, 0.36, 0.22) : steel;
          gl_FragColor = vec4(colour, 1.0);
          #include <colorspace_fragment>
        }`
		})
	);
	shell.position.copy(centre);
	return { mesh: shell, uniforms };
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
		parts: ship.parts.map((part) => (part.hidden_inside ? { ...part, cut: undefined } : part))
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
	const materials = kit.createMaterials(drawn, { shell: planes[0] });
	const craft = kit.buildCraft(drawn, materials, renderer, options.small);
	craft.mounts(null);
	scene.add(craft.group);
	const leave = new Set(data.buildings?.[0]?.leave ?? []);
	for (const mesh of craft.meshes) {
		if (leave.has(mesh.userData.part.id)) mesh.visible = false;
		const material = mesh.material as T.Material;
		if (material.clippingPlanes?.length) {
			material.clippingPlanes = planes;
			material.clipIntersection = true;
		}
	}
	const shown = craft.meshes.map((mesh) => [mesh, mesh.visible] as const);

	const held =
		saucer &&
		data.saucer &&
		kit.heldCraft(saucer, data.saucer!.leave ?? [], renderer, options.small);
	if (held) {
		held.group.position.set(...data.saucer!.position);
		held.group.rotation.y = data.saucer!.turn;
		scene.add(held.group);
	}
	const maker = kit.createPeople(three as unknown as Parameters<TourKit['createPeople']>[0]);
	const figures = data.figures.map((one, i) => posed(maker, one, i));
	const people = new Map<string, T.Group>();
	data.figures.forEach(({ group }, i) => {
		const together = people.get(group) ?? new three.Group();
		together.add(figures[i].group);
		people.set(group, together);
	});
	for (const figures of people.values()) scene.add(figures);
	const sea = ship.water ? kit.createSurface(ship.water, ship.overall_box) : null;
	if (sea) scene.add(sea.mesh);
	const furnished = createRooms(kit);
	for (const group of furnished.rooms.values()) scene.add(group);
	// A warm lamp in the room a stop looks into.
	const lamp = new three.PointLight('#ffdcae', 0, 9, 1.4);
	scene.add(lamp);
	// The chamber itself is the round part of the nose's shell.
	const nose = drawn.parts.find(
		(part) => drawn.shells?.nose?.includes(part.id) && part.shape === 'lathe'
	);
	const inside = chamber(kit, new three.Vector3(...(nose?.position ?? [0, 0, 0])));
	scene.add(inside.mesh);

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
	let ready = false;
	let seen = true;
	let size = '';

	function view(flight: number) {
		const narrow = container.clientWidth < 700;
		const eye = (narrow && stop.eye_narrow) || stop.eye;
		const look = (narrow && stop.look_narrow) || stop.look;
		const within = stop.id === INSIDE;
		camera.fov = within ? (narrow ? 96 : 74) : stop.wide ? 42 : 36;
		camera.near = within ? 0.02 : 0.2;
		camera.updateProjectionMatrix();
		const { clientWidth: width, clientHeight: height } = container;
		// The words take the foot of the stage: the picture is lifted clear of them.
		if (width && height)
			camera.setViewOffset(
				width,
				height,
				0, // The well is tall: it is lifted less, to keep the galley over it in the picture.
				height * (stop.id === 'well' ? 0.1 : narrow ? 0.17 : 0.2),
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
		const well = stop.id === 'well';
		const room = ROOMS[well ? 'galley' : stop.id];
		const hold = stop.id === 'after-deck';
		// A room is opened right across and down to its floor; the hold on the near side only.
		// Over the well the opening is wider than the galley, so that the eye sees past its ends.
		const [from, to] = well ? [4.2, 10.8] : room ? room.x : HOLD;
		const open = !!room || hold;
		// With nothing to open the first plane keeps everything.
		planes[0].constant = well ? WELL.z[1] : room ? -100 : open ? 0 : 100;
		planes[1].constant = open ? from : -100;
		planes[2].constant = open ? -to : -100;
		planes[3].constant = room && !well ? room.floor - 0.02 : -100;
		for (const [mesh, was] of shown) {
			const { part } = mesh.userData;
			// Inside a room only what is drawn for it stands: the plan's blocks would pass through it.
			mesh.visible =
				was && (within ? part.hidden_inside === 'nose' : !(room && part.hidden_inside));
		}
		for (const [name, group] of furnished.rooms) {
			group.visible = well ? name === 'galley' || name === 'well' : name === stop.id;
			if (name === 'galley' && stop.id === 'galley') group.visible = true;
		}
		const shaft = furnished.rooms.get('well')!;
		shaft.visible = well || stop.id === 'galley';
		// Over the well the galley's near half is taken away, to look down the shaft.
		for (const piece of furnished.rooms.get('galley')!.children) {
			piece.visible = !well || piece.position.z <= WELL.z[1];
		}
		inside.mesh.visible = within;
		if (held) held.group.visible = !within;
		for (const [group, figures] of people) {
			figures.visible =
				group === stop.id ||
				(well && group === 'galley') ||
				(stop.id === 'galley' && group === 'well');
		}
		const below = !!room && room.floor < (ship.water?.level ?? 0);
		if (sea) sea.mesh.visible = !within && (!below || well);
		scene.background = within || below ? deep : sky;
		const [x, y] = stop.look;
		lamp.intensity = within ? 1.2 : room ? 6 : 0;
		lamp.position.set(within ? x - 1 : x, within ? y + 0.45 : y + 0.9, within ? 0 : 0.6);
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
			furnished.dispose();
			for (const person of figures) person.dispose();
			inside.mesh.geometry.dispose();
			(inside.mesh.material as T.Material).dispose();
			stage.dispose();
			canvas.remove();
		}
	};
}
