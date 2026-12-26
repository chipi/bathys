// The terms a page can mark, with what each note says, made from the same files as the pages.
import { served } from '#lib/components/atlas/routes.ts';
import type { LensNote } from '#lib/lens.ts';
import { scienceArticle } from '#lib/server/editorial.ts';
import { glossary, lensTerms } from '#lib/server/glossary.ts';
import { release } from '#lib/server/release.ts';
import { resolveRef, type Ref } from '#lib/server/refs.ts';
import { lens as words } from '#lib/strings/lens.ts';
import { toldStory } from '../stories/views.server.ts';

const twoSentences = (of: string) =>
	of
		.split(/(?<=[.!?])\s+/)
		.slice(0, 2)
		.join(' ');

// A planned article, or a piece a release withholds, has no page to lead to.
function withheld({ kind, id }: Ref): boolean {
	if (kind === 'story') return !toldStory(id);
	const article = kind === 'science-article' ? scienceArticle(id) : undefined;
	return !!article && (article.state !== 'full' || (release && !article.reviewed));
}

export function lensNotes(): LensNote[] {
	const terms = new Map(glossary().map((term) => [term.id, term]));
	const notes = new Map<string, LensNote>();

	function linkTo(ref: Ref, label: string) {
		if (ref.kind === 'science-article') return words.readArticle(label);
		if (ref.kind === 'science-section') return words.readSection(label);
		return ref.kind === 'term' ? words.inGlossary : label;
	}

	for (const { term, match, target } of lensTerms()) {
		const found = terms.get(term);
		if (!found) throw new Error(`lens: no term ${term}`);
		const ref = target ?? { kind: 'term', id: term };
		const { href, label } = resolveRef(ref);
		if (withheld(ref) || !served(href)) continue;
		const held = notes.get(term);
		if (held) {
			held.match.push(...match);
			continue;
		}
		const line = twoSentences(found.d);
		const link = linkTo(ref, label);
		notes.set(term, { id: term, title: found.t, line, href, link, match: [...match] });
	}
	return [...notes.values()];
}
