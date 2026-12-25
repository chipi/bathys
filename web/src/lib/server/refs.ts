import {
	articleAddress,
	entryAddress,
	featureAddress,
	sectionAddress,
	storyAddress,
	termAddress,
	viewAddress
} from '#lib/address.ts';
import { content } from './content';
import { featureArticle, scienceArticle, scienceSections, story } from './editorial';
import { single } from './files';
import { glossary } from './glossary';

export interface Ref {
	kind: string;
	id: string;
	text?: string;
}

export type Segment =
	| { type: 'text'; text: string }
	| { type: 'link'; text: string; ref: Ref }
	| { type: 'evidence'; key: string };

function target(kind: string, id: string): { href: string; name: string } | undefined {
	if (kind === 'science-article') {
		const found = scienceArticle(id);
		return found && { href: articleAddress(found.section, id), name: found.title };
	}
	if (kind === 'science-section') {
		const found = scienceSections().find((s) => s.id === id);
		return found && { href: sectionAddress(id), name: found.name };
	}
	if (kind === 'story') {
		const found = story(id);
		return found && { href: storyAddress(id), name: found.title };
	}
	if (kind === 'feature-article') {
		const found = featureArticle(id);
		return found && { href: featureAddress(id), name: found.title };
	}
	if (kind === 'term') {
		const found = glossary().find((t) => t.id === id);
		return found && { href: termAddress(id), name: found.t };
	}
	if (kind === 'view') {
		const found = single<{ id: string; name: string }[]>('data-views')?.find((v) => v.id === id);
		const href = viewAddress(id);
		return found && href ? { href, name: found.name } : undefined;
	}
	const found = content().kinds.get(kind)?.get(id);
	return found && { href: entryAddress(kind, id), name: found.name };
}

export function resolveRef(ref: Ref): { href: string; label: string; kind: string } {
	const found = target(ref.kind, ref.id);
	if (!found) throw new Error(`no record for ${ref.kind}:${ref.id}`);
	return { href: found.href, label: ref.text ?? found.name, kind: ref.kind };
}

// Splits a paragraph at its links, `[words](kind:id)`, and its evidence markers, `{ev:key}`.
export function parseInline(text: string): Segment[] {
	const segments: Segment[] = [];
	let end = 0;
	for (const match of text.matchAll(/\[([^\]]+)\]\(([^)]*)\)|\{ev:([^}]*)\}/g)) {
		const [whole, words, address, key] = match;
		if (match.index > end) segments.push({ type: 'text', text: text.slice(end, match.index) });
		if (words === undefined) {
			segments.push({ type: 'evidence', key });
		} else {
			const [, kind, id] = address.match(/^([a-z0-9-]+):([a-z0-9-]+)$/) ?? [];
			if (!kind) throw new Error(`link '${address}' is not kind:id`);
			segments.push({ type: 'link', text: words, ref: { kind, id } });
		}
		end = match.index + whole.length;
	}
	if (end < text.length) segments.push({ type: 'text', text: text.slice(end) });
	return segments;
}
