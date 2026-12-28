// The craft models of whatever content is there, without a graphics card: every shape builds, the
// scene keeps to its triangle budget, the code names no craft, and the post-build check sees a fault.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO } from '#roots';
import { buildCopies, halfOf, type ShapedPart } from '#lib/model/scene/geometry.ts';
import type { ModelFile } from '#lib/model/types.ts';
import { chunkFaults } from '../scripts/model-chunks.mjs';
import { all } from './body';

const TRIANGLES = 800_000;
// No model at all is a pass: the content may hold none yet.
const models = all<ModelFile>('model');

const shaped = (
	part: ModelFile['parts'][number]
): part is ModelFile['parts'][number] & ShapedPart =>
	part.modelled && !!part.shape && part.shape !== 'paint';

describe('the geometry of every model', () => {
	it('builds each drawn part, and keeps the scene to its triangles', () => {
		for (const model of models) {
			let triangles = 0;
			for (const part of model.parts.filter(shaped)) {
				const halved = model.halves?.parts.includes(part.id);
				const copies = buildCopies(part, model.parts).flatMap(({ geometry }) =>
					halved ? [halfOf(geometry, 1), halfOf(geometry, -1)] : [geometry]
				);
				expect(copies.length, `${model.id}/${part.id}`).toBeGreaterThan(0);
				for (const geometry of copies) {
					const { position } = geometry.attributes;
					expect(position.count, `${model.id}/${part.id}`).toBeGreaterThan(0);
					expect(Array.from(position.array).every(Number.isFinite), `${model.id}/${part.id}`).toBe(
						true
					);
					triangles += (geometry.index?.count ?? position.count) / 3;
				}
			}
			console.log(`model ${model.id}: ${triangles} triangles in the scene, limit ${TRIANGLES}`);
			expect(triangles, model.id).toBeLessThanOrEqual(TRIANGLES);
		}
	}, 120_000);
});

const source = (folder: string): string[] =>
	readdirSync(folder).flatMap((name) => {
		const path = join(folder, name);
		if (statSync(path).isDirectory()) return source(path);
		return /\.(ts|svelte)$/.test(name) && !name.endsWith('.test.ts') ? [path] : [];
	});

describe('the code', () => {
	const src = join(REPO, 'web', 'src');
	const read = (paths: string[]) => paths.map((path) => [path, readFileSync(path, 'utf8')]);
	const everything = read(source(src));
	const viewer = everything.filter(([path]) =>
		/lib\/(model|components\/model)\/|server\/models|strings\/model|\/model\/|\[id\]\.json/.test(
			path
		)
	);
	const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

	it('of the model view names no craft', () => {
		expect(viewer.length).toBeGreaterThan(5);
		for (const model of models) {
			for (const name of [model.id, model.name, model.full_name]) {
				const found = new RegExp(`\\b${escaped(name)}\\b`, 'i');
				for (const [path, text] of viewer) expect(found.test(text), `${path}: ${name}`).toBe(false);
			}
		}
	});

	it('holds no part id', () => {
		for (const model of models) {
			for (const { id } of model.parts.filter((part) => part.id.includes('-'))) {
				const quoted = new RegExp(`(['"\`])${escaped(id)}\\1`);
				const found = everything.filter(([, text]) => quoted.test(text)).map(([path]) => path);
				expect(found, `${model.id}/${id}`).toEqual([]);
			}
		}
	});
});

describe('the post-build check of a model page', () => {
	const files: Record<string, string> = {
		'app.js': 'start',
		'three.js': 'window.__THREE__',
		'viewer.js': 'viewer',
		'stage.js': 'mv-stage'
	};
	const manifest = () => ({
		app: { file: 'app.js', isEntry: true },
		'_three.js': { file: 'three.js' },
		'src/lib/model/scene/index.ts': {
			file: 'viewer.js',
			isDynamicEntry: true,
			imports: ['_three.js']
		},
		'_stage.js': { file: 'stage.js', dynamicImports: ['src/lib/model/scene/index.ts'] }
	});
	const read = (file: string) => Buffer.from(files[file]);
	const faults = (found: ReturnType<typeof manifest>, limit = 1000) =>
		chunkFaults(found, read, { code: limit, data: 1000 }).faults.join('\n');

	it('passes a viewer that only its stage asks for', () => {
		expect(faults(manifest())).toBe('');
	});

	it('fails a page that loads Three.js at once', () => {
		const found = { ...manifest(), app: { file: 'app.js', isEntry: true, imports: ['_three.js'] } };
		expect(faults(found)).toContain('app loads Three.js at once');
	});

	it('fails another asker of the viewer', () => {
		const found = {
			...manifest(),
			'_other.js': { file: 'app.js', dynamicImports: ['src/lib/model/scene/index.ts'] }
		};
		expect(faults(found)).toContain("_other.js loads the viewer and is not the model's stage");
	});

	it('fails code over its limit', () => {
		expect(faults(manifest(), 10)).toContain('bytes gzipped');
	});
});
