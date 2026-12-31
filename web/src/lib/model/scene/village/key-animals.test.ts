import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { Life } from '#lib/site/types.ts';
import { claude, claudePose, claudeSkin, parrot } from './claude.ts';
import { keyAnimals, PANE_WALL, PANES, triggerAct, triggerPart, wallAt } from './key-animals.ts';
import { giantMoray, layAlong, MORAY_SIZE, morayPose } from './moray.ts';
import { sardineAt, sardineShape, schoolOf, sardines } from './sardines.ts';
import { titanTrigger, triggerSkin } from './trigger.ts';

function triangles(object: THREE.Object3D) {
	let total = 0;
	object.traverse((o) => {
		const mesh = o as THREE.Mesh;
		if (!mesh.isMesh) return;
		const g = mesh.geometry;
		total += (g.index ? g.index.count : g.attributes.position.count) / 3;
	});
	return total;
}

const life = (kind: Life['kind'], extra: Partial<Life> = {}): Life => ({
	kind,
	at: [0, -10, 0],
	spread: [1, 1, 1],
	count: 1,
	size: 0.4,
	...extra
});

const school = {
	at: [-4, -8, 10] as [number, number, number],
	spread: [2, 1, 4] as [number, number, number],
	count: 120,
	panes: PANES,
	wall: PANE_WALL
};

describe('the triggerfish', () => {
	const fish = titanTrigger();

	it('keeps to its triangles, near and far', () => {
		expect(triangles(fish.near)).toBeGreaterThan(12_000);
		expect(triangles(fish.near)).toBeLessThan(20_000);
		expect(triangles(fish.far)).toBeLessThan(3_000);
	});

	it('is pale before the tail and dark in the mask', () => {
		const bright = (x: number, y: number) =>
			triggerSkin(x, y, 0)
				.slice(0, 3)
				.reduce((a, b) => a + b);
		expect(bright(-0.26, 0.01)).toBeGreaterThan(bright(0.19, 0.02) * 2);
	});

	it('puts its head up at the hatch and snaps, and waits with it up when nothing moves', () => {
		const hatch = life('trigger', { tilt: 28 });
		expect(triggerPart(hatch)).toBe('hatch');
		const up = triggerAct('hatch', hatch, 0).at.y;
		const down = triggerAct('hatch', hatch, 6).at.y;
		expect(up - down).toBeGreaterThan(0.05);
		const gapes = Array.from({ length: 40 }, (_, i) => triggerAct('hatch', hatch, i * 0.1).gape);
		expect(Math.max(...gapes)).toBeGreaterThan(0.3);
	});

	it('circles by the nest while the other blows', () => {
		const guard = life('trigger');
		const [a, b] = [0, 5].map((t) => triggerAct('guard', guard, t).at);
		expect(a.distanceTo(b)).toBeGreaterThan(0.2);
		expect(triggerPart(life('trigger', { tilt: -55 }))).toBe('blower');
	});
});

describe('the moray', () => {
	it('turns its head to a passer-by and draws back from one too near', () => {
		const head = (eye: THREE.Vector3 | null) => morayPose(0, eye).path.at(-1)!;
		const alone = head(null);
		expect(head(new THREE.Vector3(2, 0.1, -1)).x).toBeGreaterThan(alone.x);
		const near = head(new THREE.Vector3(0.3, 0.1, 0.5));
		expect(near.z).toBeLessThan(alone.z);
	});

	it('breathes with its mouth', () => {
		const gapes = Array.from({ length: 30 }, (_, i) => morayPose(i * 0.1, null).gape);
		expect(Math.max(...gapes) - Math.min(...gapes)).toBeGreaterThan(0.1);
	});

	it('lays its snout at the end of the curve and runs on straight behind its start', () => {
		const curve = new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.5, 0, 0));
		const straight = new Float32Array([0.5, 0, 0, -0.5, 0, 0]);
		const out = new Float32Array(6);
		layAlong(straight, new Float32Array(2), out, curve, MORAY_SIZE, 0);
		expect(out[0]).toBeCloseTo(0.5);
		expect(out[3]).toBeCloseTo(0.5 - MORAY_SIZE * 1.3);
	});

	it('keeps to its triangles, near and far', () => {
		const moray = giantMoray();
		expect(triangles(moray.near)).toBeGreaterThan(12_000);
		expect(triangles(moray.near)).toBeLessThan(20_000);
		expect(triangles(moray.far)).toBeLessThan(2_500);
	});
});

it('finds the face of the rock round its hole', () => {
	// One triangle standing 0.2 out from the home, facing +x.
	const ground = {
		position: new Float32Array([0.2, -1, -1, 0.2, 1, -1, 0.2, 0, 1]),
		index: new Uint32Array([0, 1, 2])
	} as unknown as Parameters<typeof wallAt>[0];
	const wall = wallAt(ground, new THREE.Object3D(), 2);
	expect(wall(0, 0)).toBeCloseTo(0.2);
	expect(wall(5, 5)).toBe(0);
});

describe('the sardines', () => {
	it('are about 600 triangles near and 60 far', () => {
		const count = (level: 0 | 1 | 2) => sardineShape(level).index!.count / 3;
		expect(count(0)).toBeLessThan(700);
		expect(count(1)).toBeLessThan(220);
		expect(count(2)).toBeLessThanOrEqual(60);
	});

	it('never beat in step and never cross the wall of the panes', () => {
		const fish = schoolOf(school);
		expect(new Set(fish.map((f) => (f.beat % (Math.PI * 2)).toFixed(4))).size).toBe(school.count);
		const [at, ahead] = [new THREE.Vector3(), new THREE.Vector3()];
		for (let t = 0; t < 40; t += 1.7) {
			for (const f of fish) {
				sardineAt(f, t, school.wall, [], at, ahead);
				expect(at.x).toBeLessThanOrEqual(school.wall);
			}
		}
	});

	it('hang thicker at the lit windows', () => {
		const fish = schoolOf(school);
		const [at, ahead] = [new THREE.Vector3(), new THREE.Vector3()];
		const near = fish.filter((f) => {
			sardineAt(f, 3, school.wall, [], at, ahead);
			return PANES.some((p) => at.distanceTo(new THREE.Vector3(...p)) < 1);
		});
		expect(near.length).toBeGreaterThan(fish.length * 0.3);
	});

	it('wheel together, each a little its own way', () => {
		const [at, ahead] = [new THREE.Vector3(), new THREE.Vector3()];
		const ways = schoolOf(school).map((f) => {
			sardineAt(f, 5, school.wall, [], at, ahead);
			return Math.atan2(-ahead.z, ahead.x);
		});
		const mean = Math.atan2(
			ways.reduce((a, w) => a + Math.sin(w), 0),
			ways.reduce((a, w) => a + Math.cos(w), 0)
		);
		const off = ways.map((w) => Math.abs(Math.atan2(Math.sin(w - mean), Math.cos(w - mean))));
		expect(off.filter((o) => o < 0.5).length).toBeGreaterThan(ways.length * 0.75);
		expect(Math.max(...off)).toBeGreaterThan(0.2);
	});

	it('part before one who comes through, and close again behind', () => {
		const fish = schoolOf(school);
		const [at, ahead] = [new THREE.Vector3(), new THREE.Vector3()];
		const centre = new THREE.Vector3(-4, -8, 10);
		const room = 0.8;
		const inside = (intruders: { at: [number, number, number]; room: number }[]) =>
			fish.filter((f) => {
				sardineAt(f, 2, school.wall, intruders, at, ahead);
				return at.distanceTo(centre) < room * 0.95;
			}).length;
		expect(inside([])).toBeGreaterThan(0);
		expect(inside([{ at: [-4, -8, 10], room }])).toBe(0);
		expect(inside([])).toBeGreaterThan(0);
	});

	it('draw near ones in full and far ones plain, each fish once', () => {
		const made = sardines(school, { size: 0.12, sizeTo: 0.16 });
		made.move(1, new THREE.Vector3(-0.7, -8.3, 10));
		const counts = made.meshes.map((m) => m.count);
		expect(counts.reduce((a, b) => a + b)).toBe(school.count);
		expect(counts[0]).toBeGreaterThan(0);
		expect(counts[0]).toBeLessThanOrEqual(28);
	});
});

describe('Claude, the parrot', () => {
	const bird = claude();

	it('keeps to its triangles', () => {
		expect(triangles(bird.near)).toBeGreaterThan(6_000);
		expect(triangles(bird.near)).toBeLessThan(10_500);
		expect(triangles(bird.far)).toBeLessThan(2_500);
	});

	it('stands on the perch: its toes reach round below the origin', () => {
		const box = new THREE.Box3().setFromObject(bird.near);
		expect(box.min.y).toBeLessThan(-0.01);
		expect(box.max.y).toBeGreaterThan(0.17);
	});

	it('is green on the back and pale round the eye', () => {
		const [r, g, b] = claudeSkin(0.4, 0);
		expect(g).toBeGreaterThan(r);
		expect(g).toBeGreaterThan(b);
	});

	it('tilts its head often and stretches a wing seldom', () => {
		const poses = Array.from({ length: 1640 }, (_, i) => claudePose(i * 0.1));
		const stretched = poses.filter((p) => p.stretch > 0.5).length / poses.length;
		expect(stretched).toBeGreaterThan(0);
		expect(stretched).toBeLessThan(0.1);
		expect(new Set(poses.map((p) => p.tilt.toFixed(1))).size).toBeGreaterThan(4);
	});

	it('is handed to a building model, and lets go of it again', () => {
		const made = parrot();
		made.move(3);
		expect(made.group.children.length).toBeGreaterThan(0);
		made.dispose();
	});
});

describe('the animals in the village', () => {
	it('places each the site names, and puts all but the parrot under the water', () => {
		const wet: THREE.Material[] = [];
		const made = keyAnimals(
			[
				life('trigger', { tilt: 28 }),
				life('moray', { size: 1.25 }),
				life('sardine', { count: 10, size: 0.12 }),
				life('parrot', { at: [3, -8, 9], heading: -2 }),
				life('barracuda', { size: 1.8 })
			],
			{ wetten: (m) => wet.push(m) }
		);
		made.move(4, new THREE.Vector3(0, -9, 1));
		const names = made.group.children.map((c) => c.name);
		for (const name of ['trigger', 'moray', 'sardine', 'parrot']) expect(names).toContain(name);
		const bird = made.group.getObjectByName('parrot')!;
		expect(bird.position.toArray()).toEqual([3, -8, 9]);
		bird.traverse((o) => {
			const mesh = o as THREE.Mesh;
			if (mesh.isMesh) expect(wet).not.toContain(mesh.material);
		});
		expect(wet.length).toBeGreaterThan(5);
	});
});
