<!-- One sea square's values, where the reader tapped the drawn day. -->
<script lang="ts">
	import { datasetName } from '#lib/api.ts';
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import { degrees, shortDay } from '#lib/components/ui/format.ts';
	import { cellAt } from '#lib/dayfile/cell.ts';
	import type { DayLayer } from '#lib/globe/daylayer.ts';
	import { globe, live } from '#lib/strings/index.ts';

	let {
		layer,
		at,
		past = false
	}: { layer: DayLayer; at: { lat: number; lon: number } | null; past?: boolean } = $props();

	const words = globe.readout;
	const cell = $derived(layer.phase === 'shown' && at ? cellAt(layer.day, at.lat, at.lon) : null);

	const centre = (lat: number, lon: number) =>
		`${Math.abs(lat)}° ${lat < 0 ? 'S' : 'N'}, ${Math.abs(lon)}° ${lon < 0 ? 'W' : 'E'}`;
</script>

{#if layer.phase === 'shown'}
	<section class="readout" aria-live="polite">
		{#if !cell}
			<p class="stamp">{words.tap}</p>
		{:else}
			<h2 class="mono">{centre(cell.lat, cell.lon)}</h2>
			{#if cell.land}
				<p class="stamp">{words.land}</p>
			{:else}
				<dl>
					<dt>{words.sst}</dt>
					<dd>
						{cell.sst !== null
							? degrees(cell.sst, 1, false)
							: cell.outOfRange?.sst
								? words.noValid
								: live.noValue}
					</dd>
					<dt>{words.anom}</dt>
					<dd>
						{cell.anom !== null
							? degrees(cell.anom, 1, true)
							: cell.outOfRange?.anom
								? words.noValid
								: live.noValue}
					</dd>
				</dl>
				{#if cell.ice}<p class="stamp">{words.ice(cell.ice)}</p>{/if}
				<p class="stamp">
					{#if !past}<StateMark state={layer.state} />{/if}
					{live.asOf(shortDay(layer.day.day))} · {datasetName(layer.record)}
				</p>
				<p class="stamp">{words.square}</p>
			{/if}
		{/if}
	</section>
{/if}

<style>
	.readout {
		margin-block-end: 12px;
		padding-block-end: 10px;
		border-block-end: 1px solid var(--rule);
	}
	h2 {
		margin: 0;
		font-size: 0.8rem;
		font-weight: 600;
	}
	dl {
		margin: 6px 0 0;
	}
	dt {
		font-size: 0.75rem;
		color: var(--muted);
	}
	dd {
		margin: 0 0 6px;
		font-size: 1rem;
		font-variant-numeric: tabular-nums;
	}
	p {
		margin: 6px 0 0;
		font-size: 0.7rem;
		line-height: 1.4;
		overflow-wrap: anywhere;
	}
</style>
