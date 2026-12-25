// Every internal link is built here so that a locale prefix can be added in one place (RFC-015 §1).
export function entryAddress(kind: string, id: string): string {
	return `/atlas/${kind}/${id}`;
}

export function sectionAddress(id: string): string {
	return `/science/${id}`;
}

export function articleAddress(section: string, id: string): string {
	return `/science/${section}/${id}`;
}

export function storyAddress(id: string): string {
	return `/stories/${id}`;
}

export function featureAddress(placeId: string): string {
	return `${entryAddress('place', placeId)}/story`;
}

export function termAddress(id: string): string {
	return `/science#${id}`;
}

export function viewAddress(id: string): string | undefined {
	if (id === 'pulse') return '/pulse';
	if (id === 'sources') return '/data';
	// The Globe's layers have no address yet.
	if (id.startsWith('globe-')) return '/globe';
	return undefined;
}
