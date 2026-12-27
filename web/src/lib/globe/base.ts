// The base map: tiles kept on this machine and served from our own origin (/tiles), described by
// their manifest. Without one the globe has no base map and credits no provider.
import { globe } from '#lib/strings/globe.ts';

export interface BaseLayer {
	url: string;
	maximumLevel: number;
	/** West, south, east, north in degrees; the whole world when absent. */
	box?: [number, number, number, number];
}

export interface Credit {
	text: string;
	href: string;
}

export interface BaseMap {
	layers: BaseLayer[];
	credits: Credit[];
}

const URL_TEMPLATE = '/tiles/img/{z}/{x}/{y}.webp';

interface Region {
	box: [number, number, number, number];
	imgMax: number;
	s2?: boolean;
}

const region = (value: unknown): value is Region => {
	const r = value as Partial<Region> | null;
	return !!r && Array.isArray(r.box) && r.box.length === 4 && typeof r.imgMax === 'number';
};

// Short names on the Globe; the full wordings are on the sources page. EOX asks for its own words on
// the map, and OpenStreetMap for its credit to link to its copyright page.
export function baseCredits({ eox = true, emodnet = true } = {}): Credit[] {
	const { names } = globe.credits;
	return [
		{ text: names.gebco, href: '/data#map-gebco' },
		{ text: names.nasa, href: '/data#map-nasa' },
		...(eox ? [{ text: names.eoxFull, href: '/data#map-eox' }] : []),
		...(emodnet ? [{ text: names.emodnet, href: '/data#map-emodnet' }] : []),
		{ text: names.osm, href: 'https://www.openstreetmap.org/copyright' }
	];
}

export function readManifest(value: unknown): BaseMap | null {
	const manifest = value as { img_global_max?: unknown; regions?: unknown } | null;
	if (typeof manifest?.img_global_max !== 'number' || !Array.isArray(manifest.regions)) return null;

	const global = manifest.img_global_max;
	const regions = manifest.regions.filter(region);
	const layers: BaseLayer[] = [{ url: URL_TEMPLATE, maximumLevel: global }];
	for (const { box, imgMax } of regions) {
		// The manifest's boxes are west, east, south, north.
		const [west, east, south, north] = box;
		if (imgMax > global) {
			layers.push({ url: URL_TEMPLATE, maximumLevel: imgMax, box: [west, south, east, north] });
		}
	}

	// The manifest does not say which regions used EMODnet, so it is named whenever regions are.
	const credits = baseCredits({ eox: regions.some((r) => r.s2), emodnet: regions.length > 0 });
	return { layers, credits };
}

export async function loadBase(fetcher: typeof fetch = fetch): Promise<BaseMap | null> {
	try {
		const response = await fetcher('/tiles/manifest.json');
		return response.ok ? readManifest(await response.json()) : null;
	} catch {
		return null;
	}
}
