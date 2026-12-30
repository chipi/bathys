<script lang="ts">
	import { oceanToday, type GlobalFigureKey, type Today } from '#lib/api.ts';
	import { pageHref } from '#lib/components/shell/links.ts';
	import { ask, type Asked } from '#lib/components/ui/ask.ts';
	import LiveFigure from '#lib/components/ui/LiveFigure.svelte';
	import { articleAddress } from '#lib/address.ts';
	import { watch as watchWords } from '#lib/strings/watch.ts';
	import { heatwave, home as words, live } from '#lib/strings/index.ts';

	const ORDER: GlobalFigureKey[] = ['sst_anomaly', 'sst', 'heatwave_area_share'];

	let { initial = { phase: 'before' } }: { initial?: Asked<Today> } = $props();

	let answered = $state<Asked<Today> | null>(null);
	let attempt = $state(0);
	const asked = $derived(answered ?? initial);

	$effect(() => {
		void attempt;
		return ask(oceanToday, (next) => (answered = next));
	});

	const figures = $derived.by(() => {
		if (asked.phase === 'answered') {
			const served = asked.answer.figures;
			return ORDER.flatMap((key) => {
				const figure = served.find((item) => item.key === key);
				return figure ? [{ key, figure }] : [];
			});
		}
		// The prerendered block names the figure the page leads with.
		return (asked.phase === 'before' ? ORDER.slice(0, 1) : ORDER).map((key) => ({
			key,
			figure: undefined
		}));
	});
	const loaded = $derived(figures.some(({ figure }) => figure && figure.value !== null));
</script>

<section class="h-today" data-reg="1" aria-labelledby="today-h">
	<p class="today-lead">{words.todayLead}</p>
	<div class="sec-head">
		<h2 id="today-h">{words.today}</h2>
		{#if pageHref('/pulse', false)}
			<a href={pageHref('/pulse', false)}>{words.openPulse}</a>
		{/if}
	</div>
	<ul class="figures">
		{#each figures as { key, figure }, at (key)}
			<li data-figure={key}>
				<span class="label">{words.figures[key]}</span>
				<LiveFigure
					phase={asked.phase}
					label={words.figures[key]}
					{figure}
					evidence={asked.phase === 'answered' ? asked.answer.evidence : []}
					source={words.figureSource}
					baseline={key === 'heatwave_area_share'}
					band={key === 'heatwave_area_share' ? live.shareBand : live.band}
					onretry={at === 0 ? () => attempt++ : undefined}
				/>
				{#if key === 'heatwave_area_share'}
					<a class="stamp" href={articleAddress('temperature', 'baselines')}>{heatwave.counted}</a>
				{/if}
			</li>
		{/each}
	</ul>
	<p class="stamp"><a href="/data/watch">{watchWords.onward.list}</a></p>
	{#if !loaded && (asked.phase === 'before' || asked.phase === 'answered')}
		<p class="stamp">{words.todayMissing}</p>
	{/if}
</section>

<style>
	.figures li {
		align-content: start;
	}

	/* The room of the three answered figures, held from the start so that nothing below moves
	   (RFC-015 §5). A narrower column sets each figure's stamp over more lines. */
	@media (scripting: enabled) {
		.h-today {
			min-block-size: 545px;
		}
		@media (min-width: 360px) {
			.h-today {
				min-block-size: 480px;
			}
		}
		@media (min-width: 414px) {
			.h-today {
				min-block-size: 445px;
			}
		}
		@media (min-width: 480px) {
			.h-today {
				min-block-size: 420px;
			}
		}
		@media (min-width: 800px) {
			.h-today {
				min-block-size: 315px;
			}
		}
		@media (min-width: 900px) {
			.h-today {
				min-block-size: 300px;
			}
		}
		@media (min-width: 1200px) {
			.h-today {
				min-block-size: 290px;
			}
		}
	}
</style>
