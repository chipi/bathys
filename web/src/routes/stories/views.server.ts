import { figureCard } from '#lib/server/interactive.ts';
import { storyAddress } from '#lib/address.ts';
import type { ChapterView, Note, Part } from '#lib/components/stories/types.ts';
import { ordering, stories, story, type Story, type Verdict } from '#lib/server/editorial.ts';
import { inlineLink } from '#lib/server/inline-link.ts';
import { creditOf, graphic, picture, shotOf } from '#lib/server/media.ts';
import { minutes } from '#lib/server/reading.ts';
import { parseInline } from '#lib/server/refs.ts';
import { release } from '#lib/server/release.ts';
import { featureCards } from '../atlas/articles/cards.server.ts';

// A release tells no story without a recorded review (D99).
export function told(): Story[] {
	return stories().filter((found) => !release || !!found.reviewed);
}

export function toldStory(id: string): Story | undefined {
	const found = story(id);
	return found && (!release || found.reviewed) ? found : undefined;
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

// The front page: the lead the order file names and the two stories that ask to stand beside it, then a
// row for each collection in the order file's order. A story given no place falls in behind by date.
export function index() {
	const order = ordering();
	const collections = order?.collections ?? [];
	const listed = collections.flatMap((collection) => collection.stories);
	const place = (id: string) => (listed.indexOf(id) + 1 || listed.length + 1) - 1;
	const newest = told().sort(
		(a, b) => b.published.localeCompare(a.published) || place(a.id) - place(b.id)
	);
	const lead = toldStory(order?.lead_story ?? '') ?? newest[0];
	const named = newest.filter((found) => found.beside).sort((a, b) => a.beside! - b.beside!);
	const beside = [...new Set([...named, ...newest])]
		.filter((found) => found.id !== lead?.id)
		.slice(0, 2);
	const opened = new Set([lead, ...beside].map((found) => found?.id));
	const rest = newest.filter((found) => !opened.has(found.id));

	return {
		count: newest.length,
		lead: lead && shown(card(lead)),
		beside: beside.map((found) => shown(card(found))),
		rows: collections
			.filter((collection) => !collection.row)
			.flatMap(({ id, title, row_title, shape }) => {
				const joined = collections.filter((other) => other.id === id || other.row === id);
				const given = joined.flatMap((collection) => collection.stories);
				const at = (story: string) => (given.indexOf(story) + 1 || given.length + 1) - 1;
				const stories = rest
					.filter((found) => joined.some((collection) => collection.id === found.collection))
					.sort((a, b) => at(a.id) - at(b.id));
				if (!stories.length) return [];
				return {
					id,
					title: row_title ?? title,
					shape: shape ?? ('list' as const),
					stories: stories.map((found) => shown(card(found)))
				};
			}),
		total: featureCards().length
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
				const { kind, href } = inlineLink(segment.ref);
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
		({ id, h, ps, note, verdicts = [], figure, exhibit }) => ({
			id,
			h,
			ps: ps.map(parts),
			note,
			verdicts,
			figure: figure && {
				type: 'explainer' as const,
				...shotOf(figure.picture),
				alt: figure.alt,
				marks: [],
				keys: [],
				caption: figure.caption
			},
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
		figure: (found.interactive && figureCard(found.interactive)) || null,
		story: {
			...card(found),
			reviewedOn: found.reviewed ? found.reviewed.on : undefined
		},
		chapters,
		verdicts: chapters.flatMap((chapter) => chapter.verdicts),
		notes,
		follow: {
			atlas: found.follow.atlas.map(inlineLink),
			science: found.follow.science.map(inlineLink),
			data: found.follow.data.map(inlineLink)
		},
		sources: sources.map(({ id, label, url }) => ({ id, label, url }))
	};
}
