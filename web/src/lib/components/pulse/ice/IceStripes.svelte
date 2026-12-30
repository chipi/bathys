<!-- One thin stripe a summer: the darker, the less ice at its smallest. -->
<script lang="ts">
	import { ice as words } from '#lib/strings/pulse-ice.ts';
	import Reader from '../chart/Reader.svelte';
	import type { IceData, Pole } from './ice.ts';

	let { data, pole }: { data: IceData; pole: Pole } = $props();

	const lows = $derived(data.poles[pole].minima);
	const range = $derived([Math.min(...lows.map((m) => m[1])), Math.max(...lows.map((m) => m[1]))]);
	const colour = $derived((v: number) => {
		const k = (v - range[0]) / (range[1] - range[0] || 1);
		return `hsl(${206 - k * 6} ${62 - k * 28}% ${20 + k * 68}%)`;
	});
</script>

<Reader
	label={words.read.summers(words.poles[pole])}
	count={lows.length}
	place={(i) => ({ x: (i + 0.5) / lows.length })}
	find={(f) => Math.min(lows.length - 1, Math.floor(f * lows.length))}
	say={(i) => [words.read.year(lows[i][0], lows[i][1].toFixed(2))]}
	rows={1}
>
	<div class="stripes" aria-hidden="true">
		{#each lows as [year, value] (year)}<i style:background={colour(value)}></i>{/each}
	</div>
</Reader>
<p class="line">
	<span>{lows[0]?.[0]}</span>
	<span>{words.stripes.line(words.smallest[pole])}</span>
	<span>{lows.at(-1)?.[0]}</span>
</p>
<div class="vh">
	<table>
		<caption>{words.stripes.line(words.smallest[pole])}</caption>
		<thead><tr><th>{words.stripes.year}</th><th>{words.stripes.value}</th></tr></thead>
		<tbody>
			{#each lows as [year, value] (year)}
				<tr><td>{year}</td><td>{value.toFixed(2)}</td></tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.stripes {
		display: flex;
		block-size: 22px;
	}
	i {
		flex: 1;
	}
	.line {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		margin: 8px 0 0;
		padding-inline: var(--pf-edge);
		color: var(--muted);
		font-size: 0.84rem;
		text-align: center;
	}
</style>
