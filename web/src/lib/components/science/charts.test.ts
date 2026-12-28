import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import BalloonDiagram from './BalloonDiagram.svelte';
import BulgesDiagram from './BulgesDiagram.svelte';
import BumpDiagram from './BumpDiagram.svelte';
import ColourDepthDiagram from './ColourDepthDiagram.svelte';
import DepthRecordsDiagram from './DepthRecordsDiagram.svelte';
import DepthsDiagram from './DepthsDiagram.svelte';
import DivesDiagram from './DivesDiagram.svelte';
import HeadsDiagram from './HeadsDiagram.svelte';
import OrbitsDiagram from './OrbitsDiagram.svelte';
import OverlapDiagram from './OverlapDiagram.svelte';
import Part from './Part.svelte';
import PartialsDiagram from './PartialsDiagram.svelte';
import RaysDiagram from './RaysDiagram.svelte';
import SquaresDiagram from './SquaresDiagram.svelte';
import SqueezeDiagram from './SqueezeDiagram.svelte';
import VerticalDiagram from './VerticalDiagram.svelte';
import WallsDiagram from './WallsDiagram.svelte';
import type { PartView } from './types.ts';

const props = { alt: 'What it is.', caption: 'A caption.' };
const label = (html: string) => html.match(/aria-label="([^"]*What it is\.[^"]*)"/)![1];
const marks = (html: string, name: string) =>
	[...html.matchAll(new RegExp(`data-${name}="([^"]*)"`, 'g'))].map((m) => m[1]);
const widths = (html: string) =>
	[...html.matchAll(/<rect data-bar="\d+"[^>]*width="([\d.]+)"/g)].map((m) => Number(m[1]));

describe('the colours that are left at depth', () => {
	it('draws a band a colour to its depth, and doubts blue', () => {
		const html = render(ColourDepthDiagram, { props }).body;

		expect(marks(html, 'band')).toEqual(['15', '19', '49', '70', '250']);
		expect(label(html)).toContain('red 15 m, orange 19 m, yellow 49 m, green 70 m, blue 250 m');
		expect(label(html)).toContain('could be nearer 200 m');
		expect(html).toContain('A caption.');
	});
});

describe('a balloon under water', () => {
	it('draws each volume as a sphere’s width', () => {
		const html = render(BalloonDiagram, { props }).body;
		const radii = [...html.matchAll(/data-balloon="\d+"[^>]*r="([\d.]+)"/g)].map((m) => +m[1]);

		expect(marks(html, 'balloon')).toEqual(['0', '10', '30', '40']);
		expect((radii[1] / radii[0]) ** 3).toBeCloseTo(1 / 2, 2);
		expect((radii[2] / radii[0]) ** 3).toBeCloseTo(1 / 4, 2);
		expect((radii[3] / radii[0]) ** 3).toBeCloseTo(1 / 5, 2);
		expect(label(html)).toContain(
			'1 litre at 0 m, 1/2 litre at 10 m, 1/4 litre at 30 m, 1/5 litre at 40 m'
		);
		expect(html).toContain('A caption.');
	});
});

describe('the share of each gas', () => {
	it('splits 1 bar and 4 bar by the shares of dry air', () => {
		const html = render(PartialsDiagram, { props }).body;

		expect(marks(html, 'segment')).toEqual(['1-78', '1-21', '1-1', '4-78', '4-21', '4-1']);
		expect(label(html)).toContain('At 1 bar: nitrogen 0.78 bar, oxygen 0.21 bar.');
		expect(label(html)).toContain('At 4 bar: nitrogen 3.12 bar, oxygen 0.84 bar.');
		expect(label(html)).toContain('The rest is everything else.');
		expect(html).toContain('A caption.');
	});
});

describe('where the extra heat went', () => {
	it('draws a hundred squares in four groups', () => {
		const html = render(SquaresDiagram, { props }).body;
		const squares = marks(html, 'square');

		expect(squares).toHaveLength(100);
		expect(['0', '1', '2', '3'].map((n) => squares.filter((s) => s === n).length)).toEqual([
			55, 27, 7, 11
		]);
		expect(label(html)).toContain('55 in ocean, upper 700 m');
		expect(label(html)).toContain('11 in land, ice and air');
		expect(html).toContain('A caption.');
	});
});

describe('the deepest places', () => {
	it('draws six depths and Everest to one scale', () => {
		const html = render(DepthsDiagram, { props }).body;
		const drawn = widths(html);

		expect(marks(html, 'bar')).toEqual(['10924', '10816', '8378', '7432', '7187', '5551', '8850']);
		expect(drawn[6] / drawn[0]).toBeCloseTo(8850 / 10924, 3);
		expect(label(html)).toContain('Challenger Deep, Pacific: 10,924 m.');
		expect(label(html)).toContain('Mount Everest, height: about 8,850 m.');
		expect(html).toContain('A caption.');
	});
});

describe('the deepest recorded dives', () => {
	it('draws four records as bars and the collapse of the lungs apart', () => {
		const html = render(DepthRecordsDiagram, { props }).body;

		expect(marks(html, 'bar')).toEqual(['2992', '2288', '1735', '1500']);
		expect(marks(html, 'mark')).toEqual(['225']);
		expect(label(html)).toContain('Cuvier’s beaked whale, 2,992 m');
		expect(label(html)).toContain('Sperm whale, 1,500 m, one study');
		expect(label(html)).toContain(
			'Not a record: about 225 m, where one sea lion’s lungs collapsed.'
		);
		expect(html).toContain('A caption.');
	});
});

describe('the heads of two hammerheads', () => {
	it('draws their widths against one length', () => {
		const html = render(HeadsDiagram, { props }).body;

		expect(marks(html, 'head')).toEqual(['40', '20']);
		expect(label(html)).toContain('40 to 50 per cent as wide');
		expect(label(html)).toContain('about 20 per cent or less');
		expect(html).toContain('A caption.');
	});
});

describe('the overlap of two eyes', () => {
	it('draws each wedge at its angle', () => {
		const html = render(OverlapDiagram, { props }).body;
		const ends = [...html.matchAll(/data-wedge="\d+" d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)L/g)];
		const angles = ends.map(([, x, y, left, top]) =>
			Math.round((2 * Math.atan((+x - +left) / (+y - +top)) * 180) / Math.PI)
		);

		expect(angles).toEqual([32, 10]);
		expect(label(html)).toContain('about 32 degrees');
		expect(label(html)).toContain('10 and 11 degrees');
		expect(html).toContain('A caption.');
	});
});

describe('the walls of four crew spheres', () => {
	it('draws each sphere and its wall to one scale', () => {
		const html = render(WallsDiagram, { props }).body;
		const rings = [
			...html.matchAll(/data-wall="[\d.]+"[^>]*r="([\d.]+)" stroke-width="([\d.]+)"/g)
		];
		const inside = rings.map(([, r, w]) => 2 * (+r - +w / 2));

		expect(marks(html, 'wall')).toEqual(['13', '6.4', '9', '7.6']);
		expect(inside[1] / inside[0]).toBeCloseTo(1.09 / 1.9, 2);
		expect(inside[3] / inside[0]).toBeCloseTo(2.1 / 1.9, 2);
		expect(label(html)).toContain('Trieste, inside about 1.9 m, wall about 13–18 cm');
		expect(label(html)).toContain('Alvin, present sphere, inside about 2.1 m, wall about 7.6 cm');
		expect(label(html)).toContain('our subtraction');
		expect(html).toContain('A caption.');
	});
});

describe('air and sea water squeezed', () => {
	it('draws each cube’s edge by the cube root of its litres', () => {
		const html = render(SqueezeDiagram, { props }).body;
		const edges = [...html.matchAll(/data-cube="\d+" d="M\d+ \d+h([\d.]+)/g)].map((m) => +m[1]);

		expect(marks(html, 'cube')).toEqual(['500', '956']);
		expect((edges[0] / 100) ** 3).toBeCloseTo(0.5, 3);
		expect((edges[1] / 100) ** 3).toBeCloseTo(0.956, 3);
		expect(label(html)).toContain('would fill only about 956 litres at about 10,935 m');
		expect(html).toContain('A caption.');
	});
});

describe('the pulls that raise two tides', () => {
	it('draws the near pull longest and two arrows apart without the centre’s', () => {
		const html = render(BulgesDiagram, { props }).body;

		expect(marks(html, 'pull')).toEqual(['24', '38', '52']);
		expect(marks(html, 'tide')).toEqual(['near', 'far']);
		expect(label(html)).toContain('the far side is left behind');
		expect(html).toContain('A caption.');
	});
});

describe('the water under a wave', () => {
	it('draws circles as wide as the wave is high that shrink with depth', () => {
		const html = render(OrbitsDiagram, { props }).body;
		const radii = [...html.matchAll(/data-orbit="[\d.]+"[^>]*r="([\d.]+)"/g)].map((m) => +m[1]);
		const column = radii.slice(0, 4);

		expect(column[0]).toBe(12);
		expect(column).toEqual([...column].sort((a, b) => b - a));
		expect(column[3] / column[0]).toBeLessThan(0.05);
		expect(label(html)).toContain('hardly any motion');
		expect(html).toContain('A caption.');
	});
});

describe('sound in the slow layer', () => {
	it('draws a path that sets out up and one that sets out down', () => {
		const html = render(RaysDiagram, { props }).body;

		expect(marks(html, 'ray')).toEqual(['up', 'down']);
		expect(label(html)).toContain('turned back down');
		expect(label(html)).toContain('turned back up');
		expect(html).toContain('A caption.');
	});
});

describe('a day of one layer of animals', () => {
	it('sinks and rises at the stated speeds around sunrise and sunset', () => {
		const html = render(VerticalDiagram, { props }).body;
		const points = marks(html, 'layer')[0]
			.split(' ')
			.map((p) => p.split(':').map(Number));
		const speed = ([a, from]: number[], [b, to]: number[]) => Math.abs(to - from) / (b - a) / 3600;

		expect(points[1][0]).toBeCloseTo(6 - 20 / 60, 2);
		expect(points[4][0]).toBeCloseTo(18 + 20 / 60, 2);
		expect(speed(points[1], points[2])).toBeCloseTo(0.076, 3);
		expect(speed(points[3], points[4])).toBeCloseTo(0.065, 3);
		expect(marks(html, 'day')).toEqual(['350-590']);
		expect(label(html)).toContain('about 7.6 cm a second');
		expect(label(html)).toContain('rises at about 6.5.');
		expect(html).toContain('A caption.');
	});
});

describe('the deepest dives of two rays', () => {
	it('draws each study’s deepest dive as a bar', () => {
		const html = render(DivesDiagram, { props }).body;
		const drawn = widths(html);

		expect(marks(html, 'bar')).toEqual(['1246', '1896']);
		expect(drawn[0] / drawn[1]).toBeCloseTo(1246 / 1896, 3);
		expect(label(html)).toContain('Oceanic manta, one study, 1,246 m');
		expect(label(html)).toContain('Sicklefin devil ray, one study, 1,896 m');
		expect(html).toContain('A caption.');
	});
});

describe('a bump over a sea mountain', () => {
	it('draws the surface and the mountain and gives only the article’s sizes', () => {
		const html = render(BumpDiagram, { props }).body;

		expect(html).toContain('data-surface');
		expect(html).toContain('data-mountain');
		expect(label(html)).toContain(
			'a mountain a few kilometres high makes a bump only a few metres high'
		);
		expect(html).toContain('A caption.');
	});
});

describe('a part with one of the charts', () => {
	it.each([
		'colourdepth',
		'balloon',
		'partials',
		'squares',
		'depths',
		'depthrecords',
		'heads',
		'overlap',
		'walls',
		'squeeze',
		'bulges',
		'orbits',
		'rays',
		'vertical',
		'dives',
		'bump'
	] as const)('is %s where that is named', (type) => {
		const part: PartView = {
			h: 'A part',
			ps: [],
			quote: null,
			quoteAfter: null,
			list: null,
			table: null,
			figure: { type, ...props }
		};
		const html = render(Part, { props: { part } }).body;

		expect(marks(html, 'diagram')).toEqual([type]);
	});
});
