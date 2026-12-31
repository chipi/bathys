// Everything that has a model, each as an outline to one scale, for the page that stands them side by side:
// craft, ships and the buildings of a site. One appears when its model file exists.
import { modelAddress } from '#lib/address.ts';
import type { ModelFile } from '#lib/model/types.ts';
import { content } from './content';
import { publishedModels, stillOf } from './models';
import { modelOutline } from './outlines';

export interface LineCraft {
	id: string;
	name: string;
	href: string;
	outline: string;
	// The outline's own box, in metres with y downward.
	viewBox: string;
	width: number;
	height: number;
	// The side view, cut to the outline; without one the outline stands.
	picture?: { src: string; alt: string; credit: string };
	ship: boolean;
	building: boolean;
	// `about`: the size is a rough one, and is said so before it.
	length?: { metres: number; measure: string; about?: boolean };
	year?: string;
	depth?: { metres: number; note: string };
}

interface Asset {
	years?: string;
	depth?: number;
	depthNote?: string;
}

/** The box of an outline: every number of its path is a point's x or y, in turn. */
export function boxOf(path: string) {
	const numbers = path.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
	let [left, right, top, bottom] = [Infinity, -Infinity, Infinity, -Infinity];
	for (let i = 0; i + 1 < numbers.length; i += 2) {
		[left, right] = [Math.min(left, numbers[i]), Math.max(right, numbers[i])];
		[top, bottom] = [Math.min(top, numbers[i + 1]), Math.max(bottom, numbers[i + 1])];
	}
	return { left, top, width: right - left, height: bottom - top };
}

// An outline is asked for by the hash of its whole model: that is done once for each model read.
const outlines = new WeakMap<ModelFile, string>();

function outlineOf(model: ModelFile) {
	let found = outlines.get(model);
	if (found === undefined) {
		found = modelOutline(model);
		outlines.set(model, found);
	}
	return found;
}

// A record writes "tall, about" where the size is a rough one. Read after the number that leaves
// "about" standing alone, so it is taken to the front: "about 2 m tall".
export function measureOf(written: string) {
	const measure = written.replace(/, about\b/, '');
	return measure === written ? { measure } : { measure, about: true };
}

function craft(model: ModelFile): LineCraft[] {
	const outline = outlineOf(model);
	if (!outline) return [];
	const { left, top, width, height } = boxOf(outline);
	const asset = content().kinds.get('asset')?.get(model.id) as Asset | undefined;
	const said = model.lineup;
	const picture = model.side ? stillOf(model, model.side) : undefined;
	const ship = said?.kind === 'ship';
	const depth = said?.depth_m
		? { metres: said.depth_m, note: said.depth_note ?? '' }
		: asset?.depth && !ship
			? { metres: asset.depth, note: asset.depthNote ?? '' }
			: undefined;
	return [
		{
			id: model.id,
			ship,
			building: model.of === 'building',
			name: model.name,
			href: modelAddress(model.id),
			outline,
			viewBox: `${left} ${top} ${width} ${height}`,
			width,
			height,
			...(picture && { picture }),
			...(said && { length: { metres: said.length_m, ...measureOf(said.measure) } }),
			year: said ? String(said.year) : asset?.years,
			...(depth && { depth })
		}
	];
}

/** Largest first, by the longer side. */
export function lineUp(): LineCraft[] {
	return publishedModels()
		.flatMap(craft)
		.sort((a, b) => Math.max(b.width, b.height) - Math.max(a.width, a.height));
}
