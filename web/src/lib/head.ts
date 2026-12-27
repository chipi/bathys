// What the head of every page says (RFC-020). PageHead.svelte writes it out.

import { head as words } from '#lib/strings/head.ts';
import { CARD, DESCRIPTION } from '../../scripts/share-facts.mjs';

// The site's own origin, or '' where none is set (scripts/site-settings.mjs).
export const SITE: string = __BATHYS_SITE_URL__;

export interface ShareImage {
	path: string;
	alt: string;
	width?: number;
	height?: number;
}

export interface HeadInput {
	title: string;
	description?: string;
	type?: 'website' | 'article';
	image?: ShareImage | null;
	// The day a piece was published, where its record holds one.
	published?: string;
	// False keeps a page out of search engines: it then has no address of its own either.
	index?: boolean;
}

export interface Head {
	title: string;
	description: string;
	canonical?: string;
	noindex: boolean;
	og: [string, string][];
	twitter: [string, string][];
}

export function describe(text?: string): string {
	const said = text?.replace(/\s+/g, ' ').trim() ?? '';
	if (said.length < DESCRIPTION.min) return words.line;
	if (said.length <= DESCRIPTION.max) return said;
	const cut = said.slice(0, DESCRIPTION.max);
	return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.–—-]+$/, '')}…`;
}

const card: ShareImage = { ...CARD, alt: words.cardAlt };

/** `site` is the site's origin, or '' where none is set; `path` is the page's own path. */
export function headOf(input: HeadInput, site: string, path: string): Head {
	const { title, type = 'website', published, index = true } = input;
	const description = describe(input.description);
	const canonical = site && index ? new URL(path, site).href : undefined;
	const name = title.endsWith(words.suffix) ? title.slice(0, -words.suffix.length) : title;
	const image = site ? (input.image ?? card) : undefined;
	const address = image && new URL(image.path, site).href;
	// A small or upright picture shows as a thumbnail beside the words, a wide one above them.
	const wide = !image?.width || !image.height || image.width / image.height >= 1.2;

	const og: [string, string][] = [
		['og:site_name', words.site],
		['og:type', type],
		['og:title', name],
		['og:description', description]
	];
	if (canonical) og.push(['og:url', canonical]);
	if (image && address) {
		og.push(['og:image', address], ['og:image:alt', image.alt]);
		if (image.width && image.height) {
			og.push(['og:image:width', `${image.width}`], ['og:image:height', `${image.height}`]);
		}
	}
	if (type === 'article' && published) og.push(['article:published_time', published]);

	const twitter: [string, string][] = [
		['twitter:card', address && wide ? 'summary_large_image' : 'summary'],
		['twitter:title', name],
		['twitter:description', description]
	];
	if (image && address) twitter.push(['twitter:image', address], ['twitter:image:alt', image.alt]);

	return { title, description, canonical, noindex: !index, og, twitter };
}
