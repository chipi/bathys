import { describe, expect, it } from 'vitest';
import { codeFaults, drawingsOf, MARKER } from '../scripts/figure-budget.mjs';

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
