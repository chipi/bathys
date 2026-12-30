<script lang="ts">
	import { onMount } from 'svelte';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { afterNavigate } from '$app/navigation';
	import Choices from '#lib/components/pulse/Choices.svelte';
	import Figures from '#lib/components/pulse/Figures.svelte';
	import SeriesChart from '#lib/components/pulse/SeriesChart.svelte';
	import ShareNow from '#lib/components/pulse/ShareNow.svelte';
	import StrongAreas from '#lib/components/pulse/StrongAreas.svelte';
	import MapHero from '#lib/components/pulse/front/MapHero.svelte';
	import NinoYear from '#lib/components/pulse/front/NinoYear.svelte';
	import Streams from '#lib/components/pulse/front/Streams.svelte';
	import Stripes from '#lib/components/pulse/front/Stripes.svelte';
	import Years from '#lib/components/pulse/front/Years.svelte';
	import {
		late,
		longDay,
		shortDay,
		signed,
		type PulseData
	} from '#lib/components/pulse/front/front.ts';
	import { figureFrames, pulseBundle, type Baseline, type EvidenceRecord } from '#lib/api.ts';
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
	import { front } from '#lib/strings/pulse-front.ts';

	// The address of the article on baselines and the page's two pictures, where the body this build
	// runs on has them.
	let {
		data
	}: {
		data?: {
			baselines: string | null;
			relief?: string | null;
			still?: { src: string; alt: string } | null;
		};
	} = $props();

	let range = $state<Range | null>(null);
	let kind = $state<Kind>('anomaly');
	let baseline = $state<Baseline | null>(null);

	let bundle = $state.raw<PulseData | null>(null);
	let grid = $state.raw<Uint8Array | null>(null);
	let evidence = $state.raw<EvidenceRecord | null>(null);
	let failed = $state(false);
	let now = $state(0);

	onMount(() => {
		const leave = new AbortController();
		now = Date.now();
		const load = async () => {
			const answer = await pulseBundle(leave.signal);
			bundle = answer.data;
			evidence = answer.evidence[0];
			grid = await figureFrames('pulse', answer.data.shown.slice(0, 4), answer.rev, leave.signal);
		};
		load().catch(() => {
			if (!leave.signal.aborted) failed = true;
		});
		return () => leave.abort();
	});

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
	const peru = $derived(bundle ? (bundle.seas.peru as number[]).at(-1)! : 0);
</script>

<PageHead title={`${shell.nav.pulse} · Bathys`} description={words.line} />

<main class="pulse pf" data-reg="1">
	<MapHero
		data={bundle}
		{grid}
		relief={data?.relief ?? null}
		still={data?.still ?? null}
		{failed}
	/>

	{#if bundle}
		<ul class="pf-three">
			<li>
				<b>{bundle.today.sst.toFixed(1)} °C</b><span>{front.strip.sst(shortDay(bundle.last))}</span>
			</li>
			<li><b>{signed(bundle.today.anom, 2)} °C</b><span>{front.strip.anom}</span></li>
			<li>
				<b>{signed(peru)} °C</b><span
					>{bundle['el-nino']['under-way'] ? front.strip.peru : front.strip.peruNot}</span
				>
			</li>
		</ul>
		<p class="pf-state stamp">
			{front.stateLine(longDay(bundle.last), now > 0 && late(bundle.last, now))}
			{#if evidence}
				{evidence.credit_text}
				{evidence.licence}
				<a href={evidence.source_url} target="_blank" rel="noopener">{words.source}</a>
			{/if}
		</p>

		<Years data={bundle} />
		<Stripes data={bundle} />
		<div class="pf-wrap">
			<NinoYear data={bundle} />
			<Streams data={bundle} />
		</div>
	{/if}

	<section class="pf-wrap pf-figures" aria-labelledby="pf-figures-h">
		<h2 id="pf-figures-h">{front.figures}</h2>
		<p class="pl-sub">{words.line}</p>

		<section class="pl-orbit" aria-labelledby="map-h">
			<div class="sec-head">
				<h2 id="map-h">{kind === 'sst' ? words.orbitSst : words.orbit}</h2>
				<Choices name={words.rangeName} choices={ranges} />
			</div>
			<div class="stage">
				<div class="chart">
					<SeriesChart {range} {kind} baseline={baseline ?? undefined} />
				</div>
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
	</section>
</main>

<style>
	/* The page is full width; what is not a map or a band keeps the site's content edge. */
	main.pf {
		--pf-edge: max(var(--gutter), calc((100% - 1240px) / 2 + var(--gutter)));
		max-width: none;
		padding: 0 0 72px;
	}
	.pf-wrap {
		max-width: 1240px;
		margin-inline: auto;
		padding-inline: var(--gutter);
	}
	.pf-three {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		margin: 0;
		padding: 0 var(--pf-edge);
		list-style: none;
		border-block: 1px solid rgb(170 215 235 / 0.16);
		background: #07131f;
	}
	.pf-three li {
		display: grid;
		gap: 3px;
		padding-block: 20px;
		padding-inline-start: 34px;
		border-inline-start: 1px solid rgb(170 215 235 / 0.12);
	}
	.pf-three li:first-child {
		border: 0;
		padding-inline-start: 0;
	}
	.pf-three b {
		font-size: 2rem;
		font-weight: 300;
		line-height: 1.1;
	}
	.pf-three span {
		color: var(--muted);
		font-size: 0.86rem;
	}
	.pf-state {
		margin: 8px 0;
		padding-inline: var(--pf-edge);
	}
	.pf-figures {
		margin-block-start: 56px;
		padding-block-start: 24px;
		border-block-start: 1px solid rgb(170 215 235 / 0.16);
	}
	main.pf :global(.pf-tabs) {
		display: flex;
		gap: 26px;
		margin-block-end: 8px;
	}
	main.pf :global(.pf-tabs button) {
		min-block-size: 44px;
		padding: 4px 0 7px;
		border: 0;
		border-block-end: 2px solid transparent;
		background: none;
		color: var(--muted);
		font: inherit;
		font-size: 0.95rem;
		cursor: pointer;
	}
	main.pf :global(.pf-tabs button[aria-selected='true']) {
		color: #fff;
		border-block-end-color: var(--accent);
	}
	main.pf :global(.pf-tabs button:focus-visible) {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	main.pf :global(.pf-nino),
	main.pf :global(.pf-strong) {
		margin-block-start: 40px;
	}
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
	@media (max-width: 599px) {
		.pf-three {
			grid-template-columns: minmax(0, 1fr);
		}
		.pf-three li {
			padding: 12px 0;
			border: 0;
		}
	}
</style>
