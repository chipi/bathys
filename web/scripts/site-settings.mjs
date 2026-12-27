// The address the site is read at (RFC-020), from the environment or from web/.env. Empty by
// default: the build then writes no canonical link, no absolute share address and no sitemap, and
// this repository never says where the site runs.

import { loadEnv } from 'vite';

const NAME = 'PUBLIC_BATHYS_SITE_URL';

/** The origin with no trailing slash, or '' where none is set. A unit test reads no settings. */
export function siteUrl() {
	if (process.env.VITEST) return '';
	const set = loadEnv('production', process.cwd(), NAME)[NAME]?.trim();
	if (!set) return '';
	const url = URL.parse(set);
	if (!url || !/^https?:$/.test(url.protocol) || url.href !== `${url.origin}/`) {
		throw new Error(`${NAME}: an origin such as https://example.org, with no path: got '${set}'`);
	}
	return url.origin;
}

// Where a reader writes to (lib/contact.ts checks it). Empty until the owner gives one.
function contact() {
	const name = 'PUBLIC_BATHYS_CONTACT';
	return process.env.VITEST ? '' : (loadEnv('production', process.cwd(), name)[name]?.trim() ?? '');
}

export function siteSettings() {
	return {
		__BATHYS_SITE_URL__: JSON.stringify(siteUrl()),
		__BATHYS_CONTACT__: JSON.stringify(contact())
	};
}
