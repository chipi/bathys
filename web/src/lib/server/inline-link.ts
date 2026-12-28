import { viewAddress } from '#lib/address.ts';
import { served } from '#lib/components/atlas/routes.ts';
import { scienceArticle } from './editorial';
import { resolveRef, type Ref } from './refs';

// A planned article has no page. A view's address comes from its id: `sources` has no record.
export function inlineLink(ref: Ref): { kind: string; label: string; href?: string } {
	const { kind, id, text } = ref;
	if (kind === 'view') {
		return {
			kind,
			label: text ?? resolveRef(ref).label,
			href: served(viewAddress(id) ?? null) ?? undefined
		};
	}
	const found = resolveRef(ref);
	const planned = kind === 'science-article' && scienceArticle(id)?.state === 'planned';
	return { kind, label: found.label, href: (planned ? null : served(found.href)) ?? undefined };
}
