import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Credit } from '#lib/components/feature/types.ts';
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
	focal?: [number, number];
	no_free_area?: boolean;
	own?: true;
}

// The record of the picture on Home's opening, and the terms under which a render of ours that shows
// others' data is held.
export const STILL = 'globe-still';
export const PROVIDERS_TERMS = 'providers-terms';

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

function found<T extends { file: string }>(
	name: 'pictures' | 'graphics',
	id: string
): (T & { src: string | null }) | undefined {
	const records = single<Record<string, T>>(name) ?? {};
	if (!Object.hasOwn(records, id)) return undefined;
	const record = records[id];
	// Most pictures are not in the repository, so a record can stand without its file.
	return { ...record, src: existsSync(mediaFile(record.file)) ? `/media/${record.file}` : null };
}

// The one place a picture's terms are worded, so that every credit line says both halves of them.
export function picture(id: string): (Picture & { src: string | null }) | undefined {
	const record = found<Picture>('pictures', id);
	return record?.licence_id === 'all-rights-reserved'
		? { ...record, licence: words.withPermission(record.licence) }
		: record;
}

export function graphic(id: string): (Graphic & { src: string | null }) | undefined {
	return found<Graphic>('graphics', id);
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
