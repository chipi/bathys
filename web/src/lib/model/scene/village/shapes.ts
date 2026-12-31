// The village's own parts, beside the models': the model's shapes, and a ring drawn coarsely.
import * as THREE from './lent.ts';
import { buildCopies } from './lent.ts';
import type { SitePart } from '#lib/site/types.ts';
import type { ShapedPart } from '../geometry.ts';

type V = [number, number, number];

/** Every piece of a part, in the scene's frame. */
export function shapesOf(part: SitePart): THREE.BufferGeometry[] {
	const p = part.params;
	if (part.shape === 'torus') {
		// Coarser than a craft's, as a village has many rings; a wide one is seen close, as the rim of
		// the hangar from below, and is given the sides to stay round.
		const wide = (p.diameter as number) > 2;
		const ring = new THREE.TorusGeometry(
			(p.diameter as number) / 2,
			(p.tube as number) / 2,
			wide ? 12 : 6,
			wide ? 96 : 32
		);
		ring.applyQuaternion(
			new THREE.Quaternion().setFromUnitVectors(
				new THREE.Vector3(0, 0, 1),
				new THREE.Vector3(...((part.axis ?? [0, 0, 1]) as V)).normalize()
			)
		);
		return [ring.translate(...(part.position as V))];
	}
	const shaped = {
		...part,
		params: p,
		name: part.id,
		confidence: 'unknown',
		modelled: true,
		count: 1
	} as unknown as ShapedPart;
	return buildCopies(shaped, []).map(({ geometry }) => geometry);
}
