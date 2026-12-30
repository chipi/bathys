<!-- "Through time": the shared line chart, its tabs, the moment read above it, its key and the
few figures said of the history. -->
<script lang="ts">
	import LineChart from '#lib/components/pulse/chart/LineChart.svelte';
	import { SITE } from '#lib/head.ts';
	import { savePicture } from '#lib/watch/save.ts';
	import type { View } from '#lib/watch/views.ts';

	let { view, label, credit }: { view: View; label: string; credit: string } = $props();

	// The width of the numbers beside the chart, such as 4,000 or usual.
	const INSET = 40;
	let width = $state(1160);
	let at = $state<number | null>(null);
	let box = $state<HTMLElement>();
	const height = $derived(width < 600 ? 270 : 340);
	// A choice of another range forgets the moment read in the last one.
	$effect(() => {
		void view;
		at = null;
	});

	const said = $derived(view.read(at ?? view.newest));
	const q = $derived((t: number) => (t - view.span[0]) / (view.span[1] - view.span[0] || 1));

	export async function keep() {
		const svg = box?.querySelector('svg');
		if (!svg) return;
		await savePicture(svg, {
			...view.saved,
			credit,
			moments: view.axis.map((one) => ({
				at: (INSET + 6 + q(one.t) * (width - 12 - INSET)) / width,
				text: one.text
			})),
			note: view.key.find((one) => one.kind === 'note')?.text ?? '',
			address: `${SITE || location.origin}${location.pathname}`
		});
	}
</script>

<p class="read" aria-hidden="true">
	{#if said.big}<b>{said.big}</b>{/if}
	<span>{said.when}</span>
	<small>{said.small}</small>
</p>

<div class="chart" bind:this={box} bind:clientWidth={width}>
	<LineChart
		points={view.points}
		span={view.span}
		domain={view.domain}
		{height}
		{label}
		valuetext={`${said.big} ${said.when} ${said.small}`}
		{at}
		inset={INSET}
		read={at === null ? null : said.point}
		zero={view.zero}
		colour={view.colour}
		stroke={view.stroke}
		more={view.more}
		band={view.band}
		ticks={view.ticks}
		onread={(t) => (at = t)}
	/>
</div>
<div class="moments" aria-hidden="true">
	{#each view.axis as one (one.t)}
		<span
			style:inset-inline-start="calc({INSET + 6}px + {q(one.t)} * (100% - {INSET + 12}px))"
			style:translate="{q(one.t) < 0.03 ? 0 : q(one.t) > 0.97 ? -100 : -50}% 0">{one.text}</span
		>
	{/each}
</div>

<ul class="key">
	{#each view.key as one (one.text)}
		<li>
			{#if one.kind !== 'note'}<i class={one.kind} style:background={one.colour}></i>{/if}{one.text}
		</li>
	{/each}
</ul>

<ul class="marks">
	{#each view.marks as one (one.label)}
		<li><span>{one.label}</span><b>{one.value}</b><span>{one.note}</span></li>
	{/each}
</ul>

<style>
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.read {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 12px;
		min-block-size: 3.6em;
		margin: 8px 0 4px;
	}
	.read b {
		font-size: 1.9rem;
		font-weight: 300;
	}
	.read small {
		flex-basis: 100%;
		color: var(--muted);
		font-size: 0.86rem;
	}
	.chart {
		margin-block-start: 8px;
	}
	.chart :global(text) {
		fill: var(--muted);
		stroke: #030913;
	}
	.chart :global(.dot) {
		stroke: #030913;
	}
	.moments {
		position: relative;
		block-size: 20px;
		color: var(--muted);
		font-size: 0.75rem;
	}
	.moments span {
		position: absolute;
		white-space: nowrap;
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 22px;
		margin-block-start: 6px;
		color: var(--muted);
		font-size: 0.86rem;
	}
	i {
		display: inline-block;
		inline-size: 18px;
		block-size: 3px;
		margin-inline-end: 7px;
		vertical-align: middle;
	}
	i.room {
		inline-size: 11px;
		block-size: 11px;
	}
	.marks {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 18px 32px;
		margin-block-start: 22px;
	}
	.marks li {
		display: grid;
		align-content: start;
		padding-block-start: 10px;
		border-block-start: 1px solid var(--rule);
		color: var(--muted);
		font-size: 0.86rem;
	}
	.marks b {
		color: var(--ink);
		font-size: 1.6rem;
		font-weight: 300;
	}
	@media (max-width: 599px) {
		.marks {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.moments span:nth-child(even) {
			display: none;
		}
	}
</style>
