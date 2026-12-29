// What an <img> says about its file. The sizes come from pictures.gen.json, which
// web/scripts/pictures.mjs writes from the stored sizes; a build without it shows the originals.

import type { HTMLImgAttributes } from 'svelte/elements';

// Width and height of the original, and the widths of its copies.
type Size = [number, number, number[]];

const made = import.meta.glob<Record<string, Size>>('./pictures.gen.json', {
	eager: true,
	import: 'default'
});

export const sizes: Record<string, Size> = { ...Object.values(made)[0] };

const copy = (src: string, width: number) => `${encodeURI(src)}.${width}.webp`;

// `slot` is the `sizes` attribute: how wide the place is that shows the picture. `priority` marks the
// one main picture of a page.
export function imageAttrs(src: string, slot: string, priority = false): HTMLImgAttributes {
	const found = Object.hasOwn(sizes, src) ? sizes[src] : undefined;
	// `loading` comes first: attributes are applied in this order, and a script that sets the address of a
	// picture the browser already knows starts it at once unless it is lazy already.
	return {
		...(priority
			? { fetchpriority: 'high' as const }
			: { loading: 'lazy' as const, decoding: 'async' as const }),
		...(found && {
			sizes: slot,
			srcset: found[2].map((width) => `${copy(src, width)} ${width}w`).join(', '),
			width: found[0],
			height: found[1]
		})
	};
}

// The `sizes` of a picture that takes half a phone's width: about 480 pixels on the densest screens,
// where the next copy up is four times the weight and looks the same at that size.
export const HALF_PHONE =
	'(max-width: 599px) and (min-resolution: 2.5dppx) 160px, (max-width: 599px) 180px';

// The `sizes` of a model's still, which fills the stage.
export const STILL_SIZES = '(max-width: 599px) 100vw, 1120px';

// Where a cropped picture keeps its focal point in view, as `object-position` takes it.
export const position = (focal?: [number, number]): string | undefined =>
	focal && `${focal[0] * 100}% ${focal[1] * 100}%`;

// One copy, for a picture in a drawing, which takes no `srcset`: the narrowest that fills `width`.
export function rung(src: string, width: number): string {
	const widths = Object.hasOwn(sizes, src) ? sizes[src][2] : [];
	const found = widths.find((made) => made >= width) ?? widths.at(-1);
	return found ? copy(src, found) : src;
}
