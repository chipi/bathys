// What the Heat page asks for before its scripts: the ground under the map, which is its largest
// paint and the same on every day, and the day's bundle, at the address `pulseBundle` asks.
// `external` keeps the prerender from following the bundle's address as a page's.
import { RELIEF_SIZES } from '#lib/components/pulse/front/front.ts';
import { imageAttrs } from '#lib/pictures.ts';
import { picture } from './media.ts';

export function early(): string {
	const bundle =
		'<link rel="preload external" as="fetch" href="/api/app/ocean/interactive/pulse" crossorigin="anonymous">';
	const relief = picture('pulse-relief')?.src;
	if (!relief) return bundle;
	const { srcset } = imageAttrs(relief, RELIEF_SIZES, true);
	const which = srcset
		? `imagesrcset="${srcset}" imagesizes="${RELIEF_SIZES}"`
		: `href="${encodeURI(relief)}"`;
	return `<link rel="preload" as="image" ${which} fetchpriority="high">${bundle}`;
}
