import { afterEach, describe, expect, it } from 'vitest';
import { fixtureContent, removeCopies } from '../../../tests/fixtures/content-copy';
import { parseInline, resolveRef } from './refs';

afterEach(removeCopies);

describe('refs', () => {
	it.each([
		['place', 'test-reef', '/atlas/place/test-reef', 'Test Reef'],
		['science-section', 'light', '/science/light', 'Light'],
		['science-article', 'test-light', '/science/light/test-light', 'Light in the test sea'],
		['story', 'test-story', '/stories/test-story', 'A test story'],
		['feature-article', 'test-reef', '/atlas/place/test-reef/story', 'The Test Reef'],
		['term', 'gl-reef', '/science/glossary#gl-reef', 'Reef'],
		['view', 'pulse', '/pulse', 'Pulse']
	])('resolves %s:%s', (kind, id, href, label) => {
		fixtureContent();
		expect(resolveRef({ kind, id })).toEqual({ href, label, kind });
	});

	it('takes the words of the reference over the name', () => {
		fixtureContent();
		expect(resolveRef({ kind: 'place', id: 'test-reef', text: 'the reef' }).label).toBe('the reef');
	});

	it('throws where there is no record, and when there are no files', () => {
		fixtureContent();
		expect(() => resolveRef({ kind: 'story', id: 'none' })).toThrowError(
			'no record for story:none'
		);
		fixtureContent({ empty: true });
		expect(() => resolveRef({ kind: 'term', id: 'gl-reef' })).toThrowError('no record');
	});

	it('splits a paragraph at its links and markers', () => {
		expect(parseInline('At the [reef](place:test-reef), counted.{ev:count} Then.')).toEqual([
			{ type: 'text', text: 'At the ' },
			{ type: 'link', text: 'reef', ref: { kind: 'place', id: 'test-reef' } },
			{ type: 'text', text: ', counted.' },
			{ type: 'evidence', key: 'count' },
			{ type: 'text', text: ' Then.' }
		]);
		expect(() => parseInline('[x](pulse.html)')).toThrowError('is not kind:id');
	});
});
