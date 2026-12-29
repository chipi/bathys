// The places of the drawing's views and what is written over them, on made-up views.
import { describe, expect, it } from 'vitest';
import { layout, marks, shape } from '#lib/model/sheet.ts';
import type { BlueprintScene } from '#lib/model/types.ts';

const view = (title: string, u: [number, number], v: [number, number]) => ({
	title,
	dir: [0, 0, 1] as [number, number, number],
	up: [0, 1, 0] as [number, number, number],
	u,
	v
});
const views = {
	side: view('Side', [-4, 4], [-2, 2]),
	front: view('Ahead', [-1, 1], [-2, 2]),
	top: view('Above', [-4, 4], [-1, 1])
};

describe('the sheet', () => {
	it('stands three views in a corner, and one under another where it is narrow', () => {
		const wide = layout(views, 'sheet', 1000, 1000 * shape(views, 'sheet', 1000));
		expect(wide.scale).toBeCloseTo(100);
		expect(wide.rects.front!.x).toBeCloseTo(800);
		expect(wide.rects.top!.y).toBeCloseTo(400);
		const narrow = layout(views, 'sheet', 400, 400 * shape(views, 'sheet', 400));
		expect(narrow.scale).toBeCloseTo(50);
		expect(narrow.rects.front!.y).toBeCloseTo(300);
		expect(Object.keys(layout(views, 'top', 800, 200).rects)).toEqual(['top']);
	});

	it('writes a dimension with its sources, and leaves a leader out where it has no room', () => {
		const plan = {
			views,
			dimensions: [
				{
					view: 'side',
					a: [0, 0, 0],
					b: [1, 0, 0],
					from: [0, 1, 0],
					to: [1, 1, 0],
					text: '1 m',
					ref: 1
				}
			],
			notes: [{ view: 'side', from: [0, 0, 0], to: [1, 1, 0], text: 'a window', ref: 2 }]
		} as unknown as BlueprintScene;
		const rects = { side: { x: 0, y: 0, w: 800, h: 400 } };
		const at = (_: string, [x, y]: number[]): [number, number] => [x * 100, y * 100];
		const large = marks(plan, 'side', false, 100, rects, at);
		expect(large.words.map((word) => [word.text, word.ref])).toEqual([
			['1 m', 1],
			['a window', 2]
		]);
		expect(large.heads).toHaveLength(2);
		expect(marks(plan, 'side', false, 20, rects, at).words).toHaveLength(1);
	});
});
