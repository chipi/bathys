<script lang="ts">
	import { entryAddress, eventAddress } from '#lib/address.ts';
	import { datasetName, type Baseline, type OceanEvent } from '#lib/api.ts';
	import Choices from '#lib/components/pulse/Choices.svelte';
	import { BASELINES } from '#lib/components/pulse/view.ts';
	import { degrees, position, shortDay, squareKm, years } from '#lib/components/ui/format.ts';
	import Citation from '#lib/components/ui/Citation.svelte';
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import { heatwave as words, live } from '#lib/strings/index.ts';
	import EventDays from './EventDays.svelte';

	// `chosen` is the baseline the address names, if it names one.
	let {
		event,
		placeName,
		chosen = null
	}: { event: OceanEvent; placeName?: string; chosen?: Baseline | null } = $props();

	const against = $derived(chosen ?? event.baseline);
	// The other baseline was asked for and holds no event to go to.
	const absent = $derived(!!event.baseline && against !== event.baseline && !event.counterpart_id);
	const choices = $derived(
		BASELINES.map((other) => ({
			href:
				other === event.baseline
					? eventAddress(event.id, other)
					: event.counterpart_id
						? eventAddress(event.counterpart_id, other)
						: // Named even when it is the default: the id alone would show its own.
							`${eventAddress(event.id)}?baseline=${other}`,
			label: years(other),
			chosen: other === against
		}))
	);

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

{#snippet baselines()}
	<div class="against">
		<span class="label" aria-hidden="true">{words.baseline}</span>
		<Choices name={words.baseline} {choices} reload />
	</div>
{/snippet}

<p class="stamp">
	<a href={against === '1991-2020' ? `/pulse?baseline=${against}` : '/pulse'}>{words.crumb}</a>
</p>
{#if absent}
	<h1>{words.event}</h1>
	<p>{words.absent(event.region_name, years(against!))}</p>
	{@render baselines()}
{:else}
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
	{#if event.baseline}{@render baselines()}{/if}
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
{/if}

<style>
	h1 {
		font-size: clamp(1.6rem, 6vw, 3rem);
		overflow-wrap: anywhere;
	}
	p {
		overflow-wrap: anywhere;
	}
	.against {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 10px;
		margin-block: 14px;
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
