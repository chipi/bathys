// The filled faces of a cut, on made-up vessels.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { sectionFaces } from '#lib/model/scene/section.ts';
import type { ScenePart } from '#lib/model/types.ts';

const part = (id: string, params: object, position = [0, 0, 0]) =>
	({ id, params, position }) as unknown as ScenePart;

const bounds = (group: THREE.Group) => new THREE.Box3().setFromObject(group);

describe('the faces of a section', () => {
	const material = new THREE.MeshBasicMaterial();

	it('fills a wall on each side of an upright vessel', () => {
		const parts = [part('tank', { diameter: 2, length: 4 }, [1, 0, 0])];
		const faces = sectionFaces([{ type: 'walls', parts: ['tank'], wall: 0.1 }], parts, material);
		expect(faces.children).toHaveLength(2);
		const box = bounds(faces);
		expect(box.min.x).toBeCloseTo(-0.05);
		expect(box.max.x).toBeCloseTo(2.05);
		expect(box.max.y).toBeCloseTo(2);
	});

	it('fills a ring of a sphere between its two radii', () => {
		const ring = { outer_diameter: 2, inner_diameter: 1.6, from: -0.5, to: 0.5 };
		const faces = sectionFaces(
			[{ type: 'shell_slices', parts: ['ring'] }],
			[part('ring', ring)],
			material
		);
		expect(faces.children).toHaveLength(2);
		const box = bounds(faces);
		expect(box.max.y).toBeCloseTo(1);
		expect(box.max.x).toBeCloseTo(0.5);
	});
});
