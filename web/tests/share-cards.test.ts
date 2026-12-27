import { describe, expect, it } from 'vitest';
import { atlas } from '../src/lib/strings/atlas';
import { cardJobs, creditLine } from '../scripts/share-cards.mjs';
import { DRAWN } from '../scripts/share-facts.mjs';

const SITE = 'https://example.org';
const GRAPHIC_CREDIT = `${DRAWN.author} · ${DRAWN.licence}`;
const taken = { file: 'img/reef.jpg', author_or_credit: 'A. Diver', licence: 'CC BY-SA 4.0' };
const records = { pictures: { reef: taken }, graphics: { plate: { file: 'img/plate.png' } } };
const page = (...images: string[]) => ({ images });
const jobs = (...pages: { images: string[] }[]) => cardJobs(pages, SITE, records, '/m', '/b');

describe('the credit drawn into a card', () => {
	it('is the author and the licence as the picture record gives them', () => {
		expect(creditLine(taken)).toBe('A. Diver · CC BY-SA 4.0');
		expect(creditLine({ ...taken, licence: 'All rights reserved' })).toBe(
			'A. Diver · All rights reserved'
		);
	});

	it('is the author alone for a render whose terms are a sentence', () => {
		expect(creditLine({ ...taken, licence_id: 'providers-terms' })).toBe('A. Diver');
	});

	it('is, for a drawing of ours, the line its pages print', () => {
		expect(creditLine(records.graphics.plate)).toBe(GRAPHIC_CREDIT);
		// Its record holds a licence and no author.
		expect(creditLine({ file: 'img/plate.png', licence: 'CC BY 4.0' })).toBe(GRAPHIC_CREDIT);
		expect(GRAPHIC_CREDIT).toBe(atlas.panel.ownCredit);
	});
});

describe('the cards a build must make', () => {
	it('is one for each picture that a page names, however many pages name it', () => {
		const named = page(`${SITE}/share/p/reef.jpg`);
		expect(jobs(named, named, page(`${SITE}/share/p/plate.jpg`))).toEqual([
			{ source: '/m/img/reef.jpg', to: '/b/share/p/reef.jpg', credit: 'A. Diver · CC BY-SA 4.0' },
			{ source: '/m/img/plate.png', to: '/b/share/p/plate.jpg', credit: GRAPHIC_CREDIT }
		]);
	});

	it('is none for the site’s card, and a page naming an unknown picture fails the build', () => {
		expect(jobs(page(`${SITE}/share/default.png`), page())).toEqual([]);
		expect(() => jobs(page(`${SITE}/share/p/gone.jpg`))).toThrow('gone');
	});
});
