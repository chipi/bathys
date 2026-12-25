// An address gets a link only where a route serves it, so that a link to a page not built yet cannot
// fail the prerender, and appears by itself when its route lands.
const patterns = Object.keys(import.meta.glob('/src/routes/**/+page*.svelte')).map((file) => {
	const route = file.slice('/src/routes'.length, file.lastIndexOf('/'));
	return new RegExp(`^${route.replace(/\[[^\]]+\]/g, '[^/]+')}/?$`);
});

export function served(address: string | null): string | null {
	if (!address) return null;
	const path = address.split(/[?#]/)[0];
	return patterns.some((pattern) => pattern.test(path)) ? address : null;
}
