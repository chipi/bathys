const found = Object.keys(
	import.meta.glob(['/src/routes/+page.svelte', '/src/routes/*/+page.svelte'])
);
const built = new Set(
	found.map((file) => file.slice('/src/routes'.length, -'/+page.svelte'.length) || '/')
);

// A page that no route serves yet gets no address: a dead link fails the prerender and misleads a reader.
export function pageHref(path: string, lensOn: boolean): string | undefined {
	if (!built.has(path)) return undefined;
	return lensOn ? `${path}?lens=on` : path;
}

export function under(path: string, roots: string[]): boolean {
	return roots.some((root) => path === root || path.startsWith(`${root}/`));
}
