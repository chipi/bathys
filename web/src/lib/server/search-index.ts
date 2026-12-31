// The search index of RFC-012, made from the same files as the pages: one record for every page a
// visitor can reach and for every glossary term, the words of each, and its passages.
import { createHash } from 'node:crypto';
import { building } from '$app/env';
import {
	articleAddress,
	entryAddress,
	featureAddress,
	modelAddress,
	modelApartAddress,
	modelBlueprintAddress,
	modelDiveAddress,
	modelHowAddress,
	modelSizeAddress,
	modelSourcesAddress,
	lineUpAddress,
	figureAddress,
	listAddress,
	sectionAddress,
	storyAddress,
	termAddress
} from '#lib/address.ts';
import { catalogueAddress, KINDS, type CatalogueKind } from '#lib/components/atlas/kinds.ts';
import { tokens } from '#lib/search/text.ts';
import type { Group, NamesFile, SearchRecord, WordsFile } from '#lib/search/types.ts';
import { about } from '#lib/strings/about.ts';
import { privacyFor } from '#lib/strings/privacy.ts';
import { NO_ENTRY } from '#lib/strings/todo.ts';
import { atlas } from '#lib/strings/atlas.ts';
import { data } from '#lib/strings/data.ts';
import { globe } from '#lib/strings/globe.ts';
import { home } from '#lib/strings/home.ts';
import { lists as listWords } from '#lib/strings/lists.ts';
import { model } from '#lib/strings/model.ts';
import { pulse } from '#lib/strings/pulse.ts';
import { ice as iceWords } from '#lib/strings/pulse-ice.ts';
import { reefs as reefWords } from '#lib/strings/pulse-reefs.ts';
import { slow as slowWords } from '#lib/strings/pulse-slow.ts';
import { watch as watchWords, watched } from '#lib/strings/watch.ts';
import { WATCH_IDS } from '#lib/watch/types.ts';
import { science } from '#lib/strings/science.ts';
import { shell } from '#lib/strings/shell.ts';
import { stories as storyWords } from '#lib/strings/stories.ts';
import { site as visitWords } from '#lib/strings/site.ts';
import { publishedSites, siteAddress, tourOf } from './sites';
import { entries as features } from '../../routes/atlas/[kind]/[id]/story/+page.server';
import { fullArticles, sectionView } from '../../routes/science/views.server';
import { load as sources } from '../../routes/data/+page.server';
import { sourcesLine } from '../../routes/data/snapshot.ts';
import { told } from '../../routes/stories/views.server';
import { listEntries, personOperators } from './catalogue';
import type { Entry } from './content';
import {
	featureArticle,
	firstLesson,
	scienceArticle,
	scienceSections,
	type Exhibit
} from './editorial';
import { files } from './files';
import { glossary } from './glossary';
import { LIST_IDS, listSections } from './lists';
import {
	apartModels,
	blueprintModels,
	divingModels,
	howModels,
	publishedModels,
	sizeModels,
	toldSteps
} from './models';
import { publishedFigures, type FigureFile } from './interactive';
import { dated, sentence } from '#lib/components/interactive/years.ts';
import { parseInline } from './refs';

export const WORD_FILES = 8;

export interface Document {
	g: Group;
	t: string;
	a?: string[];
	l: string;
	h: string;
	passages: string[];
}

export interface SearchIndex {
	names: string;
	// File name to content.
	words: Map<string, string>;
	passages: Map<string, string>;
}

// A paragraph as a reader sees it: a link by its words, no evidence marker.
function plain(text: string): string {
	return parseInline(text)
		.map((segment) => (segment.type === 'evidence' ? '' : segment.text))
		.join('')
		.replace(/\s+([.,;:!?])/g, '$1')
		.trim();
}

function text(...parts: (string | undefined | null)[]): string[] {
	return [...new Set(parts.flatMap((part) => (part ? plain(part) || [] : [])))];
}

const firstSentence = (of: string) => of.match(/^.*?[.!?](?=\s|$)/s)?.[0] ?? of;

type Full = Entry & {
	short?: string;
	about?: string[];
	why?: string;
	sensitive?: string;
	where?: string;
	no_operator?: string;
	end_year_unknown?: { reason: string };
	no_position?: string;
	scientific_name?: { value: string };
	story?: { beats?: { when: string; title: string; text: string }[]; note?: string };
};

function entry(kind: CatalogueKind, found: Full): Document {
	const journey = kind === 'place' && (found.kind === 'migration' || found.kind === 'range');
	const scientific = found.scientific_name?.value;
	const aliases = [
		found.short !== found.name ? found.short : undefined,
		scientific,
		// The name without its authority.
		scientific?.replace(/\s*\(.*\)$/, '')
	].filter((alias) => alias !== undefined);
	// As the entry page chooses its prose.
	const prose = found.about ?? [found.why, found.sensitive];
	const facts = found.facts.map((fact) => `${fact.label}: ${fact.value}.`);
	return {
		g: journey ? 'journey' : kind,
		t: found.name,
		...(aliases.length && { a: [...new Set(aliases)] }),
		l: found.curio || firstSentence(found.lede),
		h: entryAddress(kind, found.id),
		passages: text(
			found.curio,
			found.lede === NO_ENTRY ? undefined : found.lede,
			...prose,
			found.no_operator,
			personOperators(found),
			found.end_year_unknown?.reason,
			found.no_position,
			[found.type, found.years].filter(Boolean).join(', '),
			facts.join(' '),
			found.where,
			scientific,
			...(found.story?.beats ?? []).map((beat) => `${beat.when}. ${beat.title}. ${beat.text}`),
			found.story?.note
		)
	};
}

const entryDocuments = () =>
	KINDS.flatMap(({ url, folder }) => listEntries(folder).map((found) => entry(url, found)));

function featureDocuments(): Document[] {
	// The route's own list of pages, so that a release leaves out what has none.
	return (features() as { id: string }[]).map(({ id }) => {
		const article = featureArticle(id)!;
		const place = listEntries('place').find((found) => found.id === id) as Full & { data?: string };
		return {
			g: 'feature',
			t: article.title,
			l: article.dek,
			h: featureAddress(id),
			passages: text(
				article.kicker,
				article.dek,
				...article.body.map((block) => {
					if (block.type === 'p' || block.type === 'h') return block.text;
					if (block.type === 'quote') return `${block.text} ${block.who}`;
					return undefined;
				}),
				place.data
			)
		};
	});
}

function exhibitText(exhibit: Exhibit | undefined): string[] {
	if (!exhibit) return [];
	const rows =
		exhibit.type === 'table'
			? [exhibit.head, ...exhibit.rows].map((row) => row.join(', '))
			: exhibit.type === 'bars' || exhibit.type === 'line'
				? [exhibit.rows.map((row) => row[0]).join(', ')]
				: [];
	return [exhibit.title, ...rows, exhibit.caption];
}

function storyDocuments(): Document[] {
	return told().map((story) => ({
		g: 'story',
		t: story.title,
		l: story.dek,
		h: storyAddress(story.id),
		passages: text(
			story.question,
			story.dek,
			...story.chapters.flatMap((chapter) => [
				chapter.h,
				...chapter.ps,
				chapter.note,
				...(chapter.verdicts ?? []).map((v) => `${v.idea} ${v.word}. ${v.scope}`),
				...exhibitText(chapter.exhibit),
				chapter.figure?.caption
			]),
			...Object.values(story.evidence).map(
				(note) => `${note.claim} ${note.observed}. ${note.source_text}.`
			)
		)
	}));
}

function sectionDocuments(): Document[] {
	return scienceSections().map((section) => ({
		g: 'science',
		t: section.name,
		l: section.line,
		h: sectionAddress(section.id),
		// The rows the section page lists, so a release leaves out what that page leaves out.
		passages: text(
			section.line,
			...(firstLesson(section) ?? []),
			...sectionView(section.id)!.rows.map((row) =>
				[row.title, row.line].filter(Boolean).join('. ')
			)
		)
	}));
}

function articleDocuments(): Document[] {
	return fullArticles().map(({ section, article: id }) => {
		const article = scienceArticle(id)!;
		return {
			g: 'science',
			t: article.title,
			l: article.line ?? '',
			h: articleAddress(section, id),
			passages: text(
				article.line,
				...(article.short ?? []),
				...(article.parts ?? []).flatMap((part) => [
					part.h,
					...(part.ps ?? []),
					...(part.list ?? []),
					part.quote?.join(' '),
					...(part.cases ? [part.head ?? [], ...part.cases].map((row) => row.join(', ')) : []),
					part.note,
					...(article.figs?.[part.fig ?? '']?.keys ?? []).map((key) => key.join(' '))
				]),
				article.live?.h,
				...(article.live?.rows ?? []).map((row) => row.label),
				article.live?.note
			)
		};
	});
}

// What a figure says, in the order it says it.
function figureText(figure: FigureFile): (string | undefined)[] {
	if (figure.type === 'map') {
		return figure.editions.flatMap((edition) => [
			`${edition.heading}.`,
			...edition.says.map((said) => dated(said.text, figure.to))
		]);
	}
	if (figure.type === 'years') {
		return figure.seas.flatMap((sea) => [
			`${sea.heading}.`,
			...sea.says.map((said) => sentence(said, undefined, figure.to))
		]);
	}
	if (figure.type === 'section') {
		return figure.stops.flatMap((stop) => [`${stop.title}.`, stop.text, stop.quote?.text]);
	}
	return [
		...figure.zones.flatMap((zone) => [zone.text, zone.note]),
		...figure.items.map((item) => `${item.name}: ${item.line}.`),
		...figure.facts.map((fact) => fact.text),
		...figure.floor.text
	];
}

function figureDocuments(): Document[] {
	return publishedFigures().map((figure) => ({
		g: 'science',
		t: figure.title,
		l: figure.line,
		h: figureAddress(figure.id),
		passages: text(figure.line, ...figure.intro, ...figureText(figure))
	}));
}

// "AUV (Autonomous Underwater Vehicle)" is asked for by either half; a one-word bracket only
// says which sense is meant.
function termAliases(name: string, short?: string): string[] {
	const [, head, inside] = name.match(/^(.*?)\s*\((.*)\)$/) ?? [];
	const found = [short, head, inside?.includes(' ') ? inside : undefined];
	return [...new Set(found.filter((alias) => alias !== undefined && alias !== name))] as string[];
}

function termDocuments(): Document[] {
	return glossary().map((term) => {
		const aliases = termAliases(term.t, term.short);
		return {
			g: 'term',
			t: term.t,
			...(aliases.length && { a: aliases }),
			l: firstSentence(term.d),
			h: termAddress(term.id),
			passages: text(term.d)
		};
	});
}

function listDocuments(): Document[] {
	return LIST_IDS.map((id) => ({
		g: 'page',
		t: listWords[id].name,
		l: 'Page',
		h: listAddress(id),
		passages: text(
			listWords[id].line,
			...listSections(id).flatMap((section) => [
				`${section.title}. ${section.line}`,
				...section.entries.map((entry) => `${entry.title}, ${entry.by}. ${entry.about}`)
			])
		)
	}));
}

const written = (sections: readonly { name: string; paragraphs: readonly string[] }[]) =>
	sections.flatMap((section) => [section.name, ...section.paragraphs]);

function modelDocuments(): Document[] {
	return publishedModels().map((found) => ({
		g: 'page',
		t: model.listName(found.full_name),
		l: model.trail,
		h: modelAddress(found.id),
		passages: text(found.line, found.disclosure.note, found.configuration)
	}));
}

function modelApartDocuments(): Document[] {
	return apartModels().map((found) => ({
		g: 'page',
		t: model.apart.listName(found.full_name),
		l: found.apart!.line,
		h: modelApartAddress(found.id),
		passages: text(found.apart!.note)
	}));
}

function modelHowDocuments(): Document[] {
	return howModels().map((found) => ({
		g: 'page',
		t: model.howView.listName(found.full_name),
		l: toldSteps(found).line,
		h: modelHowAddress(found.id),
		passages: text(
			...toldSteps(found).steps.flatMap((step) => [
				`${step.title}.`,
				...step.text.map((t) => t.text)
			])
		)
	}));
}

function modelBlueprintDocuments(): Document[] {
	return blueprintModels().map((found) => ({
		g: 'page',
		t: model.blueprintView.listName(found.full_name),
		l: found.blueprint!.line,
		h: modelBlueprintAddress(found.id),
		passages: text(found.blueprint!.note)
	}));
}

function modelSizeDocuments(): Document[] {
	return sizeModels().map((found) => ({
		g: 'page',
		t: model.sizeView.listName(found.full_name),
		l: found.size!.line,
		h: modelSizeAddress(found.id),
		passages: text(found.size!.note)
	}));
}

// Every page a reader can reach is in the search, so a model's sources are too, by their title.
function modelSourceDocuments(): Document[] {
	return publishedModels().map((found) => ({
		g: 'page',
		t: model.sourcesPage.listName(found.full_name),
		l: model.sources,
		h: modelSourcesAddress(found.id),
		passages: []
	}));
}

function diveDocuments(): Document[] {
	return divingModels().map(({ model: found }) => ({
		g: 'page',
		t: model.dive.listName(found.full_name),
		l: model.dive.tab,
		h: modelDiveAddress(found.id),
		passages: []
	}));
}

const tourWords = model.tour;

function visitDocuments(): Document[] {
	return publishedSites().map((found) => ({
		g: 'page',
		t: found.full_name,
		l: tourOf(found) ? tourWords.tab : visitWords.visit,
		h: siteAddress(found),
		passages: text(found.line, ...found.stops.map((stop) => stop.text))
	}));
}

// The pages that are no record's. An event's page is one shell for addresses that no record names.
function pageDocuments(): Document[] {
	const colophon = data.colophon;
	const made = [
		colophon.charts,
		colophon.diagrams,
		colophon.depth,
		colophon.font,
		colophon.code
	].flatMap((item) => [item.what, item.made]);
	const said = privacyFor({ errors: __BATHYS_ERRORS__, stats: !!__BATHYS_STATS_SITE__ });
	const pages: [string, string, (string | undefined)[]][] = [
		['/', 'Home', [home.headline, home.line]],
		['/globe', shell.nav.globe, [globe.about]],
		['/pulse', shell.nav.pulse, [pulse.orbit, pulse.line]],
		['/pulse/ice', iceWords.title, [iceWords.line]],
		['/pulse/reefs', reefWords.title, [reefWords.line]],
		['/pulse/slow-changes', slowWords.title, [slowWords.line]],
		['/stories', storyWords.name, [storyWords.line]],
		['/atlas', atlas.name, [atlas.line]],
		['/atlas/articles', atlas.articles.title, [atlas.articles.line]],
		...(publishedModels().length
			? [[lineUpAddress, model.lineUp.title, [model.lineUp.line]] as [string, string, string[]]]
			: []),
		...KINDS.map(({ url }): [string, string, string[]] => [
			catalogueAddress(url),
			atlas.kinds[url].name,
			[atlas.kinds[url].intro]
		]),
		['/science', science.name, [science.line]],
		['/science/glossary', science.glossary, [science.glossaryLine]],
		['/science/articles', science.index.title, [science.index.line]],
		['/data', data.pages.sources, [sourcesLine(sources().snapshot)]],
		['/data/watch', watchWords.name, [watchWords.line]],
		...WATCH_IDS.map((id): [string, string, string[]] => [
			`/data/watch/${id}`,
			watched[id].name,
			[watched[id].question, watched[id].line]
		]),
		['/credits', data.pages.credits, [data.credits.line, data.credits.endorsement]],
		['/colophon', data.pages.colophon, [colophon.line, colophon.summary, ...made]],
		['/library', data.pages.library, [data.library.line, data.library.original]],
		[
			'/about',
			data.pages.about,
			[about.line, ...written(about.sections), about.open.licences, about.open.photographs]
		],
		[
			'/privacy',
			data.pages.privacy,
			[said.line, ...written(said.sections), said.later ?? undefined]
		]
	];
	return pages.map(([h, t, parts]) => ({
		g: 'page',
		t,
		l: 'Page',
		h,
		passages: text(...parts)
	}));
}

export function documents(): Document[] {
	return [
		...entryDocuments(),
		...featureDocuments(),
		...modelDocuments(),
		...modelApartDocuments(),
		...modelSizeDocuments(),
		...modelBlueprintDocuments(),
		...modelHowDocuments(),
		...modelSourceDocuments(),
		...diveDocuments(),
		...visitDocuments(),
		...storyDocuments(),
		...sectionDocuments(),
		...articleDocuments(),
		...figureDocuments(),
		...termDocuments(),
		...listDocuments(),
		...pageDocuments()
	];
}

const hash = (content: string) => createHash('sha256').update(content).digest('hex').slice(0, 12);

// FNV-1a: the file a word is in depends on the whole word, not on how it begins.
function shard(word: string): number {
	let value = 0x811c9dc5;
	for (let i = 0; i < word.length; i++) {
		value = Math.imul(value ^ word.charCodeAt(i), 0x01000193) >>> 0;
	}
	return value % WORD_FILES;
}

export function indexOf(made: Document[]): SearchIndex {
	const passages = new Map<string, string>();
	const found = new Map<string, Map<number, number[]>>();
	const records: SearchRecord[] = made.map(({ passages: own, ...record }, id) => {
		const content = JSON.stringify(own);
		const file = `${hash(content)}.json`;
		passages.set(file, content);
		own.forEach((passage, at) => {
			for (const { word } of tokens(passage)) {
				let holders = found.get(word);
				if (!holders) found.set(word, (holders = new Map()));
				const held = holders.get(id);
				if (held) held.push(at);
				else holders.set(id, [at]);
			}
		});
		return { ...record, p: file };
	});

	const shards: WordsFile[] = Array.from({ length: WORD_FILES }, () => ({}));
	for (const word of [...found.keys()].sort()) {
		shards[shard(word)][word] = [...found.get(word)!].map(([id, at]) => [id, ...at]);
	}
	const words = new Map(
		shards.map((held, i) => {
			const content = JSON.stringify(held);
			return [`${i}-${hash(content)}.json`, content];
		})
	);
	const names: NamesFile = { records, words: [...words.keys()] };
	return { names: JSON.stringify(names), words, passages };
}

const perFiles = new WeakMap<object, SearchIndex>();
let built: SearchIndex | undefined;

// A build makes it once; the dev server again when a file under content/ changes.
export function searchIndex(): SearchIndex {
	if (building) return (built ??= indexOf(documents()));
	const source = files();
	let made = perFiles.get(source);
	if (!made) perFiles.set(source, (made = indexOf(documents())));
	return made;
}
