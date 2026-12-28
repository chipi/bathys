// Words stay readable where the ground under them changes: on a feature article's cream and on paper.

import { readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import AnnotatedFigure from '#lib/components/feature/AnnotatedFigure.svelte';
import LampsDiagram from '#lib/components/science/LampsDiagram.svelte';
import { science } from '#lib/strings/index.ts';

const read = (file: string) =>
	readFileSync(`src/lib/styles/${file}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

// The declarations of the rule with exactly this selector.
function declarations(css: string, selector: string): string {
	const found = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, selectors]) =>
		selectors.split(',').some((one) => one.trim() === selector)
	);
	return found.map(([, , body]) => body).join('\n');
}

const token = (css: string, selector: string, name: string) =>
	declarations(css, selector)
		.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`))
		?.at(1);

// Relative luminance and contrast as WCAG 2.2 define them.
function contrast(one: string, other: string): number {
	const luminance = (hex: string) => {
		const [r, g, b] = [1, 3, 5].map((at) => {
			const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
			return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
		});
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	};
	const [light, dark] = [luminance(one), luminance(other)].sort((a, b) => b - a);
	return (light + 0.05) / (dark + 0.05);
}

describe('"Cite this page" on a feature article', () => {
	it('takes the muted ink of the paper, not the pale one of the dark ground', () => {
		expect(declarations(read('70-feature.css'), '.ft-paper .cite')).toMatch(
			/--muted:\s*var\(--muted-p\)/
		);
	});
});

describe('a printed diagram of a science article', () => {
	const diagram = 'main .sa-fig svg';

	it('keeps its dark ground, whole, so that the ground is not a grey wash', () => {
		const rule = declarations(read('80-print.css'), diagram);

		expect(rule).toMatch(/background:\s*var\(--bg\)/);
		expect(rule).toMatch(/print-color-adjust:\s*exact/);
	});

	it('has labels that are read on that ground', () => {
		const print = read('80-print.css');
		const ground = token(print, diagram, '--bg')!;

		for (const name of ['--ink', '--muted', '--accent']) {
			expect(contrast(token(print, diagram, name)!, ground), name).toBeGreaterThan(4.5);
		}
	});
});

describe('the word "subject" on the lamp diagram', () => {
	it('is drawn in the ink, which reads on the lit and seen fill', () => {
		const html = render(LampsDiagram, { props: { alt: 'Alt.', caption: 'Caption.' } }).body;
		const source = readFileSync('src/lib/components/science/LampsDiagram.svelte', 'utf8');

		expect(html).toMatch(new RegExp(`class="cd-ax ld-on[^"]*">${science.lamps.subject}<`));
		expect(declarations(source.replace(/\/\*[\s\S]*?\*\//g, ''), '.cd-ax.ld-on')).toMatch(
			/fill:\s*var\(--ink\)/
		);
		// The fill as it is painted: the event colour at 0.6 over the diagram ground, under the beam.
		expect(
			contrast(token(read('30-lumen.css'), "[data-f='lumen']", '--ink')!, '#9f553e')
		).toBeGreaterThan(4.5);
	});
});

describe('a label on an annotated photograph', () => {
	it('moves inwards where its leader ends too near the edge of the picture to hold it', () => {
		const photo = { src: '/media/x.jpg', alt: 'Alt.', credit: null };
		const labels: [number, number, string, string, 'l' | 'r'][] = [
			[37, 49, 'Left', 'Near the left edge.', 'l']
		];
		const html = render(AnnotatedFigure, { props: { photo, caption: 'Caption.', labels } }).body;
		const css = read('70-feature.css');

		expect(html).toContain('--to: 23%');
		expect(declarations(css, '.an.an-l')).toMatch(/left:\s*max\(var\(--to\),\s*var\(--an-w\)\)/);
		expect(declarations(css, '.an.an-r')).toMatch(
			/left:\s*min\(var\(--to\),\s*calc\(100% - var\(--an-w\)\)\)/
		);
	});
});

describe('the heading of a row in a table of cases', () => {
	it('wraps, so that a long one does not push the other columns out of the box', () => {
		expect(declarations(read('10-base.css'), 'table.data th')).toMatch(/white-space:\s*nowrap/);
		expect(declarations(read('10-base.css'), 'table.data.sa-cases tbody th')).toMatch(
			/white-space:\s*normal/
		);
	});
});
