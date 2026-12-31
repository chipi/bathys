// The Pulse page when its newest day is early in a year, on a made-up bundle.
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { pulseBundle } from '../../../../../tests/fixtures/pulse-bundle.mjs';
import Display from './Display.svelte';
import { dayBeside, monthsFrom, type PulseData } from './front.ts';
import NinoYear from './NinoYear.svelte';
import Streams from './Streams.svelte';
import Stripes from './Stripes.svelte';
import Years from './Years.svelte';

const day = (from: string, k: number) =>
	new Date(Date.parse(from) + k * 86_400_000).toISOString().slice(0, 10);
const every = (from: string, to: string, step: number) => {
	const n = Math.floor((Date.parse(to) - Date.parse(from)) / 86_400_000 / step) + 1;
	const out = Array.from({ length: n }, (_, k) => day(from, k * step));
	return out.at(-1) === to ? out : [...out, to];
};
const line = (days: number): [number, number][] =>
	Array.from({ length: days }, (_, k) => [k + 1, 20 + Math.sin(k / 60)]);

// A bundle whose newest day is `last`, in an El Niño that began in 2026.
function bundle(first: string, last: string, shown: string): PulseData {
	const data = pulseBundle(true) as unknown as PulseData;
	const days = every(first, last, 4);
	const rise = days.map((_, k) => k / days.length);
	const year = Number(last.slice(0, 4));
	const reached = (Date.parse(last) - Date.UTC(year, 0, 1)) / 86_400_000 + 1;
	const young = reached < 30;
	data.last = last;
	data.shown = shown;
	data['first-warm'] = { peru: '2026-05-12', nino34: '2026-07-06' };
	data.seas = { days, peru: rise, nino34: rise, carib: rise, med: rise, ocean: rise };
	data.pacific.days = days;
	data.pacific.values = days.flatMap(() => Array(data.pacific.columns).fill(5));
	data.peru = [1997, 2026].map((start) => ({
		first: start,
		points: every(`${start}-01-01`, start === 2026 ? last : '1998-12-31', 7).map(
			(d): [string, number] => [d, 2]
		)
	}));
	data.years = { 2025: line(365), 2026: line(year > 2026 ? 365 : reached) };
	if (year > 2026) data.years[year] = line(reached);
	data.stripes = [
		[2025, 20],
		[2026, 20.2]
	];
	if (year > 2026 && !young) data.stripes.push([year, 20.1]);
	data.yearly = [
		[2025, 29, 365],
		[2026, 39, 360]
	];
	data.events = data.events.map((event) => ({
		...event,
		since: '2026-06-01',
		series: every('2026-06-01', shown, 3).map((d): [string, number] => [d, 2e6])
	}));
	return data;
}

const second = () => bundle('2026-01-03', '2027-01-02', '2026-12-26');
const said = (html: string) =>
	html
		.replace(/<!--.*?-->/gs, '')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ');
const named = (html: string) =>
	[...html.replace(/<!--.*?-->/gs, '').matchAll(/<text class="name[^"]*"[^>]*>(\d{4})</g)].map(
		(found) => found[1]
	);

it('writes the year of a day that stands beside one of another year', () => {
	// "Temperatures to 2 January 2027, heatwaves to 26 December 2026".
	expect(dayBeside('2027-01-02', '2026-12-26')).toBe('2 January 2027');
	expect(dayBeside('2026-12-25', '2026-12-18')).toBe('25 December');
});

describe('the twelve months to the newest day', () => {
	const names = (first: string, last: string) =>
		monthsFrom(first, last).map((one) => [one.m, one.year, one.thin]);

	it('names the year under the first month and under January', () => {
		const months = names('2026-01-03', '2027-01-02');
		expect(months[0]).toEqual([1, '2026', false]);
		expect(months.at(-1)).toEqual([0, '2027', false]);
		expect(months.filter(([, year]) => year)).toHaveLength(2);
		// On a phone the neighbour of a named year stands aside.
		expect(months.at(-2)).toEqual([11, null, true]);
	});

	it('leaves every other month out on a phone, as through one year', () => {
		const shown = monthsFrom('2026-01-01', '2026-12-31').filter((one) => !one.thin);
		expect(shown.map((one) => one.m)).toEqual([0, 2, 4, 6, 8, 10]);
	});

	it('runs across the rows from the first day to the last', () => {
		const html = render(NinoYear, { props: { data: second() } }).body;
		const xs = [...html.matchAll(/class="line[^"]*" d="([^"]+)"/g)].flatMap((found) =>
			[...found[1].matchAll(/[ML](-?[\d.]+) /g)].map((point) => Number(point[1]))
		);
		expect(Math.min(...xs)).toBe(0);
		expect(Math.max(...xs)).toBe(1000);
		expect(said(html)).toMatch(/Feb 2026 Mar .* Dec Jan 2027/);
		expect(said(html)).toContain('In 2026 it showed off Peru first');
		expect(said(html)).not.toContain('This year');
	});

	it('carries the heatwaves’ streams back before the new year', () => {
		const html = render(Streams, { props: { data: second() } }).body;
		expect(html).not.toContain('NaN');
		const xs = [...html.matchAll(/class="stream[^"]*" d="M(-?[\d.]+) /g)].map((m) => Number(m[1]));
		expect(xs).toHaveLength(3);
		for (const x of xs) expect(x).toBeGreaterThan(400);
		expect(said(html)).toContain('2027');
	});
});

describe('a year with few days', () => {
	it('keeps the year before drawn and named, and marks the new one', () => {
		const html = render(Years, { props: { data: second() } }).body;
		expect(named(html)).toEqual(['2026', '2027']);
		expect(html.match(/class="now[^"]*"/g)).toHaveLength(2);
		expect(said(html)).toContain('2025 2025');
	});

	it('takes over once it holds thirty days', () => {
		const later = bundle('2026-01-31', '2027-01-30', '2027-01-23');
		const html = render(Years, { props: { data: later } }).body;
		expect(named(html)).toEqual(['2027']);
		expect(html.match(/class="now[^"]*"/g)).toHaveLength(1);
		expect(said(render(Stripes, { props: { data: later } }).body)).toContain(
			'up to this day of the year'
		);
	});

	it('says its stripes are of whole years while the new one has none', () => {
		const html = said(render(Stripes, { props: { data: second() } }).body);
		expect(html).toContain('Each year’s average over the whole year');
	});

	it('does not call a finished year "so far"', () => {
		const later = bundle('2026-02-01', '2027-01-31', '2027-01-24');
		const html = said(render(Display, { props: { data: later } }).body);
		expect(html).toContain('2026, 39%');
		expect(html).not.toContain('so far');
		expect(html).toContain('2026–2027');
	});
});

it('reads in summer as it did, with the months named over two years', () => {
	const data = bundle('2025-07-16', '2026-07-15', '2026-07-08');
	const nino = said(render(NinoYear, { props: { data } }).body);
	expect(nino).toContain('This year it showed off Peru first: 2 °C above usual there on 12 May');
	expect(nino).toMatch(/Aug 2025 .* Jan 2026 /);
	expect(named(render(Years, { props: { data } }).body)).toEqual(['2026']);
	expect(said(render(Display, { props: { data } }).body)).toContain('2026 so far, 39%');
});
