// The terms a page can mark, with what each note says, made from the same files as the pages.
import { served } from '#lib/components/atlas/routes.ts';
import type { LensNote } from '#lib/lens.ts';
import { scienceArticle, scienceSections } from '#lib/server/editorial.ts';
import { glossary, lensTerms } from '#lib/server/glossary.ts';
import { release } from '#lib/server/release.ts';
import { resolveRef, type Ref } from '#lib/server/refs.ts';
import { lens as words } from '#lib/strings/lens.ts';
import { toldStory } from '../stories/views.server.ts';

const firstSentence = (of: string) => of.match(/^.*?[.!?](?=\s|$)/s)?.[0] ?? of;

// A planned article, or a piece a release withholds, has no page to lead to.
function withheld({ kind, id }: Ref): boolean {
	if (kind === 'story') return !toldStory(id);
	const article = kind === 'science-article' ? scienceArticle(id) : undefined;
	return !!article && (article.state !== 'full' || (release && !article.reviewed));
}

export function lensNotes(): LensNote[] {
	const terms = new Map(glossary().map((term) => [term.id, term]));
	const notes = new Map<string, LensNote>();

	function said(ref: Ref, label: string, definition: string) {
		if (ref.kind === 'science-article') {
			return { line: scienceArticle(ref.id)?.line, link: words.readArticle(label) };
		}
		if (ref.kind === 'science-section') {
			const section = scienceSections().find((found) => found.id === ref.id);
			return { line: section?.line, link: words.readSection(label) };
		}
		if (ref.kind === 'term') {
			return { line: firstSentence(terms.get(ref.id)!.d), link: words.inGlossary };
		}
		return { line: firstSentence(definition), link: label };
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
		const { line, link } = said(ref, label, found.d);
		if (!line) throw new Error(`lens: ${ref.kind}:${ref.id} has no line`);
		notes.set(term, { id: term, title: found.t, line, href, link, match: [...match] });
	}
	return [...notes.values()];
}
