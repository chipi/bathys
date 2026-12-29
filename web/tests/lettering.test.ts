// A decal's lettering: a frame with rounded ends and slanted letters are options of any decal.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { lettering } from '../src/lib/model/scene/craft.ts';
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

	it('slants, and is ruled twice by a frame whose ends are rounded, the line kept inside them', () => {
		const { frames, lines } = drawn({ pill: true, slant: true });

		expect(frames).toHaveLength(2);
		for (const [x, y, width, height, radius] of frames) {
			expect(width).toBe(640 - 2 * x);
			expect(radius).toBeCloseTo(height / 2, 0);
			expect(y).toBe(x);
		}
		expect(lines[0].font).toContain('italic');
		expect(lines[0].room).toBeLessThan(640 - 100);
	});
});
