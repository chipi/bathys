import { expect, it } from 'vitest';
import { markLatin } from './latin.ts';

it.each([
	['Testus borealis', '*Testus borealis*'],
	['Testus borealis australis', '*Testus borealis australis*'],
	['Testus borealis Gray, 1844', '*Testus borealis* Gray, 1844'],
	['Testus borealis (J. E. Gray, 1849)', '*Testus borealis* (J. E. Gray, 1849)'],
	['Testus borealis van Soest, 1980', '*Testus borealis* van Soest, 1980'],
	['Testus sp. (species not determined)', '*Testus* sp. (species not determined)'],
	[
		'Testus borealis (Gray, 1849), long known as Probus borealis',
		'*Testus borealis* (Gray, 1849), long known as *Probus borealis*'
	]
])('sets only the Latin names of %s', (value, marked) => {
	expect(markLatin(value)).toBe(marked);
});
