import { describe, expect, it } from 'vitest';
import { globe } from '#lib/strings/index.ts';
import { HOME_ALTITUDE_KM, HOME_VIEW, VIEWS, altitudeText, zoomedHeight } from './views.ts';

describe('the six views', () => {
	it('faces the six sides of the mock-up, each with a name', () => {
		expect(VIEWS.map((v) => [globe.views[v.id], v.lon, v.lat])).toEqual([
			['Atlantic', -35, 25],
			['Americas', -95, 12],
			['North Pacific', -140, 40],
			['South Pacific', -145, -40],
			['Indo-Pacific', 115, 5],
			['Africa', 25, -25]
		]);
		expect(HOME_VIEW).toBe('atlantic');
	});
});

describe('the height above the sea', () => {
	it('is written as a reader says it', () => {
		expect(altitudeText(HOME_ALTITUDE_KM)).toBe('11,800 km');
		expect(altitudeText(5861)).toBe('5,900 km');
		expect(altitudeText(364.4)).toBe('364 km');
		expect(altitudeText(9.96)).toBe('10 km');
		expect(altitudeText(2.54)).toBe('2.5 km');
		expect(altitudeText(0.804)).toBe('800 m');
	});

	it('is halved by zooming in once, and stays between its limits', () => {
		expect(zoomedHeight(8000, 2)).toBe(4000);
		expect(zoomedHeight(8000, 0.5)).toBe(16000);
		expect(zoomedHeight(3, 4)).toBe(2);
		expect(zoomedHeight(20000, 0.5)).toBe(25000);
	});
});
