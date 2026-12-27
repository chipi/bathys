<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { afterNavigate } from '$app/navigation';
	import Choices from '#lib/components/pulse/Choices.svelte';
	import Figures from '#lib/components/pulse/Figures.svelte';
	import SeriesChart from '#lib/components/pulse/SeriesChart.svelte';
	import ShareNow from '#lib/components/pulse/ShareNow.svelte';
	import StrongAreas from '#lib/components/pulse/StrongAreas.svelte';
	import type { Baseline } from '#lib/api.ts';
	import { years } from '#lib/components/ui/format.ts';
	import {
		addressOf,
		BASELINES,
		RANGES,
		readAddress,
		type Kind,
		type Range
	} from '#lib/components/pulse/view.ts';
	import { pulse as words, shell } from '#lib/strings/index.ts';

	// The address of the article on baselines, where the body this build runs on has it written.
	let { data }: { data?: { baselines: string | null } } = $props();

	let range = $state<Range | null>(null);
	let kind = $state<Kind>('anomaly');
	let baseline = $state<Baseline | null>(null);

	// Read in the browser only: a prerendered page has no query.
	afterNavigate(() => ({ range, kind, baseline } = readAddress(location.search)));

	const ranges = $derived(
		RANGES.map((other) => ({
			href: addressOf(other, kind, baseline ?? undefined),
			label: words.ranges[other],
			chosen: other === (range ?? '1y')
		}))
	);

	const baselines = $derived(
		BASELINES.map((other) => ({
			href: addressOf(range ?? '1y', kind, other),
			label: years(other),
			chosen: other === (baseline ?? BASELINES[0])
		}))
	);
</script>

<PageHead title={`${shell.nav.pulse} · Bathys`} description={words.line} />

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
			<div class="chart"><SeriesChart {range} {kind} baseline={baseline ?? undefined} /></div>
			<Figures />
		</div>
	</section>

	<section class="pl-share" aria-labelledby="hw-h">
		<div class="sec-head">
			<h2 id="hw-h">{words.heatwaves}</h2>
			<div class="against">
				<span class="label" aria-hidden="true">{words.baselineName}</span>
				<Choices name={words.baselineName} choices={baselines} />
			</div>
		</div>
		<p class="stamp what">
			{words.baselineWhat}
			{#if data?.baselines}<a href={data.baselines}>{words.baselineArticle}</a>{/if}
		</p>
		<div class="stage">
			<div class="chart">
				<SeriesChart {range} kind="share" baseline={baseline ?? undefined} />
			</div>
			<ShareNow {baseline} />
		</div>
	</section>

	<section class="pl-events" aria-labelledby="ev-h">
		<StrongAreas id="ev-h" {baseline} />
	</section>
</main>

<style>
	.sec-head {
		flex-wrap: wrap;
	}
	.against {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 10px;
	}
	.what {
		max-inline-size: 70ch;
	}
	.pl-events {
		margin-block-start: 32px;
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
