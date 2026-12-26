<script lang="ts">
	import { articleAddress } from '#lib/address.ts';
	import { oceanToday, type Today } from '#lib/api.ts';
	import { ask, type Asked } from '#lib/components/ui/ask.ts';
	import LiveFigure from '#lib/components/ui/LiveFigure.svelte';
	import { heatwave, live, pulse as words } from '#lib/strings/index.ts';

	let { initial = { phase: 'before' } }: { initial?: Asked<Today> } = $props();

	let answered = $state<Asked<Today> | null>(null);
	let attempt = $state(0);
	const asked = $derived(answered ?? initial);

	$effect(() => {
		void attempt;
		return ask(oceanToday, (next) => (answered = next));
	});

	const figure = $derived(
		asked.phase === 'answered'
			? asked.answer.figures.find((item) => item.key === 'heatwave_area_share')
			: undefined
	);
</script>

<div class="share-now">
	<span class="label">{words.figures.heatwave_area_share}</span>
	<LiveFigure
		phase={asked.phase}
		label={words.figures.heatwave_area_share}
		{figure}
		evidence={asked.phase === 'answered' ? asked.answer.evidence : []}
		source={words.source}
		baseline
		band={live.shareBand}
		onretry={() => attempt++}
	/>
	<a class="stamp" href={articleAddress('temperature', 'baselines')}>{heatwave.counted}</a>
</div>

<style>
	.share-now {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 6px;
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}
	/* The room of an answered figure, held from the start (RFC-015 §5). */
	@media (scripting: enabled) {
		.share-now {
			min-block-size: 222px;
		}
	}
</style>
