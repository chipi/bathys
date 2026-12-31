import { afterEach, describe, expect, it } from 'vitest';
import { fixtureContent, removeCopies } from '../../../tests/fixtures/content-copy';
import { cardsOf, getEntry, linksOf, listEntries } from './catalogue';

afterEach(removeCopies);

describe('catalogue', () => {
	it('lists and finds entries', () => {
		fixtureContent();
		expect(listEntries('asset').map((e) => e.id)).toEqual([
			'test-auv',
			'test-habitat',
			'test-house',
			'test-rov',
			'test-ship',
			'test-sub',
			'test-tow'
		]);
		expect(getEntry('place', 'test-reef')?.name).toBe('Test Reef');
		expect(getEntry('place', 'none')).toBeUndefined();
	});

	it('gives the links from an entry and to it, written pieces included', () => {
		fixtureContent();
		const { out, in: inward } = linksOf('place', 'test-reef');
		expect(out).toEqual([
			{
				relation: 'see_also',
				phrase: 'see also',
				kind: 'science-article',
				id: 'test-light',
				name: 'Light in the test sea',
				href: '/science/light/test-light'
			}
		]);
		expect(inward.map((l) => `${l.phrase} ${l.kind}/${l.id}`).sort()).toEqual([
			'explained in science-article/test-light',
			'home to species/test-fish',
			'read feature-article/test-reef',
			'visited by mission/test-cruise'
		]);
	});

	it('makes a card', () => {
		fixtureContent();
		expect(cardsOf('asset').filter((card) => card.id === 'test-sub')).toEqual([
			{
				kind: 'asset',
				id: 'test-sub',
				name: 'Test Sub',
				subkind: 'hov',
				type: 'Submersible',
				status: 'active',
				years: 'from 1990',
				curio: 'A curious sentence.',
				figures: [{ label: 'Depth', value: '20 m' }],
				operator: 'Test Institute',
				pic: null
			}
		]);
		expect(cardsOf('species').find((card) => card.id === 'test-fish')?.pic).toBe('plate-fish');
	});

	it('is empty when there are no files', () => {
		fixtureContent({ empty: true });
		expect(listEntries('species')).toEqual([]);
		expect(cardsOf('place')).toEqual([]);
		expect(linksOf('place', 'none')).toEqual({ out: [], in: [] });
	});
});
