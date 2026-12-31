// The sea round the ship at the stops that look into her below the waterline: its surface, taken away
// where she is opened, and a bright line where it meets the cut hull.
import type * as T from 'three';
import type { TourKit } from './kit.ts';

// Far enough that the eye finds no edge.
const FAR = 260;

export function createCutSea(kit: TourKit, level: number, colour: string) {
	const { three } = kit;
	const group = new three.Group();
	const water = new three.MeshStandardMaterial({
		color: colour,
		transparent: true,
		opacity: 0.62,
		roughness: 0.25,
		metalness: 0.1,
		side: three.DoubleSide,
		depthWrite: false
	});
	const line = new three.MeshBasicMaterial({ color: '#d8f1f8' });
	const sheet = (x: [number, number], z: [number, number]) => {
		const mesh = new three.Mesh(new three.PlaneGeometry(x[1] - x[0], z[1] - z[0]), water);
		mesh.rotation.x = -Math.PI / 2;
		mesh.position.set((x[0] + x[1]) / 2, level, (z[0] + z[1]) / 2);
		surfaces.add(mesh);
	};
	// Behind her, under the surface, the water itself: paler at the top than below.
	const DEPTH = 40;
	const wall = new three.PlaneGeometry(FAR * 2, DEPTH, 1, 8);
	const tones: number[] = [];
	const top = new three.Color(colour);
	const bottom = new three.Color('#0c3148');
	for (let i = 0; i < wall.attributes.position.count; i++) {
		const share = 0.5 - wall.attributes.position.getY(i) / DEPTH;
		const tone = top.clone().lerp(bottom, Math.min(1, share * 2.2));
		tones.push(tone.r, tone.g, tone.b);
	}
	wall.setAttribute('color', new three.BufferAttribute(new Float32Array(tones), 3));
	const behind = new three.Mesh(wall, new three.MeshBasicMaterial({ vertexColors: true }));
	behind.position.set(0, level - DEPTH / 2, -30);
	const surfaces = new three.Group();
	group.add(surfaces, behind);
	const empty = () => {
		for (const mesh of surfaces.children) (mesh as T.Mesh).geometry.dispose();
		surfaces.clear();
	};
	return {
		group,
		/** Opens the sea where the ship is cut: from and to along her, and to her far side. */
		open(from: number, to: number, half: number, near: number) {
			empty();
			sheet([-FAR, from], [-FAR, FAR]);
			sheet([to, FAR], [-FAR, FAR]);
			sheet([from, to], [-FAR, -half]);
			// The waterline on the two cut ends, from the face she is opened at out to her side.
			for (const x of [from, to]) {
				const edge = new three.Mesh(new three.BoxGeometry(0.05, 0.05, half - near), line);
				edge.position.set(x, level, (half + near) / 2);
				surfaces.add(edge);
			}
		},
		dispose() {
			empty();
			wall.dispose();
			behind.material.dispose();
			water.dispose();
			line.dispose();
		}
	};
}
