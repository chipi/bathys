import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { png } from '../../../scripts/png.mjs';
import { shareImage } from './share';

// Records of our own: the rule is about a licence and a file, not about either body of content.
const made = vi.hoisted(() => ({
	pictures: {} as Record<string, { file: string; licence_id: string; own?: true }>,
	graphics: {} as Record<string, { file: string }>,
	folder: ''
}));
vi.mock('./media', () => {
	const found = (records: Record<string, { file: string }>, id: string) =>
		records[id] && { ...records[id], src: `/media/${records[id].file}` };
	return {
		picture: (id: string) => found(made.pictures, id),
		graphic: (id: string) => found(made.graphics, id),
		mediaFile: (file: string) => join(made.folder, file)
	};
});

made.folder = mkdtempSync(join(tmpdir(), 'share-pictures-'));
afterAll(() => rmSync(made.folder, { recursive: true }));

const plain = png(2, 2, Buffer.alloc(12));
// The same file, its header saying that it holds a transparent ground.
const clear = Buffer.from(plain);
clear[25] = 6;

function taken(id: string, licence_id: string, own?: true) {
	made.pictures[id] = { file: `${id}.png`, licence_id, ...(own && { own }) };
	writeFileSync(join(made.folder, `${id}.png`), plain);
}

const card = (id: string) => ({ path: `/share/p/${id}.jpg`, width: 1200, height: 630 });

describe('which picture is offered to be shown elsewhere', () => {
	// The card carries the credit (RFC-020), so no licence keeps a picture off it.
	it.each([
		'PD',
		'CC0-1.0',
		'CC-BY-4.0',
		'CC-BY-2.0',
		'CC-BY-SA-4.0',
		'CC-BY-NC-4.0',
		'CC-BY-NC-SA-4.0',
		'all-rights-reserved',
		'providers-terms'
	])('offers the card of one under %s', (licence) => {
		taken(licence, licence);
		expect(shareImage('A reef', licence)).toEqual({ ...card(licence), alt: 'A reef' });
	});

	it('offers the photographer’s own picture, whatever its terms', () => {
		taken('mine', 'all-rights-reserved', true);
		expect(shareImage('x', 'mine')?.path).toBe(card('mine').path);
	});

	it('offers a drawing of ours, on a transparent ground too', () => {
		made.graphics.solid = { file: 'solid.png' };
		made.graphics.clear = { file: 'clear.png' };
		writeFileSync(join(made.folder, 'solid.png'), plain);
		writeFileSync(join(made.folder, 'clear.png'), clear);
		expect(shareImage('x', 'solid')?.path).toBe(card('solid').path);
		expect(shareImage('x', 'clear')?.path).toBe(card('clear').path);
	});

	it('takes the first of a piece’s pictures whose file is there, and none for no picture', () => {
		made.pictures.gone = { file: 'gone.png', licence_id: 'PD' };
		taken('there', 'CC-BY-NC-4.0');
		expect(shareImage('x', 'gone', undefined, 'unknown', 'there')?.path).toBe(card('there').path);
		expect(shareImage('x')).toBeNull();
	});
});
