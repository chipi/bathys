// The small things of the rooms, which the model of the ship does not hold: what a source names as being
// there. Their shapes and places are ours.
import type * as T from 'three';
import type { TourKit } from './kit.ts';

export function dressing(kit: TourKit) {
	const { three } = kit;
	const group = new three.Group();
	const surfaces = new Map<string, T.MeshStandardMaterial>();
	const surface = (color: string, metalness = 0.05, roughness = 0.7) => {
		const key = `${color} ${metalness} ${roughness}`;
		const found =
			surfaces.get(key) ?? new three.MeshStandardMaterial({ color, metalness, roughness });
		surfaces.set(key, found);
		return found;
	};
	const put = (
		geometry: T.BufferGeometry,
		material: T.Material,
		x: number,
		y: number,
		z: number
	) => {
		const mesh = new three.Mesh(geometry, material);
		mesh.position.set(x, y, z);
		mesh.castShadow = mesh.receiveShadow = true;
		group.add(mesh);
		return mesh;
	};
	const box = (size: [number, number, number], color: string, at: [number, number, number]) =>
		put(new three.BoxGeometry(...size), surface(color), ...at);
	const round = (
		radius: number,
		height: number,
		color: string,
		at: [number, number, number],
		metalness = 0.05
	) =>
		put(
			new three.CylinderGeometry(radius, radius, height, 16),
			surface(color, metalness, 0.4),
			...at
		);

	// The mess: bottles, jugs and plates down the two long tables, pictures on the wall.
	for (const [table, z] of [-1.1, 0.5].entries()) {
		for (let i = 0; i < 6; i++) {
			const x = 9.25 + i * 0.42 + table * 0.1;
			round(0.11, 0.015, '#e9e6dc', [x, 5.488, z + (i % 2 ? 0.2 : -0.2)]);
			if (i % 3 === 0) {
				round(0.042, 0.22, '#2f5c3a', [x + 0.18, 5.59, z]);
				round(0.015, 0.09, '#2f5c3a', [x + 0.18, 5.74, z]);
			} else if (i % 3 === 1) {
				round(0.07, 0.17, '#c9d4d8', [x + 0.15, 5.565, z + 0.05], 0.5);
			}
		}
	}
	for (const x of [9.5, 10.5]) {
		box([0.55, 0.42, 0.03], '#5a3b22', [x, 6.0, -1.98]);
		box([0.47, 0.34, 0.035], '#cbbd9a', [x, 6.0, -1.975]);
	}
	// The galley: pans on the stove, one with its handle out.
	for (const [x, r] of [
		[6.7, 0.13],
		[7.75, 0.17]
	]) {
		round(r, 0.11, '#8d8f90', [x, 5.515, -1.2], 0.8);
		box([0.26, 0.025, 0.035], '#2a2a2a', [x + r + 0.12, 5.55, -1.2]);
	}
	// The chart room: the chart on its table, a sounder that draws on paper, the radio sets.
	box([1.15, 0.012, 0.72], '#ede6cf', [1.5, 7.338, 1.4]);
	for (let i = 0; i < 4; i++) {
		box([0.3 - i * 0.04, 0.005, 0.012], '#38658a', [1.15 + i * 0.22, 7.348, 1.25 + (i % 2) * 0.22]);
	}
	box([0.45, 0.5, 0.3], '#4f5a57', [2.75, 7.6, 0.35]);
	box([0.3, 0.2, 0.012], '#efe9d8', [2.75, 7.66, 0.505]);
	box([0.14, 0.01, 0.014], '#1c1c1c', [2.75, 7.68, 0.512]);
	for (const [i, y] of [7.82, 8.12].entries()) {
		box([0.62, 0.26, 0.3], '#3d4346', [3.55, y, 1.75]);
		for (let k = 0; k < 4; k++) {
			round(0.035, 0.03, i ? '#c9a64a' : '#d9d5c8', [3.34 + k * 0.14, y, 1.91], 0.4).rotation.x =
				Math.PI / 2;
		}
	}
	// The wheelhouse: a compass fixed overhead, and the ship's bell outside.
	round(0.2, 0.16, '#b58a3c', [8.45, 8.72, 0], 0.85);
	round(0.17, 0.02, '#e9e4d2', [8.45, 8.63, 0]);
	round(0.025, 0.55, '#b58a3c', [8.45, 9.07, 0], 0.85);
	const bell = [
		[0.02, 0.24],
		[0.08, 0.22],
		[0.1, 0.1],
		[0.16, 0],
		[0.145, -0.01]
	].map(([r, y]) => new three.Vector2(r, y));
	put(new three.LatheGeometry(bell, 20), surface('#c79a43', 0.9, 0.3), 9.86, 7.9, 0.55);
	box([0.22, 0.04, 0.04], '#2a2a2a', [9.77, 8.17, 0.55]);

	return {
		group,
		dispose() {
			group.traverse((o) => (o as T.Mesh).geometry?.dispose());
			for (const material of surfaces.values()) material.dispose();
		}
	};
}
