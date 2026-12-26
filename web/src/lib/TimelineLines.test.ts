import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { EvidenceRecord, Timeline } from './api.ts';
import TimelineLines from './TimelineLines.svelte';

const URL = 'https://example.org/oisst';
const CREDIT = 'The provider’s own credit words.';

const record = (id: number): EvidenceRecord => ({
	id,
	kind: 'observation',
	dataset_id: 'test-sst',
	dataset_version: '1',
	dataset_doi: null,
	credit_text: CREDIT,
	licence: 'A licence',
	variables: ['sst'],
	period_start: '2001-01-01',
	period_end: '2001-02-01',
	bbox: null,
	provider_record_id: null,
	file_name: `file-${id}.json`,
	source_url: URL,
	product_state: 'final',
	retrieved_at: '2001-02-02T00:00:00Z',
	size_bytes: 1,
	sha256: '0'
});

const heatwave = (day: string, n: number) => ({
	day,
	kind: 'event',
	ref_id: `mhw-1982-${day.replaceAll('-', '')}-0${n}`,
	evidence_id: n
});

const events: Timeline = {
	baseline: '1982-2011',
	state: 'current',
	entries: [heatwave('2001-03-01', 1), heatwave('2002-04-02', 2), heatwave('2003-05-03', 3)],
	evidence: [record(1), record(2), record(3)]
};

const dive = {
	day: '1960-01-01',
	kind: 'asset',
	ref_id: 'test-sub',
	evidence_id: null,
	precision: 'year' as const
};

const authored = { 'asset/test-sub': { name: 'Test Sub', href: '/atlas/asset/test-sub' } };

function draw(timeline: Timeline) {
	const html = render(TimelineLines, { props: { timeline, authored } }).body.replace(
		/<!--.*?-->/gs,
		''
	);
	const words = (part: string) =>
		part
			.replace(/<[^>]*>/g, ' ')
			.replace(/\s+/g, ' ')
			.trim();
	const lines = [...html.matchAll(/<li[^>]*>(.*?)<\/li>/gs)].map((m) => words(m[1]));
	return { html, lines, all: words(html), foot: words(html.slice(html.indexOf('</ol>'))) };
}

describe('the lines of a place’s timeline', () => {
	it('says one sentence under each date of a heatwave', () => {
		expect(draw(events).lines).toEqual([
			'2001-03-01 A marine heatwave began here.',
			'2002-04-02 A marine heatwave began here.',
			'2003-05-03 A marine heatwave began here.'
		]);
	});

	it('prints no raw event id', () => {
		const other = { ...heatwave('2004-01-01', 1), ref_id: 'tc-2004-01' };
		const { all, lines } = draw({ ...events, entries: [...events.entries, other] });

		expect(all).not.toMatch(/mhw-|tc-2004|event:/);
		expect(lines[3]).toBe('2004-01-01 An ocean event began here.');
	});

	it('prints the credit once, at the foot, and names no one file for the list', () => {
		const { all, foot, html } = draw(events);

		expect(all.split(CREDIT)).toHaveLength(2);
		expect(foot).toContain(CREDIT);
		expect(foot).toContain('against the 1982–2011 average');
		expect(foot).toContain('test-sst');
		expect(foot).toContain('The source files');
		expect(all).not.toContain('file-');
		expect(html.split(`href="${URL}"`)).toHaveLength(2);
	});

	it('shows a machine’s line by its year and name, and says where such lines come from', () => {
		const { lines, foot } = draw({ ...events, entries: [dive, ...events.entries] });

		expect(lines[0]).toBe('1960 Research asset: Test Sub');
		expect(foot).toContain('from their Atlas entries');
	});

	it('claims no dataset where no line comes from one', () => {
		const { all } = draw({ ...events, entries: [dive], evidence: [] });

		expect(all).not.toMatch(/sea surface temperature|test-sst|Citation/i);
		expect(all).toContain('from their Atlas entries');
	});
});
