// The parts list as meshes: shells opened in halves, painted surfaces, lamps and lettering.
import * as THREE from 'three';
import type { Decal, SceneData, ScenePart } from '../types.ts';
import { buildCopies, halfOf, vec, type ShapedPart } from './geometry.ts';
import type { createMaterials, State } from './materials.ts';

type Materials = ReturnType<typeof createMaterials>;

export interface PartMesh extends THREE.Mesh<THREE.BufferGeometry, THREE.Material> {
	userData: {
		part: ScenePart;
		side: number;
		step: number;
		finish: string;
	};
}

export const shaped = (part: ScenePart): part is ShapedPart =>
	part.modelled && !!part.shape && part.shape !== 'paint';

// Painted lettering: each line's height is a share of the decal's, its y the share of the way down.
export function lettering({ size, lines, border, colour, oval, pill, slant }: Decal) {
	const c = document.createElement('canvas');
	c.width = 640;
	c.height = Math.round((640 * size[1]) / size[0]);
	const g = c.getContext('2d')!;
	g.fillStyle = g.strokeStyle = colour ?? '#1b1c1e';
	g.textAlign = 'center';
	g.textBaseline = 'middle';
	if (border) {
		g.lineWidth = 16;
		g.strokeRect(8, 8, c.width - 16, c.height - 16);
	}
	if (oval) {
		g.lineWidth = 9;
		g.beginPath();
		g.ellipse(c.width / 2, c.height / 2, c.width / 2 - 8, c.height / 2 - 8, 0, 0, Math.PI * 2);
		g.stroke();
	}
	if (pill) {
		g.lineWidth = 8;
		g.beginPath();
		g.roundRect(6, 6, c.width - 12, c.height - 12, c.height / 2 - 6);
		g.stroke();
	}
	// The room for a line: rounded ends take more of it than square ones.
	const room = c.width - (pill ? c.height * 0.8 : 48);
	const lean = slant ? 'italic ' : '';
	for (const line of lines) {
		g.font = `${lean}700 ${Math.round(c.height * line.height)}px "Helvetica Neue", Arial, sans-serif`;
		g.fillText(line.text, c.width / 2, c.height * line.y, room);
	}
	const texture = new THREE.CanvasTexture(c);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.anisotropy = 8;
	return texture;
}

// The unwrapped coordinate a baked surface is painted in: along x, and round the x axis.
function bakeCoordinates(geometry: THREE.BufferGeometry, [x0, x1]: number[], side: number) {
	const P = geometry.attributes.aCraft;
	const uv = new Float32Array(P.count * 2);
	for (let i = 0; i < P.count; i++) {
		const z = side ? side * Math.abs(P.getZ(i)) : P.getZ(i);
		uv[i * 2] = (P.getX(i) - x0) / (x1 - x0);
		uv[i * 2 + 1] = Math.atan2(z, P.getY(i)) / (Math.PI * 2) + 0.5;
	}
	// A whole shell has triangles across the seam at the bottom: carry them over, the texture repeats.
	if (!side) {
		for (let t = 0; t < P.count; t += 3) {
			const v = [0, 1, 2].map((k) => uv[(t + k) * 2 + 1]);
			if (Math.max(...v) - Math.min(...v) > 0.5) {
				for (let k = 0; k < 3; k++) if (v[k] < 0.5) uv[(t + k) * 2 + 1] += 1;
			}
		}
	}
	return new THREE.BufferAttribute(uv, 2);
}

// A sheet bent to a surface: each point of a grid is dropped along the normal on to the mesh and
// lifted a hair.
export function laid({ position, normal, size, turn }: Decal, target: THREE.Mesh) {
	const n = vec(normal ?? [0, 0, 1]).normalize();
	const up = Math.abs(n.y) > 0.9 ? new THREE.Vector3(-1, 0, 0) : new THREE.Vector3(0, 1, 0);
	const y = up.addScaledVector(n, -up.dot(n)).normalize();
	const x = new THREE.Vector3().crossVectors(y, n);
	if (turn) {
		const angle = THREE.MathUtils.degToRad(turn);
		x.applyAxisAngle(n, angle);
		y.applyAxisAngle(n, angle);
	}
	const g = new THREE.PlaneGeometry(size[0], size[1], 16, 16);
	const P = g.attributes.position;
	const ray = new THREE.Raycaster();
	const down = n.clone().negate();
	target.updateMatrixWorld();
	const reached = beneath(target, vec(position), x, y, [size[0] / 2, size[1] / 2]);
	for (let i = 0; i < P.count; i++) {
		const from = vec(position)
			.addScaledVector(x, P.getX(i))
			.addScaledVector(y, P.getY(i))
			.addScaledVector(n, 0.25);
		ray.set(from, down);
		const hit = ray.intersectObject(reached, false)[0];
		const at = hit ? hit.point.addScaledVector(n, 0.0025) : from.addScaledVector(n, -0.25);
		P.setXYZ(i, at.x - target.position.x, at.y - target.position.y, at.z - target.position.z);
	}
	g.computeVertexNormals();
	reached.geometry.dispose();
	return g;
}

// The triangles of a mesh that a sheet's rays can meet: all run one way, so a triangle whose shadow on
// the sheet lies wholly beside it is met by none.
function beneath(
	target: THREE.Mesh,
	centre: THREE.Vector3,
	x: THREE.Vector3,
	y: THREE.Vector3,
	half: [number, number]
) {
	const from = target.geometry;
	const P = from.attributes.position;
	const index = from.index;
	const count = index ? index.count : P.count;
	const at = new THREE.Vector3();
	const along = new Float32Array(P.count);
	const across = new Float32Array(P.count);
	for (let i = 0; i < P.count; i++) {
		at.fromBufferAttribute(P, i).applyMatrix4(target.matrixWorld).sub(centre);
		along[i] = at.dot(x);
		across[i] = at.dot(y);
	}
	const kept: number[] = [];
	const beside = (side: Float32Array, a: number, b: number, c: number, reach: number) =>
		Math.min(side[a], side[b], side[c]) > reach + 1e-3 ||
		Math.max(side[a], side[b], side[c]) < -reach - 1e-3;
	for (let i = 0; i < count; i += 3) {
		const [a, b, c] = index
			? [index.getX(i), index.getX(i + 1), index.getX(i + 2)]
			: [i, i + 1, i + 2];
		if (!beside(along, a, b, c, half[0]) && !beside(across, a, b, c, half[1])) kept.push(a, b, c);
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', P);
	geometry.setIndex(kept);
	const mesh = new THREE.Mesh(geometry, target.material);
	mesh.matrixAutoUpdate = false;
	mesh.matrixWorld.copy(target.matrixWorld);
	return mesh;
}

const face = (geometry: THREE.BufferGeometry, decal: Decal, roughness: number) => {
	const mesh = new THREE.Mesh(
		geometry,
		new THREE.MeshStandardMaterial({
			map: lettering(decal),
			transparent: true,
			roughness,
			polygonOffset: true,
			polygonOffsetFactor: -2,
			side: THREE.DoubleSide
		})
	);
	mesh.userData.decor = true;
	return mesh;
};

export function buildCraft(
	data: SceneData,
	materials: Materials,
	renderer: THREE.WebGLRenderer,
	small: boolean
) {
	const group = new THREE.Group();
	const meshes: PartMesh[] = [];
	const halved = data.halves?.parts ?? [];
	const decals = data.decals ?? [];
	const byId = new Map(data.parts.map((part) => [part.id, part]));
	const finishOf = (part: ScenePart, x: number) =>
		part.finish_zones?.find((z) => !(x >= z.x_below!) && !(x <= z.x_above!))?.finish ?? part.finish;

	const baked = new Map<string, { span: number[]; geometries: THREE.BufferGeometry[] }>();
	for (const [name, scheme] of Object.entries(data.paint_schemes ?? {})) {
		const xs = scheme.parts.flatMap((id) => {
			const part = byId.get(id)!;
			if (!shaped(part)) return [];
			return buildCopies(part, data.parts).flatMap(({ geometry }) => {
				geometry.computeBoundingBox();
				return [geometry.boundingBox!.min.x, geometry.boundingBox!.max.x];
			});
		});
		baked.set(name, { span: [Math.min(...xs), Math.max(...xs)], geometries: [] });
	}

	for (const part of data.parts) {
		if (!shaped(part)) continue;
		let copies: { geometry: THREE.BufferGeometry; side: number; half?: boolean; step?: number }[] =
			buildCopies(part, data.parts);
		if (halved.includes(part.id)) {
			copies = copies.flatMap(({ geometry }) =>
				[1, -1].map((side) => ({ geometry: halfOf(geometry, side), side, half: true }))
			);
		}
		for (const { geometry: source, side, half, step } of copies) {
			const geometry = source.index ? source.toNonIndexed() : source;
			geometry.computeBoundingBox();
			const home = geometry.boundingBox!.getCenter(new THREE.Vector3());
			geometry.setAttribute('aCraft', geometry.attributes.position.clone());
			const scheme = data.finishes[part.finish].scheme;
			const into = scheme ? baked.get(scheme) : undefined;
			if (into) {
				geometry.setAttribute('aBake', bakeCoordinates(geometry, into.span, half ? side : 0));
				into.geometries.push(geometry.clone());
			}
			geometry.translate(-home.x, -home.y, -home.z);
			geometry.computeBoundingBox();
			geometry.computeBoundingSphere();
			const mesh = new THREE.Mesh(geometry) as unknown as PartMesh;
			mesh.position.copy(home);
			mesh.castShadow = true;
			mesh.receiveShadow = true;
			mesh.userData = { part, side, step: step ?? 0, finish: finishOf(part, home.x) };
			group.add(mesh);
			meshes.push(mesh);

			for (const decal of decals.filter((d) => d.part === part.id && !d.surface)) {
				const plate = face(new THREE.PlaneGeometry(...decal.size), decal, 0.6);
				plate.position.copy(vec(decal.position)).sub(home);
				if (decal.turn) plate.rotateZ(THREE.MathUtils.degToRad(decal.turn));
				mesh.add(plate);
			}
			if (part.lamp) {
				const axis = vec(part.axis ?? [1, 0, 0])
					.normalize()
					.multiplyScalar(part.lamp.facing);
				// A turned lamp has a round lens on its end; a box of lamps, its depth along x, has a flat
				// face of its own colour.
				const flat = part.params.size;
				const lens = new THREE.Mesh(
					flat
						? new THREE.PlaneGeometry(flat[2] * 0.86, flat[1] * 0.86)
						: new THREE.CircleGeometry(part.params.diameter! * 0.36, 32),
					new THREE.MeshStandardMaterial({
						color: flat ? data.finishes[part.finish].color : '#9aa6a8',
						roughness: 0.15,
						metalness: 0.4,
						side: THREE.DoubleSide
					})
				);
				const length = flat ? flat[0] : part.params.length!;
				lens.position.copy(axis).multiplyScalar(length / 2 + 0.004);
				lens.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), axis);
				lens.userData.decor = true;
				mesh.add(lens);
			}
		}
	}

	for (const decal of decals.filter((d) => d.surface)) {
		const target = meshes.find((m) => m.userData.part.id === decal.part);
		if (!target) continue;
		// The ray must meet the near side only, whatever side the material will later draw.
		target.material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
		target.add(face(laid(decal, target), decal, 0.4));
	}

	for (const [scheme, { geometries }] of baked) {
		materials.bake(renderer, scheme, geometries, small);
		for (const g of geometries) g.dispose();
	}
	for (const mesh of meshes) {
		mesh.material = materials.get(mesh.userData.part, '', mesh.userData.finish);
	}

	const byPart = new Map<string, PartMesh[]>();
	for (const mesh of meshes) {
		const { id } = mesh.userData.part;
		byPart.set(id, [...(byPart.get(id) ?? []), mesh]);
	}
	// A paint is shown on what it covers.
	const meshesOf = (id: string): PartMesh[] =>
		byId.get(id)?.paint_targets?.flatMap((target) => byPart.get(target) ?? []) ??
		byPart.get(id) ??
		[];

	const state = { highlight: null as string | null, tint: false, ghost: new Set<string>() };
	function paint(next: Partial<typeof state> = {}) {
		Object.assign(state, next);
		const chosen = new Set(state.highlight ? meshesOf(state.highlight) : []);
		for (const mesh of meshes) {
			const { part, finish } = mesh.userData;
			const kind: State = chosen.has(mesh)
				? 'highlight'
				: state.ghost.has(part.id)
					? 'ghost'
					: state.tint
						? part.confidence
						: '';
			mesh.material = materials.get(part, kind, finish);
			mesh.castShadow = kind !== 'ghost';
			for (const child of mesh.children) child.visible = kind !== 'ghost';
		}
	}

	// What a view takes away: whole parts, and the port side of others.
	let taken = { open: new Set<string>(), without: new Set<string>() };
	let last: { chosen: string | null; shown: string[] } = { chosen: null, shown: [] };

	// A fitting whose mount is not documented would hang in the air: it is drawn only while it is the
	// part chosen. A part set aside is drawn where it is chosen or a step names it.
	let hidden = new Set<string>();
	function mounts(chosen: string | null, shown: string[] = []) {
		last = { chosen, shown };
		for (const mesh of meshes) {
			const { part, side } = mesh.userData;
			const stands = !part.mount && !part.aside && !hidden.has(part.id);
			const away =
				taken.without.has(part.id) || (side < 0 && taken.open.has(part.id) && part.id !== chosen);
			mesh.visible = part.id === chosen || shown.includes(part.id) || (stands && !away);
		}
	}

	function take(open: string[] = [], without: string[] = []) {
		taken = { open: new Set(open), without: new Set(without) };
		mounts(last.chosen, last.shown);
	}

	// Where a step puts a thing it moves; every other part stands where the model has it.
	const homes = new Map(meshes.map((mesh) => [mesh, mesh.position.clone()]));
	function shift(moved?: { parts: string[]; by: number[] }) {
		for (const mesh of meshes) {
			mesh.position.copy(homes.get(mesh)!);
			if (moved?.parts.includes(mesh.userData.part.id)) mesh.position.add(vec(moved.by));
		}
	}

	/** Takes parts off, as a roof is taken off to look in; the chosen part stays. */
	function hide(ids: string[], chosen: string | null) {
		hidden = new Set(ids);
		mounts(chosen);
	}

	const box = (list: PartMesh[] = meshes) => {
		const out = new THREE.Box3();
		group.updateMatrixWorld(true);
		for (const mesh of list) if (mesh.visible) out.expandByObject(mesh);
		return out;
	};

	function dispose() {
		group.traverse((o) => {
			if (!(o instanceof THREE.Mesh)) return;
			o.geometry.dispose();
			if (!o.userData.decor) return;
			const material = o.material as THREE.MeshStandardMaterial;
			material.map?.dispose();
			material.dispose();
		});
	}

	return { group, meshes, meshesOf, paint, mounts, hide, take, shift, box, dispose };
}
