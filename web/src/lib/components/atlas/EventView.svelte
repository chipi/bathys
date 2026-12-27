<script lang="ts">
	import { entryAddress } from '#lib/address.ts';
	import { datasetName, type OceanEvent } from '#lib/api.ts';
	import { degrees, position, shortDay, squareKm, years } from '#lib/components/ui/format.ts';
	import Citation from '#lib/components/ui/Citation.svelte';
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import { heatwave as words, live } from '#lib/strings/index.ts';
	import EventDays from './EventDays.svelte';

	let { event, placeName }: { event: OceanEvent; placeName?: string } = $props();

	const record = $derived(event.evidence.find((item) => item.id === event.evidence_id));
	const where = $derived(
		event.lat === null || event.lon === null ? null : position(event.lat, event.lon)
	);
	const title = $derived(
		event.kind !== 'marine_heatwave'
			? words.event
			: event.region_name
				? words.areaIn(event.region_name)
				: where
					? `${words.area} ${words.centred(where)}`
					: words.area
	);
	const period = $derived(event.baseline ? years(event.baseline) : null);

	// A value without its evidence record is not shown (TA §contracts/evidence-record).
	const rows = $derived.by(() => {
		if (!record) return [];
		const day = (iso: string | null) => (iso === null ? null : shortDay(iso));
		const still = event.until === null && event.as_of !== null;
		const all: [string, string | number | null | undefined][] = [
			[words.status, event.status],
			[words.sinceLabel, day(event.since)],
			still
				? [words.stillGoing, words.on(shortDay(event.as_of!))]
				: [words.lastDay, day(event.until)],
			[words.daysLabel, event.day_count],
			[words.peakAreaLabel, event.area_km2 === null ? null : squareKm(event.area_km2)],
			[words.category, words.categories[(event.severity_level ?? 0) - 1]],
			[
				words.peakAnomaly,
				event.peak_anomaly === null || !period
					? null
					: words.above(degrees(event.peak_anomaly, 1, true), period)
			],
			[words.peakDay, day(event.peak_day)],
			[words.centre, where],
			[words.baseline, period],
			[words.method, event.method_version]
		];
		return all.filter(([, value]) => value !== null && value !== undefined);
	});
</script>

<p class="stamp"><a href="/pulse">{words.crumb}</a></p>
<h1>{title}</h1>
<p class="stamp" data-event={event.id}>{event.id}</p>
{#if event.place_id && placeName}
	<p>{words.place}: <a href={entryAddress('place', event.place_id)}>{placeName}</a></p>
{/if}
<dl>
	{#each rows as [label, value], k (k)}
		<div>
			<dt>{label}</dt>
			<dd>{value}</dd>
		</div>
	{/each}
</dl>
{#if record}<EventDays {event} {record} />{/if}
{#if record}
	<p class="stamp">
		<StateMark state={event.state} />
		{#if event.as_of}{live.asOf(shortDay(event.as_of))} ·{/if}
		{datasetName(record)}
		{#if record.product_state === 'preliminary'}· {live.preliminary}{/if}
	</p>
	<Citation records={[record]} named />
{:else}
	<p class="stamp"><StateMark state="unavailable" /> {live.failed}</p>
{/if}

<style>
	h1 {
		font-size: clamp(1.6rem, 6vw, 3rem);
		overflow-wrap: anywhere;
	}
	p {
		overflow-wrap: anywhere;
	}
	dl {
		margin: 0;
		max-inline-size: 40rem;
	}
	dl > div {
		display: grid;
		grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
		gap: 12px;
		padding-block: 8px;
		border-top: 1px solid var(--rule);
	}
	dt {
		color: var(--muted);
	}
	dd {
		margin: 0;
		overflow-wrap: anywhere;
	}
</style>
