// The rooms the tour looks into, furnished. The navy's plan says where a room is; what a source shows or
// names in it for Calypso is drawn as told, and the plain fittings any ship of her time had are ours.
// Every room is a floor with thickness, three walls and what stands in it: nothing stands on nothing.
import type * as T from 'three';
import type { TourKit } from './kit.ts';

type At = [number, number, number];

/** Where a room lies in the ship: from and to along her, its floor, its half width and its height. */
export interface Room {
	x: [number, number];
	floor: number;
	half: number;
	height: number;
	// A wall with windows, at the forward end.
	windows?: boolean;
}

export const ROOMS: Record<string, Room> = {
	wheelhouse: { x: [6.75, 9.75], floor: 6.44, half: 1.95, height: 2.3, windows: true },
	'chart-room': { x: [0.8, 4.2], floor: 6.44, half: 2.3, height: 2.25 },
	mess: { x: [8.7, 11.9], floor: 4.66, half: 2.85, height: 2.05 },
	galley: { x: [5.4, 8.5], floor: 4.55, half: 2.7, height: 2.05 },
	engines: { x: [-9.4, -3.4], floor: 1.15, half: 2.3, height: 2.7 }
};

/** The diving well, cut in the galley's floor a little to port of the keel: a square about 1 m each way,
 * a closed shaft to the bottom planking, the sea standing in it as high as outside. A source of 1950
 * tells of it; its place, size and shape are ours. */
export const WELL = { x: [6.95, 7.95], z: [-1.15, -0.15], bottom: 0.55, sea: 2.8, rim: 0.3 };

const COLOURS = {
	wall: '#d8cfb8',
	trim: '#6d5238',
	wood: '#9a6a3f',
	plank: '#a77b4f',
	dark: '#2b2f31',
	steel: '#8b9194',
	paint: '#5f7470',
	brass: '#c29a48',
	white: '#e8e5da',
	red: '#a8342a',
	green: '#35603f',
	blue: '#3a5f86',
	yellow: '#c9a12c',
	leather: '#5a3d2b',
	paper: '#efe7cd',
	glass: '#8fb6c4'
};

export function createRooms(kit: TourKit) {
	const { three } = kit;
	const materials = new Map<string, T.MeshStandardMaterial>();
	const material = (colour: keyof typeof COLOURS, metalness = 0.05, roughness = 0.75) => {
		const key = `${colour} ${metalness}`;
		let found = materials.get(key);
		if (!found) {
			found = new three.MeshStandardMaterial({
				color: COLOURS[colour],
				metalness,
				roughness: metalness > 0.5 ? 0.35 : roughness
			});
			materials.set(key, found);
		}
		return found;
	};
	const made = new Map<string, T.Group>();

	// What the shapes of a room are put together with. `colour` names a surface.
	function tools(group: T.Group) {
		const put = (
			geometry: T.BufferGeometry,
			colour: keyof typeof COLOURS,
			at: At,
			metal = 0.05
		) => {
			const mesh = new three.Mesh(geometry, material(colour, metal));
			mesh.position.set(...at);
			mesh.castShadow = mesh.receiveShadow = true;
			group.add(mesh);
			return mesh;
		};
		const box = (size: At, colour: keyof typeof COLOURS, at: At, metal?: number) =>
			put(new three.BoxGeometry(...size), colour, at, metal);
		// A round bar or drum, standing unless turned to lie along x or z.
		const rod = (
			radius: number,
			length: number,
			colour: keyof typeof COLOURS,
			at: At,
			along: 'x' | 'y' | 'z' = 'y',
			metal?: number
		) => {
			const mesh = put(new three.CylinderGeometry(radius, radius, length, 14), colour, at, metal);
			if (along === 'x') mesh.rotation.z = Math.PI / 2;
			if (along === 'z') mesh.rotation.x = Math.PI / 2;
			return mesh;
		};
		const ring = (
			radius: number,
			tube: number,
			colour: keyof typeof COLOURS,
			at: At,
			faces: 'x' | 'y' | 'z' = 'z',
			metal?: number
		) => {
			const mesh = put(new three.TorusGeometry(radius, tube, 8, 24), colour, at, metal);
			if (faces === 'x') mesh.rotation.y = Math.PI / 2;
			if (faces === 'y') mesh.rotation.x = Math.PI / 2;
			return mesh;
		};
		// A table: a top with a raised edge, and four legs down to the floor.
		const table = (
			x: number,
			z: number,
			floor: number,
			long: number,
			deep: number,
			high: number
		) => {
			box([long, 0.045, deep], 'wood', [x, floor + high - 0.022, z]);
			for (const side of [-1, 1]) {
				box([long, 0.03, 0.025], 'trim', [x, floor + high + 0.008, z + side * (deep / 2 - 0.012)]);
				for (const end of [-1, 1]) {
					box([0.07, high - 0.045, 0.07], 'trim', [
						x + end * (long / 2 - 0.1),
						floor + (high - 0.045) / 2,
						z + side * (deep / 2 - 0.1)
					]);
				}
			}
		};
		// A bench: a plank on two trestles, its top 43 cm over the floor, under the thighs of one who sits.
		const bench = (x: number, z: number, floor: number, long: number) => {
			box([long, 0.05, 0.27], 'plank', [x, floor + 0.405, z]);
			for (const end of [-1, 1]) {
				box([0.05, 0.38, 0.22], 'trim', [x + end * (long / 2 - 0.12), floor + 0.19, z]);
			}
		};
		const stool = (x: number, z: number, floor: number) => {
			rod(0.17, 0.06, 'leather', [x, floor + 0.4, z]);
			rod(0.035, 0.37, 'steel', [x, floor + 0.185, z], 'y', 0.6);
			rod(0.14, 0.025, 'steel', [x, floor + 0.012, z], 'y', 0.6);
		};
		// A shelf against a wall with a rail, so that nothing slides off in a sea.
		const shelf = (x: number, y: number, z: number, long: number, out: number) => {
			box([long, 0.03, 0.24], 'wood', [x, y, z + out * 0.12]);
			rod(0.008, long, 'brass', [x, y + 0.07, z + out * 0.23], 'x', 0.8);
		};
		const porthole = (x: number, y: number, z: number, out: number) => {
			rod(0.17, 0.02, 'glass', [x, y, z + out * 0.012], 'z', 0.3);
			ring(0.185, 0.028, 'brass', [x, y, z + out * 0.028], 'z', 0.85);
		};
		const lamp = (x: number, y: number, z: number) => {
			rod(0.11, 0.035, 'brass', [x, y, z], 'y', 0.8);
			const glow = put(new three.SphereGeometry(0.075, 12, 8), 'white', [x, y - 0.05, z]);
			const lit = material('white', 0.06).clone();
			lit.emissive.set('#ffd9a0');
			lit.emissiveIntensity = 0.9;
			materials.set(`lit ${materials.size}`, lit);
			glow.material = lit;
			glow.castShadow = false;
		};
		const clock = (x: number, y: number, z: number) => {
			rod(0.15, 0.04, 'white', [x, y, z], 'z');
			ring(0.155, 0.022, 'brass', [x, y, z + 0.02], 'z', 0.85);
			box([0.012, 0.11, 0.008], 'dark', [x, y + 0.04, z + 0.028]);
			box([0.08, 0.012, 0.008], 'dark', [x + 0.03, y, z + 0.028]);
		};
		const bottle = (x: number, y: number, z: number, colour: keyof typeof COLOURS = 'green') => {
			rod(0.038, 0.2, colour, [x, y + 0.1, z], 'y', 0.2);
			rod(0.014, 0.08, colour, [x, y + 0.24, z], 'y', 0.2);
		};
		const jug = (x: number, y: number, z: number) => {
			rod(0.065, 0.17, 'white', [x, y + 0.085, z]);
			ring(0.045, 0.012, 'white', [x + 0.085, y + 0.09, z]);
		};
		const mug = (x: number, y: number, z: number, colour: keyof typeof COLOURS = 'white') => {
			rod(0.038, 0.085, colour, [x, y + 0.043, z]);
			ring(0.025, 0.007, colour, [x + 0.047, y + 0.045, z]);
		};
		const plate = (x: number, y: number, z: number) => {
			rod(0.105, 0.012, 'white', [x, y + 0.006, z]);
			ring(0.085, 0.008, 'blue', [x, y + 0.014, z], 'y');
		};
		const pot = (x: number, y: number, z: number, r: number) => {
			rod(r, r * 1.3, 'steel', [x, y + r * 0.65, z], 'y', 0.8);
			rod(r * 1.04, 0.015, 'steel', [x, y + r * 1.3, z], 'y', 0.8);
			rod(0.02, 0.03, 'dark', [x, y + r * 1.3 + 0.02, z]);
			box([r * 2.6, 0.018, 0.03], 'dark', [x, y + r, z]);
		};
		// Oilskins on a hook by a door.
		const oilskin = (x: number, y: number, z: number, out: number) => {
			rod(0.012, 0.08, 'brass', [x, y, z + out * 0.04], 'z', 0.8);
			box([0.3, 0.62, 0.07], 'yellow', [x, y - 0.36, z + out * 0.06]);
			for (const side of [-1, 1]) {
				box([0.09, 0.5, 0.06], 'yellow', [x + side * 0.18, y - 0.34, z + out * 0.06]).rotation.z =
					side * 0.14;
			}
		};
		const extinguisher = (x: number, floor: number, z: number) => {
			rod(0.075, 0.44, 'red', [x, floor + 0.55, z]);
			rod(0.022, 0.09, 'dark', [x, floor + 0.81, z]);
		};
		return {
			put,
			box,
			rod,
			ring,
			table,
			bench,
			stool,
			shelf,
			porthole,
			lamp,
			clock,
			bottle,
			jug,
			mug,
			plate,
			pot,
			oilskin,
			extinguisher
		};
	}

	// The floor with its thickness and drawn edge, the far wall, the two end walls and the deckhead's runs.
	// A floor with an opening in it is laid in four pieces round it.
	function shell(name: string, room: Room, floor: 'plank' | 'steel', hole?: typeof WELL) {
		const group = new three.Group();
		const t = tools(group);
		const [a, b] = room.x;
		const long = b - a;
		const middle = (a + b) / 2;
		const y = room.floor;
		const h = room.height;
		const w = room.half;
		const laid = (from: number, to: number, near: number, far: number) =>
			t.box([to - from, 0.16, far - near], floor, [(from + to) / 2, y - 0.08, (near + far) / 2]);
		if (!hole) laid(a, b, -w, w);
		else {
			laid(a, hole.x[0], -w, hole.z[1]);
			laid(hole.x[1], b, -w, hole.z[1]);
			laid(hole.x[0], hole.x[1], -w, hole.z[0]);
			laid(a, b, hole.z[1], w);
		}
		t.box([long, 0.19, 0.05], 'trim', [middle, y - 0.085, w]);
		if (floor === 'plank') {
			const seam = (from: number, to: number, z: number) =>
				t.box([to - from, 0.004, 0.012], 'trim', [(from + to) / 2, y + 0.001, z]);
			for (let z = -w + 0.22; z < w; z += 0.22) {
				if (hole && z > hole.z[0] && z < hole.z[1]) {
					seam(a + 0.02, hole.x[0], z);
					seam(hole.x[1], b - 0.02, z);
				} else seam(a + 0.02, b - 0.02, z);
			}
		}
		t.box([long, h, 0.08], 'wall', [middle, y + h / 2, -w - 0.04]);
		t.box([long, 0.09, 0.04], 'trim', [middle, y + 0.045, -w + 0.02]);
		t.box([long, 0.07, 0.11], 'trim', [middle, y + h + 0.03, -w - 0.03]);
		for (const [x, windows] of [
			[a, false],
			[b, !!room.windows]
		] as const) {
			const out = x === a ? -1 : 1;
			const at = x + out * 0.04;
			if (windows) {
				t.box([0.08, 1.05, w * 2], 'wall', [at, y + 0.525, 0]);
				t.box([0.08, h - 1.85, w * 2], 'wall', [at, y + (h + 1.85) / 2, 0]);
				for (let i = 0; i <= 4; i++) {
					t.box([0.09, 0.8, 0.09], 'trim', [at, y + 1.45, -w + (i * w) / 2]);
				}
				t.box([0.14, 0.05, w * 2], 'trim', [at - 0.02, y + 1.07, 0]);
				for (let i = 0; i < 4; i++) {
					const glass = t.box([0.015, 0.8, w / 2 - 0.1], 'glass', [
						at,
						y + 1.45,
						-w + w / 4 + (i * w) / 2
					]);
					const see = material('glass', 0.07).clone();
					see.transparent = true;
					see.opacity = 0.22;
					materials.set(`see ${materials.size}`, see);
					glass.material = see;
					glass.castShadow = false;
				}
			} else {
				// A door with its frame and high sill.
				t.box([0.08, h, w * 2], 'wall', [at, y + h / 2, 0]);
				const door = -w + 0.62;
				t.box([0.03, 1.75, 0.7], 'paint', [x - out * 0.008, y + 1.02, door]);
				t.box([0.05, 1.86, 0.06], 'trim', [x - out * 0.01, y + 1.06, door - 0.39]);
				t.box([0.05, 1.86, 0.06], 'trim', [x - out * 0.01, y + 1.06, door + 0.39]);
				t.box([0.05, 0.07, 0.84], 'trim', [x - out * 0.01, y + 1.99, door]);
				t.box([0.09, 0.15, 0.84], 'trim', [x - out * 0.03, y + 0.075, door]);
				t.rod(0.035, 0.03, 'brass', [x - out * 0.04, y + 1.05, door + 0.24], 'x', 0.85);
			}
		}
		// Pipes and a cable run along the head of the far wall.
		t.rod(0.035, long - 0.1, 'white', [middle, y + h - 0.12, -w + 0.09], 'x', 0.3);
		t.rod(0.022, long - 0.1, 'red', [middle, y + h - 0.2, -w + 0.07], 'x', 0.3);
		t.rod(0.012, long - 0.1, 'dark', [middle, y + h - 0.27, -w + 0.05], 'x');
		made.set(name, group);
		return { group, t, y, w, a, b, middle };
	}

	function wheelhouse() {
		const { t, y, w } = shell('wheelhouse', ROOMS.wheelhouse, 'plank');
		// The wheel on its stand, its spokes and grips.
		t.box([0.22, 0.86, 0.3], 'wood', [8.66, y + 0.43, 0]);
		t.ring(0.4, 0.032, 'wood', [8.5, y + 0.98, 0], 'x');
		t.rod(0.07, 0.14, 'brass', [8.52, y + 0.98, 0], 'x', 0.85);
		for (let i = 0; i < 8; i++) {
			const turn = (i * Math.PI) / 4;
			const spoke = t.rod(0.015, 0.96, 'wood', [8.5, y + 0.98, 0]);
			spoke.rotation.x = turn;
		}
		// The compass fixed overhead, above the person at the wheel.
		t.rod(0.03, 0.16, 'brass', [8.2, y + 2.24, 0], 'y', 0.85);
		t.rod(0.19, 0.12, 'brass', [8.2, y + 2.1, 0], 'y', 0.85);
		t.rod(0.16, 0.02, 'paper', [8.2, y + 2.035, 0]);
		// The gyro compass on its pedestal, the engine levers, the echo sounder.
		t.rod(0.09, 0.95, 'paint', [9.05, y + 0.475, 0.85]);
		t.rod(0.2, 0.2, 'brass', [9.05, y + 1.05, 0.85], 'y', 0.85);
		t.rod(0.16, 0.02, 'paper', [9.05, y + 1.16, 0.85]);
		t.box([0.3, 0.9, 0.42], 'paint', [9.05, y + 0.45, -0.75]);
		for (const side of [-1, 1]) {
			const lever = t.rod(0.018, 0.44, 'brass', [9.05, y + 1.05, -0.75 + side * 0.11], 'y', 0.85);
			lever.rotation.z = side * 0.35;
			t.rod(0.035, 0.09, 'dark', [9.05 - side * 0.085, y + 1.27, -0.75 + side * 0.11], 'z');
		}
		t.box([0.55, 0.75, 0.34], 'paint', [7.55, y + 1.15, -w + 0.19]);
		t.box([0.4, 0.3, 0.012], 'paper', [7.55, y + 1.26, -w + 0.366]);
		t.box([0.25, 0.008, 0.008], 'dark', [7.55, y + 1.24, -w + 0.376]);
		for (let i = 0; i < 3; i++)
			t.rod(0.035, 0.03, 'white', [7.4 + i * 0.15, y + 0.95, -w + 0.37], 'z');
		// Ours: a voice pipe, a clock, a chart ledge with a logbook, binoculars, oilskins, an extinguisher.
		t.rod(0.035, 1.3, 'brass', [9.55, y + 0.65, -1.5], 'y', 0.85);
		t.ring(0.05, 0.02, 'brass', [9.55, y + 1.3, -1.5], 'y', 0.85);
		t.box([1.1, 0.05, 0.42], 'wood', [8.45, y + 0.98, -w + 0.22]);
		t.box([0.26, 0.04, 0.34], 'blue', [8.2, y + 1.03, -w + 0.22]);
		for (const side of [-1, 1]) {
			t.rod(0.035, 0.16, 'dark', [8.75, y + 1.05, -w + 0.22 + side * 0.04], 'x');
		}
		for (const x of [8.0, 9.0]) t.box([0.04, 0.95, 0.04], 'trim', [x, y + 0.49, -w + 0.4]);
		t.clock(8.55, y + 1.75, -w + 0.05);
		t.oilskin(7.05, y + 1.9, -w, 1);
		t.extinguisher(9.55, y, 1.55);
		// The bell, on the wall outside the windows.
		t.box([0.22, 0.04, 0.04], 'dark', [9.9, y + 1.85, 0.9]);
		const bell = [
			[0.02, 0.22],
			[0.08, 0.2],
			[0.1, 0.09],
			[0.15, 0],
			[0.135, -0.01]
		].map(([r, h]) => new three.Vector2(r, h));
		t.put(new three.LatheGeometry(bell, 20), 'brass', [10.0, y + 1.6, 0.9], 0.9);
		t.lamp(7.5, y + 2.2, -0.7);
	}

	function chartRoom() {
		const { t, y, w } = shell('chart-room', ROOMS['chart-room'], 'plank');
		// The chart table, with its chart, dividers and drawers under it.
		t.box([1.5, 0.05, 0.95], 'wood', [2.0, y + 0.95, 0.35]);
		t.box([1.4, 0.55, 0.85], 'trim', [2.0, y + 0.65, 0.35]);
		for (let i = 0; i < 3; i++) {
			t.box([1.3, 0.012, 0.012], 'dark', [2.0, y + 0.47 + i * 0.17, 0.782]);
			t.rod(0.022, 0.03, 'brass', [2.0, y + 0.55 + i * 0.17, 0.79], 'z', 0.85);
		}
		for (const side of [-1, 1]) {
			t.box([0.08, 0.38, 0.08], 'trim', [2.0 + side * 0.66, y + 0.19, 0.35]);
		}
		t.box([1.1, 0.008, 0.7], 'paper', [1.95, y + 0.979, 0.35]);
		for (let i = 0; i < 5; i++) {
			t.box([0.3 - i * 0.04, 0.003, 0.012], 'blue', [
				1.6 + i * 0.18,
				y + 0.985,
				0.2 + (i % 2) * 0.24
			]);
		}
		t.box([0.22, 0.012, 0.015], 'brass', [2.2, y + 0.99, 0.42], 0.85).rotation.y = 0.5;
		// The sounders and radios of the photograph of 1962, on a bench along the far wall.
		t.box([2.0, 0.06, 0.55], 'wood', [2.55, y + 0.82, -w + 0.3]);
		for (const x of [1.6, 3.5]) t.box([0.06, 0.79, 0.45], 'trim', [x, y + 0.395, -w + 0.3]);
		for (const [x, tall] of [
			[1.95, 0.46],
			[2.6, 0.62]
		]) {
			t.box([0.52, tall, 0.34], 'paint', [x, y + 0.85 + tall / 2, -w + 0.22]);
			t.box([0.36, tall * 0.4, 0.012], 'paper', [x, y + 0.85 + tall * 0.66, -w + 0.396]);
			t.box([0.3, 0.008, 0.008], 'dark', [x, y + 0.85 + tall * 0.62, -w + 0.406]);
			for (let k = 0; k < 3; k++) {
				t.rod(0.028, 0.03, 'white', [x - 0.14 + k * 0.14, y + 0.95, -w + 0.4], 'z');
			}
		}
		for (const up of [0, 1]) {
			t.box([0.55, 0.24, 0.32], 'dark', [3.27, y + 0.97 + up * 0.26, -w + 0.22]);
			for (let k = 0; k < 4; k++) {
				t.rod(
					0.03,
					0.03,
					up ? 'brass' : 'white',
					[3.1 + k * 0.11, y + 0.96 + up * 0.26, -w + 0.39],
					'z'
				);
			}
		}
		t.ring(0.09, 0.015, 'dark', [3.05, y + 0.87, -w + 0.42], 'y');
		t.stool(3.0, -w + 0.82, y);
		// Ours: rolled charts in a rack, a shelf of books, a clock, a barometer, a lamp, a waste bin.
		for (let i = 0; i < 4; i++) {
			for (let k = 0; k < 3; k++) {
				t.rod(
					0.045,
					0.7,
					k === i % 3 ? 'white' : 'paper',
					[3.75 + 0.0, y + 0.3 + k * 0.11, 0.7 + i * 0.11],
					'x'
				);
			}
		}
		t.box([0.06, 0.62, 0.55], 'trim', [3.45, y + 0.31, 0.87]);
		t.shelf(3.6, y + 1.72, -w, 0.9, 1);
		for (let i = 0; i < 9; i++) {
			t.box(
				[0.055, 0.22 + (i % 3) * 0.02, 0.17],
				(['red', 'blue', 'green', 'leather'] as const)[i % 4],
				[3.22 + i * 0.075, y + 1.85, -w + 0.11]
			);
		}
		t.clock(1.15, y + 1.75, -w + 0.05);
		t.ring(0.1, 0.025, 'brass', [1.55, y + 1.75, -w + 0.05], 'z', 0.85);
		t.lamp(2.0, y + 2.15, 0.2);
		t.rod(0.13, 0.3, 'steel', [1.15, y + 0.15, 1.2], 'y', 0.6);
	}

	function mess() {
		const { t, y, w, a, b } = shell('mess', ROOMS.mess, 'plank');
		// One long crowded table with a bench each side, and a second by the far wall.
		t.table(10.3, 0.55, y, 2.5, 0.72, 0.82);
		t.bench(10.3, 1.19, y, 2.4);
		t.bench(10.3, -0.04, y, 2.4);
		t.table(10.3, -1.55, y, 2.5, 0.66, 0.82);
		t.bench(10.3, -2.1, y, 2.4);
		for (let i = 0; i < 6; i++) {
			const x = 9.2 + i * 0.43;
			t.plate(x, y + 0.82, 0.55 + (i % 2 ? 0.2 : -0.2));
			t.mug(x + 0.17, y + 0.82, 0.55 + (i % 2 ? -0.22 : 0.24));
			if (i % 2 === 0) t.bottle(x + 0.14, y + 0.82, 0.52);
			else if (i < 5) t.jug(x + 0.12, y + 0.82, 0.58);
			t.plate(x + 0.1, y + 0.82, -1.55 + (i % 2 ? 0.14 : -0.14));
		}
		t.bottle(9.6, y + 0.82, -1.55);
		t.jug(10.9, y + 0.82, -1.55);
		t.rod(0.16, 0.08, 'wood', [10.35, y + 0.84, 0.55]);
		for (let i = 0; i < 3; i++)
			t.put(new three.SphereGeometry(0.065, 10, 8), 'yellow', [
				10.3 + i * 0.06,
				y + 0.87,
				0.52 + (i % 2) * 0.07
			]);
		// The portholes and the pictures on the wall.
		for (const x of [9.25, 11.35]) t.porthole(x, y + 1.42, -w, 1);
		for (const [x, tall] of [
			[10.0, 0.46],
			[10.62, 0.34]
		]) {
			t.box([0.46, tall, 0.03], 'trim', [x, y + 1.38, -w + 0.02]);
			t.box([0.37, tall - 0.09, 0.035], 'paper', [x, y + 1.38, -w + 0.025]);
			t.rod(0.07, 0.036, 'leather', [x, y + 1.4, -w + 0.028], 'z');
		}
		// Ours: a shelf of glasses, a locker, hooks with oilskins, a clock, lamps, an extinguisher.
		t.shelf(9.35, y + 1.02, -w, 0.8, 1);
		for (let i = 0; i < 6; i++)
			t.rod(0.032, 0.1, 'glass', [9.05 + i * 0.12, y + 1.09, -w + 0.12], 'y', 0.3);
		t.box([0.45, 1.5, 0.45], 'wood', [a + 0.26, y + 0.75, 2.0]);
		t.rod(0.018, 0.03, 'brass', [a + 0.5, y + 0.85, 2.12], 'x', 0.85);
		t.oilskin(11.62, y + 1.7, 0.35, 1);
		t.box([0.04, 0.08, 0.5], 'trim', [b - 0.03, y + 1.72, 0.35]);
		t.clock(11.7, y + 1.75, -w + 0.05);
		for (const x of [9.6, 11.0]) t.lamp(x, y + 1.98, -0.5);
		t.extinguisher(a + 0.12, y, -1.0);
	}

	function galley() {
		const { t, y, w, a } = shell('galley', ROOMS.galley, 'plank', WELL);
		// The stove against the far wall: rings, a rail round it, an oven door, its pans.
		const z = -w + 0.42;
		t.box([1.4, 0.82, 0.72], 'dark', [6.85, y + 0.41, z], 0.4);
		t.box([1.46, 0.05, 0.78], 'steel', [6.85, y + 0.845, z], 0.7);
		for (const [x, d] of [
			[6.45, -0.16],
			[6.85, 0.16],
			[7.25, -0.16]
		]) {
			t.ring(0.14, 0.018, 'dark', [x, y + 0.875, z + d], 'y');
			t.ring(0.07, 0.014, 'dark', [x, y + 0.875, z + d], 'y');
		}
		t.rod(0.016, 1.5, 'brass', [6.85, y + 0.93, z + 0.42], 'x', 0.85);
		for (const x of [6.12, 7.58]) t.rod(0.012, 0.09, 'brass', [x, y + 0.9, z + 0.42], 'y', 0.85);
		for (const x of [6.5, 7.2]) {
			t.box([0.5, 0.42, 0.02], 'steel', [x, y + 0.36, z + 0.37], 0.7);
			t.rod(0.012, 0.3, 'brass', [x, y + 0.55, z + 0.39], 'x', 0.85);
		}
		t.pot(6.45, y + 0.875, z - 0.16, 0.14);
		t.pot(6.85, y + 0.875, z + 0.14, 0.17);
		t.rod(0.09, 0.1, 'steel', [7.27, y + 0.93, z - 0.14], 'y', 0.8);
		t.ring(0.08, 0.012, 'dark', [7.27, y + 1.01, z - 0.14], 'x');
		// Pans and ladles hanging from a rail, the flue.
		t.rod(0.014, 1.5, 'brass', [6.85, y + 1.66, -w + 0.12], 'x', 0.85);
		for (let i = 0; i < 4; i++) {
			const x = 6.3 + i * 0.36;
			t.box([0.02, 0.2, 0.02], 'dark', [x, y + 1.55, -w + 0.12]);
			t.rod(
				0.12 - (i % 2) * 0.03,
				0.045,
				i % 2 ? 'brass' : 'steel',
				[x, y + 1.37, -w + 0.12],
				'z',
				0.8
			);
		}
		t.rod(0.09, 1.1, 'dark', [7.75, y + 1.45, -w + 0.12], 'y', 0.4);
		// Ours: a sink with its tap, a counter with a board, shelves of plates and pots, a cold cupboard.
		t.box([0.8, 0.85, 0.62], 'wood', [a + 0.45, y + 0.425, -w + 0.34]);
		t.box([0.5, 0.02, 0.4], 'steel', [a + 0.45, y + 0.865, -w + 0.34], 0.8);
		t.rod(0.016, 0.24, 'brass', [a + 0.45, y + 0.98, -w + 0.14], 'y', 0.85);
		t.rod(0.016, 0.16, 'brass', [a + 0.45, y + 1.09, -w + 0.22], 'z', 0.85);
		t.shelf(a + 0.55, y + 1.45, -w, 1.0, 1);
		for (let i = 0; i < 5; i++)
			t.rod(0.1, 0.014, 'white', [a + 0.18 + i * 0.18, y + 1.57, -w + 0.1], 'z');
		t.porthole(8.15, y + 1.4, -w, 1);
		t.box([0.6, 1.55, 0.6], 'white', [8.15, y + 0.775, -w + 0.34], 0.3);
		t.rod(0.015, 0.3, 'steel', [7.92, y + 0.95, -w + 0.66], 'y', 0.8);
		t.table(6.2, 0.5, y, 1.3, 0.62, 0.88);
		t.box([0.45, 0.035, 0.3], 'plank', [5.95, y + 0.905, 0.5]);
		for (let i = 0; i < 4; i++)
			t.put(new three.SphereGeometry(0.05, 8, 6), i % 2 ? 'red' : 'yellow', [
				5.85 + i * 0.07,
				y + 0.97,
				0.45 + (i % 3) * 0.05
			]);
		t.pot(6.55, y + 0.88, 0.5, 0.11);
		for (let i = 0; i < 3; i++) t.mug(7.35 + i * 0.12, y + 0.02, 1.5);
		// Ours: stores at hand, a crate, a cask, sacks, a small table for whoever peels.
		t.box([0.55, 0.4, 0.45], 'plank', [7.9, y + 0.2, 1.1]);
		t.box([0.45, 0.32, 0.4], 'wood', [7.9, y + 0.56, 1.1]);
		t.rod(0.19, 0.5, 'wood', [7.9, y + 0.25, 0.3]);
		for (const up of [0.06, 0.25, 0.44]) t.ring(0.195, 0.012, 'dark', [7.9, y + up, 0.3], 'y');
		for (const [x, z] of [
			[6.0, 1.9],
			[6.45, 2.0],
			[6.2, 2.35]
		]) {
			t.put(new three.SphereGeometry(0.24, 12, 8), 'paper', [x, y + 0.2, z]).scale.set(
				1,
				0.85,
				0.8
			);
		}
		t.table(7.15, 1.85, y, 0.8, 0.55, 0.74);
		t.stool(7.15, 1.3, y);
		t.rod(0.14, 0.12, 'steel', [7.0, y + 0.8, 1.85], 'y', 0.8);
		for (let i = 0; i < 5; i++)
			t.put(new three.SphereGeometry(0.045, 8, 6), 'leather', [
				7.25 + (i % 3) * 0.08,
				y + 0.78,
				1.75 + (i % 2) * 0.12
			]);
		t.clock(a + 1.55, y + 1.75, -w + 0.05);
		t.lamp(6.6, y + 1.98, -0.4);
		t.extinguisher(a + 0.12, y, 1.6);
	}

	function engines() {
		const { t, y, w } = shell('engines', ROOMS.engines, 'steel');
		// Two diesel engines of eight cylinders, a shaft running aft from each.
		for (const z of [-0.85, 0.85]) {
			t.box([4.0, 0.3, 0.62], 'dark', [-6.2, y + 0.15, z], 0.5);
			t.box([3.6, 0.6, 0.5], 'paint', [-6.2, y + 0.6, z], 0.3);
			for (let i = 0; i < 8; i++) {
				const x = -7.775 + i * 0.45;
				t.rod(0.14, 0.34, 'paint', [x, y + 1.07, z], 'y', 0.3);
				t.box([0.3, 0.09, 0.34], 'steel', [x, y + 1.28, z], 0.7);
				t.rod(0.025, 0.2, 'brass', [x, y + 1.4, z], 'y', 0.85);
				t.rod(0.06, 0.03, 'dark', [x, y + 0.6, z + Math.sign(z) * 0.265], 'z');
				t.rod(0.035, 0.2, 'steel', [x, y + 1.1, z - Math.sign(z) * 0.2], 'z', 0.8);
			}
			t.rod(0.09, 3.6, 'steel', [-6.2, y + 1.1, z - Math.sign(z) * 0.3], 'x', 0.8);
			t.rod(0.3, 0.14, 'dark', [-8.4, y + 0.55, z], 'x', 0.6);
			t.ring(0.3, 0.035, 'steel', [-8.4, y + 0.55, z], 'x', 0.8);
			t.rod(0.06, 0.75, 'steel', [-8.85, y + 0.42, z], 'x', 0.85);
			t.rod(0.12, 1.3, 'dark', [-4.5, y + 2.05, z], 'y', 0.4);
		}
		// The switchboard and its dials, on the far wall.
		t.box([1.3, 1.15, 0.12], 'dark', [-7.6, y + 1.55, -w + 0.07], 0.3);
		for (let i = 0; i < 8; i++) {
			const at: At = [-8.05 + (i % 4) * 0.3, y + 1.85 - Math.floor(i / 4) * 0.34, -w + 0.14];
			t.rod(0.09, 0.025, 'white', at, 'z');
			t.ring(0.092, 0.012, 'brass', [at[0], at[1], at[2] + 0.012], 'z', 0.85);
		}
		for (let i = 0; i < 5; i++)
			t.box([0.05, 0.12, 0.05], 'brass', [-8.1 + i * 0.25, y + 1.13, -w + 0.15], 0.8);
		// The workshop: a bench with a vice, a pillar drill and a lathe.
		t.box([1.5, 0.07, 0.55], 'wood', [-4.4, y + 0.86, -w + 0.3]);
		for (const x of [-5.08, -3.72])
			t.box([0.07, 0.83, 0.5], 'steel', [x, y + 0.415, -w + 0.3], 0.6);
		t.box([0.14, 0.14, 0.16], 'dark', [-5.0, y + 0.96, -w + 0.4], 0.5);
		t.rod(0.04, 1.7, 'steel', [-3.75, y + 0.85, 1.55], 'y', 0.8);
		t.rod(0.2, 0.05, 'dark', [-3.75, y + 0.025, 1.55], 'y', 0.5);
		t.box([0.3, 0.05, 0.3], 'steel', [-3.95, y + 0.9, 1.55], 0.7);
		t.box([0.42, 0.3, 0.24], 'paint', [-3.85, y + 1.6, 1.55]);
		t.rod(0.025, 0.34, 'steel', [-4.0, y + 1.28, 1.55], 'y', 0.85);
		t.box([1.3, 0.1, 0.22], 'steel', [-4.5, y + 0.92, -w + 0.3], 0.7);
		t.box([0.28, 0.28, 0.26], 'paint', [-5.0, y + 1.11, -w + 0.3]);
		t.rod(0.09, 0.1, 'steel', [-4.82, y + 1.11, -w + 0.3], 'x', 0.85);
		t.rod(0.03, 0.6, 'steel', [-4.48, y + 1.11, -w + 0.3], 'x', 0.85);
		t.box([0.16, 0.2, 0.18], 'paint', [-4.1, y + 1.07, -w + 0.3]);
		// Ours: tools on the wall, a ladder up, a handrail, lamps, an extinguisher.
		for (let i = 0; i < 7; i++) {
			t.box(
				[0.035, 0.28 - (i % 3) * 0.05, 0.02],
				'steel',
				[-5.0 + i * 0.16, y + 1.6, -w + 0.03],
				0.8
			);
		}
		for (const z of [1.7, 2.1]) {
			const side = t.box([0.06, 2.85, 0.04], 'steel', [-8.95, y + 1.38, z], 0.7);
			side.rotation.z = -0.2;
		}
		for (let i = 0; i < 9; i++)
			t.box([0.08, 0.025, 0.4], 'steel', [-9.22 + i * 0.062, y + 0.2 + i * 0.29, 1.9], 0.7);
		t.rod(0.02, 4.2, 'brass', [-6.2, y + 1.0, 1.75], 'x', 0.85);
		for (const x of [-8.3, -6.9, -5.5, -4.1])
			t.rod(0.018, 1.0, 'brass', [x, y + 0.5, 1.75], 'y', 0.85);
		for (const x of [-7.6, -5.0]) t.lamp(x, y + 2.6, -0.2);
		t.extinguisher(-3.55, y, -0.2);
	}

	function well() {
		const group = new three.Group();
		const t = tools(group);
		const [a, b] = WELL.x;
		const [c, d] = WELL.z;
		const x = (a + b) / 2;
		const z = (c + d) / 2;
		const top = ROOMS.galley.floor;
		const deep = top - 0.16 - WELL.bottom;
		// The shaft: its far wall and its two sides, watertight; the near one is taken off to see in.
		t.box([b - a + 0.1, deep, 0.05], 'paint', [x, WELL.bottom + deep / 2, c - 0.025], 0.3);
		for (const [side, out] of [
			[a, -1],
			[b, 1]
		]) {
			t.box([0.05, deep, d - c], 'paint', [side + out * 0.025, WELL.bottom + deep / 2, z], 0.3);
			for (let k = 0; k < 4; k++) {
				t.box([0.09, 0.05, d - c + 0.02], 'dark', [
					side + out * 0.025,
					WELL.bottom + 0.5 + k * 0.95,
					z
				]);
			}
		}
		// The frame of the opening in the bottom planking.
		for (const side of [a, b]) t.box([0.09, 0.09, d - c], 'dark', [side, WELL.bottom + 0.02, z]);
		t.box([b - a, 0.09, 0.09], 'dark', [x, WELL.bottom + 0.02, c]);
		// The raised rim, and the lid standing open on its hinge with a chain.
		const rim = WELL.rim;
		for (const side of [c - 0.04, d + 0.04]) {
			t.box([b - a + 0.16, rim, 0.08], 'trim', [x, top + rim / 2, side]);
		}
		for (const side of [a - 0.04, b + 0.04]) {
			t.box([0.08, rim, d - c], 'trim', [side, top + rim / 2, z]);
		}
		t.box([0.07, 1.0, d - c + 0.04], 'wood', [b + 0.14, top + rim + 0.5, z]);
		for (const up of [0.2, 0.8])
			t.box([0.09, 0.07, d - c + 0.06], 'dark', [b + 0.14, top + rim + up, z]);
		for (let k = 0; k < 7; k++)
			t.ring(
				0.025,
				0.006,
				'steel',
				[b + 0.09 - k * 0.012, top + rim + 0.85 - k * 0.13, d - 0.05],
				'x',
				0.8
			);
		// The steel ladder down the far wall, into the water.
		const ladder = (...args: Parameters<typeof t.rod>) => (t.rod(...args).userData.ladder = true);
		for (const side of [-0.22, 0.22]) {
			ladder(
				0.024,
				top + 0.75 - 1.0,
				'steel',
				[x + side, (top + 0.75 + 1.0) / 2, c + 0.08],
				'y',
				0.8
			);
		}
		for (let k = 0; k < 12; k++)
			ladder(0.018, 0.44, 'steel', [x, 1.15 + k * 0.3, c + 0.08], 'x', 0.8);
		// The sea in the shaft, as high as the sea outside.
		const water = t.box([b - a - 0.02, WELL.sea - WELL.bottom, d - c - 0.02], 'blue', [
			x,
			(WELL.sea + WELL.bottom) / 2,
			z
		]);
		const see = material('blue', 0.08).clone();
		see.transparent = true;
		see.opacity = 0.42;
		see.depthWrite = false;
		materials.set(`sea ${materials.size}`, see);
		water.material = see;
		water.castShadow = false;
		water.userData.water = true;
		t.box([b - a - 0.02, 0.012, d - c - 0.02], 'glass', [x, WELL.sea, z]).userData.water = true;
		t.lamp(x, top + 1.95, z);
		made.set('well', group);
	}

	wheelhouse();
	well();
	chartRoom();
	mess();
	galley();
	engines();

	return {
		rooms: made,
		dispose() {
			for (const group of made.values()) {
				group.traverse((o) => (o as T.Mesh).geometry?.dispose());
			}
			for (const one of materials.values()) one.dispose();
		}
	};
}
