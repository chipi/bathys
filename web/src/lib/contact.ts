// The one way to reach the owner, from the build setting PUBLIC_BATHYS_CONTACT
// (scripts/site-settings.mjs): an email address or a web address. Empty until there is one.

export interface Contact {
	label: string;
	href: string;
}

export function contactOf(set: string): Contact | null {
	if (!set) return null;
	if (/^[^\s@:/]+@[^\s@/]+\.[^\s@/]+$/.test(set)) return { label: set, href: `mailto:${set}` };
	const url = URL.parse(set);
	if (url?.protocol === 'https:') {
		return { label: `${url.host}${url.pathname}`.replace(/\/$/, ''), href: set };
	}
	throw new Error(`PUBLIC_BATHYS_CONTACT: an email address or an https address: got '${set}'`);
}
