// The drawing of every model of whatever content is there, run frame by frame on a graphics card that
// only counts: no frame passes the limits of RFC-021, none draws the craft more than once, and a
// pressed part draws none of it again.
import { afterAll, describe, expect, it, vi } from 'vitest';
import { createBlueprint } from '#lib/model/scene/blueprint.ts';
import { shaped } from '#lib/model/scene/craft.ts';
import { buildCopies } from '#lib/model/scene/geometry.ts';
import type { Shown } from '#lib/model/sheet.ts';
import type { SceneData } from '#lib/model/types.ts';
import { blueprintModels, sceneData } from '#lib/server/models.ts';

vi.mock('$app/env', () => ({ building: true }));

interface Cost {
	calls: number;
	triangles: number;
}

const card = vi.hoisted(() => ({ frame: { calls: 0, triangles: 0 } }));

vi.mock('three', async (original) => {
	const three = await original<typeof import('three')>();
	// Everything asked to be drawn is counted; nothing is taken to be out of view.
	class Counting {
		domElement = { setAttribute() {}, addEventListener() {}, remove() {} };
		render(scene: import('three').Object3D) {
			scene.traverseVisible((object) => {
				const mesh = object as import('three').Mesh;
				if (!mesh.isMesh && !(object as import('three').LineSegments).isLineSegments) return;
				card.frame.calls += 1;
				const { index, attributes } = mesh.geometry;
				if (mesh.isMesh) card.frame.triangles += (index?.count ?? attributes.position.count) / 3;
			});
		}
		getPixelRatio = () => 2;
		getDrawingBufferSize = (to: import('three').Vector2) => to.set(2240, 1240);
		setPixelRatio() {}
		setClearColor() {}
		setRenderTarget() {}
		setSize() {}
		setViewport() {}
		setScissor() {}
		setScissorTest() {}
		clear() {}
		clearDepth() {}
		dispose() {}
		forceContextLoss() {}
	}
	return { ...three, WebGLRenderer: Counting };
});

// What any one frame may cost, every pass of it (RFC-021).
const LIMITS = { calls: 1000, triangles: 800_000 };
// The flat things of a frame beside the craft: the sheet the lines are written on and the cut walls.
const FLAT = 2000;

const queued: FrameRequestCallback[] = [];
vi.stubGlobal('requestAnimationFrame', (draw: FrameRequestCallback) => queued.push(draw));
vi.stubGlobal('cancelAnimationFrame', () => {});
vi.stubGlobal('window', { devicePixelRatio: 2, addEventListener() {}, removeEventListener() {} });
vi.stubGlobal(
	'ResizeObserver',
	class {
		observe() {}
		disconnect() {}
	}
);
afterAll(() => vi.unstubAllGlobals());

/** The frames drawn until the drawing is still. */
function frames(): Cost[] {
	const drawn: Cost[] = [];
	while (queued.length) {
		card.frame = { calls: 0, triangles: 0 };
		queued.shift()!(0);
		drawn.push(card.frame);
		if (drawn.length > 20) throw new Error('the drawing never comes to rest');
	}
	return drawn;
}

/** The craft drawn once, as the drawing builds it: no plank seams, and a dashed fitting is lines. */
function once(data: SceneData): number {
	let triangles = 0;
	for (const part of data.parts) {
		if (!shaped(part) || part.params.ribbons || part.mount) continue;
		for (const { geometry } of buildCopies(part, data.parts))
			triangles += (geometry.index?.count ?? geometry.attributes.position.count) / 3;
	}
	return triangles;
}

describe('the drawing of every model', () => {
	it('keeps every frame within its limits, and draws the craft for one view at a time', () => {
		for (const model of blueprintModels()) {
			const data = sceneData(model);
			const own = once(data);
			const container = { clientWidth: 1120, clientHeight: 620, append() {}, dataset: {} };
			let shownTimes = 0;
			const drawing = createBlueprint(container as unknown as HTMLElement, data, {
				onFail() {},
				onSelect() {},
				onDraw: () => (shownTimes += 1)
			});
			const dearest: Cost = { calls: 0, triangles: 0 };
			const held = (what: string, drawn: Cost[]) => {
				for (const { calls, triangles } of drawn) {
					const where = `${model.id}, ${what}`;
					expect(calls, `${where}: draw calls`).toBeLessThanOrEqual(LIMITS.calls);
					expect(triangles, `${where}: triangles`).toBeLessThanOrEqual(LIMITS.triangles);
					expect(triangles, `${where}: the craft more than once`).toBeLessThanOrEqual(own + FLAT);
					dearest.calls = Math.max(dearest.calls, calls);
					dearest.triangles = Math.max(dearest.triangles, triangles);
				}
			};
			held('first', frames());
			for (const width of [1120, 358]) {
				container.clientWidth = width;
				for (const cut of [false, true]) {
					drawing.cut(cut);
					for (const view of ['sheet', 'side', 'front', 'top'] as Shown[]) {
						const before = shownTimes;
						drawing.show(view);
						held(`${view}${cut ? ' cut' : ''} at ${width}`, frames());
						expect(shownTimes, `${model.id}, ${view}: on the screen`).toBeGreaterThan(before);
					}
				}
			}
			drawing.select(data.parts.find(shaped)!.id);
			for (const { triangles } of frames())
				expect(triangles, `${model.id}: a pressed part`).toBeLessThanOrEqual(FLAT);
			drawing.destroy();
			console.log(
				`drawing ${model.id}: a frame draws at most ${dearest.calls} calls, ${dearest.triangles} triangles`
			);
		}
	}, 300_000);
});
