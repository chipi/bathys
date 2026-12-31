import { describe, expect, it } from 'vitest';
import { measureOf } from './line-up.ts';

describe('a measure beside its number', () => {
	it('takes a trailing "about" to the front', () => {
		expect(measureOf('tall, about (another sheet says 2 m)')).toEqual({
			measure: 'tall (another sheet says 2 m)',
			about: true
		});
		expect(measureOf('long, about')).toEqual({ measure: 'long', about: true });
	});

	it('leaves the rest as written', () => {
		expect(measureOf('across, judged by eye')).toEqual({ measure: 'across, judged by eye' });
		expect(measureOf('long')).toEqual({ measure: 'long' });
	});
});
