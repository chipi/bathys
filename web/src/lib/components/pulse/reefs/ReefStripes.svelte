<!-- One stripe a year: the heat of all our reefs together. -->
<script lang="ts">
	import { reefs as words } from '#lib/strings/pulse-reefs.ts';
	import Reader from '../chart/Reader.svelte';
	import { colour } from './paint.ts';
	import { lastLabel, yearSaid, type ReefData } from './reefs.ts';

	let { data }: { data: ReefData } = $props();

	const means = $derived(
		data.reefs[0].years.map(
			(_, i) => data.reefs.reduce((sum, r) => sum + r.years[i], 0) / data.reefs.length
		)
	);
</script>

<Reader
	label={words.read.stripes}
	count={means.length}
	place={(i) => ({ x: (i + 0.5) / means.length })}
	find={(f) => Math.min(means.length - 1, Math.floor(f * means.length))}
	say={(i) => [words.read.mean(yearSaid(data, i), means[i].toFixed(1))]}
	rows={1}
>
	<div class="stripes" aria-hidden="true">
		{#each means as mean, i (i)}<i style:background={colour(mean * 1.55)}></i>{/each}
	</div>
</Reader>
<p class="line">
	<span>{data.first}</span>
	<span>{words.stripes.line}</span>
	<span>{lastLabel(data)}</span>
</p>
<div class="vh">
	<table>
		<caption>{words.stripes.line}</caption>
		<thead><tr><th>{words.stripes.year}</th><th>{words.stripes.value}</th></tr></thead>
		<tbody>
			{#each means as mean, i (i)}
				<tr><td>{data.first + i}</td><td>{mean.toFixed(1)}</td></tr>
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
