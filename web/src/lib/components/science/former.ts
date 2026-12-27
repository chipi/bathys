import { termAddress } from '#lib/address.ts';

// Where a fragment of the former single page or of the former landing leads now. Every glossary
// fragment begins "gl-": a term, a letter or the glossary's heading.
export function forwarded(hash: string, former: Record<string, string>): string | null {
	const id = hash.slice(1);
	if (id.startsWith('gl-')) return termAddress(id);
	return Object.hasOwn(former, id) ? former[id] : null;
}
