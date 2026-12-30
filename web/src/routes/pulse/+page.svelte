<script lang="ts">
	import Onward from '#lib/components/pulse/Onward.svelte';
	import FromPulse from '#lib/components/watch/FromPulse.svelte';
	import type { Onward as Link } from '#lib/server/onward.ts';
	import { onMount } from 'svelte';
	import type { Snapshot } from './$types';
	import { keptPlace } from '#lib/components/pulse/keep.svelte.ts';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { afterNavigate } from '$app/navigation';
	import Choices from '#lib/components/pulse/Choices.svelte';
	import Figures from '#lib/components/pulse/Figures.svelte';
	import SeriesChart from '#lib/components/pulse/SeriesChart.svelte';
	import ShareNow from '#lib/components/pulse/ShareNow.svelte';
	import StrongAreas from '#lib/components/pulse/StrongAreas.svelte';
	import Foot from '#lib/components/pulse/front/Foot.svelte';
	import LookCloser from '#lib/components/pulse/front/LookCloser.svelte';
	import MapHero from '#lib/components/pulse/front/MapHero.svelte';
	import NinoYear from '#lib/components/pulse/front/NinoYear.svelte';
	import Streams from '#lib/components/pulse/front/Streams.svelte';
	import Stripes from '#lib/components/pulse/front/Stripes.svelte';
	import Years from '#lib/components/pulse/front/Years.svelte';
	import {
		dayBeside,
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
		type Charted,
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
			onward?: Link[];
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

	// Back from another page: the same place in this one, once its body stands.
	const kept = keptPlace(
		() => null,
		() => {}
	);
	export const snapshot: Snapshot = kept.snapshot;
	$effect(() => void kept.arrive(!!bundle));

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

	let look = $state<Charted>('anomaly');
	let lookRange = $state<Range>('1y');
	let open = $state(false);

	// Read in the browser only: a prerendered page has no query. An address that chooses a range or a
	// baseline sets the chart, and opens the tables it also speaks of.
	afterNavigate(() => {
		({ range, kind, baseline } = readAddress(location.search));
		const asked = new URLSearchParams(location.search);
		look = asked.has('baseline') ? 'share' : kind;
		lookRange = range;
		if (['range', 'series', 'baseline'].some((key) => asked.has(key))) open = true;
	});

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
	// The share of the shown day's year so far, where the bundle holds that year.
	const soFar = $derived.by(() => {
		const last = bundle?.yearly.at(-1);
		return last && String(last[0]) === bundle!.shown.slice(0, 4) ? `${Math.round(last[1])}%` : '';
	});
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

	<!-- The room of the day is held while it is asked, so that what stands below does not jump. -->
	<div class={{ 'pf-day': !bundle && !failed }}>
		{#if bundle}
			<ul class="pf-three">
				<li>
					<b>{bundle.share.all.toFixed(1)}%</b>
					<span>{front.strip.share(shortDay(bundle.shown), soFar)}</span>
				</li>
				<li><b>{signed(bundle.today.anom, 2)} °C</b><span>{front.strip.anom}</span></li>
				<li><b>{signed(peru)} °C</b><span>{front.strip.peru}</span></li>
			</ul>
			<p class="pf-state">
				{front.stateLine(
					dayBeside(bundle.last, bundle.shown),
					longDay(bundle.shown),
					now > 0 && late(bundle.last, now),
					longDay(bundle.last)
				)}
				{front.read.hint}
			</p>

			<Years data={bundle} />
			<Stripes data={bundle} />
			<div class="pf-wrap">
				<NinoYear data={bundle} />
				<Streams data={bundle} />
			</div>
		{/if}
	</div>

	<div class="pf-wrap pf-below">
		<section class="pl-events" aria-labelledby="ev-h">
			<StrongAreas id="ev-h" {baseline} />
		</section>
		<LookCloser
			bind:kind={look}
			bind:range={lookRange}
			bind:baseline={() => baseline ?? BASELINES[0], (chosen) => (baseline = chosen)}
			ready={range !== null}
		/>
		<Foot
			last={bundle?.last ?? null}
			{now}
			{evidence}
			baselines={data?.baselines ?? null}
			article={words.baselineArticle}
			bind:open
		>
			<p class="pl-sub">{words.line}</p>

			<section class="pl-orbit" aria-labelledby="map-h">
				<div class="sec-head">
					<h2 id="map-h">{kind === 'sst' ? words.orbitSst : words.orbit}</h2>
					<Choices name={words.rangeName} choices={ranges} />
				</div>
				<div class="stage">
					<div class="chart">
						<SeriesChart range={open ? range : null} {kind} baseline={baseline ?? undefined} />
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
						<SeriesChart
							range={open ? range : null}
							kind="share"
							baseline={baseline ?? undefined}
						/>
					</div>
					<ShareNow {baseline} />
				</div>
			</section>
		</Foot>
	</div>
	<FromPulse ids={['ocean-temperature', 'marine-heatwaves', 'el-nino', 'seas']} />
	<Onward links={data?.onward ?? []} />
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
	@media (scripting: enabled) {
		.pf-day {
			min-block-size: 100vh;
		}
	}
	.pf-state {
		margin: 10px 0;
		padding-inline: var(--pf-edge);
		color: var(--muted);
		font-family: var(--text-font);
		font-size: 0.8rem;
	}
	.pf-below {
		margin-block-start: 56px;
	}
	/* A chart is drawn above: here each figure stands as its number, its table and its source. */
	.pf-below :global(details .plot),
	.pf-below :global(details .hold) {
		display: none;
	}
	.pf-below :global(details .series .vh) {
		position: static;
		inline-size: auto;
		block-size: auto;
		overflow: auto;
		clip: auto;
		clip-path: none;
		white-space: normal;
	}
	.pf-below :global(details .series) {
		min-block-size: 0;
	}
	main.pf :global(.pf-tabs) {
		display: flex;
		flex-wrap: wrap;
		gap: 0 26px;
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
	main.pf :global(.pf-tabs button[aria-selected='true']),
	main.pf :global(.pf-tabs button[aria-pressed='true']) {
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
		margin-block-end: 64px;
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
		/* The year's three views stay on one row; where the text is large, the row scrolls. */
		main.pf :global(.pf-nino .pf-tabs) {
			flex-wrap: nowrap;
			gap: 0 16px;
			overflow-x: auto;
		}
		main.pf :global(.pf-nino .pf-tabs button) {
			flex: none;
			font-size: 0.88rem;
			white-space: nowrap;
			outline-offset: -2px;
		}
		.pf-three {
			grid-template-columns: minmax(0, 1fr);
		}
		.pf-three li {
			padding: 12px 0;
			border: 0;
		}
	}
</style>
