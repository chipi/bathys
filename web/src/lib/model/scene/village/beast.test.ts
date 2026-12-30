import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { hide, levels, loft, monotone, paintTexture, sheet, swim } from './beast.ts';

const sections = [
	{ x: -0.5, top: 0, bottom: 0, half: 0 },
	{ x: 0, top: 0.1, bottom: -0.08, half: 0.05 },
	{ x: 0.5, top: 0, bottom: 0, half: 0 }
];

describe('a lofted body', () => {
	const body = loft(sections, { along: 20, around: 16 });
	body.computeBoundingBox();

	it('keeps to the measured outline', () => {
		const box = body.boundingBox!;
		expect(box.max.y).toBeCloseTo(0.1);
		expect(box.min.y).toBeCloseTo(-0.08);
		expect(box.max.z).toBeCloseTo(0.05);
		expect(box.max.x - box.min.x).toBeCloseTo(1);
	});

	it('has its normals outwards', () => {
		const P = body.attributes.position;
		const N = body.attributes.normal;
		for (let i = 0; i < P.count; i++) {
			if (Math.abs(P.getX(i)) > 0.3) continue;
			const out = new THREE.Vector3(0, P.getY(i) - 0.01, P.getZ(i));
			expect(out.dot(new THREE.Vector3().fromBufferAttribute(N, i))).toBeGreaterThan(0);
		}
	});

	it('paints both sides alike, back to belly', () => {
		const uv = body.attributes.uv;
		expect(uv.getY(0)).toBe(0);
		expect(uv.getY(8)).toBe(1);
		expect(uv.getY(4)).toBeCloseTo(uv.getY(12));
	});
});

it('never overshoots between sections', () => {
	const f = monotone([0, 1, 2, 3], [0, 1, 1, 0]);
	for (let x = 1; x <= 2; x += 0.1) expect(f(x)).toBeCloseTo(1);
});

it('draws a sheet from root to edge', () => {
	const g = sheet(
		[new THREE.Vector3(0, 0, 0), new THREE.Vector3(1, 0, 0)],
		[new THREE.Vector3(0.5, 1, 0)],
		4,
		2
	);
	expect(g.index!.count / 3).toBe(16);
	expect(g.attributes.uv.getY(2)).toBe(1);
});

it('paints a texture in code', () => {
	const t = paintTexture(4, 2, (u, v) => [u, v, 0, 1]);
	expect(t.image.data.length).toBe(32);
	expect(t.image.data[3]).toBe(255);
});

it('bends and mirrors in the standard shader', () => {
	const material = hide({
		map: paintTexture(2, 2, () => [1, 1, 1, 1]),
		swim: swim(),
		mirror: 1
	});
	const shader = {
		uniforms: {} as Record<string, unknown>,
		vertexShader: THREE.ShaderLib.standard.vertexShader,
		fragmentShader: THREE.ShaderLib.standard.fragmentShader
	};
	material.onBeforeCompile(shader as never, null as never);
	expect(shader.vertexShader).toContain('beastSpin(-uGape * gape)');
	expect(shader.vertexShader).toContain('objectNormal.x -= slope');
	expect(shader.fragmentShader).toContain('silver * sea');
	expect(shader.uniforms.uGlint).toBeDefined();
	expect(shader.uniforms.uTurn).toBeDefined();
});

it('swaps to the far model', () => {
	const [near, far] = [new THREE.Object3D(), new THREE.Object3D()];
	const both = levels(near, far, 12);
	expect(both.levels.map((l) => l.distance)).toEqual([0, 12]);
});
