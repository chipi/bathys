<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import Choices from '#lib/components/pulse/Choices.svelte';
	import Figures from '#lib/components/pulse/Figures.svelte';
	import SeriesChart from '#lib/components/pulse/SeriesChart.svelte';
	import {
		addressOf,
		RANGES,
		readAddress,
		type Kind,
		type Range
	} from '#lib/components/pulse/view.ts';
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import { pulse as words, shell } from '#lib/strings/index.ts';

	let range = $state<Range | null>(null);
	let kind = $state<Kind>('anomaly');

	// Read in the browser only: a prerendered page has no query.
	afterNavigate(() => ({ range, kind } = readAddress(location.search)));

	const ranges = $derived(
		RANGES.map((other) => ({
			href: addressOf(other, kind),
			label: words.ranges[other],
			chosen: other === (range ?? '1y')
		}))
	);
</script>

<svelte:head>
	<title>{shell.nav.pulse} · Bathys</title>
	<meta name="description" content={words.line} />
</svelte:head>

<main class="pulse" data-reg="1">
	<header class="pl-head">
		<h1>{shell.nav.pulse}</h1>
		<p class="pl-sub">{words.line}</p>
	</header>

	<section class="pl-orbit" aria-labelledby="map-h">
		<div class="sec-head">
			<h2 id="map-h">{kind === 'sst' ? words.orbitSst : words.orbit}</h2>
			<Choices name={words.rangeName} choices={ranges} />
		</div>
		<div class="stage">
			<div class="chart"><SeriesChart {range} {kind} /></div>
			<Figures />
		</div>
	</section>

	<section class="pl-events" aria-labelledby="ev-h">
		<div class="sec-head"><h2 id="ev-h">{words.events}</h2></div>
		<p class="stamp"><StateMark state="unavailable" /> {words.noEvents}</p>
	</section>
</main>

<style>
	.sec-head {
		flex-wrap: wrap;
	}
	.stage {
		display: grid;
		gap: 32px;
	}
	.chart {
		min-inline-size: 0;
		order: -1;
	}
	/* The two figures keep the left column of the contract; the chart has the globe's place and
	   the empty right column. */
	@media (min-width: 900px) {
		.stage {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2.6fr);
			align-items: center;
		}
		.chart {
			order: 1;
		}
	}
</style>
