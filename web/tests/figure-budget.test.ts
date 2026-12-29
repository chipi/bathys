import { describe, expect, it } from 'vitest';
import {
	codeFaults,
	dataFaults,
	drawingsOf,
	LIMITS,
	MARKER,
	missingPages,
	uncounted
} from '../scripts/figure-budget.mjs';

const manifest = {
	start: { file: 'start.js', isEntry: true, imports: ['shared'] },
	shared: { file: 'shared.js' },
	article: { file: 'article.js', isDynamicEntry: true, imports: ['shared'] },
	figure: {
		file: 'figure.js',
		css: ['figure.css'],
		isDynamicEntry: true,
		imports: ['shared', 'column']
	},
	column: { file: 'column.js' }
};
const built = (files: Record<string, string>) => (file: string) => Buffer.from(files[file] ?? '');
const sound = { 'column.js': `class="${MARKER}"`, 'figure.js': 'x', 'shared.js': 's' };

describe("the figures' code", () => {
	it('is what a figure page loads beyond what other pages load', () => {
		const found = codeFaults(manifest, built(sound));
		expect(found.faults).toEqual([]);
		expect(found.code).toBeGreaterThan(0);
		expect(codeFaults(manifest, built({ ...sound, 'shared.js': 's'.repeat(5000) })).code).toBe(
			found.code
		);
	});

	it('is refused over its limit', () => {
		const faults = codeFaults(manifest, built(sound), { code: 1, data: 1 }).faults;
		expect(faults.join()).toContain('bytes gzipped');
	});

	it('is refused where another page loads it too', () => {
		const also = {
			...manifest,
			article: { ...manifest.article, imports: ['shared', 'column'] }
		};
		expect(codeFaults(also, built(sound)).faults.join()).toContain('not one');
	});

	it('is refused where the marker is gone', () => {
		expect(codeFaults(manifest, built({})).faults.join()).toContain('marker is gone');
	});
});

describe("a figure page's drawings", () => {
	it('are the copies a sharp screen takes of the widest slot', () => {
		const html =
			'<img loading="lazy" sizes="(min-width: 760px) 150px, 100px" srcset="/media/a.png.200.webp 200w, /media/a.png.320.webp 320w, /media/a.png.480.webp 480w" src="/media/a.png">' +
			'<img src="/media/b.png">';
		expect(drawingsOf(html)).toEqual(['/media/a.png.320.webp', '/media/b.png']);
	});
});

describe('figure code that is loaded later', () => {
	const lazy = {
		...manifest,
		start: { ...manifest.start, dynamicImports: ['article', 'figure'] },
		figure: { ...manifest.figure, dynamicImports: ['frames'] },
		frames: { file: 'frames.js', isDynamicEntry: true, imports: ['more'] },
		more: { file: 'more.js' }
	};
	const heavy = { ...sound, 'frames.js': 'f', 'more.js': 'm' };

	it('counts as figure code, with what it loads', () => {
		const eager = codeFaults(manifest, built(sound)).code;
		const found = codeFaults(lazy, built(heavy));
		expect(found.faults).toEqual([]);
		expect(found.code).toBeGreaterThan(eager);
	});

	it('is shared where another page loads it too', () => {
		const shared = {
			...lazy,
			article: { ...manifest.article, dynamicImports: ['frames'] }
		};
		expect(codeFaults(shared, built(heavy)).code).toBe(codeFaults(manifest, built(sound)).code);
	});
});

describe("a figure's drawings and pages", () => {
	const figure = {
		id: 'deep',
		reviewed: false,
		items: [{ drawing: {} }, {}, { drawing: {} }],
		facts: [{ drawing: {} }]
	};

	it('says how many drawings it could not count, and refuses that where pictures were brought', () => {
		expect(uncounted(figure, 3)).toBe(0);
		expect(uncounted(figure, 1)).toBe(2);
		expect(dataFaults('deep', 10, 2, true)).toEqual([
			'deep: 2 drawings are not there to be counted'
		]);
		expect(dataFaults('deep', 10, 2, false)).toEqual([]);
		expect(dataFaults('deep', LIMITS.data + 1, 0, false)[0]).toContain('carries');
	});

	it('refuses a build with no page for a figure the content publishes', () => {
		expect(missingPages([figure], [], false)).toEqual(['deep']);
		expect(missingPages([figure], ['deep'], false)).toEqual([]);
		// A release has no page for a figure with no review.
		expect(missingPages([figure], [], true)).toEqual([]);
	});
});
