// The craft models of whatever content is there, without a graphics card: every shape builds, no
// frame can draw more than its limits, the code names no craft, and the post-build check sees a fault.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO } from '#roots';
import { buildCopies, halfOf, type ShapedPart } from '#lib/model/scene/geometry.ts';
import { asHeld } from '#lib/model/scene/held.ts';
import { PASSES_AT_MOST } from '#lib/model/scene/plan.ts';
import type { ModelFile } from '#lib/model/types.ts';
import { chunkFaults, listed } from '../scripts/model-chunks.mjs';
import { partsListWanted } from '../scripts/model-settings.mjs';
import { all } from './body';

// What any one frame may cost, every pass of it (RFC-021).
const LIMITS = { calls: 1000, triangles: 800_000 };
// No model at all is a pass: the content may hold none yet.
const models = all<ModelFile>('model');

const shaped = (
	part: ModelFile['parts'][number]
): part is ModelFile['parts'][number] & ShapedPart =>
	part.modelled && !!part.shape && part.shape !== 'paint';

interface Cost {
	calls: number;
	triangles: number;
}

const add = (to: Cost, calls: number, triangles: number) => {
	to.calls += calls;
	to.triangles += triangles;
};

/**
 * The most one frame can draw, counted from the model: the craft as often as the dearest frame of
 * the viewer's plan draws it, and everything the viewer hangs on it. Nothing is taken to be out of
 * view. The browser spec counts the same at the graphics context.
 */
function dearestFrame(model: ModelFile): Cost {
	const scene: Cost = { calls: 0, triangles: 0 };
	const meshes = new Map<string, Cost>();
	for (const part of model.parts.filter(shaped)) {
		const halved = model.halves?.parts.includes(part.id);
		const copies = buildCopies(part, model.parts).flatMap(({ geometry }) =>
			halved ? [halfOf(geometry, 1), halfOf(geometry, -1)] : [geometry]
		);
		expect(copies.length, `${model.id}/${part.id}`).toBeGreaterThan(0);
		const own: Cost = { calls: 0, triangles: 0 };
		for (const geometry of copies) {
			const { position } = geometry.attributes;
			expect(position.count, `${model.id}/${part.id}`).toBeGreaterThan(0);
			expect(Array.from(position.array).every(Number.isFinite), `${model.id}/${part.id}`).toBe(
				true
			);
			add(own, 1, (geometry.index?.count ?? position.count) / 3);
			// A lamp's lens is a disc of its own on each copy.
			if (part.lamp) add(own, 1, 32);
		}
		meshes.set(part.id, own);
		add(scene, own.calls, own.triangles);
	}
	// Lettering is seen through and two-sided, so it is drawn twice: a flat sheet of two triangles,
	// or one of 16 by 16 squares bent to a surface.
	for (const decal of model.decals ?? []) add(scene, 2, 2 * (decal.surface ? 512 : 2));
	// What the page stands in it: another model's craft, closed, drawn with the scene in every pass.
	const held = heldBy(model);
	add(scene, held.calls, held.triangles);
	// The sea round a ship: its surface, and the wet edge down both sides of the hull.
	if (model.water) add(scene, 2, 72 + 4 * ((model.water.line?.length ?? 1) - 1));
	// The floor and the contact shadow's plane.
	add(scene, 2, 4);

	// A shell drawn through, around a chosen part, is seen through and two-sided: drawn once more.
	const ghost: Cost = { calls: 0, triangles: 0 };
	for (const members of Object.values(model.shells ?? {})) {
		const through: Cost = { calls: 0, triangles: 0 };
		for (const id of members) {
			const own = meshes.get(id);
			if (own) add(through, own.calls, own.triangles);
		}
		ghost.calls = Math.max(ghost.calls, through.calls);
		ghost.triangles = Math.max(ghost.triangles, through.triangles);
	}
	// And the flat passes of a frame: the shade, its laying, and the contact shadow's four blurs.
	return {
		calls: PASSES_AT_MOST * scene.calls + ghost.calls + 6,
		triangles: PASSES_AT_MOST * scene.triangles + ghost.triangles + 12
	};
}

/** A craft another model holds, piece by piece: more calls than the page makes, which draws them
 * gathered by surface, and every triangle it draws. */
function heldBy({ holds }: ModelFile): Cost {
	const cost: Cost = { calls: 0, triangles: 0 };
	if (!holds) return cost;
	const own = models.find((one) => one.id === holds.model)!;
	const [craft, leave] = asHeld(own as never, holds.leave ?? []);
	const left = new Set(leave);
	for (const part of (craft.parts as ModelFile['parts']).filter(shaped)) {
		if (left.has(part.id) || part.mount || part.aside) continue;
		for (const { geometry } of buildCopies(part, craft.parts as ModelFile['parts'])) {
			add(cost, 1, (geometry.index?.count ?? geometry.attributes.position.count) / 3);
			if (part.lamp) add(cost, 1, 32);
		}
		for (const decal of (own.decals ?? []).filter((one) => one.part === part.id)) {
			add(cost, 2, 2 * (decal.surface ? 512 : 2));
		}
	}
	return cost;
}

describe('the geometry of every model', () => {
	it('builds each drawn part, and no frame can pass its limits', () => {
		for (const model of models) {
			const { calls, triangles } = dearestFrame(model);
			console.log(
				`model ${model.id}: a frame draws at most ${calls} calls, ${triangles} triangles`
			);
			expect(calls, model.id).toBeLessThanOrEqual(LIMITS.calls);
			expect(triangles, model.id).toBeLessThanOrEqual(LIMITS.triangles);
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

describe('the writer’s parts list', () => {
	it('is built only when asked for, and never into a release', () => {
		expect(partsListWanted({})).toBe(false);
		expect(partsListWanted({ BATHYS_RELEASE: '1' })).toBe(false);
		expect(partsListWanted({ BATHYS_MODEL_PARTS: '1' })).toBe(true);
		expect(partsListWanted({ BATHYS_MODEL_PARTS: '1', BATHYS_RELEASE: '1' })).toBe(false);
	});

	it('is found by the post-build check in any file that holds it', () => {
		const files: Record<string, string> = { 'a.html': '<section class="mv-parts">', 'b.js': 'x' };

		expect(listed(Object.keys(files), (file) => Buffer.from(files[file]))).toEqual(['a.html']);
	});

	it('is found by the same check when it is the colouring by confidence', () => {
		const files: Record<string, string> = { 'a.js': 'class="mv-tint"', 'b.css': '.mv-view{}' };

		expect(listed(Object.keys(files), (file) => Buffer.from(files[file]))).toEqual(['a.js']);
	});
});

describe('Three.js’s notice', () => {
	it('is served beside the code, word for word', () => {
		const read = (...path: string[]) => readFileSync(join(REPO, 'web', ...path), 'utf8');

		expect(read('static', 'licences', 'three.txt')).toBe(read('node_modules', 'three', 'LICENSE'));
	});
});
