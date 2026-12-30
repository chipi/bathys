import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Credit } from '#lib/components/feature/types.ts';
import type { Shot } from '#lib/components/science/types.ts';
import { data as words } from '#lib/strings/data.ts';
import { single } from './files';

export interface Picture {
	file: string;
	title: string;
	author_or_credit: string;
	licence: string;
	licence_id: string;
	source_page_url: string;
	licence_url?: string;
	caption?: string;
	alt?: string;
	map?: true;
	// A map drawn again for a phone: a second file of the same picture.
	narrow?: { file: string; alt?: string };
	chart?: true;
	focal?: [number, number];
	no_free_area?: boolean;
	own?: true;
}

// The record of the picture on Home's opening, and the terms under which a render of ours that shows
// others' data is held.
export const STILL = 'globe-still';
export const PROVIDERS_TERMS = 'providers-terms';
// A cover or poster of others, shown small beside a line about the work: not ours and not free.
export const IDENTIFICATION = 'identification-thumbnail';

export interface Graphic {
	file: string;
	aspect: number;
	style: string;
	date: string;
	tool: string;
	reference: { file: string; url?: string; licence?: string };
	name?: string;
	sci?: string;
	note?: string;
	focal?: [number, number];
	no_free_area?: boolean;
	labels?: ([number, number, string, string] | [string, string])[];
	length_m?: number;
}

export const mediaFile = (file: string): string =>
	join(process.env.BATHYS_MEDIA_DIR || 'static/media', file);

// Most pictures are not in the repository, so a record can stand without its file.
// Null where the file is not there.
export const sourceOf = (file: string): string | null =>
	existsSync(mediaFile(file)) ? `/media/${file}` : null;

const withSource = <T extends { file: string }>(record: T): T & { src: string | null } => ({
	...record,
	src: sourceOf(record.file)
});

// The one place a picture's terms are worded, so that every credit line says both halves of them.
export function pictureOf(record: Picture): Picture & { src: string | null } {
	const shown = withSource(record);
	return record.licence_id === 'all-rights-reserved'
		? { ...shown, licence: words.withPermission(shown.licence) }
		: shown;
}

export const graphicOf = (record: Graphic) => withSource(record);

// For many records at once, take the list and call the two above: outside a build every look at
// the list reads the content folder through, to see whether a file was edited.
function found<T extends { file: string }>(name: 'pictures' | 'graphics', id: string) {
	const records = single<Record<string, T>>(name) ?? {};
	return Object.hasOwn(records, id) ? records[id] : undefined;
}

export function picture(id: string): (Picture & { src: string | null }) | undefined {
	const record = found<Picture>('pictures', id);
	return record && pictureOf(record);
}

export function graphic(id: string): (Graphic & { src: string | null }) | undefined {
	const record = found<Graphic>('graphics', id);
	return record && graphicOf(record);
}

function from(url: string): string {
	return /wikimedia\.org/.test(url)
		? 'Wikimedia Commons'
		: url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
}

// The credit line under a picture of `pictures.json`, as `CreditLine.svelte` prints it.
export function creditOf(record: Picture): Credit | null {
	const { author_or_credit: author, licence, source_page_url: href } = record;
	return author ? { author, licence, href, from: from(href) } : null;
}

// A figure's picture: a drawing or a photograph, by the list that holds the id. Only a photograph
// carries a credit line.
export function shotOf(id: string): Shot {
	const drawn = graphic(id);
	const taken = picture(id);
	if (drawn && taken) throw new Error(`${id} is in graphics.json and in pictures.json`);
	if (drawn) return { src: drawn.src, own: true, ...(drawn.focal && { focal: drawn.focal }) };
	if (!taken) throw new Error(`no picture record ${id}`);
	const { src, focal, map, chart } = taken;
	const credit = creditOf(taken);
	return {
		src,
		...(credit && { credit }),
		...(focal && { focal }),
		...(map && { map }),
		...(chart && { chart })
	};
}
