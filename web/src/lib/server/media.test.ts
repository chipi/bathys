import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fixtureContent, removeCopies } from '../../../tests/fixtures/content-copy';
import { graphic, picture } from './media';

afterEach(removeCopies);

describe('media', () => {
	it('gives an address only where the file is there', () => {
		const root = fixtureContent();
		vi.stubEnv('BATHYS_MEDIA_DIR', join(root, '_media'));
		expect(picture('reef-photo')).toMatchObject({ title: 'A reef', src: null });

		mkdirSync(join(root, '_media', 'img', 'graphics'), { recursive: true });
		writeFileSync(join(root, '_media', 'img', 'graphics', 'plate-fish.png'), '');
		expect(graphic('plate-fish')?.src).toBe('/media/img/graphics/plate-fish.png');
	});

	it('knows nothing of an id it has no record for', () => {
		fixtureContent();
		expect(picture('plate-fish')).toBeUndefined();
		expect(graphic('constructor')).toBeUndefined();
	});

	it('is empty when there are no files', () => {
		fixtureContent({ empty: true });
		expect(picture('reef-photo')).toBeUndefined();
		expect(graphic('plate-fish')).toBeUndefined();
	});
});
