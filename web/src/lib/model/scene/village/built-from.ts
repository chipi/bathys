// A village's buildings, each drawn from its own model: the same parts and shapes as on its page, set where
// the site says. A part of the model's `lid` shell is what a stop takes off to look in; a `fine` one is drawn
// only from close by.
import * as THREE from './lent.ts';
import { buildCopies } from './lent.ts';
import type { SiteBuilding, SiteData } from '#lib/site/types.ts';
import type { ShapedPart } from '../geometry.ts';
import type { Placed } from './visit.ts';

export function piecesOf({ group, position, turn, dry, data }: SiteBuilding): Placed[] {
	if (!data) return [];
	const lid = new Set(data.shells?.lid);
	const fine = new Set(data.shells?.fine);
	const place = new THREE.Matrix4()
		.makeRotationY(turn)
		.setPosition(position[0], position[1], position[2]);
	return data.parts
		.filter((part) => part.modelled && part.shape !== 'paint' && !part.mount)
		.map((part) => ({
			// Rooms held dry by air keep their colours.
			group: dry && part.hidden_inside ? `${group}-inside` : group,
			layer: lid.has(part.id) ? `${group}-lid` : undefined,
			finish: part.finish,
			fine: fine.has(part.id) ? group : undefined,
			shapes: () =>
				buildCopies(part as ShapedPart, data.parts).map(({ geometry }) =>
					geometry.applyMatrix4(place)
				)
		}));
}

/** The finishes of the buildings' models, under the site's own where both name one. */
export function finishesOf(buildings: SiteBuilding[], site: SiteData['finishes']) {
	const found = buildings.flatMap(({ data }) =>
		Object.entries(data?.finishes ?? {}).map(([name, finish]) => {
			// The site says what shines, as it does for its own parts.
			const plain = { ...finish };
			delete plain.physical;
			return [name, plain] as const;
		})
	);
	return { ...Object.fromEntries(found), ...site };
}
