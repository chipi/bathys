import { afterEach, describe, expect, it } from 'vitest';
import { fixtureContent, removeCopies } from '../../../tests/fixtures/content-copy';
import {
	featureArticle,
	featureArticles,
	ordering,
	scienceArticle,
	scienceSections,
	stories,
	story
} from './editorial';

afterEach(removeCopies);

describe('editorial', () => {
	it('reads the written pieces', () => {
		fixtureContent();
		expect(scienceSections().map((s) => s.id)).toEqual([
			'light',
			'test-pressure',
			'temperature',
			'test-sound'
		]);
		expect(scienceArticle('test-light')?.parts).toHaveLength(5);
		expect(scienceArticle('test-planned')?.state).toBe('planned');
		expect(stories().map((s) => s.id)).toEqual([
			'test-story',
			'draft-story',
			'test-bare-story',
			'test-line-story'
		]);
		expect(story('test-story')?.question).toBe('Why?');
		expect(featureArticle('test-reef')?.title).toBe('The Test Reef');
		expect(featureArticles().map((a) => a.id)).toEqual([
			'test-bay',
			'test-migration',
			'test-now',
			'test-range',
			'test-reef'
		]);
		expect(ordering()?.lead_story).toBe('test-story');
	});

	it('is empty when there are no files', () => {
		fixtureContent({ empty: true });
		expect([scienceSections(), stories(), featureArticles()]).toEqual([[], [], []]);
		expect(scienceArticle('none')).toBeUndefined();
		expect(story('none')).toBeUndefined();
		expect(featureArticle('none')).toBeUndefined();
		expect(ordering()).toBeUndefined();
	});
});
