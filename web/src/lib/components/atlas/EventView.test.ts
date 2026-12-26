import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { OceanEvent } from '#lib/api.ts';
import { record } from '../../../../tests/fixtures/ocean.ts';
import EventView from './EventView.svelte';

const open: OceanEvent = {
	id: 'mhw-1982-19990101-01',
	baseline: '1982-2011',
	kind: 'marine_heatwave',
	region_id: null,
	place_id: 'blue-whales',
	lon: -106.875,
	lat: -11.625,
	since: '1999-01-01',
	until: null,
	as_of: '1999-03-10',
	day_count: 69,
	severity_level: 3,
	status: 'detected',
	evidence_id: 5,
	state: 'current',
	counterpart_id: null,
	peak_anomaly: 1.234,
	peak_day: '1999-02-02',
	area_km2: 1234567.8,
	method_version: 'hobday2016-v1-draft',
	merged_into: null,
	split_from: null,
	evidence: [record(5, '1999-03-10', 'preliminary')]
};

const text = (change: Partial<OceanEvent> = {}) =>
	render(EventView, { props: { event: { ...open, ...change }, placeName: 'Blue whales' } })
		.body.replace(/<[^>]*>/g, ' ')
		.replace(/\s+/g, ' ');

describe('an event', () => {
	it('names its area, how long it has run and how large it was', () => {
		const shown = text();

		expect(shown).toContain('Strong heatwave area centred 11.6° S, 106.9° W');
		expect(shown).toContain('Blue whales');
		expect(shown).toContain('Since 1 Jan 1999');
		expect(shown).toContain('Still going on 10 Mar 1999');
		expect(shown).toContain('Days 69');
		expect(shown).toContain('1,235,000 km²');
		expect(shown).toContain('severe');
		expect(shown).toContain('+1.2 °C above the 1982–2011 average');
		expect(shown).toContain('2 Feb 1999');
		expect(shown).toContain('current');
		expect(shown).toContain('preliminary');
	});

	it('gives the last day of one that ended', () => {
		const shown = text({ until: '1999-02-20', day_count: 51 });

		expect(shown).toContain('Last day 20 Feb 1999');
		expect(shown).not.toContain('Still going');
	});

	it('shows no figure without its evidence record', () => {
		expect(text({ evidence: [] })).not.toMatch(/km²|°C/);
	});
});
