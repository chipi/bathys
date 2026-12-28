import { existsSync } from 'node:fs';
import type { ShareImage } from '#lib/head.ts';
import { CARD, PICTURE_CARDS } from '../../../scripts/share-facts.mjs';
import { graphic, mediaFile, picture } from './media';

// Whatever its licence: what another service shows is the card, with the credit drawn into it
// (RFC-020). scripts/share-cards.mjs makes it after the build, from the page that names it.
function shareable(id: string): Omit<ShareImage, 'alt'> | null {
	const found = picture(id) ?? graphic(id);
	if (!found?.src) return null;
	const file = mediaFile(found.file);
	if (!existsSync(file)) return null;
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
