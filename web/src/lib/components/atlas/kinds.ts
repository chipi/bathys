import { atlas } from '#lib/strings/index.ts';

// The one place that pairs the kind in an address with its content folder.
export const KINDS = [
	{ url: 'place', folder: 'place', chip: 'place' },
	{ url: 'species', folder: 'species', chip: 'species' },
	{ url: 'asset', folder: 'asset', chip: 'asset' },
	{ url: 'mission', folder: 'mission', chip: 'mission' },
	{ url: 'organization', folder: 'organization', chip: 'organization' }
] as const;

export type CatalogueKind = (typeof KINDS)[number]['url'];

export function kindOf(url: string) {
	return KINDS.find((kind) => kind.url === url);
}

export function subkind(kind: CatalogueKind, key: string): { name: string; one: string } {
	const all: Record<string, readonly [string, string]> = atlas.kinds[kind].subkinds;
	const [name, one] = all[key] ?? [key, key];
	return { name, one };
}

export function catalogueAddress(kind: string): string {
	return `/atlas/${kind}`;
}
