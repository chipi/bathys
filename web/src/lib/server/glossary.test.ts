import { afterEach, describe, expect, it } from 'vitest';
import { fixtureContent, removeCopies } from '../../../tests/fixtures/content-copy';
import { glossary, lensTerms } from './glossary';

afterEach(removeCopies);

describe('glossary', () => {
	it('reads the terms and the Lens words', () => {
		fixtureContent();
		expect(glossary().map((t) => t.id)).toEqual([
			'gl-reef',
			'gl-coral',
			'gl-eddy',
			'gl-test-heatwave',
			'gl-kelp',
			'gl-buoy'
		]);
		expect(lensTerms()[0]).toMatchObject({ term: 'gl-reef', match: ['reefs?'] });
	});

	it('is empty when there are no files', () => {
		fixtureContent({ empty: true });
		expect([glossary(), lensTerms()]).toEqual([[], []]);
	});
});
