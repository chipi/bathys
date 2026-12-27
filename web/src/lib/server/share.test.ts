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

describe('which picture is offered to be shown elsewhere', () => {
	it.each(['PD', 'CC0-1.0'])('offers one under %s', (licence) => {
		taken(licence, licence);
		expect(shareImage('A reef', licence)).toEqual({ path: `/media/${licence}.png`, alt: 'A reef' });
	});

	it('offers our own picture under CC BY, and no other under it', () => {
		taken('ours', 'CC-BY-4.0', true);
		taken('theirs', 'CC-BY-4.0');
		expect(shareImage('x', 'ours')).not.toBeNull();
		expect(shareImage('x', 'theirs')).toBeNull();
	});

	it.each([
		'all-rights-reserved',
		'CC-BY-NC-4.0',
		'CC-BY-NC-SA-4.0',
		'CC-BY-SA-4.0',
		'CC-BY-2.0',
		'providers-terms'
	])('offers none under %s, the photographer’s own included', (licence) => {
		taken(licence, licence, true);
		expect(shareImage('x', licence)).toBeNull();
	});

	it('offers a drawing of ours, and none with a transparent ground', () => {
		made.graphics.solid = { file: 'solid.png' };
		made.graphics.clear = { file: 'clear.png' };
		writeFileSync(join(made.folder, 'solid.png'), plain);
		writeFileSync(join(made.folder, 'clear.png'), clear);
		expect(shareImage('x', 'solid')?.path).toBe('/media/solid.png');
		expect(shareImage('x', 'clear')).toBeNull();
	});

	it('takes the first of a piece’s pictures that may be offered, and none for no picture', () => {
		taken('closed', 'CC-BY-NC-4.0');
		taken('free', 'PD');
		expect(shareImage('x', 'closed', undefined, 'unknown', 'free')?.path).toBe('/media/free.png');
		expect(shareImage('x')).toBeNull();
	});
});
