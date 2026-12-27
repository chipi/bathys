import { closeSync, existsSync, openSync, readSync, statSync } from 'node:fs';
import type { ShareImage } from '#lib/head.ts';
import { rung, sizes } from '#lib/pictures.ts';
import { graphic, mediaFile, picture, type Picture } from './media';

// Another service fetches a share picture, keeps it and shows it again, cut to its own shape and
// without the credit line. Only a picture whose terms allow that is offered (RFC-020).
const FREE = new Set(['PD', 'CC0-1.0']);
const offered = (record: Picture) =>
	FREE.has(record.licence_id) || (!!record.own && record.licence_id === 'CC-BY-4.0');

// Every service reads JPEG and PNG; above this the stored WebP copy is offered in its place.
const LARGEST = 1_000_000;

// A PNG with a transparent ground is laid on whatever colour a service likes, ink and all.
function transparent(file: string): boolean {
	const head = Buffer.alloc(26);
	const open = openSync(file, 'r');
	try {
		readSync(open, head, 0, head.length, 0);
	} finally {
		closeSync(open);
	}
	return head.toString('latin1', 1, 4) === 'PNG' && (head[25] === 4 || head[25] === 6);
}

function shareable(id: string): Omit<ShareImage, 'alt'> | null {
	const taken = picture(id);
	const found = taken ?? graphic(id);
	if (!found?.src || (taken && !offered(taken))) return null;
	const file = mediaFile(found.file);
	if (!existsSync(file) || transparent(file)) return null;
	const [width, height] = Object.hasOwn(sizes, found.src) ? sizes[found.src] : [];
	if (/\.(jpe?g|png)$/i.test(found.file) && statSync(file).size <= LARGEST) {
		return { path: encodeURI(found.src), ...(width && { width, height }) };
	}
	const copy = rung(found.src, 1200);
	const across = Number(copy.match(/\.(\d+)\.webp$/)?.[1]);
	if (!across) return { path: encodeURI(found.src) };
	return {
		path: copy,
		width: across,
		height: Math.max(1, Math.round((height! * across) / width!))
	};
}

/** The first of a piece's own pictures that may be offered, or null: the page then has the card. */
export function shareImage(alt: string, ...ids: (string | undefined)[]): ShareImage | null {
	for (const id of ids) {
		const found = id ? shareable(id) : null;
		if (found) return { ...found, alt };
	}
	return null;
}
