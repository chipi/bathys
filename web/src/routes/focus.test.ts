// The focus ring the shell's contract asks for (UXS-003: 2px accent), seen on every control.

import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const styles = readdirSync('src/lib/styles')
	.filter((file) => file.endsWith('.css'))
	.sort()
	.map((file) => readFileSync(`src/lib/styles/${file}`, 'utf8'))
	.join('\n');

// The declarations of every rule whose list of selectors holds this one.
function declarations(selector: string, css = styles): string {
	const found = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, selectors]) =>
		selectors
			.replace(/\/\*[\s\S]*?\*\//g, '')
			.split(',')
			.some((one) => one.trim() === selector)
	);
	return found.map(([, , body]) => body).join('\n');
}

describe('a focused control', () => {
	it('shows a ring on the evidence marker, which drops every inherited style', () => {
		expect(declarations('.ev')).toMatch(/all:\s*unset/);
		expect(declarations('.ev:focus-visible')).toMatch(/outline:\s*2px solid var\(--accent\)/);
	});

	it('keeps the ring of a panel tab inside the row that clips', () => {
		expect(declarations('.cp-tabs')).toMatch(/overflow-y:\s*hidden/);
		expect(declarations('.cp-tabs button:focus-visible')).toMatch(/outline-offset:\s*-\d+px/);
	});

	it('is not clipped by the column of ocean zones or the figure of depths', () => {
		expect(declarations('.xs-col')).not.toMatch(/overflow/);
		expect(declarations('.descent')).not.toMatch(/overflow/);
	});

	it('is lifted over the next ocean zone, which would paint over the foot of its ring', () => {
		expect(declarations('.xs-z:focus-visible')).toMatch(/z-index:\s*1/);
	});

	it('has room for its ring at the head of the science tree', () => {
		const frame = readFileSync('src/lib/components/science/ScienceFrame.svelte', 'utf8');

		expect(declarations('.sci-side', frame)).toMatch(/padding:\s*18px 5px/);
	});
});

describe('a focused control and what stands over it', () => {
	it('is scrolled clear of the fixed bottom bar below 900px', () => {
		const base = readFileSync('src/lib/styles/10-base.css', 'utf8');

		expect(base).toMatch(/@media \(max-width: 899px\) \{\s*html \{\s*scroll-padding-bottom: 64px;/);
	});

	it('has room for its ring under the byline of a feature article, which clips', () => {
		const feature = readFileSync('src/lib/styles/70-feature.css', 'utf8');
		const clipped = [...feature.matchAll(/\.ft-byline \{([^}]*)\}/g)]
			.map(([, body]) => body)
			.find((body) => /overflow:\s*hidden/.test(body));

		expect(clipped).toMatch(/padding:\s*12px 0 5px/);
	});
});

describe('a touch target', () => {
	it('is 44px high for the fold that opens a story chart to its values', () => {
		expect(declarations('.s-values summary')).toMatch(/padding-block:\s*11px/);
	});
});
