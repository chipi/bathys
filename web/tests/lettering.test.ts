// A decal's lettering: a frame with rounded ends and slanted letters are options of any decal.
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { laid, lettering } from '../src/lib/model/scene/craft.ts';
import type { Decal } from '../src/lib/model/types.ts';

function drawn(decal: Partial<Decal>) {
	const calls: { frames: number[][]; lines: { font: string; room: number }[] } = {
		frames: [],
		lines: []
	};
	const context = {
		font: '',
		beginPath: () => {},
		stroke: () => {},
		strokeRect: () => {},
		ellipse: () => {},
		roundRect: (...box: number[]) => calls.frames.push(box),
		fillText(_: string, __: number, ___: number, room: number) {
			calls.lines.push({ font: this.font, room });
		}
	};
	vi.stubGlobal('document', { createElement: () => ({ getContext: () => context }) });
	lettering({
		id: 'mark',
		part: 'hull',
		position: [0, 0, 0],
		size: [0.3, 0.1],
		lines: [{ text: 'SAMPLE', y: 0.5, height: 0.5 }],
		...decal
	});
	return calls;
}

afterEach(() => vi.unstubAllGlobals());

describe('lettering', () => {
	it('stands upright with no frame unless the decal asks', () => {
		const { frames, lines } = drawn({});

		expect(frames).toEqual([]);
		expect(lines[0].font).not.toContain('italic');
		expect(lines[0].room).toBe(640 - 48);
	});

	it('slants, and stands in a single frame whose ends are rounded, the line kept inside it', () => {
		const { frames, lines } = drawn({ pill: true, slant: true });

		expect(frames).toHaveLength(1);
		for (const [x, y, width, height, radius] of frames) {
			expect(width).toBe(640 - 2 * x);
			expect(radius).toBeCloseTo(height / 2, 0);
			expect(y).toBe(x);
		}
		expect(lines[0].font).toContain('italic');
		expect(lines[0].room).toBeLessThan(640 - 100);
	});
});

describe('lettering laid on a surface', () => {
	// A decal facing +z on a flat face: where its right-hand edge ends up, from its centre.
	const rightEdge = (turn?: number) => {
		const face = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 0.2), new THREE.MeshBasicMaterial());
		const sheet = laid(
			{
				id: 'mark',
				part: 'hull',
				position: [0, 0, 0.1],
				size: [0.4, 0.1],
				lines: [],
				surface: true,
				normal: [0, 0, 1],
				turn
			},
			face
		);
		const at = sheet.attributes.position;
		let x = 0;
		let y = 0;
		for (let i = 0; i < at.count; i++) {
			if (sheet.attributes.uv.getX(i) === 1) {
				x += at.getX(i) / 17;
				y += at.getY(i) / 17;
			}
		}
		return [x, y];
	};

	it('lies level unless turned', () => {
		const [x, y] = rightEdge();

		expect(x).toBeCloseTo(0.2, 3);
		expect(y).toBeCloseTo(0, 3);
	});

	it('turns anticlockwise about the face by the degrees it names', () => {
		const [x, y] = rightEdge(60);

		expect(x).toBeCloseTo(0.1, 3);
		expect(y).toBeCloseTo(0.2 * Math.sin(Math.PI / 3), 3);
	});
});
