// What a ship adds to the shapes: a sheet through a grid of points, a rail said once, a whole set
// elsewhere, and the sea at the waterline.
import { describe, expect, it } from 'vitest';
import type { Params, Shape } from '../types.ts';
import { buildCopies, type ShapedPart } from './geometry.ts';
import { createSurface, WINDOW_HALF_ANGLE } from './surface.ts';

const part = (shape: Shape, params: Params, more: Partial<ShapedPart> = {}): ShapedPart => ({
	id: 'made-up',
	finish: 'made-up',
	name: 'Made up',
	confidence: 'seen',
	modelled: true,
	count: 1,
	shape,
	params,
	position: [0, 0, 0],
	...more
});

const built = (one: ShapedPart) => buildCopies(one, [one]).map(({ geometry }) => geometry);
const triangles = (one: ShapedPart) => built(one)[0].attributes.position.count / 3;

const rows: Params['rows'] = [
	[
		[0, 2, 1],
		[0, 1, 0.8],
		[0, 0, 0]
	],
	[
		[2, 2, 1.5],
		[2, 1, 1.2],
		[2, 0, 0]
	],
	[
		[4, 2, 0.5],
		[4, 1, 0.4],
		[4, 0, 0]
	]
];

describe('a sheet through a grid of points', () => {
	it('has two triangles to a square of the grid', () => {
		expect(triangles(part('skin', { rows }))).toBe(8);
	});

	it('mirrored, stands once on each side of the centre plane', () => {
		const copies = buildCopies(part('skin', { rows }, { mirror: true }), []);

		expect(copies.map(({ side }) => side)).toEqual([1, -1]);
	});

	it('as ribbons, is drawn along its inner columns alone and lifted outward', () => {
		const one = part('skin', { rows, ribbons: 0.02, centre: 1.5 });
		const P = built(one)[0].attributes.position;

		// One inner column over two runs of the grid.
		expect(P.count / 3).toBe(4);
		for (let i = 0; i < P.count; i++) expect(P.getZ(i)).toBeGreaterThan(0.3);
	});
});

describe('a rail', () => {
	const rail = (every: number) =>
		part('rail', {
			path: [
				[0, 0, 0],
				[6, 0, 0]
			],
			height: 1,
			every,
			bars: 2,
			diameter: 0.05
		});

	it('stands its posts evenly along the line, with its bars between them', () => {
		// Each stick has four sides of two triangles: four posts and two bars, then seven and two.
		expect(triangles(rail(2))).toBe(6 * 8);
		expect(triangles(rail(1))).toBe(9 * 8);
	});

	it('rises from the line to its height', () => {
		const [geometry] = built(rail(2));
		geometry.computeBoundingBox();

		expect(geometry.boundingBox!.max.y).toBeCloseTo(1, 1);
		expect(geometry.boundingBox!.min.y).toBeCloseTo(0, 1);
	});
});

describe('a compound that is moved', () => {
	it('stands as a whole where it is put', () => {
		const elements = [{ shape: 'box' as Shape, params: { size: [1, 1, 1] } as Params }];
		const [geometry] = built(part('compound', { elements, move: [5, 2, -1] }));
		geometry.computeBoundingBox();

		expect(geometry.boundingBox!.min.x).toBeCloseTo(4.5);
		expect(geometry.boundingBox!.max.y).toBeCloseTo(2.5);
		expect(geometry.boundingBox!.min.z).toBeCloseTo(-1.5);
	});
});

describe('the sea', () => {
	const box = { x: [-20, 20], y: [0, 10], z: [-4, 4] } as const;
	const water = { level: 2.8, colour: '#2f6584' };

	it('lies at the waterline, with a wet edge where a line of the hull is given', () => {
		const plain = createSurface(water, { x: [...box.x], y: [...box.y], z: [...box.z] });
		const edged = createSurface(
			{
				...water,
				line: [
					[-10, 3],
					[10, 3]
				]
			},
			{ x: [...box.x], y: [...box.y], z: [...box.z] }
		);

		expect(plain.mesh.position.y).toBe(2.8);
		expect(plain.mesh.children).toHaveLength(0);
		expect(edged.mesh.children).toHaveLength(1);
		plain.dispose();
		edged.dispose();
	});

	const sea = () => createSurface(water, { x: [...box.x], y: [...box.y], z: [...box.z] });

	it('seen from below, is a mirror outside a window of about 97 degrees overhead', () => {
		const made = sea();
		const { uniforms, fragmentShader } = made.mesh.material;

		expect((2 * WINDOW_HALF_ANGLE * 180) / Math.PI).toBeCloseTo(96.5, 0);
		expect(uniforms.rim.value).toBeCloseTo(Math.cos(WINDOW_HALF_ANGLE));
		// The side the reader is on is told by the camera's height against the water's.
		expect(uniforms.level.value).toBe(water.level);
		expect(fragmentShader).toContain('cameraPosition.y < level');
		made.dispose();
	});

	it('draws a ring round a thing afloat only while one is set', () => {
		const made = sea();
		const at = () => made.mesh.material.uniforms.ring.value.toArray();

		expect(at()).toEqual([0, 0, 0]);
		made.ring([3, -5, 1.5]);
		expect(at()).toEqual([3, -5, 1.5]);
		made.ring(undefined);
		expect(at()).toEqual([0, 0, 0]);
		made.dispose();
	});
});
