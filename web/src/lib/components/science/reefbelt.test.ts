import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { worldFrame } from '#lib/maps/project.ts';
import { WORLD } from '#lib/maps/worlds.ts';
import Part from './Part.svelte';
import ReefbeltDiagram from './ReefbeltDiagram.svelte';
import type { PartView } from './types.ts';

const props = { alt: 'What it is.', caption: 'A caption.' };
const frame = worldFrame(WORLD.width, WORLD.centre, WORLD.pad);
const html = render(ReefbeltDiagram, { props }).body;

const rings = html
	.match(/<path d="([^"]+)" class="map-land/)![1]
	.split('Z')
	.filter(Boolean)
	.map((ring) => {
		const n = ring.slice(1).split(' ').map(Number);
		return Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]]);
	});

// The even-odd rule, over every ring of the drawn land.
function onLand(x: number, y: number): boolean {
	let inside = false;
	for (const ring of rings) {
		ring.forEach(([ax, ay], i) => {
			const [bx, by] = ring[(i + 1) % ring.length];
			if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) inside = !inside;
		});
	}
	return inside;
}

describe('the reef belt on a world map', () => {
	it('draws the Equator and a line at each of the two limits', () => {
		const lines = [...html.matchAll(/data-lat="(-?\d+)" d="M[\d.]+ ([\d.]+)H/g)];

		expect(lines.map((m) => m[1])).toEqual(['35', '0', '-35']);
		for (const [, lat, y] of lines) {
			expect(Number(y)).toBeCloseTo(frame.point(0, Number(lat))[1], 1);
		}
		expect(html).toContain('A caption. Equal Earth projection');
		expect(html).toContain('Base map: Natural Earth.');
		expect(html).toMatch(/aria-label="What it is\. A world map with the Pacific in the middle/);
	});

	it('labels the three lines, each label in water and inside the frame', () => {
		const labels = [...html.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]+)<\/text>/g)];

		expect(labels.map((m) => m[3])).toEqual(['about 35° N', 'Equator', 'about 35° S']);
		for (const [, x, y, name] of labels) {
			// The widest the type is set: 15 units, at about 0.55 of that a character.
			const half = (name.length * 8.3) / 2;
			expect(Number(x) - half).toBeGreaterThan(0);
			expect(Number(x) + half).toBeLessThan(360);
			for (let px = Number(x) - half; px <= Number(x) + half; px += 2) {
				for (let py = Number(y) - 11; py <= Number(y) + 3; py += 2) {
					expect(onLand(px, py), `${name} at ${px.toFixed(0)}, ${py.toFixed(0)}`).toBe(false);
				}
			}
		}
	});

	it('is drawn by a part that names it', () => {
		const part: PartView = {
			h: 'A part',
			ps: [],
			quote: null,
			quoteAfter: null,
			list: null,
			table: null,
			figure: { type: 'reefbelt', ...props }
		};

		expect(render(Part, { props: { part } }).body).toContain('data-diagram="reefbelt"');
	});
});
