import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import BalloonDiagram from './BalloonDiagram.svelte';
import ColourDepthDiagram from './ColourDepthDiagram.svelte';
import DepthRecordsDiagram from './DepthRecordsDiagram.svelte';
import DepthsDiagram from './DepthsDiagram.svelte';
import HeadsDiagram from './HeadsDiagram.svelte';
import OverlapDiagram from './OverlapDiagram.svelte';
import Part from './Part.svelte';
import PartialsDiagram from './PartialsDiagram.svelte';
import SquaresDiagram from './SquaresDiagram.svelte';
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

describe('a part with one of the charts', () => {
	it.each([
		'colourdepth',
		'balloon',
		'partials',
		'squares',
		'depths',
		'depthrecords',
		'heads',
		'overlap'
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
