import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { FAR, jules, NEAR, triangles } from './jules.ts';
import { bodyColour, finColour } from './jules-skin.ts';
import { BARS, BODY, EYE, JAW, lineAt, outline } from './jules-shape.ts';

const home = { at: [0, -3, 0] as [number, number, number], size: 1.83, heading: 0 };

describe('the measures', () => {
	const body = outline(BODY);

	it('has a lower jaw that juts past the upper and is joined to the head', () => {
		expect(JAW[JAW.length - 1].x).toBeGreaterThan(BODY[BODY.length - 1].x);
		expect(JAW[0].top).toBeLessThan(body.top(JAW[0].x));
		expect(JAW[0].bottom).toBeGreaterThanOrEqual(body.bottom(JAW[0].x) - 0.002);
		expect(JAW[0].half).toBeLessThan(body.half(JAW[0].x));
	});

	it('keeps the great barracuda ratios', () => {
		const depth = Math.max(...BODY.map((s) => s.top - s.bottom));
		// Standard length about 0.88 of the total; FishBase gives the depth as 6.0 to 8.2 in it.
		expect(0.88 / depth).toBeGreaterThan(5.9);
		expect(0.88 / depth).toBeLessThan(8.2);
		expect(BARS.count).toBeGreaterThanOrEqual(18);
		expect(BARS.count).toBeLessThanOrEqual(23);
		expect(EYE.x).toBeGreaterThan(0.3);
	});

	it('keeps the bars above the lateral line', () => {
		const at = (x: number, y: number) => {
			const [top, bottom] = [body.top(x), body.bottom(x)];
			const half = (y - (top + bottom) / 2) / ((top - bottom) / 2);
			return bodyColour(x + 0.5, Math.acos(half) / Math.PI);
		};
		const lightness = (y: number) => {
			let low = 1;
			for (let x = -0.02; x < 0.08; x += 0.002) low = Math.min(low, at(x, y)[1]);
			return low;
		};
		const [above, below] = [lightness(lineAt(0.03) + 0.02), lightness(lineAt(0.03) - 0.02)];
		expect(below).toBeGreaterThan(0.45);
		expect(below - above).toBeGreaterThan(0.15);
	});

	it('gives the tail pale tips and dark lobes', () => {
		const tail = finColour('tail');
		expect(tail(0.02, 0.9)[0]).toBeGreaterThan(0.7);
		expect(tail(0.12, 0.55)[0]).toBeLessThan(0.36);
	});
});

describe('Jules', () => {
	const made = jules(home, { small: true });
	const [near, far] = made.group.levels.map((l) => l.object);

	it('keeps to the triangles given him', () => {
		expect(triangles(near)).toBeGreaterThan(15000);
		expect(triangles(near)).toBeLessThan(25000);
		expect(triangles(far)).toBeLessThan(1900);
		expect(NEAR.around).toBeGreaterThan(FAR.around);
	});

	it('is as long as the accounts say', () => {
		const box = new THREE.Box3().setFromObject(made.group.levels[0].object);
		made.group.updateMatrixWorld(true);
		box.setFromObject(near);
		expect(box.max.x - box.min.x).toBeCloseTo(1.83, 1);
	});

	it('breathes and beats his tail as the clock goes, and holds still at nought', () => {
		const meshes = near.children as THREE.Mesh[];
		const shader = () => {
			const s = {
				uniforms: {} as Record<string, { value: number }>,
				vertexShader: THREE.ShaderLib.standard.vertexShader,
				fragmentShader: THREE.ShaderLib.standard.fragmentShader
			};
			(meshes[0].material as THREE.Material).onBeforeCompile(s as never, null as never);
			return s.uniforms;
		};
		const u = shader();
		made.move(0);
		expect(u.uAmp.value).toBe(0);
		expect(u.uTurn.value).toBe(0);
		made.move(1);
		expect(u.uAmp.value).toBeGreaterThan(0);
		expect(u.uGape.value).toBeGreaterThan(0.018);
		expect(u.uGape.value).toBeLessThan(0.06);
	});
});
