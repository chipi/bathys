import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import Reader from './Reader.svelte';
import { keyStep, nearestIndex } from './read.ts';

describe('a place read by the keys', () => {
	it('starts from the last and stays within the places', () => {
		expect(keyStep(null, 10, 'ArrowLeft', 3)).toBe(8);
		expect(keyStep(5, 10, 'PageDown', 30)).toBe(0);
		expect(keyStep(9, 10, 'ArrowRight', 3)).toBe(9);
		expect(keyStep(5, 10, 'Home', 3)).toBe(0);
		expect(keyStep(5, 10, 'x', 3)).toBeNull();
		expect(keyStep(null, 0, 'End', 3)).toBeNull();
	});

	it('is the nearest of a list', () => {
		expect(nearestIndex([1, 3, 9], 5)).toBe(1);
		expect(nearestIndex([1, 3, 9], 100)).toBe(2);
	});
});

describe('a drawing that is read', () => {
	const draw = createRawSnippet(() => ({ render: () => '<svg></svg>' }));

	it('is a slider that says its newest place while nothing is read', () => {
		const html = render(Reader, {
			props: {
				label: 'A made-up series',
				count: 3,
				place: (i: number) => ({ x: i / 2 }),
				find: () => 0,
				say: (i: number) => [`year ${i}`],
				children: draw
			}
		}).body;

		expect(html).toMatch(/role="slider"[^>]*tabindex="0"/);
		expect(html).toContain('aria-valuetext="year 2"');
		expect(html).toContain('aria-live="polite"');
		expect(html).not.toContain('class="line');
	});
});
