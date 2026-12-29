import { featureArticle } from '#lib/server/editorial.ts';
import { figureOf } from '#lib/server/interactive.ts';
import { release } from '#lib/server/release.ts';

// An address gets a link only where a route serves it, so that a link to a page not built yet cannot
// fail the prerender, and appears by itself when its route lands.
const patterns = Object.keys(import.meta.glob('/src/routes/**/+page*.svelte')).map((file) => {
	const route = file.slice('/src/routes'.length, file.lastIndexOf('/'));
	return new RegExp(`^${route.replace(/\[[^\]]+\]/g, '[^/]+')}/?$`);
});

// A planned science article matches its route's pattern but has no page.
const written = new Set(
	Object.values(
		import.meta.glob<{ id: string; section: string; state: string; reviewed?: unknown }>(
			'@content/science-article/*.json',
			{ eager: true, import: 'default' }
		)
	)
		.filter((article) => article.state === 'full' && (!release || article.reviewed))
		.map((article) => `/science/${article.section}/${article.id}`)
);

export function served(address: string | null): string | null {
	if (!address) return null;
	const path = address.split(/[?#]/)[0];
	const figure = path.match(/^\/science\/figures\/([^/]+)$/);
	// A release has no page for a figure with no recorded review.
	if (figure) return figureOf(figure[1]) ? address : null;
	if (/^\/science\/[^/]+\/[^/]+$/.test(path) && !written.has(path)) return null;
	// In a release a feature article with no recorded review has no page.
	const feature = release && path.match(/^\/atlas\/place\/([^/]+)\/story\/?$/);
	if (feature && !featureArticle(feature[1])?.reviewed) return null;
	return patterns.some((pattern) => pattern.test(path)) ? address : null;
}
