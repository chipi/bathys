import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { eventAddress } from '#lib/address.ts';
import type { OceanEvent, OceanEvents } from '#lib/api.ts';
import StrongAreas from '#lib/components/pulse/StrongAreas.svelte';
import { record } from '../../../../tests/fixtures/ocean.ts';
import { counterpartAddress, namedBaseline } from './event-baseline.ts';
import EventView from './EventView.svelte';

const early: OceanEvent = {
	id: 'mhw-1982-19990101-01',
	baseline: '1982-2011',
	kind: 'marine_heatwave',
	region_id: null,
	region_name: 'tropical Pacific Ocean, east',
	place_id: null,
	lon: -106.875,
	lat: -11.625,
	since: '1999-01-01',
	until: '1999-02-20',
	as_of: '1999-02-20',
	day_count: 51,
	severity_level: 3,
	status: 'detected',
	evidence_id: 5,
	state: 'current',
	counterpart_id: 'mhw-1991-19990105-02',
	peak_anomaly: 1.234,
	peak_day: '1999-02-02',
	area_km2: 1234567.8,
	method_version: 'hobday2016-v1-draft',
	merged_into: null,
	split_from: null,
	evidence: [record(5, '1999-02-20')]
};
const late: OceanEvent = {
	...early,
	id: 'mhw-1991-19990105-02',
	baseline: '1991-2020',
	counterpart_id: 'mhw-1982-19990101-01'
};

const view = (event: OceanEvent, chosen: '1982-2011' | '1991-2020' | null = null) => {
	const body = render(EventView, { props: { event, chosen } }).body;
	const links = [...body.matchAll(/<a[^>]*>/g)].map(([tag]) => ({
		href: tag.match(/href="([^"]*)"/)![1],
		pressed: tag.includes('aria-current="true"'),
		reload: tag.includes('data-sveltekit-reload')
	}));
	return { body, links, text: body.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ') };
};

describe("an event's baseline in the address", () => {
	it('is named only where the address names one of the two', () => {
		expect(namedBaseline('?baseline=1991-2020')).toBe('1991-2020');
		expect(namedBaseline('?baseline=1982-2011')).toBe('1982-2011');
		expect(namedBaseline('')).toBeNull();
		expect(namedBaseline('?baseline=2001-2030')).toBeNull();
	});

	it('is left out of a link for the default', () => {
		expect(eventAddress('a')).toBe('/atlas/event/a');
		expect(eventAddress('a', '1982-2011')).toBe('/atlas/event/a');
		expect(eventAddress('a', '1991-2020')).toBe('/atlas/event/a?baseline=1991-2020');
	});

	it('leads from an event to its counterpart when it names the other baseline', () => {
		expect(counterpartAddress(early, '1991-2020')).toBe(
			'/atlas/event/mhw-1991-19990105-02?baseline=1991-2020'
		);
		expect(counterpartAddress(late, '1982-2011')).toBe('/atlas/event/mhw-1982-19990101-01');
		expect(counterpartAddress(early, null)).toBeNull();
		expect(counterpartAddress(late, null)).toBeNull();
		expect(counterpartAddress(early, '1982-2011')).toBeNull();
		expect(counterpartAddress({ ...early, counterpart_id: null }, '1991-2020')).toBeNull();
	});
});

describe("the switch on an event's page", () => {
	it('presses 1982–2011 for an event of it and leads to the counterpart', () => {
		const { links, text, body } = view(early);

		expect(body).toContain('aria-label="Measured against"');
		expect(links).toContainEqual({
			href: '/atlas/event/mhw-1982-19990101-01',
			pressed: true,
			reload: true
		});
		expect(links).toContainEqual({
			href: '/atlas/event/mhw-1991-19990105-02?baseline=1991-2020',
			pressed: false,
			reload: true
		});
		expect(links[0].href).toBe('/pulse');
		expect(text).toContain('above the 1982–2011 average');
	});

	it('presses 1991–2020 for an event of it, names it and keeps it on the way back', () => {
		const { links, text } = view(late, '1991-2020');

		expect(links).toContainEqual({
			href: '/atlas/event/mhw-1991-19990105-02?baseline=1991-2020',
			pressed: true,
			reload: true
		});
		expect(links).toContainEqual({
			href: '/atlas/event/mhw-1982-19990101-01',
			pressed: false,
			reload: true
		});
		expect(links[0].href).toBe('/pulse?baseline=1991-2020');
		expect(text).toContain('above the 1991–2020 average');
	});

	it('is absent from an event no baseline applies to', () => {
		expect(view({ ...early, baseline: null }).body).not.toContain('Measured against');
	});

	it('says plainly that the other baseline has no such area, with the way back', () => {
		const { links, text } = view({ ...early, counterpart_id: null }, '1991-2020');

		expect(text).toContain(
			'No strong heatwave area in the tropical Pacific Ocean, east matches this one against the 1991–2020 average.'
		);
		expect(text).not.toMatch(/km²|°C|Since|Day by day/);
		expect(links).toContainEqual({
			href: '/atlas/event/mhw-1982-19990101-01',
			pressed: false,
			reload: true
		});
		expect(links).toContainEqual({
			href: '/atlas/event/mhw-1982-19990101-01?baseline=1991-2020',
			pressed: true,
			reload: true
		});
		expect(links[0].href).toBe('/pulse?baseline=1991-2020');
	});

	it('names the default in the address where only that shows there is none', () => {
		const alone = { ...late, counterpart_id: null };

		expect(view(alone).links.map((link) => link.href)).toContain(
			'/atlas/event/mhw-1991-19990105-02?baseline=1982-2011'
		);
		expect(view(alone, '1982-2011').text).toContain('against the 1982–2011 average.');
	});
});

describe("a strong area's link on Pulse", () => {
	const list = (baseline: string): OceanEvents => ({
		baseline,
		state: 'current',
		count: 1,
		truncated: false,
		open_on: '1999-02-10',
		events: [{ ...early, id: 'one' }],
		evidence: early.evidence
	});
	const body = (baseline: '1982-2011' | '1991-2020') =>
		render(StrongAreas, {
			props: { baseline, initial: { phase: 'answered', answer: list(baseline) } }
		}).body;

	it('keeps the chosen baseline', () => {
		expect(body('1991-2020')).toContain('href="/atlas/event/one?baseline=1991-2020"');
		expect(body('1982-2011')).toContain('href="/atlas/event/one"');
	});
});
