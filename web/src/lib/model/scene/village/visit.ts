// A site walked round: its buildings, its reef and the sea about them, and a craft that stands in it drawn
// from the craft's own model. It is reached by a dynamic import from the viewer, so no craft's page carries it.
import * as THREE from './lent.ts';
import { OrbitControls, mergeGeometries, createMaterials, heldCraft, sealedIn } from './lent.ts';
import type { SiteData, SitePart, SiteStop } from '#lib/site/types.ts';
import type { SceneData, ScenePart } from '../../types.ts';
import { finishesOf, piecesOf } from './built-from.ts';
import { hold } from './lent.ts';
import type { Kit as Engine } from './kit.ts';
import { painting, paintLater } from './beast.ts';
import { growing, type Growth } from './growth.ts';
import { animals } from './fauna.ts';
import type { Director, Stage } from './film/director.ts';
import type { Kit } from './film/kit.ts';
import { KEY_KINDS, keyAnimals } from './key-animals.ts';
import { bubbles } from './life.ts';
import { partedCraft } from './parted.ts';
import { createPeople } from './people.ts';
import { craftLamp, corals, ground as groundOf, reefMesh, underwater } from './reef.ts';
import { shapesOf } from './shapes.ts';
import { createSkin } from './skin.ts';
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
	// The one opening for a film: it takes the scene over until `direct(null)`, and the stop comes back.
	direct(make: ((stage: Stage) => Director) | null): Director | null;
	// Draws again, after a press has changed what the film is at.
	redraw(): void;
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

// What the water's skin takes of the drawing library, named one by one: handing over the whole of it
// would put all of it into the viewer.
const skinKit = () => ({
	CircleGeometry: THREE.CircleGeometry,
	ShaderMaterial: THREE.ShaderMaterial,
	DoubleSide: THREE.DoubleSide,
	Mesh: THREE.Mesh,
	Vector3: THREE.Vector3
});

// Rooms held dry by air: they keep their colours, and their lamps make them warm.
const DRY = ['house-inside', 'cabin-inside'];

// What a film is lent of the drawing library.
const filmKit = (): Kit => ({
	AdditiveBlending: THREE.AdditiveBlending,
	BoxGeometry: THREE.BoxGeometry,
	BufferAttribute: THREE.BufferAttribute,
	BufferGeometry: THREE.BufferGeometry,
	CircleGeometry: THREE.CircleGeometry,
	Color: THREE.Color,
	ConeGeometry: THREE.ConeGeometry,
	CylinderGeometry: THREE.CylinderGeometry,
	DoubleSide: THREE.DoubleSide,
	Group: THREE.Group,
	Vector2: THREE.Vector2,
	PointLight: THREE.PointLight,
	LatheGeometry: THREE.LatheGeometry,
	Mesh: THREE.Mesh,
	MeshBasicMaterial: THREE.MeshBasicMaterial,
	BackSide: THREE.BackSide,
	MeshStandardMaterial: THREE.MeshStandardMaterial,
	PlaneGeometry: THREE.PlaneGeometry,
	Points: THREE.Points,
	Quaternion: THREE.Quaternion,
	ShaderMaterial: THREE.ShaderMaterial,
	SphereGeometry: THREE.SphereGeometry,
	Vector3: THREE.Vector3,
	mergeGeometries
});

/** A piece of a building as it goes into the scene: its shapes where they stand, and what it goes with. */
export interface Placed {
	group: string;
	layer?: string;
	finish: string;
	// The building it is a small fitting of, drawn only from close by.
	fine?: string;
	shapes: () => THREE.BufferGeometry[];
}

const sitePieces = (parts: SitePart[]): Placed[] =>
	parts.map((part) => ({
		group: part.group,
		layer: part.layer,
		finish: part.finish,
		shapes: () => shapesOf(part)
	}));

// Parts gathered into one mesh for each group, lid and finish: few draw calls for a thousand pieces.
function buildings(
	parts: Placed[],
	glows: Record<string, number>,
	materials: ReturnType<typeof createMaterials>,
	wetten: (material: THREE.MeshStandardMaterial) => void,
	time: { value: number }
) {
	const found = new Map<string, { part: Placed; geometries: THREE.BufferGeometry[] }>();
	for (const part of parts) {
		const key = `${part.group}|${part.layer ?? ''}|${part.finish}|${part.fine ?? ''}`;
		const held = found.get(key) ?? { part, geometries: [] };
		found.set(key, held);
		for (const source of part.shapes()) {
			const geometry = source.index ? source.toNonIndexed() : source;
			for (const name of Object.keys(geometry.attributes)) {
				if (name !== 'position' && name !== 'normal') geometry.deleteAttribute(name);
			}
			geometry.clearGroups();
			geometry.setAttribute('aCraft', geometry.attributes.position.clone());
			held.geometries.push(geometry);
		}
	}
	// One material for each finish wet, and one for it dry.
	const made = new Map<string, THREE.MeshStandardMaterial>();
	return [...found.values()].map(({ part, geometries }) => {
		const geometry = mergeGeometries(geometries);
		for (const one of geometries) one.dispose();
		if (part.finish === 'water') {
			// Open water in a hatch or a floor is a skin of its own: bright from below, dark from above.
			geometry.computeBoundingBox();
			const box = geometry.boundingBox!;
			const at = box.getCenter(new THREE.Vector3());
			const skin = createSkin(
				skinKit(),
				[at.x, box.max.y, at.z],
				(box.max.x - box.min.x) / 2,
				time
			);
			skin.userData = { group: part.group, layer: part.layer, fine: part.fine };
			geometry.dispose();
			return skin;
		}
		const dry = DRY.includes(part.group) || part.finish.startsWith('lining');
		const shared = materials.get(part as unknown as ScenePart);
		const key = `${shared.uuid}|${dry}`;
		let material = made.get(key);
		if (!material) {
			material = shared.clone();
			material.onBeforeCompile = shared.onBeforeCompile;
			if (Object.hasOwn(shared, 'customProgramCacheKey')) {
				material.customProgramCacheKey = shared.customProgramCacheKey;
			}
			const glow = glows[part.finish];
			if (glow || dry) {
				material.emissive.copy(material.color);
				material.emissiveIntensity = glow ?? 0.2;
			}
			// Paint in shadow takes the dusk's blue, and does not turn a flat green.
			else material.emissive.set('#07173e');
			// What shines keeps its own colour: only the haze takes from it.
			if (!dry && !(glow && part.finish !== 'lining')) wetten(material);
			made.set(key, material);
		}
		const mesh = new THREE.Mesh(geometry, material);
		mesh.userData = { group: part.group, layer: part.layer, fine: part.fine, finish: part.finish };
		if (material.transparent) mesh.renderOrder = 3;
		return mesh;
	});
}

// A building's model keeps some things for its own page that stand otherwise in the village, as the plain
// bird of a house whose living one is on the perch there.
const perched = (building: SiteData['buildings'][number]) =>
	building.data && building.leave
		? {
				...building,
				data: {
					...building.data,
					parts: building.data.parts.filter((one) => !building.leave!.includes(one.id))
				}
			}
		: building;

// Every picture the materials under `thing` hold.
function picturesOf(thing: THREE.Object3D) {
	const found: THREE.Texture[] = [];
	thing.traverse((o) => {
		const material = (o as THREE.Mesh).material;
		for (const one of material ? [material].flat() : []) {
			for (const value of Object.values(one)) {
				if ((value as THREE.Texture | null)?.isTexture) found.push(value as THREE.Texture);
			}
		}
	});
	return found;
}

/** What the viewer calls: the engine is handed over first, and everything here is built with it. */
export function openVisit(engine: Engine, ...visit: Parameters<typeof createVisit>): Visit {
	hold(engine);
	return createVisit(...visit);
}

function createVisit(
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
	renderer.debug.checkShaderErrors = import.meta.env?.DEV ?? false;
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
	// Dusk on 6 July 1963: soft light from above, the sun already under the sea's edge, and a faint moon
	// just risen over the reef. It does not change as the eye moves.
	const above = new THREE.HemisphereLight('#9ab2f0', '#232b52', 2.9);
	const moon = new THREE.DirectionalLight('#b8c8e8', 0.12);
	moon.position.set(19.8, 20.1, 10.2);
	scene.add(above, moon);
	const points = data.lights.map(({ at, colour, intensity, reach }) => {
		const light = new THREE.PointLight(colour, intensity, reach, 1.6);
		light.position.set(...at);
		scene.add(light);
		return light;
	});

	// A soft glow where a lamp or a lit window shows through the water.
	const halo = glowTexture();
	const beacons: THREE.Sprite[] = [];
	const glows = data.lights.map(({ at, colour, reach, halo: wide }) => {
		const glow = new THREE.Sprite(
			new THREE.SpriteMaterial({
				map: halo,
				color: colour,
				opacity: 0.18,
				blending: THREE.AdditiveBlending,
				depthWrite: false,
				transparent: true
			})
		);
		glow.position.set(...at);
		// A lamp's glass glows small; the lamps that mark the house, the hangar and the cabin glow wider,
		// so that they carry over the distance.
		glow.scale.setScalar(wide ?? Math.min(1.2, reach * 0.12));
		glow.material.opacity = wide ? 0.75 : 0.18;
		// The wide glow is what the eye has of a lit place far off: the haze does not take it.
		glow.material.fog = !wide;
		if (wide) glow.material.color.set('#ff9d3f');
		if (wide) beacons.push(glow);
		glow.renderOrder = 4;
		scene.add(glow);
		return glow;
	});

	const materials = createMaterials({
		finishes: finishesOf(data.buildings, data.finishes),
		colours: {},
		parts: []
	} as unknown as SceneData);
	const wetten = (material: THREE.MeshStandardMaterial) => underwater(material, data.lights);
	const built = buildings(
		[...sitePieces(data.parts), ...data.buildings.map(perched).flatMap(piecesOf)],
		data.glow,
		materials,
		wetten,
		water.time
	);
	scene.add(...built);
	// The ships overhead, each from its own parts, set at her waterline.
	const fleet = data.ships.map((ship) => {
		const own = createMaterials(ship as unknown as SceneData);
		const hull = new THREE.Group();
		hull.add(...buildings(sitePieces(ship.parts), {}, own, wetten, water.time));
		hull.position.set(ship.position[0], -ship.level, ship.position[2]);
		hull.rotation.y = ship.turn;
		scene.add(hull);
		return own;
	});
	const surface = groundOf(data.reef, small);
	const bed = reefMesh(data.reef, data.lights, surface);
	scene.add(bed);
	const lent = filmKit();
	const maker = createPeople(lent);
	const people = maker.still(data.figures, { wetten });
	for (const group of people.values()) scene.add(group);
	// The saucer stands in the hangar's air; seen from the water, the water takes from it too.
	const saucerWet = { value: 1 };
	const craftMade =
		craft &&
		heldCraft(
			craft,
			[...(data.saucer.leave ?? []), ...sealedIn(craft)],
			renderer,
			small,
			(material) => underwater(material, data.lights, 0, saucerWet)
		);
	if (craftMade) {
		craftMade.group.position.set(...data.saucer.position);
		craftMade.group.rotation.y = data.saucer.turn;
		scene.add(craftMade.group);
	}

	let alive: ReturnType<typeof animals> | undefined;

	let keyed: ReturnType<typeof keyAnimals> | null = null;
	let air: ReturnType<typeof bubbles> | undefined;
	let worn: Growth | undefined;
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
	let film: Director | null = null;
	let lensed = '';
	let spared = '';
	let drawn = 0;
	let flight: {
		t: number;
		eye: THREE.Vector3;
		look: THREE.Vector3;
		from: THREE.Vector3;
		at: THREE.Vector3;
	} | null = null;

	let hidden: string[] = [];
	// The buildings whose small fittings are drawn: the ones the eye stands in or close before.
	const close = new Set<string>();
	// Within the closed dome of the hangar, what stands round it cannot be seen, and is not drawn.
	let within = false;
	const ROUND = /^(house|cabin|shed|pens|cages)/;

	function show() {
		for (const mesh of built) {
			const { group, layer, fine } = mesh.userData;
			// A film's shot may leave more undrawn than the walk does.
			const spared =
				film?.lean && (film.lean.includes(group) || (fine && film.lean.includes('fine')));
			mesh.visible =
				!spared &&
				!hidden.includes(layer) &&
				(!fine || close.has(fine)) &&
				!(within && ROUND.test(group));
		}
	}

	function approach() {
		let changed = false;
		for (const { group, position, near } of data.buildings) {
			const within = camera.position.distanceTo(new THREE.Vector3(...position)) < near;
			if (within === close.has(group)) continue;
			changed = true;
			if (within) close.add(group);
			else close.delete(group);
		}
		if (changed) show();
	}

	function hide(layers: string[] = []) {
		hidden = layers;
		show();
		// Figures stay, whatever is taken off round them.
	}

	// Narrow pictures see wider, so that a house still fits a phone held upright.
	function lens() {
		const aspect = camera.aspect;
		const wide = film ? film.wide : stop.wide;
		const own = film?.across;
		const across = THREE.MathUtils.degToRad(own ?? (aspect < 1 ? 52 : 70) + (wide ? 22 : 0));
		camera.fov = THREE.MathUtils.clamp(
			THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(across / 2) / aspect)),
			34,
			own ? 96 : 78
		);
		camera.updateProjectionMatrix();
	}

	// How far a reader may tilt under a stop's own view: from further below, the open floors show what
	// no eye in the sea would.
	let tilt = Math.PI - 0.15;

	function go(id: string, fly = true) {
		const next = data.stops.find((one) => one.id === id);
		if (!next) return;
		stop = next;
		turned = false;
		if (film) return;
		hide(stop.hide ?? []);
		lens();
		// A phone held upright is composed for on its own, where the stop says how.
		const narrow = container.clientWidth < container.clientHeight;
		const eye = new THREE.Vector3(...((narrow && stop.eye_narrow) || stop.eye));
		const look = new THREE.Vector3(...((narrow && stop.look_narrow) || stop.look));
		const from = new THREE.Spherical().setFromVector3(eye.clone().sub(look));
		tilt = Math.min(Math.PI - 0.15, from.phi + 0.25);
		if (!fly || reducedMotion) {
			controls.maxPolarAngle = tilt;
			camera.position.copy(eye);
			controls.target.copy(look);
			flight = null;
			controls.update();
		} else flight = { t: 0, eye, look, from: camera.position.clone(), at: controls.target.clone() };
		invalidate();
	}

	// Below the ledge the eye stays out over the drop: turned further toward the reef it would be lifted
	// onto the sand above.
	function turnLimit() {
		if (flight || !stop || camera.position.y >= -12.4 || controls.target.x >= -10) {
			controls.minAzimuthAngle = -Infinity;
			controls.maxAzimuthAngle = Infinity;
			return;
		}
		const round = new THREE.Spherical().setFromVector3(
			camera.position.clone().sub(controls.target)
		);
		const across = round.radius * Math.sin(round.phi);
		const most = Math.asin(THREE.MathUtils.clamp((-15 - controls.target.x) / across, -0.98, 1));
		controls.minAzimuthAngle = -Math.PI - most;
		controls.maxAzimuthAngle = most;
	}

	// The ground's height in the cut through the reef.
	function floorAt(x: number) {
		const p = data.reef.profile;
		for (let i = 1; i < p.length; i++) {
			const [ax, ay] = p[i - 1];
			const [bx, by] = p[i];
			if (x <= ax && x >= bx) return by + ((ay - by) * (x - bx)) / (ax - bx || 1);
		}
		return -12;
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
		const c = camera.position;
		c.y = Math.min(c.y, -0.5);
		if (c.x >= -10) c.y = Math.max(c.y, floorAt(c.x) + 0.6);
		else if (c.y < -12.4) c.x = Math.min(c.x, -15);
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
		if (film || turned || flight || !['village', 'arrive'].includes(stop.id)) {
			return options.onLabels([]);
		}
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
		// A frame asked for before the film went out of sight would bring its sound back.
		if (film && (!seen || document.hidden)) return;
		// A film on a phone is drawn thirty times a second, which spares its battery.
		if (film?.running && small && now - drawn < 30) return invalidate();
		drawn = now;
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
		controls.maxPolarAngle = flight ? Math.PI - 0.15 : tilt;
		turnLimit();
		const turning = controls.update();
		if (film) {
			film.frame(dt);
			// The second may have been sought to, so the lens is held to what was last drawn.
			const asked = `${film.wide} ${film.across}`;
			if (asked !== lensed) lens();
			lensed = asked;
			// A reader who has taken hold is kept in the water, as on the walk.
			if (film.held) hold();
		} else if (!flight) hold();
		camera.lookAt(controls.target);
		if (film) clock = film.clock;
		else if (moving) clock += dt;
		water.time.value = clock;
		// Near by, the lit place itself is seen, and the wide glow round it fades.
		for (const glow of beacons) {
			const far = THREE.MathUtils.smoothstep(camera.position.distanceTo(glow.position), 8, 25);
			glow.material.opacity = THREE.MathUtils.lerp(0.1, 0.75, far);
		}
		if (air) air.time.value = clock;
		if (moving || film) alive?.move(clock);
		keyed?.move(clock, camera.position);
		if (craftMade) {
			// It stands inside the hangar: from far off none of it is seen.
			const away = camera.position.distanceTo(craftMade.group.position);
			// Nor from outside and above it, where the dome is in the way, unless the dome is taken off.
			const from = camera.position.clone().sub(craftMade.group.position);
			const inside = (from.x ** 2 + from.z ** 2) / 9 + Math.max(0, from.y) ** 2 / 14 < 1;
			const open = hidden.includes('hangar-lid');
			const seen = from.y < -0.3 || inside || open;
			const enclosed = inside && from.y > -0.3 && !open;
			if (enclosed !== within) {
				within = enclosed;
				show();
			}
			craftMade.group.visible = seen && away < 13;
			// From under the water its small fittings are not made out; in the dry, or with the dome off, they are.
			craftMade.fine.visible = away < 4.5 && (enclosed || open);
			saucerWet.value = away < 3.4 ? 0 : 1;
		}
		if (worn) {
			// The saucer is a large share of a frame: while it is seen, only the nearest bodies are drawn.
			const crowded = craftMade?.group.visible || film?.lean?.includes('growth');
			worn.update(hidden, camera.position, crowded ? 5 : 11);
			// From inside the hangar's dome nothing that grows outside is seen.
			worn.group.visible = !within;
		}
		approach();
		const spare = film?.lean?.join(' ') ?? '';
		if (spare !== spared) {
			spared = spare;
			show();
			// The farthest and coarsest of the coral, for a shot that looks past it.
			const none = !!film?.lean?.includes('far');
			scene.traverse((o) => {
				const many = o as THREE.InstancedMesh;
				if (!many.isInstancedMesh || !many.name.endsWith('-far')) return;
				many.userData.all ??= many.count;
				many.count = none ? 0 : many.userData.all;
			});
		}
		const living = !film?.lean?.includes('life');
		if (alive) alive.group.visible = living && skinned;
		if (keyed) keyed.group.visible = living && skinned;
		water.from(camera.position);
		const points = renderer.domElement.height * 0.9;
		water.scale.value = points;
		if (air) air.scale.value = points;
		film?.after();
		if (!holding) renderer.render(scene, camera);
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
		if ((film ? film.running : moving) || flight || turning) return invalidate();
		previous = 0;
		container.dataset.rest = String(!frame);
	}

	// The page answers between the steps of this work: it is done in pieces of a few milliseconds.
	const breathe = () =>
		new Promise<void>((resolve) => {
			const channel = new MessageChannel();
			channel.port1.onmessage = () => resolve();
			channel.port2.postMessage(null);
		});

	async function inPieces<T>(work: Generator<void, T>) {
		let since = performance.now();
		let step = work.next();
		while (!step.done && !dead) {
			if (performance.now() - since > 8) {
				await breathe();
				since = performance.now();
			}
			if (!dead) step = work.next();
		}
		return step.value as T;
	}

	// The shaders of what is new are built aside before a frame asks for them; until then the last
	// picture stays on the screen.
	let holding = false;
	async function ready() {
		holding = true;
		try {
			await renderer.compileAsync(scene, camera);
		} finally {
			holding = false;
			invalidate();
		}
	}

	// The animals are seen once their skins are painted: from the first view they are specks or less.
	let skinned = false;

	async function populate() {
		if (dead) return;
		scene.add(corals(data.reef, data.lights, surface, small, bed.geometry));
		await breathe();
		if (dead) return;
		const others = data.life.filter((one) => !KEY_KINDS.includes(one.kind));
		alive = paintLater(() => animals(others, small, surface, wetten, data.lights));
		alive.group.visible = false;
		scene.add(alive.group);
		await breathe();
		if (dead) return;
		keyed = paintLater(() => keyAnimals(data.life, { wetten, ground: surface }));
		keyed.group.visible = false;
		scene.add(keyed.group);
		// The crowds take their levels of detail from where the eye now is.
		keyed.move(clock, camera.position);
		await breathe();
		if (dead) return;
		// Steel after a year or two in the sea, on the buildings the village draws.
		const grown = await inPieces(
			growing(data.buildings.map(perched), data.parts, data.lights, small, built)
		);
		if (dead) return;
		worn = grown;
		scene.add(worn.group);
		air = bubbles(data.bubbles);
		scene.add(air.points);
		await ready();
		await inPieces(painting());
		if (dead) return;
		// One animal comes into view with each frame: each brings its pictures to the graphics card.
		const unseen = [...alive.group.children, ...keyed.group.children];
		for (const one of unseen) one.visible = false;
		alive.group.visible = keyed.group.visible = true;
		await ready();
		skinned = true;
		const frame = () => new Promise(requestAnimationFrame);
		const sent = new Set<THREE.Texture>();
		for (const one of unseen) {
			// Its pictures first, one to a frame.
			for (const picture of picturesOf(one)) {
				if (dead) return;
				if (sent.has(picture)) continue;
				sent.add(picture);
				renderer.initTexture(picture);
				await frame();
			}
			if (dead) return;
			one.visible = true;
			invalidate();
			await frame();
		}
		// Every triangle of the scene, so that no view a reader turns to can pass the limit. Of a thing
		// kept at several levels of detail only one is ever drawn: the finest is counted.
		let total = 0;
		const tally = (o: THREE.Object3D) => {
			const drawn = o as THREE.InstancedMesh;
			if (drawn.isInstancedMesh && !drawn.visible) return;
			const shape = drawn.isMesh ? drawn.geometry : null;
			if (shape) {
				const count = shape.index ? shape.index.count : shape.attributes.position.count;
				total += (count / 3) * (drawn.isInstancedMesh ? drawn.count : 1);
			}
			const levels = o as THREE.LOD;
			for (const child of levels.isLOD ? [levels.levels[0].object] : o.children) tally(child);
		};
		tally(scene);
		container.dataset.total = String(Math.round(total));
		container.dataset.full = 'true';
		invalidate();
	}

	controls.addEventListener('change', invalidate);
	controls.addEventListener('start', () => {
		turned = true;
		flight = null;
		film?.take();
		invalidate();
	});
	const turnedAway = () => {
		previous = 0;
		if (document.hidden) film?.away();
		invalidate();
	};
	const lost = (event: Event) => {
		event.preventDefault();
		options.onFail();
	};
	canvas.addEventListener('webglcontextlost', lost);
	document.addEventListener('visibilitychange', turnedAway);
	const sized = new ResizeObserver(invalidate);
	sized.observe(container);
	const watched = new IntersectionObserver(([entry]) => {
		seen = entry.isIntersecting;
		previous = 0;
		if (!seen) film?.away();
		invalidate();
	});
	watched.observe(container);
	sync();
	go(stop.id, false);

	return {
		redraw: invalidate,
		go: (id) => go(id),
		move(on) {
			moving = on;
			invalidate();
		},
		nudge(yaw, pitch, closer) {
			turned = true;
			flight = null;
			film?.take();
			const offset = camera.position.clone().sub(controls.target);
			const round = new THREE.Spherical().setFromVector3(offset);
			round.theta += yaw;
			round.phi = THREE.MathUtils.clamp(round.phi + pitch, 0.15, tilt);
			round.radius = THREE.MathUtils.clamp(
				round.radius * closer,
				controls.minDistance,
				controls.maxDistance
			);
			camera.position.setFromSpherical(round).add(controls.target);
			invalidate();
		},
		direct(make) {
			film?.dispose();
			film = null;
			flight = null;
			previous = 0;
			if (make) {
				film = make({
					kit: lent,
					data,
					scene,
					camera,
					target: controls.target,
					built,
					people,
					maker,
					craft: craft
						? (sets, leave) =>
								partedCraft(craft, sets, leave, renderer, true, (material) =>
									underwater(material, data.lights)
								)
						: undefined,
					standing: craftMade?.group,
					lamp: craftLamp,
					lamps: points.map((light, i) => ({ light, glow: glows[i] })),
					water: { fog: water.fog, time: water.time },
					bubbles: air?.points,
					wetten,
					hide,
					height: () => renderer.domElement.height
				});
				if (air) air.points.visible = true;
				lens();
				invalidate();
			} else go(stop.id, false);
			return film;
		},
		destroy() {
			dead = true;
			cancelAnimationFrame(frame);
			sized.disconnect();
			watched.disconnect();
			container.removeEventListener('wheel', wheel, { capture: true });
			document.removeEventListener('visibilitychange', turnedAway);
			film?.dispose();
			canvas.removeEventListener('webglcontextlost', lost);
			controls.dispose();
			craftMade?.dispose();
			halo.dispose();
			fleet.forEach((one) => one.dispose());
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
