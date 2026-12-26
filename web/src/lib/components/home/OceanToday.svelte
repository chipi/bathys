<script lang="ts">
	import { oceanToday, type FigureKey, type Today } from '#lib/api.ts';
	import { pageHref } from '#lib/components/shell/links.ts';
	import { ask, type Asked } from '#lib/components/ui/ask.ts';
	import LiveFigure from '#lib/components/ui/LiveFigure.svelte';
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import { home as words, live } from '#lib/strings/index.ts';

	const ORDER: FigureKey[] = ['sst_anomaly', 'sst'];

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
		// The prerendered block names the figure the page leads with and the heatwave share.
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
					band={live.band}
					onretry={at === 0 ? () => attempt++ : undefined}
				/>
			</li>
		{/each}
		<li>
			<span class="label">{words.heatwave.label}</span>
			<span class="stamp"><StateMark state="unavailable" /> {words.heatwave.source}</span>
		</li>
	</ul>
	{#if !loaded && (asked.phase === 'before' || asked.phase === 'answered')}
		<p class="stamp">{words.todayMissing}</p>
	{/if}
</section>

<style>
	.figures li {
		align-content: start;
	}
</style>
