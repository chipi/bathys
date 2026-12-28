import { storyAddress, viewAddress } from '#lib/address.ts';
import { served } from '#lib/components/atlas/routes.ts';
import type { ChapterView, Link, Note, Part } from '#lib/components/stories/types.ts';
import {
	ordering,
	scienceArticle,
	stories,
	story,
	type Story,
	type Verdict
} from '#lib/server/editorial.ts';
import { creditOf, graphic, picture } from '#lib/server/media.ts';
import { minutes } from '#lib/server/reading.ts';
import { parseInline, resolveRef, type Ref } from '#lib/server/refs.ts';
import { release } from '#lib/server/release.ts';
import { featureCards, newestCards } from '../atlas/articles/cards.server.ts';

// A release tells no story without a recorded review (D99).
export function told(): Story[] {
	return stories().filter((found) => !release || !!found.reviewed);
}

export function toldStory(id: string): Story | undefined {
	const found = story(id);
	return found && (!release || found.reviewed) ? found : undefined;
}

// A planned article has no page. A view's address comes from its id: `sources` has no record.
function link(ref: Ref): Link & { kind: string } {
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

function opening({ hero }: Story) {
	if (!hero) return undefined;
	const drawn = graphic(hero.picture);
	const taken = drawn ? undefined : picture(hero.picture);
	const src = (drawn ?? taken)?.src;
	return {
		src: src ?? null,
		alt: hero.alt,
		caption: hero.caption,
		page: taken?.source_page_url || undefined,
		credit: taken ? creditOf(taken) : null,
		own: !!drawn,
		focal: (drawn ?? taken)?.focal
	};
}

const WORDS: Verdict['word'][] = ['Holds', 'Weakened', 'Open', 'Not found', 'Ruled out'];

// How many of a story's verdicts say each word.
function tally({ chapters }: Story) {
	const said = chapters.flatMap((chapter) => chapter.verdicts ?? []).map(({ word }) => word);
	return WORDS.flatMap((word) => {
		const count = said.filter((other) => other === word).length;
		return count ? { word, count } : [];
	});
}

function collectionOf(id: string): string {
	const found = ordering()?.collections.find((collection) => collection.id === id);
	if (!found) throw new Error(`story collection '${id}' is not in order.json`);
	return found.title;
}

function card(found: Story) {
	return {
		id: found.id,
		href: storyAddress(found.id),
		title: found.title,
		question: found.question,
		dek: found.dek,
		collection: collectionOf(found.collection),
		chapters: found.chapters.length,
		sources: found.sources?.length ?? 0,
		published: found.published,
		minutes: minutes(found.chapters.flatMap(({ h, ps, note }) => [h, ...ps, note ?? ''])),
		tally: tally(found),
		picture: opening(found)
	};
}

// A card shows a picture only where its file is held.
function shown(found: ReturnType<typeof card>) {
	const { picture, ...rest } = found;
	return { ...rest, picture: picture?.src ? { ...picture, src: picture.src } : undefined };
}

// The lead first, then the newest; stories of one day keep the order file's order.
export function index() {
	const order = ordering();
	const listed = (order?.collections ?? []).flatMap((collection) => collection.stories);
	const ids = new Set([order?.lead_story ?? '', ...listed, ...told().map((found) => found.id)]);
	const [lead, ...rest] = [...ids].flatMap((id) => {
		const found = toldStory(id);
		return found ? [shown(card(found))] : [];
	});
	return {
		lead,
		more: rest.sort((a, b) => b.published.localeCompare(a.published)),
		features: newestCards(),
		total: featureCards().length,
		collections: (order?.collections ?? []).map(({ id, title, line, stories: held }) => ({
			id,
			title,
			line,
			count: held.filter((name) => toldStory(name)).length
		}))
	};
}

export function page(found: Story) {
	const sources = found.sources ?? [];
	const marked = new Set<string>();

	function parts(paragraph: string): Part[] {
		const out: Part[] = [];
		for (const segment of parseInline(paragraph)) {
			if (segment.type === 'text') {
				out.push(segment);
			} else if (segment.type === 'link') {
				const { kind, href } = link(segment.ref);
				out.push({ type: 'link', text: segment.text, kind, href });
			} else {
				const { key } = segment;
				if (!Object.hasOwn(found.evidence, key)) {
					throw new Error(`${found.id}: no evidence note '${key}'`);
				}
				// The marker sits against its sentence.
				const before = out.at(-1);
				if (before?.type === 'text') before.text = before.text.trimEnd();
				out.push({ type: 'evidence', key, first: !marked.has(key) });
				marked.add(key);
			}
		}
		return out;
	}

	const chapters: ChapterView[] = found.chapters.map(
		({ id, h, ps, note, verdicts = [], exhibit }) => ({
			id,
			h,
			ps: ps.map(parts),
			note,
			verdicts,
			exhibit
		})
	);

	const notes: Note[] = Object.entries(found.evidence).map(([key, note]) => ({
		key,
		claim: note.claim,
		observed: note.observed,
		sourceText: note.source_text,
		sources: note.sources.map((id) => {
			const source = sources.find((candidate) => candidate.id === id);
			if (!source) throw new Error(`${found.id}: evidence '${key}' names no source '${id}'`);
			return { id, label: source.label, url: source.url };
		})
	}));

	return {
		story: {
			...card(found),
			reviewedOn: found.reviewed ? found.reviewed.on : undefined
		},
		chapters,
		verdicts: chapters.flatMap((chapter) => chapter.verdicts),
		notes,
		follow: {
			atlas: found.follow.atlas.map(link),
			science: found.follow.science.map(link),
			data: found.follow.data.map(link)
		},
		sources: sources.map(({ id, label, url }) => ({ id, label, url }))
	};
}
