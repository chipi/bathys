// The bottom of a dive: the floor, the beehive chimneys, what lies and lives there, and the water by her
// lamps. The craft stays at the origin, as in every scene of her; the site moves and turns round her.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Bottom, BottomStop, Point } from '../../types.ts';
import type { Lamp } from '../sea.ts';
import {
	CELL,
	createGround,
	FOOT,
	GRID,
	onWall,
	topOf,
	wallOf,
	type Chimney,
	type Placed
} from './ground.ts';
import { createLight, LAMP } from './light.ts';
import { noise, seeded, step } from './noise.ts';
import { CRACKS, crackAt, frameOf, placing, positionAt, type Animal, type Kind } from './places.ts';
import * as shapes from './shapes.ts';
import { createShimmer, jet, silt, snow, sparks, wisps } from './water.ts';

/** Where the day stands: between a stop and the next, `k` of the way. */
export interface Where {
	stop: string;
	next: string;
	k: number;
	feet: number;
}

export interface Now extends Where {
	lit: boolean;
	// Seen from her forward window.
	window: boolean;
	// Seconds of the water's own time; it stands where nothing may move.
	clock: number;
	// The share of the day's light left: above the dark.
	day: number;
}

const turnOf = (heading: number) => THREE.MathUtils.degToRad(90 - heading);
const UP = new THREE.Vector3(0, 1, 0);

/** Pieces of the floor's colour: dark sulphide mud, rust and black, paler mud far from the vents. */
function floorColour(e: number, n: number, near: number, out: THREE.Color) {
	const rust = step(0.42, 0.86, noise(e * 0.7, 2.3, n * 0.7)) * near;
	const black = step(0.4, 0.86, noise(e * 1.1, 8.9, n * 1.1)) * near;
	out.set('#575146').lerp(FLOOR.dark, near);
	out.lerp(FLOOR.rust, rust * 0.5).lerp(FLOOR.black, black * 0.8);
	return out.multiplyScalar(0.9 + 0.2 * noise(e * 2.1, 4.4, n * 2.1));
}
const FLOOR = {
	dark: new THREE.Color('#4a4036'),
	rust: new THREE.Color('#8d4f26'),
	black: new THREE.Color('#1c1915')
};

const ROWS_AT_ONCE = 24;

// A chimney's wall as a mesh, its colours worked out from where each point stands.
function* chimneyMesh(chimney: Chimney, broken: boolean, fine: boolean) {
	const top = topOf(chimney, broken);
	const sides = fine ? 210 : Math.round(THREE.MathUtils.clamp(chimney.radius * 40, 18, 56));
	const rows = fine ? Math.round(top * 50) : Math.round(THREE.MathUtils.clamp(top * 13, 8, 46));
	const position: number[] = [];
	const tint: number[] = [];
	const index: number[] = [];
	const colour = new THREE.Color();
	const black = new THREE.Color('#221f1b');
	const rust = new THREE.Color('#8a4a24');
	const ochre = new THREE.Color('#85693c');
	const mat = new THREE.Color('#a8a391');
	for (let j = 0; j <= rows; j++) {
		// The great chimney's wall is many thousand points: the page answers between its bands.
		if (j % ROWS_AT_ONCE === ROWS_AT_ONCE - 1) yield;
		const h = (j / rows) * top;
		for (let i = 0; i <= sides; i++) {
			const angle = ((i % sides) / sides) * Math.PI * 2;
			const { at } = onWall(chimney, h, angle, broken);
			position.push(...at);
			const [x, y, z] = at;
			colour.set('#474038').lerp(black, step(0.25, 0.8, noise(x * 1.3, y * 1.1, z * 1.3)) * 0.8);
			// Rust runs down from where the warm water has come out.
			colour.lerp(
				rust,
				step(0.45, 0.72, noise(x * 7 + 9, y * 0.7, z * 7)) *
					step(0.3, 0.65, noise(x * 1.1, y * 1.4, z * 1.1 + 4))
			);
			colour.lerp(
				ochre,
				step(0.55, 0.9, noise(x * 1.7, y * 1.9 + 5, z * 1.7)) * step(0.55, 0.95, h / top) * 0.6
			);
			colour.lerp(
				mat,
				step(0.66, 0.84, noise(x * 4 + 3, y * 2.5, z * 4)) * (1 - step(0.7, 1.9, h)) * 0.5
			);
			if (chimney.index === 0) {
				for (const crack of CRACKS) {
					if (h < crack.from - 0.08 || h > crack.to + 0.08) continue;
					const off = Math.abs(angle - crackAt(crack, h)) * chimney.radius;
					// Dirty white mats beside the crack, and the crack itself dark.
					if (off < 0.14) {
						colour.lerp(
							mat,
							step(0.5, 0.68, noise(x * 11, y * 11, z * 11)) * (1 - step(0.06, 0.14, off)) * 0.85
						);
					}
					colour.multiplyScalar(0.18 + 0.82 * step(0.012, 0.035, off));
				}
			}
			tint.push(colour.r, colour.g, colour.b);
			if (i < sides && j < rows) {
				const a = j * (sides + 1) + i;
				const b = a + sides + 1;
				index.push(a, b, a + 1, a + 1, b, b + 1);
			}
		}
	}
	// The top closed; where it is broken off, round a small dark mouth.
	const first = rows * (sides + 1);
	const centre = position.length / 3;
	const snapped = chimney.breaks && broken;
	position.push(chimney.at[0], chimney.base + top - (snapped ? 0.16 : 0), -chimney.at[1]);
	tint.push(0.004, 0.003, 0.002);
	for (let i = 0; i < sides; i++) index.push(first + i, centre, first + i + 1);
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
	geometry.setAttribute('tint', new THREE.Float32BufferAttribute(tint, 3));
	geometry.setIndex(index);
	geometry.computeVertexNormals();
	// Fine sediment lies on what faces up; what faces down stays in shade.
	const normal = geometry.attributes.normal;
	const paint = geometry.attributes.tint;
	const dust = new THREE.Color('#6b6458');
	for (let i = 0; i < normal.count; i++) {
		const up = normal.getY(i);
		colour.setRGB(paint.getX(i), paint.getY(i), paint.getZ(i));
		if (up > 0.15) colour.lerp(dust, step(0.15, 0.7, up) * 0.75);
		else colour.multiplyScalar(1 - step(0.05, 0.6, -up) * 0.6);
		paint.setXYZ(i, colour.r, colour.g, colour.b);
	}
	return geometry;
}

// A shell just off the wall, where the warm water wavers.
function shell(chimney: Chimney, broken: boolean) {
	const top = topOf(chimney, broken);
	const geometry = new THREE.CylinderGeometry(1, 1, 1, 20, 10, true);
	const p = geometry.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const angle = Math.atan2(p.getZ(i), p.getX(i));
		const share = p.getY(i) + 0.5;
		const h = share * (top + 0.45);
		const r = wallOf(chimney, Math.min(h, top - 0.05), angle, broken) * (h > top ? 0.75 : 1) + 0.16;
		p.setXYZ(
			i,
			chimney.at[0] + Math.cos(angle) * r,
			chimney.base + h,
			-chimney.at[1] + Math.sin(angle) * r
		);
	}
	geometry.computeVertexNormals();
	return geometry;
}

// A soft round glow, for a lamp's glass seen through water.
function haloTexture() {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 64;
	const g = canvas.getContext('2d')!;
	const fall = g.createRadialGradient(32, 32, 0, 32, 32, 32);
	fall.addColorStop(0, 'rgba(255,255,255,1)');
	fall.addColorStop(0.22, 'rgba(225,235,255,0.5)');
	fall.addColorStop(1, 'rgba(200,220,255,0)');
	g.fillStyle = fall;
	g.fillRect(0, 0, 64, 64);
	return new THREE.CanvasTexture(canvas);
}

function shadeTexture() {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 64;
	const g = canvas.getContext('2d')!;
	const fall = g.createRadialGradient(32, 32, 0, 32, 32, 32);
	fall.addColorStop(0, 'rgba(0,0,0,0.75)');
	fall.addColorStop(0.6, 'rgba(0,0,0,0.45)');
	fall.addColorStop(1, 'rgba(0,0,0,0)');
	g.fillStyle = fall;
	g.fillRect(0, 0, 64, 64);
	return new THREE.CanvasTexture(canvas);
}

function label(text: string) {
	const canvas = document.createElement('canvas');
	canvas.width = 256;
	canvas.height = 160;
	const g = canvas.getContext('2d')!;
	g.fillStyle = '#e8e6df';
	g.fillRect(0, 0, 256, 160);
	g.fillStyle = '#15171a';
	g.textAlign = 'center';
	g.textBaseline = 'middle';
	g.font = '700 96px "Helvetica Neue", Arial, sans-serif';
	g.fillText(text, 128, 84, 236);
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	return texture;
}

export interface AbyssOptions {
	small: boolean;
	reducedMotion: boolean;
	// The day's stops and their depths.
	stops: Placed[];
}

export function createAbyss(bottom: Bottom, lamps: Lamp[], options: AbyssOptions) {
	const { small, stops } = options;
	const share = small ? 0.6 : 1;
	const ground = createGround(bottom, stops);
	const light = createLight(lamps);
	const surface = light.surface();
	const rock = light.surface('rock');
	const mud = light.surface('mud');
	const boned = light.surface('bone');
	const group = new THREE.Group();
	const site = new THREE.Group();
	const craft = new THREE.Group();
	group.add(site, craft);
	const order = new Map(stops.map((stop, at) => [stop.id, at]));
	const rank = (id: string) => order.get(id) ?? 0;

	// --- the floor round her ------------------------------------------------------------------------
	const HALF = 24;
	// The same on every screen: what lies on the floor is placed on these triangles.
	const STEP = GRID;
	const cells = Math.round((HALF * 2) / STEP);
	const floor = new THREE.PlaneGeometry(cells * STEP, cells * STEP, cells, cells).rotateX(
		-Math.PI / 2
	);
	floor.deleteAttribute('uv');
	floor.setAttribute(
		'tint',
		new THREE.BufferAttribute(new Float32Array(floor.attributes.position.count * 3), 3)
	);
	const flat = floor.attributes.position.array.slice();
	const floorMesh = new THREE.Mesh(floor, mud);
	floorMesh.frustumCulled = false;
	const stone = shapes.stone();
	const blocks = new THREE.InstancedMesh(stone, rock, 2400);
	blocks.frustumCulled = false;
	site.add(floorMesh, blocks);
	let centred = '';
	const colour = new THREE.Color();
	const matrix = new THREE.Matrix4();
	const spin = new THREE.Quaternion();

	function ring(e: number, n: number) {
		const near = bottom.chimneys.reduce(
			(most, { at }) => Math.max(most, 1 - step(8, 30, Math.hypot(e - at[0], n - at[1]))),
			0
		);
		const field =
			1 -
			step(
				bottom.field.radius + 2,
				bottom.field.radius + 9,
				Math.hypot(e - bottom.field.at[0], n - bottom.field.at[1])
			);
		return Math.max(near, field, 0.25);
	}

	function recentre(e: number, n: number) {
		const x0 = Math.round(e / STEP) * STEP;
		const z0 = Math.round(-n / STEP) * STEP;
		const key = `${x0} ${z0}`;
		if (key === centred) return;
		centred = key;
		const p = floor.attributes.position;
		const c = floor.attributes.tint;
		for (let i = 0; i < p.count; i++) {
			const x = flat[i * 3] + x0;
			const z = flat[i * 3 + 2] + z0;
			p.setXYZ(i, x, ground.height(x, -z), z);
			floorColour(x, -z, ring(x, -z), colour);
			colour.lerp(FLOOR.black, ground.knoll(x, -z) * 0.75);
			c.setXYZ(i, colour.r, colour.g, colour.b);
		}
		p.needsUpdate = true;
		c.needsUpdate = true;
		floor.computeVertexNormals();
		let count = 0;
		const i0 = Math.floor(x0 / CELL);
		const j0 = Math.floor(-z0 / CELL);
		const reach = Math.round((small ? 14 : 17) / CELL);
		for (let di = -reach; di <= reach; di++) {
			for (let dj = -reach; dj <= reach; dj++) {
				if (di * di + dj * dj > reach * reach || count >= 2400) continue;
				const block = ground.block(i0 + di, j0 + dj);
				if (!block) continue;
				spin.setFromAxisAngle(UP, block.turn);
				matrix.compose(
					new THREE.Vector3(block.x, block.y, block.z),
					spin,
					new THREE.Vector3(...block.half)
				);
				blocks.setMatrixAt(count++, matrix);
			}
		}
		blocks.count = count;
		blocks.instanceMatrix.needsUpdate = true;
	}

	const broken = ground.chimneys.find((one) => one.breaks)!;
	const mouth: [number, number, number] = [
		broken.at[0],
		broken.base + topOf(broken, true) - 0.1,
		-broken.at[1]
	];

	// --- what lies on the floor -----------------------------------------------------------------------
	const made: Record<string, () => THREE.BufferGeometry> = {
		experiment: shapes.experiment,
		marker: shapes.stake,
		bone: shapes.bone,
		wood: shapes.wood,
		plates: shapes.plates
	};
	const random = seeded(83);
	const hoppers: { grains: THREE.InstancedMesh; points: [number, number, number][] }[] = [];
	function hop(time: number) {
		for (const { grains, points } of hoppers) {
			points.forEach(([x, y, z], i) => {
				const up = i % 10 ? 0 : Math.max(0, Math.sin(time * 1.3 + i)) ** 6 * 0.035;
				spin.setFromAxisAngle(UP, i * 2.4);
				matrix.compose(new THREE.Vector3(x, y + 0.002 + up, z), spin, scale.set(1, 1, 1));
				grains.setMatrixAt(i, matrix);
			});
			grains.instanceMatrix.needsUpdate = true;
		}
	}
	const scale = new THREE.Vector3();
	const things: { thing: Bottom['things'][number]; holder: THREE.Group }[] = [];
	function lay(thing: Bottom['things'][number]) {
		const [e, n] = thing.at;
		const holder = new THREE.Group();
		const mesh = new THREE.Mesh(made[thing.kind](), thing.kind === 'bone' ? boned : surface);
		holder.add(mesh);
		holder.rotation.y = THREE.MathUtils.degToRad(-thing.turn);
		holder.position.set(e, ground.surface(e, n) - (thing.kind === 'wood' ? 0.035 : 0), -n);
		if (thing.kind === 'wood' || thing.kind === 'bone') {
			// The shade under it, where the lamps' light does not get in.
			const shade = new THREE.Mesh(
				new THREE.CircleGeometry(0.5, 24).rotateX(-Math.PI / 2),
				new THREE.MeshBasicMaterial({
					map: shadeTexture(),
					transparent: true,
					depthWrite: false,
					fog: false
				})
			);
			shade.position.y = 0.05;
			shade.scale.set(1, 1, 0.75);
			holder.add(shade);
		}
		if (thing.kind === 'experiment') {
			// Half buried in the wall of the chimney that has grown round it.
			const chimney = ground.chimneys[0];
			const angle = Math.atan2(-n + chimney.at[1], e - chimney.at[0]);
			const h = ground.height(e, n) + 1.15 - chimney.base;
			const { at } = onWall(chimney, h, angle, false, 0.07);
			holder.position.set(...at);
			mesh.scale.setScalar(1.25);
			const lumps = [0, 1, 2, 3, 4, 5, 6, 7].map((k) =>
				shapes
					.stone()
					.scale(0.12, 0.1, 0.12)
					.translate(Math.cos(k * 0.8) * 0.14, -0.19 + random() * 0.12, Math.sin(k * 0.8) * 0.14)
			);
			holder.add(new THREE.Mesh(mergeGeometries(lumps), surface));
		}
		if (thing.kind === 'marker') {
			const plate = new THREE.Mesh(
				new THREE.PlaneGeometry(0.26, 0.17),
				new THREE.MeshBasicMaterial({ map: label('151'), color: '#5f6a70', side: THREE.FrontSide })
			);
			plate.position.y = 0.38;
			const back = plate.clone();
			back.rotation.y = Math.PI;
			holder.add(plate, back);
		}
		if (thing.kind === 'bone' || thing.kind === 'wood') {
			// Small white amphipods on both, each on the thing itself; a few hop.
			const count = Math.round(70 * share);
			const points = shapes.onTop(mesh.geometry, count, thing.kind === 'bone' ? 131 : 137);
			const grains = new THREE.InstancedMesh(shapes.amphipod(), surface, count);
			grains.frustumCulled = false;
			holder.add(grains);
			hoppers.push({ grains, points });
		}
		site.add(holder);
		things.push({ thing, holder });
	}

	// --- the animals ----------------------------------------------------------------------------------
	const kinds: { kind: Kind; list: Animal[]; mesh: THREE.InstancedMesh }[] = [];
	const at: [number, number, number] = [0, 0, 0];
	const forward = new THREE.Vector3();
	const out = new THREE.Vector3();
	const side = new THREE.Vector3();
	const basis = new THREE.Matrix4();

	// An animal's heading and back, from what it sits on.
	function stand(kind: Kind, animal: Animal, turn: number, time: number) {
		if (kind === 'near' || kind === 'far') turn += Math.sin(time * 0.8 + animal.seed * 30) * 0.2;
		const frame = frameOf(animal.normal, turn, kind === 'rattail' ? -0.22 : null);
		out.copy(frame.out);
		forward.copy(frame.forward);
		side.copy(frame.side);
		basis.makeBasis(forward, out, side);
		if (kind === 'anemone' || kind === 'peach') {
			basis.multiply(matrix.makeRotationX(Math.sin(time * 0.6 + animal.seed * 20) * 0.08));
		}
	}

	function place({ kind, list, mesh }: (typeof kinds)[number], time: number) {
		list.forEach((animal, i) => {
			const turn = positionAt(kind, animal, time, at);
			stand(kind, animal, turn, time);
			basis.scale(scale.setScalar(animal.size));
			basis.setPosition(at[0], at[1], at[2]);
			mesh.setMatrixAt(i, basis);
		});
		mesh.instanceMatrix.needsUpdate = true;
	}

	function swim(time: number) {
		for (const one of kinds) {
			if (one.kind !== 'snail' && one.kind !== 'star' && one.kind !== 'lobster') place(one, time);
		}
		hop(time);
	}

	// --- the water ------------------------------------------------------------------------------------
	const flakes = snow(light, Math.round(7000 * share));
	const trails = sparks(Math.round(1400 * share));
	const cloud = silt(light, Math.round(120 * share));
	group.add(flakes.object, trails.object, cloud.object);

	// What wavers over the warm walls, drawn after the picture.
	const shimmer = createShimmer(light.shared.time);
	const over = new THREE.Scene();
	const bent = new THREE.Group();
	over.add(bent);
	let picture: THREE.FramebufferTexture | null = null;
	const size = new THREE.Vector2();
	const origin = new THREE.Vector2();

	// --- her arm's tool, and the box of samples ---------------------------------------------------------
	const tool = new THREE.Mesh(new THREE.BufferGeometry(), surface);
	tool.frustumCulled = false;
	const sample = new THREE.Mesh(shapes.box(), surface);
	sample.position.set(4.2, 0.27, -0.66);
	craft.add(tool, sample);

	// The lamps' glass, and their spill back on to the hull: she is found by her own light.
	const halo = haloTexture();
	const spills = lamps
		.filter((_, i) => i % 2 === 0)
		.map((lamp) => {
			const spill = new THREE.PointLight(LAMP, 0, 5, 1.5);
			spill.position.copy(lamp.position).addScaledVector(lamp.direction, 0.7);
			craft.add(spill);
			return spill;
		});
	const glows = lamps.flatMap((lamp) =>
		lamp.glass.map((glass) => {
			const glow = new THREE.Sprite(
				new THREE.SpriteMaterial({
					map: halo,
					color: LAMP,
					blending: THREE.AdditiveBlending,
					depthWrite: false,
					fog: false
				})
			);
			glow.position.copy(glass).addScaledVector(lamp.direction, 0.1);
			glow.scale.setScalar(0.42);
			craft.add(glow);
			return glow;
		})
	);
	const HAND = new THREE.Vector3(5.19, 0.556, 0.7);
	const ELBOW = new THREE.Vector3(3.895, 1.383, 0.7);
	// How the forearm is turned about its elbow.
	const arm = { pivot: ELBOW, turn: new THREE.Quaternion() };
	const aim = new THREE.Quaternion();
	const hand = new THREE.Vector3();
	let reached = '';
	function reach(to: Point | undefined, time: number) {
		const moving = to ? Math.sin(time * 0.45) * 0.03 : 0;
		const key = `${to?.join(' ') ?? ''} ${moving.toFixed(3)}`;
		if (key === reached) return;
		reached = key;
		tool.visible = !!to;
		arm.turn.identity();
		if (!to) return;
		const end = new THREE.Vector3(...to);
		aim.setFromUnitVectors(
			hand.copy(HAND).sub(ELBOW).normalize(),
			end.clone().sub(ELBOW).normalize()
		);
		arm.turn.slerp(aim, 0.45 + moving);
		hand.copy(HAND).sub(ELBOW).applyQuaternion(arm.turn).add(ELBOW);
		const curve = new THREE.QuadraticBezierCurve3(
			hand.clone(),
			hand
				.clone()
				.lerp(end, 0.5)
				.add(new THREE.Vector3(0, 0.2, 0.1)),
			end
		);
		const way = curve.getTangentAt(1);
		const nozzle = new THREE.CylinderGeometry(0.035, 0.022, 0.12, 10, 1, true);
		nozzle.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, way.clone().negate()));
		nozzle.translate(end.x, end.y, end.z);
		tool.geometry.dispose();
		tool.geometry = mergeGeometries([
			shapes.tinted(new THREE.TubeGeometry(curve, 24, 0.022, 7), '#3c4650'),
			shapes.tinted(nozzle, '#8e938c')
		]);
	}

	const pillowShape = shapes.pillow();

	// --- the site itself ------------------------------------------------------------------------------
	// Built after the first view, a part to a frame: at the surface and on the way down nothing of it
	// is seen. A view that needs it sooner builds what is left at once.
	let made_site: Record<
		'whole' | 'after' | 'piece' | 'black' | 'shellsWhole' | 'shellsBroken',
		THREE.Mesh
	> | null = null;
	function* build() {
		// The pillows of the field as one mesh, each painted where it lies: white mats on their tops.
		const white = new THREE.Color('#a9a695');
		const pillows = new THREE.Mesh(
			mergeGeometries(
				ground.pillows.map(({ e, n, r, high }) => {
					const one = pillowShape
						.clone()
						.scale(r, high, r)
						.translate(e, ground.height(e, n) - 0.03, -n);
					const p = one.attributes.position;
					const c = one.attributes.tint;
					const top = ground.height(e, n) + high * 0.45;
					for (let i = 0; i < p.count; i++) {
						const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
						const patch =
							step(0.56, 0.7, noise(x * 8, 3.3, z * 8)) * step(top - 0.05, top + 0.05, y);
						colour.setRGB(c.getX(i), c.getY(i), c.getZ(i)).lerp(white, patch * 0.8);
						c.setXYZ(i, colour.r, colour.g, colour.b);
					}
					one.computeVertexNormals();
					return one;
				})
			),
			rock
		);
		pillows.frustumCulled = false;
		site.add(pillows);

		// --- the chimneys, whole and broken: one a frame ------------------------------------------------
		const walls: THREE.BufferGeometry[][] = [[], []];
		for (const [k, gone] of [false, true].entries()) {
			for (const c of ground.chimneys) {
				yield;
				walls[k].push(yield* chimneyMesh(c, gone, c.index === 0 || c.breaks));
			}
		}
		const [whole, after] = walls.map((list) => new THREE.Mesh(mergeGeometries(list), rock));
		whole.frustumCulled = after.frustumCulled = false;
		site.add(whole, after);
		// The top that was broken off, lying at its foot.
		const piece = new THREE.Mesh(
			shapes.tinted(new THREE.CylinderGeometry(0.16, 0.34, 0.8, 9, 3), '#453a30'),
			surface
		);
		const pieceE = broken.at[0] + broken.radius + 0.9;
		piece.position.set(
			pieceE,
			ground.height(pieceE, broken.at[1] - 0.6) + 0.2,
			-(broken.at[1] - 0.6)
		);
		piece.rotation.set(0.3, 0.6, 1.45);
		site.add(piece);

		for (const thing of bottom.things) {
			yield;
			lay(thing);
		}
		yield;
		const places = yield* placing(ground, small);
		const bodies: Record<Kind, () => THREE.BufferGeometry> = {
			near: shapes.shrimp,
			swim: shapes.shrimp,
			far: shapes.shrimpFar,
			anemone: () => shapes.anemone(),
			peach: () => shapes.anemone('#d69a78'),
			snail: shapes.snail,
			star: shapes.star,
			lobster: shapes.lobster,
			rattail: shapes.rattail
		};
		const living = new THREE.Group();
		site.add(living);
		for (const kind of Object.keys(bodies) as Kind[]) {
			const list = places[kind];
			const mesh = new THREE.InstancedMesh(bodies[kind](), surface, list.length);
			mesh.frustumCulled = false;
			living.add(mesh);
			kinds.push({ kind, list, mesh });
		}
		// Every animal once where it sits, a kind a frame; what moves is moved again with the water.
		for (const one of kinds) {
			yield;
			place(one, 0);
		}
		hop(0);
		yield;
		const starts: [number, number, number][] = [];
		const source = seeded(91);
		for (const chimney of ground.chimneys) {
			const count = Math.round((3 + chimney.height * 4) * (chimney.breaks ? 0.35 : 1) * share);
			for (let i = 0; i < count; i++) {
				const top = topOf(chimney, chimney.breaks);
				starts.push(
					onWall(
						chimney,
						top * (0.35 + source() * 0.62),
						source() * Math.PI * 2,
						chimney.breaks,
						0.02
					).at
				);
			}
		}
		const thin = wisps(light, starts);
		const black = jet(light, Math.round(700 * share));
		black.position.set(...mouth);
		site.add(thin, black);
		const shellsOf = (isBroken: boolean) => {
			const list = ground.chimneys.map((c) => shell(c, isBroken));
			const mesh = new THREE.Mesh(mergeGeometries(list), shimmer.material);
			mesh.frustumCulled = false;
			bent.add(mesh);
			return mesh;
		};
		yield;
		const shellsWhole = shellsOf(false);
		yield;
		const shellsBroken = shellsOf(true);
		made_site = { whole, after, piece, black, shellsWhole, shellsBroken };
	}
	const parts = build();
	const grow = () => !parts.next().done;
	const finish = () => {
		while (grow());
	};

	// --- where she is ---------------------------------------------------------------------------------
	const craftAt = new THREE.Vector3();
	let turn = 0;
	const stopOf = (id: string): BottomStop | undefined => bottom.stops[id];

	function pose(where: Where) {
		const a = stopOf(where.stop);
		const b = stopOf(where.next) ?? a;
		const from = a ?? b;
		if (!from) return false;
		const to = b ?? from;
		const k = a && b ? where.k : 0;
		const e = THREE.MathUtils.lerp(from.at[0], to.at[0], k);
		const n = THREE.MathUtils.lerp(from.at[1], to.at[1], k);
		const swing = ((((to.heading - from.heading) % 360) + 540) % 360) - 180;
		turn = turnOf(from.heading + swing * k);
		let y = bottom.datum_m - where.feet * FOOT;
		// Between two places on the floor she rises over what lies between.
		const far = Math.hypot(to.at[0] - from.at[0], to.at[1] - from.at[1]);
		if (far > 1) {
			const hop = Math.sin(Math.PI * k);
			y = Math.max(y + hop * Math.min(3, far * 0.05), ground.height(e, n) + hop * 3);
		}
		craftAt.set(e, y, -n);
		return true;
	}

	const toCraft = (point: THREE.Vector3) => point.sub(craftAt).applyAxisAngle(UP, -turn);
	const toSite = (point: THREE.Vector3) => point.applyAxisAngle(UP, turn).add(craftAt);

	let swum = -1;
	const silted = { at: -1, grown: 0 };
	let shimmering = false;

	function set(now: Now) {
		if (!pose(now)) {
			group.visible = false;
			shimmering = false;
			return;
		}
		group.visible = true;
		site.rotation.y = -turn;
		site.position.copy(craftAt).negate().applyAxisAngle(UP, -turn);
		bent.rotation.copy(site.rotation);
		bent.position.copy(site.position);
		const height = craftAt.y - ground.height(craftAt.x, -craftAt.z);
		const deep = height < 40;
		// Near the floor, or at the port, the site has to be there.
		if (deep || now.window) finish();
		site.visible = deep;
		if (deep) recentre(craftAt.x, -craftAt.z);

		const passed = rank(now.stop) + (now.k >= 0.999 ? 1 : 0);
		const isBroken = passed >= rank(bottom.broken_from);
		if (made_site) {
			made_site.whole.visible = !isBroken;
			made_site.after.visible = made_site.piece.visible = made_site.black.visible = isBroken;
			made_site.shellsWhole.visible = !isBroken;
			made_site.shellsBroken.visible = isBroken;
		}
		for (const { thing, holder } of things) {
			holder.visible = passed >= rank(thing.from) && passed <= rank(thing.until);
		}
		sample.visible = isBroken;
		reach(
			now.k < 0.02 ? stopOf(now.stop)?.reach : now.k > 0.98 ? stopOf(now.next)?.reach : undefined,
			now.clock
		);

		if (deep && now.clock !== swum) {
			swum = now.clock;
			swim(now.clock);
		}

		for (const spill of spills) spill.intensity = now.lit ? 1.6 : 0;
		for (const glow of glows) glow.visible = now.lit && !now.window;

		const uniforms = light.shared;
		uniforms.lampOn.value = now.lit ? 1 : 0;
		uniforms.trueEye.value = now.window ? 1 : 0;
		uniforms.fill.value.setRGB(0.24, 0.33, 0.43).multiplyScalar(now.window ? 0 : 1);
		uniforms.time.value = now.clock;
		const toward = THREE.MathUtils.degToRad(bottom.current.toward);
		uniforms.current.value
			.set(Math.sin(toward), 0, -Math.cos(toward))
			.multiplyScalar(bottom.current.speed)
			.applyAxisAngle(UP, -turn);

		// Flakes stream up past a craft that sinks, and down past one that rises.
		flakes.uniforms.carried.value.copy(uniforms.current.value).multiplyScalar(now.clock);
		const sinking = now.stop === now.next ? 0 : Math.sign(stopFeet(now.next) - stopFeet(now.stop));
		flakes.uniforms.carried.value.y += now.clock * (0.02 + sinking * 0.5);
		flakes.uniforms.floorY.value = -height;

		// Living light, with the lamps out: much near 500 m, rare far down.
		const metres = now.feet * FOOT;
		const amount =
			metres < 200
				? 0
				: metres < 1000
					? 0.9
					: metres < 2500
						? THREE.MathUtils.lerp(0.55, 0.12, (metres - 1000) / 1500)
						: 0.07;
		trails.uniforms.amount.value = amount;
		trails.uniforms.time.value = now.clock;
		// Standing at a stop, a few stay lit: the moment held, for a reader who steps from stop to stop.
		trails.uniforms.held.value = now.stop === now.next || now.k < 0.001 ? 1 : 0;
		trails.object.visible = !now.lit && amount > 0 && now.day < 0.2;

		cloud.object.visible = height < 6 && now.lit;
		cloud.object.position.y = -height;
		// The cloud fills in some seconds; where the water's time stands, it is already there.
		const raised = height < 6 ? 1 - step(1.5, 6, height) * 0.7 : 0;
		const passed_s = now.clock - silted.at;
		silted.at = now.clock;
		silted.grown = passed_s > 0 ? Math.min(raised, silted.grown + passed_s / 6) : raised;
		cloud.uniforms.grow.value = silted.grown;

		shimmering = deep && now.lit;
	}
	const feet = new Map(stops.map((stop) => [stop.id, stop.feet]));
	const stopFeet = (id: string) => feet.get(id) ?? 0;

	return {
		group,
		set,
		/** Builds the next part of the site; false when all is there. */
		grow,
		arm,
		/** The outside camera of the moment, in the craft frame; none above the bottom's stops. */
		view(where: Where, narrow: boolean) {
			const a = stopOf(where.stop);
			const b = stopOf(where.next) ?? a;
			const from = a ?? b;
			if (!from) return null;
			const to = b ?? from;
			const k = a && b ? where.k : 0;
			const one = narrow ? from.phone : from;
			const two = narrow ? to.phone : to;
			const eye = new THREE.Vector3(...one.eye).lerp(new THREE.Vector3(...two.eye), k);
			const aim = new THREE.Vector3(...one.aim).lerp(new THREE.Vector3(...two.aim), k);
			// On a hop, she is kept in the picture, seen from off her side.
			if (Math.hypot(to.at[0] - from.at[0], to.at[1] - from.at[1]) > 5) {
				const off = Math.sin(Math.PI * k) ** 0.5;
				eye.lerp(new THREE.Vector3(13, 3, 17).multiplyScalar(narrow ? 1.5 : 1), off);
				aim.lerp(new THREE.Vector3(0, 0.6, 0), off);
			}
			return { eye, aim };
		},
		/** Keeps a camera out of the floor and the chimneys: it rises until it is clear. */
		clear(eye: THREE.Vector3) {
			if (!group.visible || !site.visible) return;
			const p = toSite(eye.clone());
			for (let i = 0; i < 60; i++) {
				const floorY = ground.height(p.x, -p.z) + 0.45;
				if (p.y < floorY) p.y = floorY;
				const inside = ground.chimneys.find(
					(c) =>
						p.y < c.base + c.height + 0.25 &&
						Math.hypot(p.x - c.at[0], p.z + c.at[1]) <
							wallOf(
								c,
								Math.max(0, Math.min(c.height * 0.5, p.y - c.base)),
								Math.atan2(p.z + c.at[1], p.x - c.at[0]),
								false
							) +
								0.4
				);
				if (!inside) break;
				p.y += 0.2;
			}
			eye.copy(toCraft(p));
		},
		/** Draws the shimmer over the finished picture. */
		over(renderer: THREE.WebGLRenderer, camera: THREE.Camera) {
			if (!shimmering) return;
			renderer.getDrawingBufferSize(size);
			if (!picture || picture.image.width !== size.x || picture.image.height !== size.y) {
				picture?.dispose();
				picture = new THREE.FramebufferTexture(size.x, size.y);
				shimmer.uniforms.picture.value = picture;
				shimmer.uniforms.size.value.copy(size);
				shimmer.uniforms.ratio.value = renderer.getPixelRatio();
			}
			renderer.copyFramebufferToTexture(origin, picture);
			renderer.autoClear = false;
			renderer.render(over, camera);
			renderer.autoClear = true;
		},
		dispose() {
			picture?.dispose();
			for (const one of [group, over]) {
				one.traverse((o) => {
					const drawn = o as THREE.Mesh;
					drawn.geometry?.dispose();
					const material = drawn.material as (THREE.Material & { map?: THREE.Texture }) | undefined;
					material?.map?.dispose();
					material?.dispose();
				});
			}
			stone.dispose();
			pillowShape.dispose();
			halo.dispose();
		}
	};
}

// A floor that is all there at once has nothing left to grow.
export type Abyss = Omit<ReturnType<typeof createAbyss>, 'grow'> & { grow?: () => boolean };
export { LAMP };
