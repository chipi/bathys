import { render } from 'svelte/server';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { heldDatasets, oceanToday, type EvidenceRecord, type OceanEvent } from '#lib/api.ts';
import { decode, type DayData } from '#lib/dayfile/decode.ts';
import { fixture } from '#lib/dayfile/fixture.ts';
import {
	anomalyDays,
	datasets,
	record,
	sst,
	strongAreas,
	today
} from '../../../../tests/fixtures/ocean.ts';
import Sources from '../../../routes/data/+page.svelte';
import EventView from '../atlas/EventView.svelte';
import HereToday from '../atlas/HereToday.svelte';
import Readout from '../globe/Readout.svelte';
import SeriesChart from '../pulse/SeriesChart.svelte';
import StrongAreas from '../pulse/StrongAreas.svelte';
import Citation from './Citation.svelte';
import LiveFigure from './LiveFigure.svelte';

const ID = 'noaa-oisst-v2.1-avhrr';
const NAME = 'NOAA OISST v2.1';

// What a page shows before anything is pressed: no drawer, no tag, no attribute.
const text = (body: string) =>
	body
		.replace(/<div[^>]*popover="auto".*?<\/ol>/gs, ' ')
		.replace(/<!--.*?-->/gs, '')
		.replace(/<[^>]*>/g, ' ')
		.replace(/\s+/g, ' ');

// An older server sends no short name.
const older = <T extends { evidence: EvidenceRecord[] }>(answer: T): T => ({
	...answer,
	evidence: answer.evidence.map((item) => {
		const rest = { ...item };
		delete rest.short_name;
		return rest;
	})
});

const answered = <T>(answer: T) => ({ phase: 'answered' as const, answer });

const here = {
	baseline: '1982-2011',
	as_of: '1999-03-10',
	surface_temperature: 27.31,
	surface_climatology: '1971-2000',
	surface_state: 'current' as const,
	surface_evidence_id: 2,
	heatwave: {
		state: 'current' as const,
		baseline: '1982-2011',
		as_of: '1999-03-03',
		in_heatwave: false,
		since: null,
		days: 0,
		category: null,
		highest_category: null,
		offset_km: null,
		evidence_id: 2,
		reason: null
	},
	evidence: [record(2, '1999-03-10')]
};

const event: OceanEvent = {
	id: 'mhw-1982-19990101-01',
	baseline: '1982-2011',
	kind: 'marine_heatwave',
	region_id: null,
	place_id: null,
	lon: 0,
	lat: 0,
	since: '1999-01-01',
	until: null,
	as_of: '1999-03-10',
	day_count: 69,
	severity_level: 3,
	status: 'detected',
	evidence_id: 5,
	state: 'current',
	counterpart_id: null,
	peak_anomaly: 1.2,
	peak_day: '1999-02-02',
	area_km2: 1000,
	method_version: 'test',
	merged_into: null,
	split_from: null,
	evidence: [record(5, '1999-03-10')]
};

let day: DayData;
beforeAll(async () => {
	day = await decode(fixture());
});

const readout = (item: EvidenceRecord) =>
	render(Readout, {
		props: {
			at: { lat: 0.1, lon: 0.1 },
			layer: {
				phase: 'shown',
				variable: 'sst',
				day,
				state: 'current',
				productState: 'final',
				record: item
			}
		}
	}).body;

const places: [string, (sent: boolean) => string][] = [
	[
		'a figure',
		(sent) =>
			render(LiveFigure, {
				props: {
					phase: 'answered',
					label: 'Sea',
					figure: sst,
					evidence: (sent ? today : older(today)).evidence
				}
			}).body
	],
	[
		'a citation',
		(sent) =>
			render(Citation, {
				props: { records: (sent ? anomalyDays : older(anomalyDays)).evidence }
			}).body
	],
	[
		'the chart of a series',
		(sent) =>
			render(SeriesChart, {
				props: {
					range: '1y',
					kind: 'anomaly',
					initial: answered(sent ? anomalyDays : older(anomalyDays))
				}
			}).body
	],
	[
		'the strong areas',
		(sent) =>
			render(StrongAreas, {
				props: { initial: answered(sent ? strongAreas : older(strongAreas)) }
			}).body
	],
	[
		'here today',
		(sent) =>
			render(HereToday, {
				props: { placeId: 'p', initial: answered(sent ? here : older(here)) }
			}).body
	],
	['an event', (sent) => render(EventView, { props: { event: sent ? event : older(event) } }).body],
	['the Globe’s read-out', (sent) => readout((sent ? here : older(here)).evidence[0])]
];

afterEach(() => vi.unstubAllGlobals());

describe('the name of a dataset under a value', () => {
	it.each(places)('is the short name and not the id: %s', (_, body) => {
		const shown = text(body(true));

		expect(shown).toContain(NAME);
		expect(shown).not.toContain(ID);
	});

	it.each(places)('is the id where the server sends no short name: %s', (_, body) => {
		const shown = text(body(false));

		expect(shown).toContain(ID);
		expect(shown).not.toContain('undefined');
	});

	it('is what the Sources page calls a dataset the snapshot gives no title', () => {
		const page = (answer: typeof datasets) =>
			text(render(Sources, { props: { data: { snapshot: [], initial: answered(answer) } } }).body);

		expect(page(datasets)).toContain('TEST SEA');
		const rest = { ...datasets.datasets[0] };
		delete rest.short_name;
		expect(page({ datasets: [rest] })).toContain('sea');
	});
});

describe('an answer and the short name', () => {
	const send = (body: unknown) =>
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => Response.json(body))
		);
	const stay = new AbortController().signal;

	it('is taken with it and without it', async () => {
		send(older(today));
		await expect(oceanToday(stay)).resolves.toBeDefined();
		send(datasets);
		await expect(heldDatasets(stay)).resolves.toBeDefined();
	});

	it('is refused where it is no text', async () => {
		send({ ...today, evidence: today.evidence.map((item) => ({ ...item, short_name: 7 })) });
		await expect(oceanToday(stay)).rejects.toThrow('shape');
		send({ datasets: [{ ...datasets.datasets[0], short_name: 7 }] });
		await expect(heldDatasets(stay)).rejects.toThrow('shape');
	});
});
