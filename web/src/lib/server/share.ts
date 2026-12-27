import { closeSync, existsSync, openSync, readSync } from 'node:fs';
import type { ShareImage } from '#lib/head.ts';
import { CARD, PICTURE_CARDS } from '../../../scripts/share-facts.mjs';
import { graphic, mediaFile, picture } from './media';

// A PNG with a transparent ground holds ink that is lost on the card's dark one.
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

// Whatever its licence: what another service shows is the card, with the credit drawn into it
// (RFC-020). scripts/share-cards.mjs makes it after the build, from the page that names it.
function shareable(id: string): Omit<ShareImage, 'alt'> | null {
	const found = picture(id) ?? graphic(id);
	if (!found?.src) return null;
	const file = mediaFile(found.file);
	if (!existsSync(file) || transparent(file)) return null;
	return { path: `${PICTURE_CARDS}${id}.jpg`, width: CARD.width, height: CARD.height };
}

/** The card of the first of a piece's own pictures that is there, or null: the site's card then. */
export function shareImage(alt: string, ...ids: (string | undefined)[]): ShareImage | null {
	for (const id of ids) {
		const found = id ? shareable(id) : null;
		if (found) return { ...found, alt };
	}
	return null;
}
