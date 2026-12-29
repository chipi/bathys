// Where the parts stand as a craft comes apart, on two made-up boxes.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { boards } from '#lib/model/laid.ts';
import { createPlaces } from '#lib/model/scene/apart-parts.ts';
import type { PartMesh } from '#lib/model/scene/craft.ts';
import type { SceneData, ScenePart } from '#lib/model/types.ts';

const part = (id: string, explode: ScenePart['explode']) =>
	({ id, explode, modelled: true }) as ScenePart;

function built(parts: ScenePart[], sides: number[]) {
	const group = new THREE.Group();
	const meshes = parts.map((one, i) => {
		const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1)) as unknown as PartMesh;
		mesh.userData = { part: one, side: sides[i] ?? 0, step: 0, finish: 'plain' };
		group.add(mesh);
		return mesh;
	});
	const data = {
		parts,
		apart: {
			stages: ['first', 'second'],
			view: [1, 0, 0],
			carriers: { sphere: { offset: [0, -4, 0], order: 1 } },
			rows: [{ name: 'All', ids: parts.map(({ id }) => id) }],
			unguided: []
		}
	} as unknown as SceneData;
	return { meshes, places: createPlaces(data, group, meshes, 1) };
}

describe('a craft taken apart', () => {
	const parts = [
		part('shell', { offset: [0, 0, 2], order: 1, mirror_z: true }),
		part('seat', { offset: [3, -4, 0], order: 2, follows: 'sphere' })
	];
	const at = (mesh: PartMesh) => mesh.position.toArray();

	it('moves each stage after the one before, a passenger with its carrier first', () => {
		const { meshes, places } = built(parts, [-1]);
		places.explode(0.5);
		expect(at(meshes[0])).toEqual([0, 0, -2]);
		expect(at(meshes[1])).toEqual([0, -4, 0]);
		places.explode(1);
		expect(at(meshes[1])).toEqual([3, -4, 0]);
		places.explode(0);
		expect(at(meshes[1])).toEqual([0, 0, 0]);
	});

	it('draws the rings of a limb apart along it', () => {
		const ring = part('rings', { offset: [0, 0, 1], order: 1, spread: [0.5, 0, 0] });
		const { meshes, places } = built([ring], []);
		meshes[0].userData.step = 2;
		places.explode(1);
		expect(at(meshes[0])).toEqual([1, 0, 1]);
	});

	it('turns one of each part to be seen alone, with its size', () => {
		const { places } = built(parts, []);
		const [row] = places.pieces(places.turned());
		expect(row.pieces).toEqual([
			{ id: 'shell', w: 1, h: 1 },
			{ id: 'seat', w: 1, h: 1 }
		]);
	});
});

describe('the laid-out parts', () => {
	const piece = (id: string, w: number, h = w) => ({ id, w, h });

	it('shares a scale among like sizes, and gives a small part a scale of its own', () => {
		const [board] = boards(
			[{ name: 'All', pieces: [piece('nut', 0.02), piece('beam', 4, 1)] }],
			800
		);
		expect(board.groups.map((group) => group.cells.map((cell) => cell.id))).toEqual([
			['beam'],
			['nut']
		]);
		for (const group of board.groups) {
			expect(group.bar.pixels).toBeCloseTo(group.bar.metres * group.scale);
			expect(group.bar.pixels).toBeLessThanOrEqual(100);
			for (const cell of group.cells) expect(cell.width).toBeLessThanOrEqual(800);
		}
		expect(board.groups[1].cells[0].width).toBeGreaterThanOrEqual(44);
	});

	it('leaves out a system with nothing drawn', () => {
		expect(boards([{ name: 'None', pieces: [] }], 800)).toEqual([]);
	});
});
