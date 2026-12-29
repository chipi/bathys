import { articleAddress, entryAddress, storyAddress } from '#lib/address.ts';
import { KINDS, type CatalogueKind } from '#lib/components/atlas/kinds.ts';
import type { HomeView, Piece } from '#lib/components/home/types.ts';
import { getEntry, listEntries } from '#lib/server/catalogue.ts';
import type { Entry, Relation } from '#lib/server/content.ts';
import { scienceSections, stories, type ScienceArticle } from '#lib/server/editorial.ts';
import { files } from '#lib/server/files.ts';
import { manifests } from '#lib/server/manifests.ts';
import { picture, STILL } from '#lib/server/media.ts';
import { release } from '#lib/server/release.ts';
import { atlas } from '#lib/strings/atlas.ts';
import { home as words } from '#lib/strings/home.ts';
import { shell } from '#lib/strings/shell.ts';
import { stories as storyWords } from '#lib/strings/stories.ts';
import type { PageServerLoad } from './$types';
import { load as sourcesPage } from './data/+page.server';

export const prerender = true;

// How many relations touch each record, from either end.
function links(): Map<string, number> {
	const found = new Map<string, number>();
	const add = (key: string) => found.set(key, (found.get(key) ?? 0) + 1);
	const { catalogue, written } = files();
	for (const [kind, documents] of [...catalogue, ...written]) {
		for (const document of documents.values()) {
			const { id, relations } = document as { id: string; relations?: Relation[] };
			for (const { to_kind, to_id } of relations ?? []) {
				add(`${kind}/${id}`);
				add(`${to_kind}/${to_id}`);
			}
		}
	}
	return found;
}

// The featured piece of a kind is its most linked one; a tie goes to the id that sorts first.
function mostLinked<T extends { id: string }>(
	degree: Map<string, number>,
	kind: string,
	found: T[]
): T | undefined {
	const of = (piece: T) => degree.get(`${kind}/${piece.id}`) ?? 0;
	return [...found].sort((a, b) => of(b) - of(a) || a.id.localeCompare(b.id, 'en'))[0];
}

function entryPiece(kind: CatalogueKind, id: string): Piece {
	const entry = getEntry(kind, id) as Entry & { scientific_name?: { value: string } };
	const status = entry.facts.find((fact) => fact.key === 'status')?.value;
	return {
		label: atlas.kinds[kind].one,
		title: entry.name,
		latin: entry.scientific_name?.value,
		meta: [entry.type, kind === 'species' ? status : entry.years].filter(Boolean).join(' · '),
		path: entryAddress(kind, id)
	};
}

export const load: PageServerLoad = (): HomeView => {
	const degree = links();
	const featured = (kind: CatalogueKind) => mostLinked(degree, kind, listEntries(kind));
	const [place, species, asset] = [featured('place'), featured('species'), featured('asset')];

	const told = stories().filter((story) => !release || story.reviewed);
	const articles = [
		...(files().written.get('science-article')?.values() ?? [])
	] as (ScienceArticle & {
		id: string;
	})[];
	const written = articles.filter((a) => a.state === 'full' && (!release || a.reviewed));
	const article = mostLinked(degree, 'science-article', written);
	const section = scienceSections().find((s) => s.id === article?.section);
	const sources = manifests().sources.length;
	const entries = KINDS.reduce((sum, { folder }) => sum + listEntries(folder).length, 0);

	const pieces: Piece[] = [];
	const lead = told[0];
	if (lead) {
		pieces.push({
			label: words.story,
			title: lead.title,
			meta: [
				storyWords.chapters(lead.chapters.length),
				storyWords.sourceCount(lead.sources?.length ?? 0)
			].join(' · '),
			path: storyAddress(lead.id)
		});
	}
	if (species) pieces.push(entryPiece('species', species.id));
	if (asset) pieces.push(entryPiece('asset', asset.id));
	if (article) {
		pieces.push({
			label: words.science,
			title: article.title,
			meta: section?.name ?? '',
			path: articleAddress(article.section, article.id)
		});
	}
	pieces.push({
		label: words.library,
		title: words.libraryTitle,
		meta: words.sources(sources),
		path: '/library'
	});

	const still = picture(STILL);

	return {
		...(still?.src && {
			still: { src: still.src, caption: still.caption ?? '', ...(still.alt && { alt: still.alt }) }
		}),
		cited: sourcesPage().snapshot.length > 0,
		suggestions: [
			...(place
				? [{ kind: 'place' as const, href: entryAddress('place', place.id), label: place.name }]
				: []),
			...(species
				? [
						{
							kind: 'species' as const,
							href: entryAddress('species', species.id),
							label: species.name
						}
					]
				: []),
			...(asset
				? [{ kind: 'asset' as const, href: entryAddress('asset', asset.id), label: asset.name }]
				: [])
		],
		pieces,
		ways: [
			{ path: '/globe', name: shell.nav.globe },
			{ path: '/pulse', name: shell.nav.pulse },
			{ path: '/stories', name: shell.nav.stories, count: words.stories(told.length) },
			{ path: '/atlas', name: shell.nav.atlas, count: words.entries(entries) },
			{ path: '/science', name: shell.nav.science, count: words.articles(written.length) },
			// No count: the build knows only the datasets a snapshot lists, and there may be none.
			{ path: '/data', name: shell.nav.data }
		]
	};
};
