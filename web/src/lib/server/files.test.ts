import { afterEach, describe, expect, it, vi } from 'vitest';
import { edit, fixtureContent, removeCopies } from '../../../tests/fixtures/content-copy';
import { inOneRead, single } from './files';

vi.mock('$app/env', () => ({ building: false }));
afterEach(removeCopies);

describe('one read of the content', () => {
	it('holds for the work it wraps, and an edited file shows after it', () => {
		const root = fixtureContent();
		const terms = () => single<{ terms: { t: string }[] }>('glossary')!.terms;
		const before = terms()[0].t;

		inOneRead(() => {
			edit(root, 'glossary.json', (document) => {
				(document as unknown as { terms: { t: string }[] }).terms[0].t = 'Edited';
			});
			expect(terms()[0].t).toBe(before);
		});

		expect(terms()[0].t).toBe('Edited');
	});

	it('is let go when the work throws', () => {
		const root = fixtureContent();
		expect(() =>
			inOneRead(() => {
				throw new Error('stop');
			})
		).toThrow('stop');
		edit(root, 'glossary.json', (document) => {
			(document as unknown as { terms: { t: string }[] }).terms[0].t = 'Edited';
		});

		expect(single<{ terms: { t: string }[] }>('glossary')!.terms[0].t).toBe('Edited');
	});
});
