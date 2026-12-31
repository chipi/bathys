// Every internal link is built here so that a locale prefix can be added in one place (RFC-015 §1).
export function entryAddress(kind: string, id: string): string {
	return `/atlas/${kind}/${id}`;
}

export function modelAddress(assetId: string): string {
	return `${entryAddress('asset', assetId)}/model`;
}

export function modelApartAddress(assetId: string): string {
	return `${modelAddress(assetId)}/apart`;
}

export function modelSizeAddress(assetId: string): string {
	return `${modelAddress(assetId)}/size`;
}

export function modelHowAddress(assetId: string): string {
	return `${modelAddress(assetId)}/how`;
}

export function modelBlueprintAddress(assetId: string): string {
	return `${modelAddress(assetId)}/blueprint`;
}

// A surface ship's twin of the dive: a tour through herself.
export function modelTourAddress(assetId: string): string {
	return `${modelAddress(assetId)}/tour`;
}

export function modelDiveAddress(assetId: string): string {
	return `${modelAddress(assetId)}/dive`;
}

export function modelSourcesAddress(assetId: string): string {
	return `${modelAddress(assetId)}/sources`;
}

// The id of one source's entry on that page.
export function sourceAnchor(sourceId: string): string {
	return `src-${sourceId}`;
}

// The geometry of a craft model, fetched by its stage alone.
// Every craft that has a model, side by side at one scale.
export const lineUpAddress = '/atlas/models';

export function modelDataAddress(assetId: string): string {
	return `/model/${assetId}.json`;
}

// The place a mission built, walked round, and the geometry its stage fetches.
export function visitAddress(mission: string): string {
	return `${entryAddress('mission', mission)}/visit`;
}

export function siteDataAddress(id: string): string {
	return `/site/${id}.json`;
}

export function filmDataAddress(site: string, film: string): string {
	return `/site/${site}/${film}.json`;
}

export function sectionAddress(id: string): string {
	return `/science/${id}`;
}

export function articleAddress(section: string, id: string): string {
	return `/science/${section}/${id}`;
}

export function figureAddress(id: string): string {
	return `/science/figures/${id}`;
}

export function listAddress(list: 'reading' | 'watching'): string {
	return list === 'reading' ? '/science/reading-list' : '/science/watch-list';
}

export function storyAddress(id: string): string {
	return `/stories/${id}`;
}

// The reader's heatwave baseline travels in the address; absent means 1982-2011.
export function eventAddress(id: string, baseline?: string): string {
	const against = baseline && baseline !== '1982-2011' ? `?baseline=${baseline}` : '';
	return `/atlas/event/${id}${against}`;
}

export function featureAddress(placeId: string): string {
	return `${entryAddress('place', placeId)}/story`;
}

export function termAddress(id: string): string {
	return `/science/glossary#${id}`;
}

export function viewAddress(id: string): string | undefined {
	if (id === 'pulse') return '/pulse';
	// The Globe has no heatwave layer; the strong areas are listed on Pulse.
	if (id === 'pulse-heatwaves') return '/pulse#ev-h';
	if (id === 'pulse-ice') return '/pulse/ice';
	if (id === 'pulse-reefs') return '/pulse/reefs';
	if (id === 'pulse-slow-changes') return '/pulse/slow-changes';
	if (id === 'sources') return '/data';
	// The Globe's layers have no address yet.
	if (id.startsWith('globe-')) return '/globe';
	return undefined;
}
