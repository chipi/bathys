// The cut steel, filled, so that a wall cut through reads as thick: flat shapes on the centre plane,
// worked out from the parts the section passes through.
import * as THREE from 'three';
import type { ScenePart, Section, Span } from '../types.ts';

const OVER = 0.002;

export function sectionFaces(sections: Section[], parts: ScenePart[], material: THREE.Material) {
	const byId = new Map(parts.map((part) => [part.id, part]));
	const group = new THREE.Group();
	const poly = (points: Span[]) => {
		const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
		const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), material);
		mesh.position.z = OVER;
		group.add(mesh);
	};
	const rect = (x0: number, x1: number, y0: number, y1: number) =>
		poly([
			[x0, y0],
			[x1, y0],
			[x1, y1],
			[x0, y1]
		]);

	// Rings and caps of a sphere: between its two radii, along its own axis.
	function slices(ids: string[]) {
		for (const id of ids) {
			const part = byId.get(id)!;
			const { outer_diameter: D, inner_diameter: d, from, to } = part.params!;
			const [ax, ay] = part.axis ?? [1, 0, 0];
			const long = Math.hypot(ax, ay);
			const [u, v] = [ax / long, ay / long];
			const [x, y] = part.position!;
			const radius = (s: number, across: number) =>
				Math.sqrt(Math.max(0, (across / 2) ** 2 - s * s));
			const at = (s: number, rho: number): Span => [x + u * s - v * rho, y + v * s + u * rho];
			const along = (a: number, b: number) =>
				Array.from({ length: 25 }, (_, i) => a + ((b - a) * i) / 24);
			const lo = Math.max(from!, -d! / 2);
			const hi = Math.min(to!, d! / 2);
			for (const side of [1, -1]) {
				poly([
					...along(from!, to!).map((s) => at(s, side * radius(s, D!))),
					...along(hi, lo).map((s) => at(s, side * radius(s, d!)))
				]);
			}
		}
	}

	// A long shell: a ribbon along its top and its bottom, and the walls across it.
	function hull({ body, ends, wall }: Extract<Section, { type: 'hull' }>) {
		const middle = byId.get(body)!;
		const half = middle.params!.length! / 2;
		const [x0, x1] = [middle.position![0] - half, middle.position![0] + half];
		const R = middle.params!.diameter! / 2;
		const [stern, bow] = ends.map(
			(id) => byId.get(id)!.params!.stations as { x: number; top: number; bottom: number }[]
		);
		const line = (key: 'top' | 'bottom', sign: number): Span[] => [
			...stern.map((s): Span => [s.x, s[key]]),
			[x1, sign * R],
			...bow.slice(1).map((s): Span => [s.x, s[key]])
		];
		for (const [edge, inward] of [
			[line('top', 1), -wall],
			[line('bottom', -1), wall]
		] as const) {
			poly([...edge, ...[...edge].reverse().map(([x, y]): Span => [x, y + inward])]);
		}
		for (const s of [stern[0], bow[bow.length - 1]]) {
			rect(s.x - wall / 2, s.x + wall / 2, s.bottom, s.top);
		}
		for (const x of [x0, x1]) rect(x - wall / 2, x + wall / 2, -R, R);
	}

	// Upright round vessels: a wall each side.
	function walls(ids: string[], wall: number) {
		for (const id of ids) {
			const part = byId.get(id)!;
			const r = part.params!.diameter! / 2;
			const h = part.params!.length! / 2;
			const [x, y] = part.position!;
			for (const side of [-1, 1]) {
				rect(x + side * r - wall / 2, x + side * r + wall / 2, y - h, y + h);
			}
		}
	}

	for (const section of sections) {
		if (section.type === 'shell_slices') slices(section.parts);
		else if (section.type === 'hull') hull(section);
		else walls(section.parts, section.wall);
	}
	return group;
}
