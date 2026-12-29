import { describe, expect, it } from 'vitest';
import { firstSentence } from './sentence.ts';

describe('the first sentence of a caption', () => {
	it('ends at the first full stop that ends a sentence', () => {
		expect(firstSentence('Down at 13:06 by Piccard. A cloud rose.')).toBe(
			'Down at 13:06 by Piccard.'
		);
	});

	it('is not ended by an initial, a title or a figure', () => {
		expect(firstSentence('J. Piccard watched. Walsh called.')).toBe('J. Piccard watched.');
		expect(firstSentence('Lt. Don Walsh read about 3.5 feet. More.')).toBe(
			'Lt. Don Walsh read about 3.5 feet.'
		);
	});

	it('keeps a text of one sentence, or of none, whole', () => {
		expect(firstSentence('The depth finder picks up the floor')).toBe(
			'The depth finder picks up the floor'
		);
		expect(firstSentence('One only.')).toBe('One only.');
	});
});
