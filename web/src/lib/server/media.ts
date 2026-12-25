import { existsSync } from 'node:fs';
import { join } from 'node:path';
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
	focal?: [number, number];
	own?: true;
}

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
	labels?: ([number, number, string, string] | [string, string])[];
	length_m?: number;
}

function found<T extends { file: string }>(
	name: 'pictures' | 'graphics',
	id: string
): (T & { src: string | null }) | undefined {
	const records = single<Record<string, T>>(name) ?? {};
	if (!Object.hasOwn(records, id)) return undefined;
	const record = records[id];
	// Most pictures are not in the repository, so a record can stand without its file.
	const folder = process.env.BATHYS_MEDIA_DIR || 'static/media';
	return { ...record, src: existsSync(join(folder, record.file)) ? `/media/${record.file}` : null };
}

export function picture(id: string): (Picture & { src: string | null }) | undefined {
	return found<Picture>('pictures', id);
}

export function graphic(id: string): (Graphic & { src: string | null }) | undefined {
	return found<Graphic>('graphics', id);
}
