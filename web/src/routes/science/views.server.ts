import { articleAddress, sectionAddress } from '#lib/address.ts';
import { served } from '#lib/components/atlas/routes.ts';
import { isDrawn } from '#lib/components/science/types.ts';
import type {
	Address,
	ArticleView,
	Figure,
	GlossaryLetter,
	Row,
	SectionView,
	Shot,
	TreeSection
} from '#lib/components/science/types.ts';
import {
	firstLesson,
	scienceArticle,
	scienceSections,
	type Part,
	type ScienceArticle,
	type ScienceSection
} from '#lib/server/editorial.ts';
import { files, inOneRead } from '#lib/server/files.ts';
import { figureCard, figureCards } from '#lib/server/interactive.ts';
import { glossary, glossarySources } from '#lib/server/glossary.ts';
import { creditOf, graphic, picture } from '#lib/server/media.ts';
import { release } from '#lib/server/release.ts';
import { resolveRef } from '#lib/server/refs.ts';
import { science as words } from '#lib/strings/science.ts';
import { lensNotes } from '../lens/list.server.ts';

// A release shows no title still to be written and no article without a recorded review.
function shown(article: ScienceArticle): boolean {
	return !release || (article.state === 'full' && !!article.reviewed);
}

function listed(section: ScienceSection): ScienceArticle[] {
	const found = section.articles.map((id) => {
		const article = scienceArticle(id);
		if (!article) throw new Error(`science-section/${section.id}: no file for ${id}`);
		return article;
	});
	return found.filter(shown);
}

export function fullArticles(): { section: string; article: string }[] {
	const all = (files().written.get('science-article') ?? new Map()) as Map<string, ScienceArticle>;
	return [...all.values()]
		.filter((a) => a.state === 'full' && shown(a))
		.map((a) => ({ section: a.section, article: a.id }));
}

function countOf(articles: ScienceArticle[]): string {
	return words.count(articles.length, articles.filter((a) => a.state === 'full').length);
}

export function scienceTree(): TreeSection[] {
	return scienceSections().map((section) => ({
		name: section.name,
		href: sectionAddress(section.id),
		opener: !!firstLesson(section),
		articles: listed(section).map(({ id, state, title }) => ({
			title,
			href: state === 'full' ? articleAddress(section.id, id) : null
		}))
	}));
}

// What the landing leads to beside its sections: the first lesson on light, the glossary by its
// letters, and each instrument. An instrument stands in a 101, which a release omits when unwritten.
export function landingLinks() {
	const sections = scienceSections();
	const light = sections.find((section) => section.tool === 'light');
	return {
		figures: figureCards(),
		start: light ? sectionAddress(light.id) : null,
		letters: glossaryLetters().map(({ letter }) => letter),
		instruments: sections.flatMap((section) =>
			section.tool && (firstLesson(section) || !release)
				? [{ href: sectionAddress(section.id), label: words[section.tool].title }]
				: []
		)
	};
}

export const glossaryLetters = (): GlossaryLetter[] => inOneRead(lettered);

function lettered(): GlossaryLetter[] {
	const terms = glossary();
	// A term is named as the glossary writes it: a rule that drops the capital cannot tell El Niño from an eddy.
	const names = new Map(terms.map((t) => [t.id, t.short ?? t.t]));
	const sources = new Map(glossarySources().map((source) => [source.id, source]));
	// What the Science Lens leads to for a term, where that is a page of Science.
	const explained = new Map(
		lensNotes()
			.filter(({ href }) => /^\/science\/[^#]+$/.test(href))
			.map(({ id, href, link }) => [id, { href, label: link }])
	);
	const letters = new Map<string, GlossaryLetter['terms']>();
	for (const term of [...terms].sort((a, b) => a.t.localeCompare(b.t, 'en'))) {
		const letter = term.t[0].toUpperCase();
		const see = (term.see ?? []).map((id) => {
			const name = names.get(id);
			if (!name) throw new Error(`glossary/${term.id}: no term ${id}`);
			return name;
		});
		const cited = (term.sources ?? []).map((id) => {
			const source = sources.get(id);
			if (!source) throw new Error(`glossary/${term.id}: no source ${id}`);
			return { label: source.label, url: source.url };
		});
		if (!letters.has(letter)) letters.set(letter, []);
		letters.get(letter)!.push({
			id: term.id,
			t: term.t,
			d: term.d,
			see,
			seeIds: term.see ?? [],
			sources: cited,
			article: explained.get(term.id) ?? null
		});
	}
	return [...letters].map(([letter, found]) => ({ letter, terms: found }));
}

// Where an address into the former single page, `/science#{id}`, now leads.
export function formerAnchors(): Record<string, string> {
	return Object.fromEntries([
		...scienceSections().map((s) => [s.id, sectionAddress(s.id)]),
		...fullArticles().map((a) => [a.article, articleAddress(a.section, a.article)])
	]);
}

export function articleIndex() {
	return scienceSections().map((section) => ({
		name: section.name,
		href: sectionAddress(section.id),
		articles: listed(section).map(({ id, state, title, line }) => ({
			title,
			line: line ?? '',
			// Null for a planned science article, which has no page.
			href: state === 'full' ? articleAddress(section.id, id) : null
		}))
	}));
}

// A drawing or a photograph, by the list that holds the id. Only a photograph carries a credit line.
function frame(id: string): Shot {
	const drawn = graphic(id);
	const taken = picture(id);
	if (drawn && taken) throw new Error(`${id} is in graphics.json and in pictures.json`);
	if (drawn) return { src: drawn.src, own: true, ...(drawn.focal && { focal: drawn.focal }) };
	if (!taken) throw new Error(`no picture record ${id}`);
	const { src, focal, map } = taken;
	const credit = creditOf(taken);
	return { src, ...(credit && { credit }), ...(focal && { focal }), ...(map && { map }) };
}

function row(article: ScienceArticle): Row {
	const shot = article.hero && frame(article.hero.picture);
	return {
		title: article.title,
		line: article.line,
		href: article.state === 'full' ? articleAddress(article.section, article.id) : null,
		thumb: shot?.src ?? null,
		...(shot?.focal && { focal: shot.focal })
	};
}

function neighbour(section: ScienceSection | undefined): Address | null {
	return section ? { href: sectionAddress(section.id), label: section.name } : null;
}

export function sectionView(id: string): SectionView | undefined {
	const sections = scienceSections();
	const k = sections.findIndex((s) => s.id === id);
	const section = sections[k];
	if (!section) return undefined;
	const articles = listed(section);
	const subject = section.name.replace(/^Life: /, '').replace(/^The /, '');
	return {
		id: section.id,
		name: section.name,
		line: section.line,
		subject: subject[0].toUpperCase() + subject.slice(1),
		opener: firstLesson(section),
		tool: section.tool,
		count: countOf(articles),
		rows: articles.map(row),
		previous: neighbour(sections[k - 1]),
		next: neighbour(sections[k + 1])
	};
}

function figureOf(article: ScienceArticle, key: string | undefined): Figure | null {
	const found = key ? article.figs?.[key] : undefined;
	if (!found) return null;
	const { alt, caption, marks, keys } = found;
	if (isDrawn(key)) return { type: key, alt, caption };
	const shot = found.picture ? frame(found.picture) : { src: null };
	return { type: 'explainer', ...shot, alt, marks, keys, caption };
}

function partOf(article: ScienceArticle, part: Part) {
	return {
		h: part.h,
		ps: part.ps ?? [],
		quote: part.quote ?? null,
		quoteAfter: part.quoteAfter ?? null,
		list: part.list ?? null,
		table: part.cases ? { head: part.head ?? [], rows: part.cases, note: part.note } : null,
		figure: figureOf(article, part.fig),
		interactive: (part.interactive && figureCard(part.interactive)) || null
	};
}

function day(iso: string): string {
	return new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(
		new Date(`${iso}T00:00:00Z`)
	);
}

export function articleView(sectionId: string, id: string): ArticleView | undefined {
	const article = scienceArticle(id);
	if (article?.state !== 'full' || article.section !== sectionId || !shown(article)) {
		return undefined;
	}
	const section = scienceSections().find((s) => s.id === sectionId);
	if (!section) return undefined;

	const siblings = listed(section);
	const at = siblings.findIndex((a) => a.id === id);
	const written = (from: ScienceArticle[]): Address | null => {
		const found = from.find((a) => a.state === 'full');
		return found ? { href: articleAddress(found.section, found.id), label: found.title } : null;
	};

	const shot = article.hero && frame(article.hero.picture);

	return {
		address: articleAddress(section.id, article.id),
		title: article.title,
		line: article.line ?? '',
		section: { href: sectionAddress(section.id), label: section.name },
		hero: shot?.src
			? { ...shot, src: shot.src, alt: article.hero!.alt, caption: article.hero!.caption }
			: null,
		short: article.short ?? [],
		parts: (article.parts ?? []).map((part) => partOf(article, part)),
		live: article.live
			? {
					h: article.live.h,
					rows: article.live.rows.map((r) => r.label),
					links: article.live.links.map((ref) => {
						const { href, label } = resolveRef(ref);
						return { label, href: served(href) };
					}),
					note: article.live.note
				}
			: null,
		atlas: (article.relations ?? []).map((r) => {
			const { href, label } = resolveRef({ kind: r.to_kind, id: r.to_id, text: r.note });
			return { href, label };
		}),
		terms: (article.terms ?? []).map((term) => {
			const { href, label } = resolveRef({ kind: 'term', id: term });
			return { href, label: glossary().find((t) => t.id === term)?.short ?? label };
		}),
		more: (article.more ?? []).flatMap((other) => {
			const { href, label } = resolveRef({ kind: 'science-article', id: other });
			const next = scienceArticle(other)!;
			if (!shown(next)) return [];
			return { label, href: next.state === 'full' ? href : null };
		}),
		sources: (article.sources ?? []).map(({ label, url }) => ({ label, url })),
		reviewed: article.reviewed ? day(article.reviewed.on) : null,
		previous: written(siblings.slice(0, at).reverse()),
		next: written(siblings.slice(at + 1))
	};
}
