<!-- What the drawn layer means: the scale the map is painted with, its day, state and source. -->
<script lang="ts">
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import { shortDay, years } from '#lib/components/ui/format.ts';
	import { gradient, SCALES } from '#lib/dayfile/ramps.ts';
	import type { DayLayer } from '#lib/globe/daylayer.ts';
	import { live } from '#lib/strings/index.ts';

	// `past`: a day that is not the newest says its date, and carries no mark of being current.
	let {
		layer,
		past = false,
		onretry
	}: { layer: DayLayer; past?: boolean; onretry?: () => void } = $props();

	const scale = $derived(layer.phase === 'off' ? null : SCALES[layer.variable]);
</script>

{#if layer.phase === 'asking'}
	<p class="stamp" aria-busy="true">{live.loading}</p>
{:else if layer.phase === 'shown' && scale}
	<section class="legend">
		<h2>{years(scale.title)} <span class="unit mono">{scale.unit}</span></h2>
		<div class="bar" style:background={gradient(scale)}></div>
		<div class="ticks mono">
			{#each scale.ticks as { at, label } (at)}
				<span
					style:left="{((at - scale.range[0]) / (scale.range[1] - scale.range[0])) * 100}%"
					class={{ first: at === scale.range[0], last: at === scale.range[1] }}>{label}</span
				>
			{/each}
		</div>
		<p class="stamp">
			{#if !past}<StateMark state={layer.state} />{/if}
			{live.asOf(shortDay(layer.day.day))}
			{#if layer.productState === 'preliminary'}· {live.preliminary}{/if}
		</p>
		<p class="stamp">{layer.record.dataset_id} · {layer.record.credit_text}</p>
		<p class="stamp">
			<a href={layer.record.source_url} target="_blank" rel="noopener noreferrer external"
				>{live.provider}: {layer.record.file_name}</a
			>
			· {live.licence(layer.record.licence)}
		</p>
		<p class="stamp">{scale.colourCredit}</p>
	</section>
{:else if layer.phase !== 'off' && layer.phase !== 'shown'}
	<p class="stamp"><StateMark state="unavailable" /> {live[layer.phase]}</p>
	{#if layer.phase === 'failed'}
		<button type="button" class="retry" onclick={onretry}>{live.retry}</button>
	{/if}
{/if}

<style>
	h2 {
		margin: 0 0 8px;
		font: 600 0.85rem/1.3 var(--text-font);
	}
	.unit {
		color: var(--muted);
		font-weight: 400;
	}
	.bar {
		height: 8px;
		border-radius: 4px;
	}
	.ticks {
		position: relative;
		height: 1.4em;
		font-size: 0.7rem;
	}
	.ticks span {
		position: absolute;
		transform: translateX(-50%);
		white-space: nowrap;
	}
	.ticks .first {
		transform: none;
	}
	.ticks .last {
		transform: translateX(-100%);
	}
	p {
		margin: 6px 0 0;
		font-size: 0.7rem;
		line-height: 1.4;
		overflow-wrap: anywhere;
	}
	a {
		color: inherit;
	}
	.retry {
		margin-block-start: 8px;
		min-block-size: 44px;
		padding: 0 14px;
		font: 0.9rem var(--text-font);
		color: var(--ink);
		background: none;
		border: 1px solid var(--rule);
		border-radius: var(--radius-ctl, 10px);
		cursor: pointer;
	}
</style>
