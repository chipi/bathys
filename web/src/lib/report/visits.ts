// The visit counter: the collector's own tracker script, served from our own address (ADR-023).
import { cut } from './scrub.ts';

/** The one thing Bathys reads from storage. The tracker and the fault report read it first. */
export const OPT_OUT_KEY = 'umami.disabled';

interface Payload {
	url?: string;
	referrer?: string;
}

export function countVisits(target: Window, doc: Document, site: string, domains: string) {
	(target as Window & { bathysBeforeSend?: unknown }).bathysBeforeSend = (
		_type: string,
		payload: Payload
	) => ({
		...payload,
		url: cut(payload.url ?? ''),
		referrer: cut(payload.referrer ?? '')
	});
	const tag = doc.createElement('script');
	tag.src = '/s/script.js';
	tag.defer = true;
	tag.setAttribute('data-website-id', site);
	tag.setAttribute('data-do-not-track', 'true');
	tag.setAttribute('data-exclude-search', 'true');
	tag.setAttribute('data-exclude-hash', 'true');
	tag.setAttribute('data-before-send', 'bathysBeforeSend');
	if (domains) tag.setAttribute('data-domains', domains);
	doc.head.append(tag);
}

/** Null where the browser allows no storage. */
export function visitsCounted(): boolean | null {
	try {
		return !localStorage.getItem(OPT_OUT_KEY);
	} catch {
		return null;
	}
}

/** The one choice covers fault reports too. A browser with no storage can have made none. */
export function reportsAllowed(): boolean {
	return visitsCounted() !== false;
}

export function setVisitsCounted(counted: boolean): boolean {
	try {
		if (counted) localStorage.removeItem(OPT_OUT_KEY);
		else localStorage.setItem(OPT_OUT_KEY, '1');
		return true;
	} catch {
		return false;
	}
}
