// Under which heading a shown picture stands on Credits. The Colophon counts its illustrations by
// the same rule.
import { data as words } from '#lib/strings/data.ts';
import type { Shown } from './manifests';
import { IDENTIFICATION, PROVIDERS_TERMS, type Graphic, type Picture } from './media';

export const ILLUSTRATIONS = 'bathys-illustrations';

const text = words.credits;

// Reused material by where it came from; what is Bathys's own stands apart, last.
export function sourceOf(shown: Shown): { id: string; name: string; rank: number; host?: string } {
	const url = shown.from === 'pictures' ? (shown.record as Picture).source_page_url : '';
	// Covers and posters stand apart from what is reused under a licence.
	if ((shown.record as Partial<Picture>).licence_id === IDENTIFICATION) {
		return { id: 'covers', name: text.covers, rank: 3 };
	}
	if ((shown.record as Partial<Picture>).licence_id === PROVIDERS_TERMS) {
		return { id: 'bathys-renders', name: text.renders, rank: 2 };
	}
	// A map is drawn by code from data: it is no generated illustration, which the Colophon counts.
	if ((shown.record as Partial<Picture>).map)
		return { id: 'bathys-maps', name: text.maps, rank: 2 };
	// So is a chart of a measured record.
	if ((shown.record as Partial<Picture>).chart) {
		return { id: 'bathys-charts', name: text.charts, rank: 2 };
	}
	// A craft model's still is a render, not a generated illustration.
	if (shown.still) {
		return { id: 'bathys-model-renders', name: text.modelRenders, rank: 2 };
	}
	// What code drew from something of ours is no generated illustration either.
	if (shown.from === 'graphics' && (shown.record as Graphic).tool === 'drawn-by-code') {
		return { id: 'bathys-drawn', name: text.drawnByCode, rank: 2 };
	}
	if (!url) return { id: ILLUSTRATIONS, name: text.illustrations, rank: 2 };
	const host = new URL(url).host;
	if (shown.own) return { id: 'our-photographs', name: text.photographs, rank: 1, host };
	const name = host === 'commons.wikimedia.org' ? text.commons : host.replace(/^www\./, '');
	return { id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, rank: 0, host };
}
