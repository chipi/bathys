import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { Held } from '#lib/globe/days.ts';
import TimeBar from './TimeBar.svelte';

const days = ['1999-03-01', '1999-03-02', '1999-03-05'];
const bar = (held: Held, date: string | null = null) =>
	render(TimeBar, { props: { held, date, onpick: () => {}, onretry: () => {} } }).body;
const slider = (body: string) => body.match(/<input[^>]*type="range"[^>]*>/)?.[0] ?? '';
const disabled = (body: string) =>
	[...body.matchAll(/<button[^>]*aria-label="([^"]+)"[^>]*\sdisabled[^>]*>/g)].map((m) => m[1]);

describe('the time bar', () => {
	it('is one slider over the held range that speaks its day', () => {
		const range = slider(bar({ phase: 'held', days }, '1999-03-02'));

		expect(range).toContain('aria-label="Day shown"');
		expect(range).toContain('aria-valuetext="2 Mar 1999"');
		expect(range).toContain('min="0"');
		expect(range).toContain('max="4"');
		expect(range).toContain('value="1"');
	});

	it('stands on the newest day when none is asked, with no way further', () => {
		const body = bar({ phase: 'held', days });

		expect(slider(body)).toContain('aria-valuetext="5 Mar 1999"');
		expect(body).toContain('>5 Mar 1999<');
		expect(disabled(body)).toEqual(['Day after', 'Month after', 'Latest day']);
		expect(disabled(bar({ phase: 'held', days }, days[0]))).toEqual(['Month before', 'Day before']);
	});

	it('draws the gap', () => {
		expect(bar({ phase: 'held', days }).match(/class="gap[ "]/g)).toHaveLength(1);
	});

	it.each([
		[{ phase: 'failed' }, 'Data unavailable'],
		[{ phase: 'notServed' }, 'No value is served.']
	] as const)('has no slider without held days: %s', (held, words) => {
		const body = bar(held);

		expect(body).toContain(words);
		expect(body).toContain('st-down');
		expect(slider(body)).toBe('');
		expect(body).not.toMatch(/\d{4}/);
	});

	it('says that it is loading, and is nothing with no layer on', () => {
		expect(bar({ phase: 'asking' })).toContain('aria-busy="true"');
		expect(bar({ phase: 'off' }).replace(/<!--.*?-->/g, '')).toBe('');
	});
});
