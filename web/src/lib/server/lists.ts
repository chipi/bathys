// The reading list and the watch list of Science, from lists.json: other people's work, in an order
// that goes from where a reader starts to where a reader goes furthest.
import { lists as words } from '#lib/strings/lists.ts';
import type { Source } from './content';
import { single } from './files';
import { picture } from './media';
import { resolveRef, type Ref } from './refs';

export const LIST_IDS = ['reading', 'watching'] as const;
export type ListId = (typeof LIST_IDS)[number];

export interface ListEntry {
	id: string;
	title: string;
	by: string;
	year?: number;
	since?: true;
	level?: 'all' | 'some' | 'study' | 'grown' | 'small';
	ages?: [number, number];
	language?: string;
	translation?: { language: string; title: string; year: number; by: string };
	about: string;
	url: string;
	link: string;
	access?: string;
	cover?: string;
	also?: { url: string; link: string };
	form?: 'poster' | 'still' | 'square';
	goes?: Ref[];
	sources: Source[];
}

export interface ListSection {
	id: string;
	title: string;
	line: string;
	entries: ListEntry[];
}

export interface Lists {
	reviewed: false | { on: string; file: string };
	reading: ListSection[];
	watching: ListSection[];
}

export const lists = (): Lists | undefined => single<Lists>('lists');

export const listSections = (id: ListId): ListSection[] => lists()?.[id] ?? [];

// What stands under an entry, in the order it is read: the years, the language, who it is for.
export function facts(entry: ListEntry): string[] {
	const { year, since, translation, language, ages, level } = entry;
	const years =
		translation && year
			? words.translated(year, translation)
			: year && (since ? words.since(year) : String(year));
	const reader = ages ? words.ages(ages[0], ages[1]) : level && words.level[level];
	return [years, translation ? undefined : language, reader].filter((one): one is string => !!one);
}

// The colours of the plain bindings that stand where there is no cover.
export const CLOTHS = 6;

const day = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

export function listView(id: ListId) {
	const found = lists();
	// Counted over the whole list, so that two bindings side by side never share a colour.
	let bound = 0;
	return {
		reviewed: found?.reviewed ? day.format(new Date(found.reviewed.on)) : null,
		sections: listSections(id).map(({ entries, ...section }) => ({
			...section,
			entries: entries.map((entry) => {
				const cover = (entry.cover && picture(entry.cover)?.src) || null;
				return {
					id: entry.id,
					title: entry.title,
					// Under a cover there is room for the title before its colon and the first maker.
					short: entry.title.split(':')[0],
					by: entry.by,
					maker: entry.by.split(',')[0],
					about: entry.about,
					url: entry.url,
					link: entry.link,
					access: entry.access,
					also: entry.also,
					form: entry.form ?? null,
					cover,
					cloth: cover ? null : bound++ % CLOTHS,
					facts: facts(entry),
					goes: (entry.goes ?? []).map((ref) => resolveRef(ref))
				};
			})
		}))
	};
}

export type ListView = ReturnType<typeof listView>;
